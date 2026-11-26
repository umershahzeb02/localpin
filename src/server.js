import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { appendLine, readLines, storeAt } from "./store.js";

const here = dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 512 * 1024;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

/** Only pages served from this machine may send notes, so no website can talk to the session. */
export function isLocalOrigin(origin, extra = []) {
  if (!origin) return false;
  if (extra.includes(origin)) return true;
  try {
    const url = new URL(origin);
    return (url.protocol === "http:" || url.protocol === "https:") && LOCAL_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

const shortId = () => randomBytes(3).toString("hex");

function readBody(req) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

const clip = (value, max) => (typeof value === "string" ? value.slice(0, max) : undefined);

/** Keeps only the fields a note may carry, each cut to a sane length. */
export function cleanNote(raw) {
  const element = raw && typeof raw.element === "object" && raw.element ? raw.element : {};
  const comment = clip(raw?.comment, 4000)?.trim();
  if (!comment) return undefined;
  return {
    comment,
    url: clip(raw.url, 2000),
    title: clip(raw.title, 300),
    element: {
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
      rect: element.rect && typeof element.rect === "object" ? element.rect : undefined,
    },
    viewport: raw.viewport && typeof raw.viewport === "object" ? raw.viewport : undefined,
  };
}

/**
 * Starts the server: the picker script, the setup page, notes in, and replies out to every open
 * page as server-sent events.
 */
export function startServer({ port = 3999, host = "127.0.0.1", dir = ".localpin", allowOrigins = [] } = {}) {
  const store = storeAt(dir);
  const token = randomBytes(16).toString("hex");
  const pickerSource = readFileSync(join(here, "picker.js"), "utf8");
  const listeners = new Set();

  const server = createServer(async (req, res) => {
    const origin = req.headers.origin;
    const url = new URL(req.url ?? "/", "http://localhost");
    // A page on another site resolving to this machine still names that site in Host.
    const hostname = (req.headers.host ?? "").replace(/:\d+$/, "");
    if (!LOCAL_HOSTS.has(hostname)) {
      res.writeHead(403).end("localpin only answers on localhost");
      return;
    }
    const cors = origin && isLocalOrigin(origin, allowOrigins)
      ? {
          "access-control-allow-origin": origin,
          "access-control-allow-headers": "content-type, x-localpin-token",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          vary: "origin",
        }
      : {};
    if (req.method === "OPTIONS") {
      res.writeHead(cors["access-control-allow-origin"] ? 204 : 403, cors).end();
      return;
    }
    const tokenOk = (url.searchParams.get("t") ?? req.headers["x-localpin-token"]) === token;
    const self = `http://${req.headers.host}`;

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
        .end(pickerSource.replace("__LOCALPIN_SERVER__", self).replace("__LOCALPIN_TOKEN__", token));
      return;
    }
    if (req.method === "GET" && url.pathname === "/events") {
      if (!tokenOk || (origin && !cors["access-control-allow-origin"])) {
        res.writeHead(403).end();
        return;
      }
      res.writeHead(200, {
        ...cors,
        "content-type": "text/event-stream",
        "cache-control": "no-store",
        connection: "keep-alive",
      });
      res.write(": connected\n\n");
      listeners.add(res);
      const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
      req.on("close", () => {
        clearInterval(ping);
        listeners.delete(res);
      });
      return;
    }
    if (req.method === "POST" && (url.pathname === "/feedback" || url.pathname === "/reply")) {
      // Notes come from local pages; replies come from the CLI, which sends no Origin.
      const fromPage = url.pathname === "/feedback";
      if (!tokenOk || (fromPage ? !cors["access-control-allow-origin"] : origin && !isLocalOrigin(origin))) {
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
        const saved = { id: shortId(), at: new Date().toISOString(), ...note };
        appendLine(store.inbox, saved);
        res.writeHead(201, { ...cors, "content-type": "application/json" }).end(JSON.stringify({ id: saved.id }));
        return;
      }
      const message = clip(body?.message, 2000)?.trim();
      const id = clip(body?.id, 40);
      if (!message || !id) {
        res.writeHead(400).end(JSON.stringify({ error: "id and message are required" }));
        return;
      }
      const reply = { id, message, done: body.done !== false, at: new Date().toISOString() };
      appendLine(store.replies, reply);
      for (const listener of listeners) listener.write(`data: ${JSON.stringify(reply)}\n\n`);
      res.writeHead(201, { "content-type": "application/json" }).end(JSON.stringify({ ok: true, delivered: listeners.size }));
      return;
    }
    if (req.method === "GET" && url.pathname === "/notes") {
      // The page lists what it sent, with any replies, after a reload.
      if (!tokenOk || (origin && !cors["access-control-allow-origin"])) {
        res.writeHead(403).end();
        return;
      }
      const replies = readLines(store.replies);
      const notes = readLines(store.inbox).slice(-50).map((note) => ({
        id: note.id,
        url: note.url,
        selector: note.element?.selector,
        comment: note.comment,
        replies: replies.filter((reply) => reply.id === note.id),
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
          for (const listener of listeners) listener.end();
          rmSync(store.serverFile, { force: true });
          server.close(() => done());
        });
      resolveStart({ server, port: actualPort, token, store, stop });
    });
  });
}

function setupPage(self, token) {
  const script = `${self}/picker.js?t=${token}`;
  const bookmarklet = `javascript:(()=>{if(window.__localpin)return window.__localpin.toggle();const s=document.createElement('script');s.src='${script}';document.documentElement.appendChild(s)})()`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>localpin</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#14171a;--muted:#5b6670;--line:#e3e7eb;--accent:#1b7fc4}
@media (prefers-color-scheme:dark){:root{--bg:#121518;--fg:#eef1f4;--muted:#a3adb7;--line:#2a3036;--accent:#5fb4ec}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 system-ui,sans-serif}
main{max-width:640px;margin:0 auto;padding:40px 16px}
h1{font-size:22px;margin:0 0 4px}p{color:var(--muted);margin:0 0 16px}
ol{padding-left:20px}li{margin:0 0 18px}
a.pin{display:inline-block;padding:8px 14px;border-radius:9999px;background:var(--accent);color:#fff;text-decoration:none;font-weight:600}
code,pre{font:13px/1.5 ui-monospace,monospace}pre{padding:12px;border:1px solid var(--line);border-radius:10px;overflow:auto;white-space:pre-wrap;word-break:break-all}
</style></head><body><main>
<h1>localpin is running</h1>
<p>Point at any element of your local app, leave a note, and it lands in your agent's session.</p>
<ol>
<li>Drag this button to your bookmarks bar: <a class="pin" href="${bookmarklet.replace(/"/g, "&quot;")}">localpin</a><br>Open your app on localhost and click the bookmark. A Feedback button appears in the corner; press it, or Alt+Shift+F, then click any element.</li>
<li>Or load it from your app in development:<pre>&lt;script src="${script}" defer&gt;&lt;/script&gt;</pre></li>
<li>In your agent's session, watch for notes: <pre>npx localpin watch</pre></li>
</ol>
<p>The token in these links changes each time localpin starts.</p>
</main></body></html>`;
}
