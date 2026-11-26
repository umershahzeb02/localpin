import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { lineFor } from "../src/format.js";
import { cleanNote, isLocalOrigin, startServer } from "../src/server.js";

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
    if (body !== undefined) req.write(typeof body === "string" ? body : JSON.stringify(body));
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

test("a note from another website, or without the token, is refused", async () => {
  const fromSite = await call("/feedback", {
    method: "POST",
    headers: { origin: "https://evil.example", "x-localpin-token": running.token },
    body: note,
  });
  assert.equal(fromSite.status, 403);
  const noToken = await call("/feedback", { method: "POST", headers: { origin: "http://localhost:3000" }, body: note });
  assert.equal(noToken.status, 403);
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
