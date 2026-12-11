import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOGO_ICON, logo, MARK_PATHS } from "./logo.js";
import { isLocalOrigin, LOCAL_HOSTS } from "./origins.js";
import { appendLine, readLines, storeAt } from "./store.js";

export { isLocalOrigin };

const here = dirname(fileURLToPath(import.meta.url));
const PACKAGE_VERSION = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8")).version;
const MAX_BODY = 512 * 1024;
const shortId = () => randomBytes(3).toString("hex");
const TOKEN_SHAPE = /^[0-9a-f]{32}$/;

/**
 * The project's token, kept in its notes folder (which git ignores), so a bookmark dragged once keeps
 * working after a restart. A folder from before it was kept takes the last run's token.
 */
function keptToken(store) {
  const read = (file, pick) => {
    try {
      const value = pick(readFileSync(file, "utf8"));
      return TOKEN_SHAPE.test(value) ? value : undefined;
    } catch {
      return undefined;
    }
  };
  const token =
    (existsSync(store.tokenFile) && read(store.tokenFile, (text) => text.trim())) ||
    (existsSync(store.serverFile) && read(store.serverFile, (text) => JSON.parse(text).token)) ||
    randomBytes(16).toString("hex");
  writeFileSync(store.tokenFile, `${token}\n`, { mode: 0o600 });
  return token;
}

/** A request's bytes, refused past `max`. */
function readBytes(req, max) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    const chunks = [];
    let refused = false;
    req.on("data", (chunk) => {
      if (refused) return;
      size += chunk.length;
      if (size > max) {
        refused = true;
        const error = new Error("too large");
        error.tooLarge = true;
        reject(error);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

const readBody = async (req) => (await readBytes(req, MAX_BODY)).toString("utf8");

/** The Origin a browser extension's requests carry, which no page's script can claim. */
const EXTENSION_ORIGIN = /^(?:chrome|moz|safari-web)-extension:\/\/[\w.-]+$/;

/** The site a request from the extension says it is for: an http or https origin, or nothing. */
function siteOf(value) {
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value);
    return (url.protocol === "http:" || url.protocol === "https:") && url.origin === value ? value : undefined;
  } catch {
    return undefined;
  }
}

/** A listener that hears every site's replies: the extension, which takes each to its own tab. */
const EVERY_SITE = Symbol("every site");

/** A screenshot is at most this large, which a full-width crop is well under. */
const MAX_SHOT = 8 * 1024 * 1024;

/** The images a screenshot may be, each known by its first bytes rather than what it says it is. */
const SHOT_TYPES = {
  "image/png": { ext: "png", is: (bytes) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/jpeg": { ext: "jpg", is: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  "image/webp": { ext: "webp", is: (bytes) => bytes.subarray(0, 4).toString("latin1") === "RIFF" && bytes.subarray(8, 12).toString("latin1") === "WEBP" },
};
const SHOT_FILE = /^[0-9a-f]{16}\.(?:png|jpg|webp)$/;
/** A note's id, as shortId makes it. */
const NOTE_ID = /^[0-9a-f]{6}$/;

const clip = (value, max) => (typeof value === "string" ? value.slice(0, max) : undefined);

const MAX_ELEMENTS = 20;

const cleanRect = (rect) =>
  rect && typeof rect === "object"
    ? Object.fromEntries(
        ["x", "y", "width", "height"].map((key) => [key, Number.isFinite(rect[key]) ? Math.round(rect[key]) : 0]),
      )
    : undefined;

function cleanElement(raw) {
  const element = raw && typeof raw === "object" ? raw : {};
  return {
    selector: clip(element.selector, 1000),
    tag: clip(element.tag, 40),
    text: clip(element.text, 500),
    label: clip(element.label, 300),
    role: clip(element.role, 60),
    components: Array.isArray(element.components)
      ? element.components.slice(0, 12).map((name) => clip(String(name), 120))
      : [],
    source: clip(element.source, 500),
    html: clip(element.html, 1200),
    rect: cleanRect(element.rect),
  };
}

/**
 * Keeps only the fields a note may carry, each cut to a sane length. A note is about one element,
 * several picked together, or an area dragged out; `element` is always the first, so a reader that
 * knows only one still has it.
 */
export function cleanNote(raw) {
  const comment = clip(raw?.comment, 4000)?.trim();
  if (!comment) return undefined;
  const many = Array.isArray(raw.elements) ? raw.elements.slice(0, MAX_ELEMENTS).map(cleanElement) : [];
  const elements = many.length > 0 ? many : [cleanElement(raw.element)];
  const area = cleanRect(raw.area);
  const shot =
    raw.shot && typeof raw.shot === "object" && typeof raw.shot.file === "string" && SHOT_FILE.test(raw.shot.file)
      ? {
          file: raw.shot.file,
          width: Number.isFinite(raw.shot.width) ? Math.round(raw.shot.width) : 0,
          height: Number.isFinite(raw.shot.height) ? Math.round(raw.shot.height) : 0,
        }
      : undefined;
  return {
    comment,
    url: clip(raw.url, 2000),
    title: clip(raw.title, 300),
    element: elements[0],
    ...(elements.length > 1 ? { elements } : {}),
    ...(area ? { area } : {}),
    ...(shot ? { shot } : {}),
    viewport: raw.viewport && typeof raw.viewport === "object" ? raw.viewport : undefined,
  };
}

/** What Observe puts in a timeline, each event one of these. */
const EVENT_KINDS = new Set(["start", "stop", "you", "attr", "text", "size", "move", "node", "anim", "request", "error", "again"]);
const MAX_EVENTS = 600;
const seconds = (value, digits = 2) => (Number.isFinite(value) ? Number(Math.min(Math.max(value, 0), 600).toFixed(digits)) : 0);

function cleanEvent(raw) {
  if (!raw || typeof raw !== "object" || !EVENT_KINDS.has(raw.kind)) return [];
  const whole = (value) => (Number.isFinite(value) ? Math.round(value) : 0);
  return [
    {
      t: seconds(raw.t),
      kind: raw.kind,
      text: clip(raw.text, 400) ?? "",
      ...(raw.kind === "request" ? { method: clip(raw.method, 12), url: clip(raw.url, 300), status: whole(raw.status), ms: whole(raw.ms) } : {}),
      ...(raw.kind === "stop" && typeof raw.reason === "string" ? { reason: clip(raw.reason, 20) } : {}),
    },
  ];
}

/**
 * Keeps what an observation may carry: what was watched, for how long and why it stopped, its counts,
 * every event, the rows the timeline shows (repeats folded into "again"), and the frames picture.
 */
export function cleanObservation(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.events)) return undefined;
  const count = (key) => (Number.isFinite(raw.counts?.[key]) ? Math.max(0, Math.round(raw.counts[key])) : 0);
  const frames =
    raw.frames && typeof raw.frames === "object" && typeof raw.frames.file === "string" && SHOT_FILE.test(raw.frames.file) && raw.frames.file.endsWith(".png")
      ? { file: raw.frames.file, at: Array.isArray(raw.frames.at) ? raw.frames.at.slice(0, 8).map((t) => seconds(t)) : [] }
      : undefined;
  const instruction = clip(raw.instruction, 300)?.trim();
  return {
    mode: raw.mode === "agent" ? "agent" : "person",
    target: clip(raw.target, 300) ?? "",
    ...(instruction ? { instruction } : {}),
    duration: seconds(raw.duration, 1),
    stopped: clip(raw.stopped, 80) ?? "",
    counts: { changes: count("changes"), requests: count("requests"), failed: count("failed"), errors: count("errors"), you: count("you") },
    events: raw.events.slice(0, MAX_EVENTS).flatMap(cleanEvent),
    rows: (Array.isArray(raw.rows) ? raw.rows : []).slice(0, MAX_EVENTS).flatMap(cleanEvent),
    ...(frames ? { frames } : {}),
  };
}

/**
 * How the person answered a reply on the page: it's fixed, it's not quite, their answer to a
 * question, a reply to any other, or the thread resolved; or, asked to be watched, what was
 * observed, or not now.
 */
export const ANSWER_KINDS = new Set(["fixed", "not-quite", "answer", "reply", "resolved", "observed", "declined"]);

/** Answers that carry no words. */
const WORDLESS = new Set(["fixed", "resolved", "observed", "declined"]);

/**
 * What a reply is: work done, a question back to the person, an update with the work still going,
 * or asking to watch the note's element while the person uses the page.
 */
export const REPLY_KINDS = new Set(["done", "ask", "update", "watch"]);

/** The longest an agent may watch for, and how long when it doesn't say. */
const WATCH_MAX = 60;
const WATCH_DEFAULT = 30;

/**
 * Starts the server: the picker script, the setup page, notes in, and replies out to every open
 * page as server-sent events.
 */
export function startServer({ port = 3999, host = "127.0.0.1", dir = ".localpin", allowOrigins = [], localOnly = false } = {}) {
  const store = storeAt(dir);
  const token = keptToken(store);
  const pickerSource = readFileSync(join(here, "picker.js"), "utf8");
  const hookSource = readFileSync(join(here, "hook.js"), "utf8").trim();
  // A page running an older picker sees a different version when it reconnects, and reloads it.
  const version = createHash("sha256").update(pickerSource).update(hookSource).digest("hex").slice(0, 12);
  // Each open page's stream, by the site the page is on: a reply goes only to its note's site.
  const listeners = new Map();
  // Which site each note came from, so its replies, and its pins after a reload, go back there only;
  // and its page and words, which the extension shows when a reply comes while you are elsewhere.
  const noteSummary = (entry) => ({ origin: entry.origin, url: entry.url, comment: entry.comment });
  const knownNotes = new Map(
    readLines(store.inbox)
      .filter((entry) => entry.type !== "answer" && entry.id)
      .map((entry) => [entry.id, noteSummary(entry)]),
  );
  /**
   * Whether a page on `origin` may see what belongs to a note from `noteOrigin`: the same site, or,
   * for a note from before notes named their site, any page on this machine.
   */
  const sameSite = (origin, noteOrigin) =>
    noteOrigin ? origin === noteOrigin : isLocalOrigin(origin, allowOrigins);
  /**
   * Any website may send notes unless localpin runs with --local-only; an opaque origin, such as a
   * sandboxed frame or a file, never may.
   */
  const originAllowed = (origin) =>
    Boolean(origin) && origin !== "null" && (localOnly ? isLocalOrigin(origin, allowOrigins) : true);

  /**
   * Keeps an observation as observations/<name>.json and its frames as shots/<name>-frames.png, the
   * frames only if the page uploaded them here. Says where each is, and what was seen, for the note.
   */
  const keepObservation = (observation, name, about) => {
    const { frames, ...rest } = observation;
    let framesPath;
    const uploaded = frames ? join(store.shots, frames.file) : undefined;
    if (uploaded && existsSync(uploaded)) {
      framesPath = join(store.shots, `${name}-frames.png`);
      renameSync(uploaded, framesPath);
    }
    mkdirSync(store.observations, { recursive: true });
    const path = join(store.observations, `${name}.json`);
    const kept = { id: name, ...about, at: new Date().toISOString(), ...rest, ...(framesPath ? { frames: { path: framesPath, at: frames.at } } : {}) };
    writeFileSync(path, `${JSON.stringify(kept, null, 2)}\n`);
    return { id: name, path, duration: rest.duration, counts: rest.counts, ...(framesPath ? { frames: framesPath } : {}) };
  };
  /** The next name for a note's watch: a1b2c3-2, then -3, after the note's own a1b2c3. */
  const watchName = (note) => {
    const taken = new Set(existsSync(store.observations) ? readdirSync(store.observations) : []);
    let n = 2;
    while (taken.has(`${note}-${n}.json`)) n += 1;
    return `${note}-${n}`;
  };

  const server = createServer(async (req, res) => {
    const origin = req.headers.origin;
    // A page's site is its own origin, which its scripts can't change. The extension asks on a page's
    // behalf, so it names that page's site; so may a program on this machine, which sends no Origin.
    const fromExtension = EXTENSION_ORIGIN.test(origin ?? "");
    const trusted = !origin || fromExtension;
    const site = trusted ? siteOf(req.headers["x-localpin-site"]) : origin;
    const url = new URL(req.url ?? "/", "http://localhost");
    // A page on another site resolving to this machine still names that site in Host.
    const hostname = (req.headers.host ?? "").replace(/:\d+$/, "");
    if (!LOCAL_HOSTS.has(hostname)) {
      res.writeHead(403).end("localpin only answers on localhost");
      return;
    }
    const cors =
      fromExtension || originAllowed(origin)
        ? {
            "access-control-allow-origin": origin,
            "access-control-allow-headers": "content-type, x-localpin-token, x-localpin-site",
            "access-control-allow-methods": "GET, POST, OPTIONS",
            vary: "origin",
          }
        : {};
    // Whether this request may act for its site: a page on an allowed site, or the extension or a
    // program naming one.
    const siteAllowed = originAllowed(site);
    // Whether it may read or listen at all: the extension, a program, or a page on an allowed site.
    const readerAllowed = trusted || originAllowed(origin);
    if (req.method === "OPTIONS") {
      res.writeHead(cors["access-control-allow-origin"] ? 204 : 403, cors).end();
      return;
    }
    const tokenOk = (url.searchParams.get("t") ?? req.headers["x-localpin-token"]) === token;
    const self = `http://${req.headers.host}`;

    if (req.method === "GET" && url.pathname === "/pair") {
      // The extension connects itself here. Only it, or a program on this machine, can read the token:
      // a page's request carries its own Origin and is refused, and the answer has no CORS header.
      if (!trusted) {
        res.writeHead(403).end();
        return;
      }
      res
        .writeHead(200, { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" })
        .end(JSON.stringify({ token, version: PACKAGE_VERSION, picker: version, project: basename(dirname(store.root)) }));
      return;
    }
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(setupPage(self, token));
      return;
    }
    if (req.method === "GET" && url.pathname === "/picker.js") {
      if (!tokenOk) {
        res.writeHead(403, { "content-type": "text/javascript" }).end("// localpin: missing token\n");
        return;
      }
      res
        .writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" })
        .end(
          pickerSource
            .replace("__LOCALPIN_SERVER__", self)
            .replace("__LOCALPIN_TOKEN__", token)
            .replace("__LOCALPIN_VERSION__", version)
            .replace('"__LOCALPIN_MARK__"', () => JSON.stringify(MARK_PATHS))
            .replace('"__LOCALPIN_HOOK__"', () => hookSource),
        );
      return;
    }
    if (req.method === "GET" && url.pathname === "/events") {
      if (!tokenOk || !readerAllowed) {
        res.writeHead(403).end();
        return;
      }
      res.writeHead(200, {
        ...cors,
        "content-type": "text/event-stream",
        "cache-control": "no-store",
        connection: "keep-alive",
      });
      res.write(`event: hello\ndata: ${JSON.stringify({ version })}\n\n`);
      // The extension, or a program, listening for no one site hears them all.
      listeners.set(res, trusted && !site ? EVERY_SITE : site);
      const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
      req.on("close", () => {
        clearInterval(ping);
        listeners.delete(res);
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/answer") {
      // The person's answer to a reply: it goes to the agent the same way a note does.
      if (!tokenOk || !siteAllowed) {
        res.writeHead(403, cors).end(JSON.stringify({ error: "not allowed" }));
        return;
      }
      let body;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        res.writeHead(400, cors).end(JSON.stringify({ error: "bad body" }));
        return;
      }
      const note = clip(body?.id, 40);
      const kind = ANSWER_KINDS.has(body?.kind) ? body.kind : undefined;
      const text = WORDLESS.has(kind) ? undefined : clip(body?.text, 4000)?.trim();
      const observation = kind === "observed" ? cleanObservation(body?.observation) : undefined;
      if (!note || !kind || (!WORDLESS.has(kind) && !text)) {
        res.writeHead(400, cors).end(JSON.stringify({ error: "id, kind and, unless it's fixed or resolved, text are required" }));
        return;
      }
      if (kind === "observed" && (!observation || !NOTE_ID.test(note) || !knownNotes.has(note))) {
        res.writeHead(400, cors).end(JSON.stringify({ error: "an observation of a note there is" }));
        return;
      }
      const kept = observation ? keepObservation(observation, watchName(note), { note, url: knownNotes.get(note).url }) : undefined;
      appendLine(store.inbox, { type: "answer", note, kind, ...(text ? { text } : {}), ...(kept ? { observation: kept } : {}), at: new Date().toISOString() });
      res.writeHead(201, { ...cors, "content-type": "application/json" }).end(JSON.stringify({ ok: true }));
      return;
    }
    if (req.method === "POST" && url.pathname === "/shot") {
      // A screenshot taken by the page, kept until its note is sent with its name.
      if (!tokenOk || !siteAllowed) {
        res.writeHead(403, cors).end(JSON.stringify({ error: "not allowed" }));
        return;
      }
      const type = SHOT_TYPES[(req.headers["content-type"] ?? "").split(";")[0].trim()];
      let bytes;
      try {
        bytes = await readBytes(req, MAX_SHOT);
      } catch (error) {
        res.writeHead(error.tooLarge ? 413 : 400, cors).end(JSON.stringify({ error: error.tooLarge ? "too large" : "bad body" }));
        return;
      }
      if (!type || !type.is(bytes)) {
        res.writeHead(415, cors).end(JSON.stringify({ error: "a PNG, JPEG or WebP image only" }));
        return;
      }
      const file = `${randomBytes(8).toString("hex")}.${type.ext}`;
      mkdirSync(store.shots, { recursive: true });
      writeFileSync(join(store.shots, file), bytes);
      res.writeHead(201, { ...cors, "content-type": "application/json" }).end(JSON.stringify({ shot: file }));
      return;
    }
    if (req.method === "POST" && (url.pathname === "/feedback" || url.pathname === "/reply")) {
      // Notes come from local pages; replies come from the CLI, which sends no Origin.
      const fromPage = url.pathname === "/feedback";
      if (!tokenOk || (fromPage ? !siteAllowed : origin && !isLocalOrigin(origin))) {
        res.writeHead(403, cors).end(JSON.stringify({ error: "not allowed" }));
        return;
      }
      let body;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        res.writeHead(400, cors).end(JSON.stringify({ error: "bad body" }));
        return;
      }
      if (fromPage) {
        const note = cleanNote(body);
        if (!note) {
          res.writeHead(400, cors).end(JSON.stringify({ error: "a comment is required" }));
          return;
        }
        // A screenshot the note names is kept only if it was taken here: the agent opens it by path.
        const { shot, ...rest } = note;
        const path = shot ? join(store.shots, shot.file) : undefined;
        const id = shortId();
        const observation = cleanObservation(body?.observation);
        if (observation?.frames && observation.frames.file === shot?.file) delete observation.frames;
        const saved = {
          id,
          at: new Date().toISOString(),
          ...(site ? { origin: site } : {}),
          ...rest,
          ...(path && existsSync(path) ? { shot: { path, width: shot.width, height: shot.height } } : {}),
          ...(observation ? { observation: keepObservation(observation, id, { note: id, url: rest.url }) } : {}),
        };
        appendLine(store.inbox, saved);
        knownNotes.set(saved.id, noteSummary(saved));
        res.writeHead(201, { ...cors, "content-type": "application/json" }).end(JSON.stringify({ id: saved.id }));
        return;
      }
      const message = clip(body?.message, 2000)?.trim();
      const id = clip(body?.id, 40);
      if (!message || !id) {
        res.writeHead(400).end(JSON.stringify({ error: "id and message are required" }));
        return;
      }
      // An older CLI sends done: false for a reply that leaves the note open; that is an update.
      const kind = REPLY_KINDS.has(body.kind) ? body.kind : body.done === false ? "update" : "done";
      const asked = Number(body.watch?.seconds);
      const instruction = clip(body.watch?.instruction, 300)?.trim();
      const watch =
        kind === "watch"
          ? { ...(instruction ? { instruction } : {}), seconds: Number.isFinite(asked) && asked > 0 ? Math.round(Math.min(Math.max(asked, 5), WATCH_MAX)) : WATCH_DEFAULT }
          : undefined;
      const reply = { id, message, kind, done: kind === "done", ...(watch ? { watch } : {}), at: new Date().toISOString() };
      appendLine(store.replies, reply);
      let delivered = 0;
      let extensions = 0;
      const about = knownNotes.get(id);
      for (const [listener, pageSite] of listeners) {
        if (pageSite === EVERY_SITE) {
          // The extension routes it to the note's site itself, and needs the note to tell you of it.
          listener.write(`data: ${JSON.stringify({ ...reply, note: about ?? {} })}\n\n`);
          extensions += 1;
        } else if (sameSite(pageSite, about?.origin)) {
          listener.write(`data: ${JSON.stringify(reply)}\n\n`);
          delivered += 1;
        }
      }
      res.writeHead(201, { "content-type": "application/json" }).end(JSON.stringify({ ok: true, delivered, extensions }));
      return;
    }
    if (req.method === "GET" && url.pathname === "/notes") {
      // After a reload, often the agent's own change reloading the app, the page puts back its pins
      // and shows any reply that came while it was away: each note's elements, replies and answers.
      if (!tokenOk || !readerAllowed) {
        res.writeHead(403).end();
        return;
      }
      // A page gets its own site's notes; the extension the site it names, or every site's.
      const scope = trusted ? site : origin;
      const replies = readLines(store.replies);
      const entries = readLines(store.inbox);
      const answers = entries.filter((entry) => entry.type === "answer");
      const notes = entries
        .filter((entry) => entry.type !== "answer" && (!scope || sameSite(scope, entry.origin)))
        .slice(-50)
        .map((note) => ({
          id: note.id,
          at: note.at,
          origin: note.origin,
          url: note.url,
          selector: note.element?.selector,
          selectors: (note.elements ?? [note.element ?? {}]).map((element) => element.selector).filter(Boolean),
          area: note.area,
          comment: note.comment,
          replies: replies.filter((reply) => reply.id === note.id),
          answers: answers.filter((answer) => answer.note === note.id).map(({ kind, text, at }) => ({ kind, text, at })),
        }));
      res.writeHead(200, { ...cors, "content-type": "application/json" }).end(JSON.stringify(notes));
      return;
    }
    res.writeHead(404, cors).end();
  });

  return new Promise((resolveStart, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = typeof address === "object" && address ? address.port : port;
      writeFileSync(store.serverFile, JSON.stringify({ port: actualPort, host, token, pid: process.pid }));
      const stop = () =>
        new Promise((done) => {
          for (const listener of listeners.keys()) listener.end();
          rmSync(store.serverFile, { force: true });
          server.close(() => done());
        });
      resolveStart({ server, port: actualPort, token, store, stop });
    });
  });
}

/** Adds localpin to Claude Code as an MCP server, the other way to tell the agent. */
const MCP_COMMAND = "claude mcp add localpin -- npx -y localpin mcp";

const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The setup page: add localpin to the app, tell the agent, and press localpin. */
function setupPage(self, token) {
  const script = `${self}/picker.js?t=${token}`;
  const bookmarklet = `javascript:(()=>{if(window.__localpin)return window.__localpin.toggle();const s=document.createElement('script');s.src='${script}';document.documentElement.appendChild(s)})()`;
  const tag = `<script src="${script}" defer></script>`;
  const prompt =
    "Run `npx localpin watch` in the background and monitor it, treat each note it prints as feedback from me on my app. " +
    'Make each change, then answer me on the page with `npx localpin reply <id> "what you did"`.';
  const copy = (label, value) =>
    `<button type="button" class="copy" data-copy="${escapeHtml(value)}" aria-label="${label}">${COPY_ICON}<span>Copy</span></button>`;
  const code = (text) => escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>localpin</title><link rel="icon" href="${LOGO_ICON}">
<style>
:root{color-scheme:light dark;--bg:#fff;--card:#fff;--fg:#14171a;--muted:#5b6670;--well:#f5f5f7;--seg:#eeeef0;--line:rgba(0,0,0,.12);--accent:#1b7fc4;--key:#fff;--fab:#14171a}
@media (prefers-color-scheme:dark){:root{--bg:#121518;--card:#1a1e22;--fg:#eef1f4;--muted:#a3adb7;--well:#23282d;--seg:#23282d;--line:rgba(255,255,255,.12);--accent:#5fb4ec;--key:#2c3238;--fab:#eef1f4}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:640px;margin:0 auto;padding:40px 16px}
.brand{display:grid;justify-items:center;gap:8px;margin:0 0 28px;color:var(--accent)}
.brand .by{margin:0;font-size:13px}
.brand .by a{color:var(--accent);font-weight:600;text-decoration:none}.brand .by a:hover{text-decoration:underline}
h1{font-size:22px;margin:0 0 4px}p{color:var(--muted);margin:0 0 16px}
ol{padding-left:20px;margin:0 0 18px}li{margin:0 0 18px}
.card{display:grid;gap:12px;padding:16px;border-radius:14px;background:var(--card);box-shadow:0 0 0 .5px var(--line),0 4px 16px rgba(0,0,0,.05)}
.card strong{font-size:16px;font-weight:600}
.head{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.seg{margin-left:auto;display:inline-flex;padding:2px;border-radius:9px;background:var(--seg)}
.seg button{height:26px;padding:0 12px;border:0;border-radius:7px;background:transparent;color:var(--muted);font:500 12px system-ui,sans-serif;cursor:pointer}
.seg button[aria-checked=true]{background:var(--card);color:var(--fg);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.drag{display:flex;flex-wrap:wrap;align-items:center;gap:16px}
a.pin{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 16px;border-radius:9999px;background:var(--accent);color:#fff;font-size:14px;font-weight:600;text-decoration:none;cursor:grab;box-shadow:0 4px 14px rgba(27,127,196,.35)}
.hint{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}
.small{font-size:13px;color:var(--muted)}
.well{display:flex;align-items:flex-start;gap:8px;padding:10px 6px 10px 12px;border-radius:10px;background:var(--well)}
.well>code,.well>.prompt{flex:1;min-width:0}
.well>code{font:13px/1.5 ui-monospace,monospace;word-break:break-all;padding-top:3px}
.prompt{margin:0;font-size:14px;line-height:1.5;color:var(--fg)}
.prompt code{font:13px ui-monospace,monospace}
.copy{flex:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:0;border-radius:7px;background:var(--key);color:var(--fg);font:500 12px system-ui,sans-serif;box-shadow:0 0 0 .5px var(--line),0 1px 1px rgba(0,0,0,.06);cursor:pointer}
.feedback{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.fab{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:9999px;background:var(--fab);color:var(--bg);font-size:13px;font-weight:600}
kbd{display:inline-grid;place-items:center;height:22px;padding:0 6px;border-radius:5px;background:var(--key);color:var(--fg);box-shadow:0 0 0 .5px var(--line),0 1px 0 rgba(0,0,0,.14);font:600 11px system-ui,sans-serif}
[hidden]{display:none!important}
button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
</style></head><body><main>
<header class="brand">${logo(64, { label: "localpin" })}<p class="by">by <a href="https://github.com/umershahzeb02" target="_blank" rel="noopener">shahzeb</a></p></header>
<h1>localpin is running</h1>
<p>Point at any element of your app, or any site, leave a note, and it lands in your agent's session.</p>
<ol>
<li><div class="card">
  <div class="head"><strong>Add it to your app</strong>
    <div class="seg" role="radiogroup" aria-label="How">
      <button type="button" role="radio" aria-checked="true" data-show="bookmark">Bookmark</button>
      <button type="button" role="radio" aria-checked="false" data-show="script">Script tag</button>
    </div>
  </div>
  <div data-panel="bookmark" class="card-body" style="display:grid;gap:12px">
    <div class="drag"><a class="pin" href="${escapeHtml(bookmarklet)}">${logo(20)}localpin</a><span class="hint">${ARROW_ICON}Drag to your bookmarks bar</span></div>
    <span class="small">Then open your app and click the bookmark.</span>
  </div>
  <div data-panel="script" style="display:grid;gap:12px" hidden>
    <div class="well"><code>${escapeHtml(tag)}</code>${copy("Copy the script tag", tag)}</div>
    <span class="small">Add it to your app's page in development only, then open your app.</span>
  </div>
</div></li>
<li><div class="card">
  <strong>Tell your agent</strong>
  <div class="well"><code>npx localpin watch</code>${copy("Copy the command", "npx localpin watch")}</div>
  <span class="small">Or paste this to your agent:</span>
  <div class="well"><p class="prompt">${code(prompt)}</p>${copy("Copy the prompt", prompt.replace(/`/g, ""))}</div>
  <span class="small">Or, in Claude Code, add localpin as an MCP server:</span>
  <div class="well"><code>${escapeHtml(MCP_COMMAND)}</code>${copy("Copy the MCP command", MCP_COMMAND)}</div>
</div></li>
<li><div class="card">
  <strong>Click localpin</strong>
  <div class="feedback"><span class="fab">${logo(15)}localpin</span>appears in the corner. Click it, then any element. Or press <kbd id="keys">Alt+Shift+F</kbd></div>
</div></li>
</ol>
<p>These links stay the same each time localpin starts.</p>
</main>
<script>
for (const button of document.querySelectorAll("[data-show]")) {
  button.addEventListener("click", () => {
    for (const other of document.querySelectorAll("[data-show]")) other.setAttribute("aria-checked", String(other === button));
    for (const panel of document.querySelectorAll("[data-panel]")) panel.hidden = panel.dataset.panel !== button.dataset.show;
  });
}
for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const label = button.querySelector("span");
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      label.textContent = "Copied";
    } catch {
      label.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (label.textContent = "Copy"), 1600);
  });
}
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.getElementById("keys").textContent = "⌥⇧F";
</script>
</body></html>`;
}

const svg = (body, size = 16) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ARROW_ICON = svg('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>', 18);
const COPY_ICON = svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', 13);
