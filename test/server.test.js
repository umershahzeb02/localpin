import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { lineFor, timelineLines } from "../src/format.js";
import { cleanNote, cleanObservation, isLocalOrigin, startServer } from "../src/server.js";

let running;
let dir;

before(async () => {
  dir = mkdtempSync(join(tmpdir(), "localpin-test-"));
  running = await startServer({ port: 0, dir });
});
after(async () => {
  await running.stop();
  rmSync(dir, { recursive: true, force: true });
});

/** A raw request, so the Host and Origin headers can be set as a browser would. */
function call(path, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request(
      { host: "127.0.0.1", port: running.port, path, method, headers: { host: `localhost:${running.port}`, ...headers } },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
      },
    );
    req.on("error", reject);
    if (body !== undefined) req.write(Buffer.isBuffer(body) || typeof body === "string" ? body : JSON.stringify(body));
    req.end();
  });
}

const note = { comment: "Make this blue", url: "http://localhost:3000/x", element: { tag: "button", text: "Send", selector: "form > button" } };

test("only local pages count as local origins", () => {
  assert.equal(isLocalOrigin("http://localhost:3000"), true);
  assert.equal(isLocalOrigin("http://127.0.0.1:5173"), true);
  assert.equal(isLocalOrigin("https://evil.example"), false);
  assert.equal(isLocalOrigin("http://localhost.evil.example"), false);
  assert.equal(isLocalOrigin(undefined), false);
  assert.equal(isLocalOrigin("http://devbox:3000", ["http://devbox:3000"]), true);
});

test("a note from a local page with the token is saved and given an id", async () => {
  const response = await call("/feedback", {
    method: "POST",
    headers: { origin: "http://localhost:3000", "content-type": "application/json", "x-localpin-token": running.token },
    body: note,
  });
  assert.equal(response.status, 201);
  const { id } = JSON.parse(response.body);
  const saved = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line));
  assert.equal(saved.at(-1).id, id);
  assert.equal(saved.at(-1).comment, "Make this blue");
  assert.equal(response.headers["access-control-allow-origin"], "http://localhost:3000");
});

test("a note from any website with the token is taken, and says which site it came from", async () => {
  const fromSite = await call("/feedback", {
    method: "POST",
    headers: { origin: "https://shop.example", "content-type": "application/json", "x-localpin-token": running.token },
    body: note,
  });
  assert.equal(fromSite.status, 201);
  assert.equal(fromSite.headers["access-control-allow-origin"], "https://shop.example");
  const { id } = JSON.parse(fromSite.body);
  const saved = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).find((entry) => entry.id === id);
  assert.equal(saved.origin, "https://shop.example");
  assert.match(lineFor(saved), new RegExp(`^\\[localpin #${id}\\] from https://shop\\.example: "Make this blue"`));
  // A note from your own app says no site: it is yours.
  const local = await call("/feedback", { method: "POST", headers: pageHeaders(), body: note });
  const localNote = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).find((entry) => entry.id === JSON.parse(local.body).id);
  assert.doesNotMatch(lineFor(localNote), / from http/);
  const noToken = await call("/feedback", { method: "POST", headers: { origin: "http://localhost:3000" }, body: note });
  assert.equal(noToken.status, 403);
});

test("with --local-only, only local pages and the origins allowed may send notes", async () => {
  const strictDir = mkdtempSync(join(tmpdir(), "localpin-strict-"));
  const strict = await startServer({ port: 0, dir: strictDir, localOnly: true, allowOrigins: ["https://staging.example"] });
  const send = (origin) =>
    new Promise((resolve, reject) => {
      const req = request(
        { host: "127.0.0.1", port: strict.port, path: "/feedback", method: "POST", headers: { host: `localhost:${strict.port}`, origin, "content-type": "application/json", "x-localpin-token": strict.token } },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify(note));
    });
  try {
    assert.equal(await send("https://evil.example"), 403);
    assert.equal(await send("https://staging.example"), 201);
    assert.equal(await send("http://localhost:5173"), 201);
  } finally {
    await strict.stop();
    rmSync(strictDir, { recursive: true, force: true });
  }
});

test("a request naming another host is refused, so a rebound name can't reach it", async () => {
  const response = await call(`/picker.js?t=${running.token}`, { headers: { host: "evil.example" } });
  assert.equal(response.status, 403);
});

test("the picker is served only with this run's token, with the server filled in", async () => {
  assert.equal((await call("/picker.js")).status, 403);
  const served = await call(`/picker.js?t=${running.token}`);
  assert.equal(served.status, 200);
  assert.ok(served.body.includes(running.token));
  assert.ok(!served.body.includes("__LOCALPIN_SERVER__"));
  // Served, it talks to the server itself; only the extension's own copy asks the extension.
  assert.match(served.body, /const EXTENSION = "__LOCALPIN_EXTENSION__" === "yes";/);
});

test("a reply reaches an open page as an event and is kept", async () => {
  const events = await new Promise((resolve, reject) => {
    const req = request({
      host: "127.0.0.1",
      port: running.port,
      path: `/events?t=${running.token}`,
      headers: { host: `localhost:${running.port}`, origin: "http://localhost:3000" },
    });
    req.on("response", (res) => resolve({ req, res }));
    req.on("error", reject);
    req.end();
  });
  const received = new Promise((resolve) => {
    events.res.on("data", (chunk) => {
      const text = chunk.toString();
      if (text.startsWith("data:")) resolve(JSON.parse(text.slice(5)));
    });
  });
  const posted = await call("/reply", {
    method: "POST",
    headers: { "x-localpin-token": running.token },
    body: { id: "abc123", message: "Done, it's blue now." },
  });
  assert.equal(posted.status, 201);
  const reply = await received;
  assert.equal(reply.message, "Done, it's blue now.");
  assert.equal(reply.done, true);
  events.req.destroy();
});

test("a note needs a comment, and long fields are cut", () => {
  assert.equal(cleanNote({ comment: "   " }), undefined);
  const cleaned = cleanNote({ comment: "x", element: { text: "y".repeat(5000), components: Array(40).fill("A") } });
  assert.equal(cleaned.element.text.length, 500);
  assert.equal(cleaned.element.components.length, 12);
});

test("a note reads as one line: the comment, the element and the page", () => {
  const line = lineFor({ id: "abc123", ...note, element: { ...note.element, components: ["Dialog", "Footer"] } });
  assert.equal(
    line,
    '[localpin #abc123] "Make this blue" on Dialog > Footer <button> "Send" at http://localhost:3000/x · selector: form > button',
  );
});

const pageHeaders = () => ({ origin: "http://localhost:3000", "content-type": "application/json", "x-localpin-token": running.token });

test("an answer from the page goes into the inbox under its note, for the agent's watch", async () => {
  const fixed = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "fixed" } });
  assert.equal(fixed.status, 201);
  const notQuite = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "not-quite", text: "Still wraps at 1024" } });
  assert.equal(notQuite.status, 201);
  const lines = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line));
  assert.deepEqual(
    lines.slice(-2).map((entry) => [entry.type, entry.note, entry.kind, entry.text]),
    [
      ["answer", "abc123", "fixed", undefined],
      ["answer", "abc123", "not-quite", "Still wraps at 1024"],
    ],
  );
  assert.equal(lineFor(lines.at(-1)), '[localpin #abc123] not quite: "Still wraps at 1024"');
  assert.equal(lineFor(lines.at(-2)), "[localpin #abc123] fixed: the person confirmed it is done");
});

test("an answer needs its words unless it says fixed, and only a page with the token may send one", async () => {
  const empty = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "answer" } });
  assert.equal(empty.status, 400);
  const unknown = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "maybe", text: "x" } });
  assert.equal(unknown.status, 400);
  const noToken = await call("/answer", {
    method: "POST",
    headers: { ...pageHeaders(), "x-localpin-token": "nope" },
    body: { id: "abc123", kind: "fixed" },
  });
  assert.equal(noToken.status, 403);
  // An answer comes from a page; a request naming none, as the CLI's do, isn't one.
  const fromCli = await call("/answer", {
    method: "POST",
    headers: { "content-type": "application/json", "x-localpin-token": running.token },
    body: { id: "abc123", kind: "fixed" },
  });
  assert.equal(fromCli.status, 403);
});

test("a reply says what it is: done, a question, or an update", async () => {
  const events = await new Promise((resolve, reject) => {
    const req = request({
      host: "127.0.0.1",
      port: running.port,
      path: `/events?t=${running.token}`,
      headers: { host: `localhost:${running.port}`, origin: "http://localhost:3000" },
    });
    req.on("response", (res) => resolve({ req, res }));
    req.on("error", reject);
    req.end();
  });
  const received = [];
  const three = new Promise((resolve) => {
    events.res.on("data", (chunk) => {
      for (const part of chunk.toString().split("\n\n")) if (part.startsWith("data:")) received.push(JSON.parse(part.slice(5)));
      if (received.length === 3) resolve();
    });
  });
  for (const body of [
    { id: "q1", message: "Two cards a row, or a bigger gap?", kind: "ask" },
    { id: "q1", message: "Working on it", done: false },
    { id: "q1", message: "Done" },
  ])
    await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body });
  await three;
  assert.deepEqual(received.map((reply) => [reply.kind, reply.done]), [["ask", false], ["update", false], ["done", true]]);
  events.req.destroy();
});

test("a note can be about several elements, or an area with what is inside it", () => {
  const many = cleanNote({
    comment: "Line these up",
    elements: [
      { tag: "h3", text: "Website redesign", selector: "section > h3" },
      { tag: "button", text: "Open", selector: "section > button" },
    ],
    area: { x: 220.4, y: 84, width: 792, height: 184, extra: "dropped" },
  });
  assert.equal(many.element.tag, "h3");
  assert.equal(many.elements.length, 2);
  assert.deepEqual(many.area, { x: 220, y: 84, width: 792, height: 184 });
  assert.equal(
    lineFor({ id: "m1", ...many, url: "http://localhost:3000/p" }),
    '[localpin #m1] "Line these up" on the area 792 × 184 at 220,84 with 2 elements: (1) <h3> "Website redesign"; (2) <button> "Open" at http://localhost:3000/p · selector: section > h3 | section > button',
  );
  const one = cleanNote({ comment: "x", elements: [], element: { tag: "a" } });
  assert.equal(one.elements, undefined);
  assert.equal(one.element.tag, "a");
});

test("the setup page offers the bookmark or the script tag, the command, a prompt to paste, and the MCP server", async () => {
  const page = await call("/");
  assert.equal(page.status, 200);
  for (const words of ["These links stay the same", "Add it to your app", "Drag to your bookmarks bar", "Script tag", "npx localpin watch", "in the background and monitor it", "claude mcp add localpin -- npx -y localpin mcp", "Click localpin"])
    assert.ok(page.body.includes(words), words);
  assert.ok(page.body.includes(`picker.js?t=${running.token}`));
});

test("a restart keeps the token, so a bookmark dragged once keeps working", async () => {
  const again = await startServer({ port: 0, dir });
  try {
    assert.equal(again.token, running.token);
  } finally {
    await again.stop();
  }
});

test("an open page is told the picker's version, and the picker carries the same one", async () => {
  const served = await call(`/picker.js?t=${running.token}`);
  assert.ok(!served.body.includes("__LOCALPIN_VERSION__"));
  assert.ok(!served.body.includes("__LOCALPIN_MARK__"));
  assert.match(served.body, /const MARK = \["M/);
  const hello = await new Promise((resolve, reject) => {
    const req = request({
      host: "127.0.0.1",
      port: running.port,
      path: `/events?t=${running.token}`,
      headers: { host: `localhost:${running.port}`, origin: "http://localhost:3000" },
    });
    req.on("response", (res) =>
      res.once("data", (chunk) => {
        req.destroy();
        resolve(chunk.toString());
      }),
    );
    req.on("error", reject);
    req.end();
  });
  const { version } = JSON.parse(hello.match(/^event: hello\ndata: (.*)$/m)[1]);
  assert.match(version, /^[0-9a-f]{12}$/);
  assert.ok(served.body.includes(`"${version}"`));
});

test("a reloaded page gets each note's elements, replies and answers back", async () => {
  const sent = await call("/feedback", {
    method: "POST",
    headers: pageHeaders(),
    body: { comment: "Two of these", url: "http://localhost:3000/p", elements: [{ selector: "#a" }, { selector: "#b" }] },
  });
  const { id } = JSON.parse(sent.body);
  await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id, message: "Done" } });
  await call("/answer", { method: "POST", headers: pageHeaders(), body: { id, kind: "not-quite", text: "Only one moved" } });
  const listed = JSON.parse((await call(`/notes?t=${running.token}`, { headers: { origin: "http://localhost:3000" } })).body);
  const mine = listed.find((note) => note.id === id);
  assert.deepEqual(mine.selectors, ["#a", "#b"]);
  assert.equal(mine.replies.at(-1).kind, "done");
  assert.deepEqual(mine.answers.map((answer) => [answer.kind, answer.text]), [["not-quite", "Only one moved"]]);
  assert.ok(!listed.some((entry) => entry.note), "answers are not listed as notes");
});

// The smallest PNG there is: one transparent pixel.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const shotHeaders = (type = "image/png") => ({ origin: "http://localhost:3000", "content-type": type, "x-localpin-token": running.token });

test("a screenshot from the page is kept beside the notes, and its note names the file for the agent", async () => {
  const taken = await call("/shot", { method: "POST", headers: shotHeaders(), body: PNG });
  assert.equal(taken.status, 201);
  const { shot } = JSON.parse(taken.body);
  assert.match(shot, /^[0-9a-f]{16}\.png$/);
  assert.ok(existsSync(join(running.store.shots, shot)));
  const sent = await call("/feedback", {
    method: "POST",
    headers: pageHeaders(),
    body: { ...note, area: { x: 10, y: 20, width: 300, height: 120 }, shot: { file: shot, width: 600, height: 240 } },
  });
  const { id } = JSON.parse(sent.body);
  const saved = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).find((entry) => entry.id === id);
  assert.deepEqual(saved.shot, { path: join(running.store.shots, shot), width: 600, height: 240 });
  assert.match(lineFor(saved), new RegExp(`· screenshot: ${join(running.store.shots, shot).replace(/[.]/g, "\\.")} \\(600 × 240\\)$`));
});

test("a screenshot is only an image, from a page with the token, and not too large", async () => {
  const send = (headers, body = PNG) => call("/shot", { method: "POST", headers, body });
  assert.equal((await send({ ...shotHeaders(), "x-localpin-token": "nope" })).status, 403);
  // A page must say where it is; a sandboxed frame or a file, which can't, may not send one.
  assert.equal((await send({ ...shotHeaders(), origin: "null" })).status, 403);
  assert.equal((await send(shotHeaders("text/plain"), Buffer.from("hello"))).status, 415);
  // Said to be a PNG, but isn't one.
  assert.equal((await send(shotHeaders(), Buffer.from("<script>alert(1)</script>"))).status, 415);
  assert.equal((await send(shotHeaders(), Buffer.concat([PNG, Buffer.alloc(8 * 1024 * 1024)]))).status, 413);
});

test("a note naming a screenshot that isn't there keeps none, and can't name a file elsewhere", async () => {
  for (const file of ["0123456789abcdef.png", "../../server.json", "token"]) {
    const sent = await call("/feedback", { method: "POST", headers: pageHeaders(), body: { ...note, shot: { file, width: 1, height: 1 } } });
    assert.equal(sent.status, 201);
    const { id } = JSON.parse(sent.body);
    const saved = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).find((entry) => entry.id === id);
    assert.equal(saved.shot, undefined, file);
  }
});

/** An open page's event stream, from a page on this origin: the replies it is sent. */
async function openPage(origin, extra = {}) {
  const replies = [];
  const { req, res } = await new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port: running.port, path: `/events?t=${running.token}`, headers: { host: `localhost:${running.port}`, origin, ...extra } });
    req.on("response", (res) => resolve({ req, res }));
    req.on("error", reject);
    req.end();
  });
  res.on("data", (chunk) => {
    // The stream opens with the picker's version, which is no reply.
    for (const line of chunk.toString().split("\n")) {
      if (!line.startsWith("data:")) continue;
      const data = JSON.parse(line.slice(5));
      if (data.message !== undefined) replies.push(data);
    }
  });
  return { replies, close: () => req.destroy() };
}
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

test("a reply goes only to open pages of the site its note came from", async () => {
  const shop = await openPage("https://shop.example");
  const app = await openPage("http://localhost:3000");
  try {
    const fromShop = JSON.parse((await call("/feedback", { method: "POST", headers: { ...pageHeaders(), origin: "https://shop.example" }, body: note })).body).id;
    const fromApp = JSON.parse((await call("/feedback", { method: "POST", headers: pageHeaders(), body: note })).body).id;
    await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id: fromShop, message: "Copied the card" } });
    await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id: fromApp, message: "Made it blue" } });
    await settle();
    assert.deepEqual(shop.replies.map((reply) => reply.message), ["Copied the card"]);
    assert.deepEqual(app.replies.map((reply) => reply.message), ["Made it blue"]);
  } finally {
    shop.close();
    app.close();
  }
});

test("a reloaded page gets back only its own site's notes", async () => {
  const fromShop = JSON.parse((await call("/feedback", { method: "POST", headers: { ...pageHeaders(), origin: "https://shop.example" }, body: { ...note, comment: "Shop only" } })).body).id;
  const listed = (origin) => call(`/notes?t=${running.token}`, { headers: { origin } }).then((response) => JSON.parse(response.body).map((entry) => entry.id));
  assert.ok((await listed("https://shop.example")).includes(fromShop));
  assert.ok(!(await listed("http://localhost:3000")).includes(fromShop));
  assert.ok(!(await listed("https://other.example")).includes(fromShop));
});

test("the person can reply to any reply, or resolve the thread, and the agent hears each", async () => {
  const reply = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "reply", text: "And the Deleted tab?" } });
  assert.equal(reply.status, 201);
  const resolved = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "resolved" } });
  assert.equal(resolved.status, 201);
  // A reply needs its words; resolving needs none, as Fixed doesn't.
  assert.equal((await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "abc123", kind: "reply" } })).status, 400);
  const lines = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).slice(-2).map(lineFor);
  assert.deepEqual(lines, [
    '[localpin #abc123] replied: "And the Deleted tab?"',
    "[localpin #abc123] resolved: the person closed the thread",
  ]);
});

const EXTENSION = "chrome-extension://abcdefghijklmnopabcdefghijklmnop";
const fromExtension = (site) => ({ origin: EXTENSION, "content-type": "application/json", "x-localpin-token": running.token, ...(site ? { "x-localpin-site": site } : {}) });
const savedNote = (response) => {
  const { id } = JSON.parse(response.body);
  return readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).find((entry) => entry.id === id);
};

test("the extension, or a program here, can read the token to connect; a page can't", async () => {
  for (const headers of [{}, { origin: EXTENSION }]) {
    const paired = await call("/pair", { headers });
    assert.equal(paired.status, 200);
    const { token, version, project } = JSON.parse(paired.body);
    assert.equal(token, running.token);
    assert.match(version, /^\d+\.\d+\.\d+/);
    assert.equal(typeof project, "string");
    // No page could read the answer, even if it were sent.
    assert.equal(paired.headers["access-control-allow-origin"], undefined);
    assert.equal(paired.headers["x-content-type-options"], "nosniff");
  }
  for (const origin of ["http://localhost:3000", "https://shop.example", "null"]) {
    assert.equal((await call("/pair", { headers: { origin } })).status, 403, origin);
  }
});

test("a note through the extension is kept under the site it names, which a page can't name", async () => {
  const viaExtension = await call("/feedback", { method: "POST", headers: fromExtension("https://shop.example"), body: note });
  assert.equal(viaExtension.status, 201);
  assert.equal(savedNote(viaExtension).origin, "https://shop.example");
  // A page's site is its own origin, whatever it says.
  const page = await call("/feedback", { method: "POST", headers: { ...pageHeaders(), "x-localpin-site": "https://shop.example" }, body: note });
  assert.equal(savedNote(page).origin, "http://localhost:3000");
  // The extension has to say which site; and only an http or https one.
  assert.equal((await call("/feedback", { method: "POST", headers: fromExtension(), body: note })).status, 403);
  assert.equal((await call("/feedback", { method: "POST", headers: fromExtension("file:///etc"), body: note })).status, 403);
  assert.equal((await call("/feedback", { method: "POST", headers: fromExtension("https://shop.example/path"), body: note })).status, 403);
  const shot = await call("/shot", { method: "POST", headers: { ...fromExtension("https://shop.example"), "content-type": "image/png" }, body: PNG });
  assert.equal(shot.status, 201);
  const answer = await call("/answer", { method: "POST", headers: fromExtension("https://shop.example"), body: { id: "abc123", kind: "fixed" } });
  assert.equal(answer.status, 201);
  const preflight = await call("/feedback", { method: "OPTIONS", headers: { origin: EXTENSION } });
  assert.equal(preflight.status, 204);
  assert.match(preflight.headers["access-control-allow-headers"], /x-localpin-site/);
});

test("the extension hears every site's replies, with the note's page and words, and pages still only their own", async () => {
  const extension = await openPage(EXTENSION);
  const shop = await openPage("https://shop.example");
  try {
    const fromShop = savedNote(await call("/feedback", { method: "POST", headers: fromExtension("https://shop.example"), body: { ...note, comment: "Shop card", url: "https://shop.example/cart" } })).id;
    const fromApp = savedNote(await call("/feedback", { method: "POST", headers: pageHeaders(), body: note })).id;
    const shopReply = await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id: fromShop, message: "Copied the card" } });
    assert.deepEqual(JSON.parse(shopReply.body), { ok: true, delivered: 1, extensions: 1 });
    await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id: fromApp, message: "Made it blue", kind: "ask" } });
    await settle();
    assert.deepEqual(
      extension.replies.map((reply) => [reply.id, reply.message, reply.note.origin, reply.note.url, reply.note.comment]),
      [
        [fromShop, "Copied the card", "https://shop.example", "https://shop.example/cart", "Shop card"],
        [fromApp, "Made it blue", "http://localhost:3000", "http://localhost:3000/x", "Make this blue"],
      ],
    );
    assert.deepEqual(shop.replies.map((reply) => reply.message), ["Copied the card"]);
    assert.equal(shop.replies[0].note, undefined);
  } finally {
    extension.close();
    shop.close();
  }
  // Listening for one site, the extension hears that site only.
  const scoped = await openPage(EXTENSION, { "x-localpin-site": "https://other.example" });
  try {
    const fromShop = savedNote(await call("/feedback", { method: "POST", headers: fromExtension("https://shop.example"), body: note })).id;
    await call("/reply", { method: "POST", headers: { "x-localpin-token": running.token }, body: { id: fromShop, message: "Not for you" } });
    await settle();
    assert.deepEqual(scoped.replies, []);
  } finally {
    scoped.close();
  }
});

test("the extension gets back the notes of the site it names, or every site's with where each came from", async () => {
  const fromShop = savedNote(await call("/feedback", { method: "POST", headers: fromExtension("https://shop.example"), body: { ...note, comment: "Shop only" } })).id;
  const listed = (headers) => call("/notes", { headers: { origin: EXTENSION, "x-localpin-token": running.token, ...headers } }).then((response) => JSON.parse(response.body));
  assert.ok((await listed({ "x-localpin-site": "https://shop.example" })).some((entry) => entry.id === fromShop));
  assert.ok(!(await listed({ "x-localpin-site": "http://localhost:3000" })).some((entry) => entry.id === fromShop));
  const every = await listed({});
  assert.equal(every.find((entry) => entry.id === fromShop).origin, "https://shop.example");
  assert.ok(every.some((entry) => entry.origin === "http://localhost:3000"));
});

test("with --local-only, the extension may act only for a local site or one allowed", async () => {
  const strictDir = mkdtempSync(join(tmpdir(), "localpin-strict-"));
  const strict = await startServer({ port: 0, dir: strictDir, localOnly: true });
  const send = (site) =>
    new Promise((resolve, reject) => {
      const req = request(
        { host: "127.0.0.1", port: strict.port, path: "/feedback", method: "POST", headers: { host: `localhost:${strict.port}`, origin: EXTENSION, "x-localpin-site": site, "content-type": "application/json", "x-localpin-token": strict.token } },
        (res) => {
          res.resume();
          res.on("end", () => resolve(res.statusCode));
        },
      );
      req.on("error", reject);
      req.end(JSON.stringify(note));
    });
  try {
    assert.equal(await send("https://shop.example"), 403);
    assert.equal(await send("http://localhost:5173"), 201);
  } finally {
    await strict.stop();
    rmSync(strictDir, { recursive: true, force: true });
  }
});

/** What Observe sends: the Save button that jumps, and whose save fails, as on the design canvas. */
const observation = (frames) => ({
  mode: "person",
  target: "SaveButton button “Save”, 80 × 36 at 816, 360",
  duration: 8.2,
  stopped: "the person stopped it",
  counts: { changes: 12, requests: 2, failed: 2, errors: 2, you: 3 },
  events: [
    { t: 0, kind: "start", text: "SaveButton button “Save”, 80 × 36 at 816, 360" },
    { t: 1.21, kind: "you", text: "clicked “Save”" },
    { t: 1.22, kind: "text", text: "“Save” → “Saving…”" },
    { t: 1.22, kind: "request", text: "POST /api/settings → 500 in 340 ms", method: "POST", url: "/api/settings", status: 500, ms: 340 },
    { t: 8.2, kind: "stop", text: "the person stopped it", reason: "person" },
  ],
  rows: [
    { t: 0, kind: "start", text: "SaveButton button “Save”, 80 × 36 at 816, 360" },
    { t: 1.21, kind: "you", text: "clicked “Save”" },
    { t: 6.11, kind: "again", text: "the same as at +1.22: 6 changes, POST → 500 and the TypeError" },
    { t: 8.2, kind: "stop", text: "the person stopped it", reason: "person" },
  ],
  ...(frames ? { frames: { file: frames, at: [0, 1.22, 1.56, 6.11] } } : {}),
});

test("a note can carry what Observe saw: its timeline and frames kept by the note's id, both named in its line", async () => {
  const { shot } = JSON.parse((await call("/shot", { method: "POST", headers: shotHeaders(), body: PNG })).body);
  const sent = await call("/feedback", { method: "POST", headers: pageHeaders(), body: { ...note, observation: observation(shot) } });
  assert.equal(sent.status, 201);
  const saved = savedNote(sent);
  const timeline = join(running.store.observations, `${saved.id}.json`);
  const frames = join(running.store.shots, `${saved.id}-frames.png`);
  assert.deepEqual(saved.observation, { id: saved.id, path: timeline, duration: 8.2, counts: { changes: 12, requests: 2, failed: 2, errors: 2, you: 3 }, frames });
  assert.ok(existsSync(frames));
  assert.ok(!existsSync(join(running.store.shots, shot)));
  const kept = JSON.parse(readFileSync(timeline, "utf8"));
  assert.equal(kept.note, saved.id);
  assert.equal(kept.url, note.url);
  assert.deepEqual(kept.frames, { path: frames, at: [0, 1.22, 1.56, 6.11] });
  assert.equal(kept.events[3].status, 500);
  assert.ok(
    lineFor(saved).includes(
      ` at http://localhost:3000/x · observed 8.2 s: 12 changes, 2 requests (2 failed), 2 errors · timeline: ${timeline} · frames: ${frames} · selector: form > button`,
    ),
  );
  assert.deepEqual(timelineLines(kept), [
    '+0.00  start    SaveButton button "Save", 80 × 36 at 816, 360',
    '+1.21  you      clicked "Save"',
    "+6.11  again    the same as at +1.22: 6 changes, POST → 500 and the TypeError",
    "+8.20  stop     the person stopped it",
  ]);
});

test("an observation keeps only what it may carry, and its frames only from a picture uploaded here", () => {
  const cleaned = cleanObservation({
    ...observation("../../etc/passwd"),
    events: [...Array(700)].map((_, i) => ({ t: i, kind: i % 2 ? "text" : "nonsense", text: "x".repeat(900), extra: "dropped" })),
  });
  assert.equal(cleaned.frames, undefined);
  assert.equal(cleaned.events.length, 300);
  assert.equal(cleaned.events[0].text.length, 400);
  assert.equal(cleaned.events[0].extra, undefined);
  assert.equal(cleanObservation({ counts: {} }), undefined);
});

test("the agent can ask to watch, for up to a minute, and hears what was watched, or not now", async () => {
  const sent = await call("/feedback", { method: "POST", headers: pageHeaders(), body: note });
  const { id } = JSON.parse(sent.body);
  const asked = await call("/reply", {
    method: "POST",
    headers: { "x-localpin-token": running.token },
    body: { id, message: "May I watch Save while you try it?", kind: "watch", watch: { instruction: "Click Save, then change the name and click it again.", seconds: 600 } },
  });
  assert.equal(asked.status, 201);
  const notes = JSON.parse((await call(`/notes?t=${running.token}`, { headers: { origin: "http://localhost:3000" } })).body);
  const reply = notes.find((each) => each.id === id).replies.at(-1);
  assert.equal(reply.kind, "watch");
  assert.deepEqual(reply.watch, { instruction: "Click Save, then change the name and click it again.", seconds: 60 });

  const { shot } = JSON.parse((await call("/shot", { method: "POST", headers: shotHeaders(), body: PNG })).body);
  const watched = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id, kind: "observed", observation: { ...observation(shot), mode: "agent", duration: 12.4, counts: { changes: 5, requests: 1, failed: 0, errors: 0, you: 2 } } } });
  assert.equal(watched.status, 201);
  const declined = await call("/answer", { method: "POST", headers: pageHeaders(), body: { id, kind: "declined" } });
  assert.equal(declined.status, 201);
  // Only a note there is can be watched.
  assert.equal((await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "../x", kind: "observed", observation: observation() } })).status, 400);
  assert.equal((await call("/answer", { method: "POST", headers: pageHeaders(), body: { id: "fff000", kind: "observed", observation: observation() } })).status, 400);
  const lines = readFileSync(running.store.inbox, "utf8").trim().split("\n").map((line) => JSON.parse(line)).slice(-2).map(lineFor);
  const timeline = join(running.store.observations, `${id}-2.json`);
  assert.deepEqual(lines, [
    `[localpin #${id}] watched 12.4 s: 5 changes, 1 request, no errors · timeline: ${timeline} · frames: ${join(running.store.shots, `${id}-2-frames.png`)}`,
    `[localpin #${id}] not now: the person didn't start watching`,
  ]);
  assert.equal(JSON.parse(readFileSync(timeline, "utf8")).mode, "agent");
});
