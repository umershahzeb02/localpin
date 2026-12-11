// localpin's extension. It connects itself to the localpin running in your project, puts the picker
// on a page when you ask (or on the sites you choose, every time), and carries notes, screenshots
// and replies between them. The token stays here, where no page's scripts can read it.

const DEFAULT_SERVER = "http://localhost:3999";
const ACCENT = "#1b7fc4";
/** What a page's picker may post: notes and the person's answers. Replies come from the agent. */
const PAGE_POSTS = new Set(["/feedback", "/answer"]);
/** Hosts the extension may always reach, so localpin itself and apps on this machine need no asking. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

const local = chrome.storage.local;
const session = chrome.storage.session;

// ---- What went wrong, said for the picker's "Not sent" and the popup --------------------------

const FAILURES = {
  "not-running": "localpin isn't running",
  "too-old": "this localpin is too old for the extension; run npx localpin@latest",
  refused: "localpin refused the extension",
  "not-a-page": "localpin runs only on web pages",
  "not-allowed": "not something a page may send",
  "not-in-view": "the tab has to be in view to take its picture",
  "no-access": "the extension may take this tab only after its icon or shortcut is used on it",
};

function failure(code, detail) {
  const error = new Error(FAILURES[code] ?? detail ?? code);
  error.code = code;
  return error;
}

/** An http or https page's origin, or nothing. */
function siteOf(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.origin : undefined;
  } catch {
    return undefined;
  }
}

// ---- Settings: the server, its token, and since when replies count ---------------------------

async function settings() {
  const { server = DEFAULT_SERVER, token, project, version, since } = await local.get(["server", "token", "project", "version", "since"]);
  return { server, token, project, version, since };
}

/** Storage changes made one after another, so two replies arriving together can't undo each other. */
let queue = Promise.resolve();
const serial = (work) => {
  const done = queue.then(work);
  queue = done.catch(() => {});
  return done;
};

/**
 * Connects to the localpin at `server`, which gives its token only to the extension or a program on
 * this machine. Another project's localpin, with another token, starts the replies afresh.
 */
async function pair(server) {
  let response;
  try {
    response = await fetch(`${server}/pair`, { cache: "no-store" });
  } catch {
    return { error: "not-running" };
  }
  if (response.status === 404) return { error: "too-old" };
  if (!response.ok) return { error: "refused" };
  const { token, version, project } = await response.json();
  const known = await settings();
  const fresh = token !== known.token || server !== known.server;
  await local.set({ server, token, version, project, ...(fresh || !known.since ? { since: new Date().toISOString() } : {}) });
  if (fresh) {
    await serial(() => session.set({ unread: {} }));
    await badge();
    restartStream();
  }
  return { ok: true, version, project };
}

/** A request to localpin for a page on `site`, connecting first, and again if localpin restarted with another token. */
async function call(path, { method = "GET", body, type, site } = {}, again = true) {
  let { server, token } = await settings();
  if (!token) {
    const paired = await pair(server);
    if (paired.error) throw failure(paired.error);
    ({ server, token } = await settings());
  }
  let response;
  try {
    response = await fetch(`${server}${path}`, {
      method,
      cache: "no-store",
      headers: { "x-localpin-token": token, ...(site ? { "x-localpin-site": site } : {}), ...(type ? { "content-type": type } : {}) },
      body,
    });
  } catch {
    throw failure("not-running");
  }
  if (response.status === 403 && again) {
    const paired = await pair(server);
    if (!paired.error) return call(path, { method, body, type, site }, false);
  }
  if (!response.ok) throw failure(String(response.status), `localpin answered ${response.status}`);
  return response.json();
}

function bytesOf(base64) {
  const text = atob(base64);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i);
  return bytes;
}

// ---- Putting the picker on a page -------------------------------------------------------------

/**
 * Puts localpin on the tab, or picks with the one already there. A picker the page loaded itself,
 * from the bookmark or a script tag, is the one used.
 */
async function showPicker(tabId, { pick }) {
  const target = { tabId };
  const [{ result: ours } = {}] = await chrome.scripting.executeScript({ target, func: () => Boolean(window.__localpin) });
  if (!ours) {
    const [{ result: pages } = {}] = await chrome.scripting.executeScript({
      target,
      world: "MAIN",
      args: [pick],
      func: (start) => {
        if (!window.__localpin) return false;
        if (start) window.__localpin.toggle();
        return true;
      },
    });
    if (pages) return;
    await chrome.scripting.executeScript({ target, files: ["bridge.js", "picker.js"] });
  }
  if (pick) await chrome.scripting.executeScript({ target, func: () => window.__localpin?.toggle() });
}

const autoId = (site) => `auto ${site}`;
/** What the extension asks for to run on a site every time: the site's host, on any port. */
const hostPattern = (site) => {
  const { protocol, hostname } = new URL(site);
  return `${protocol}//${hostname}/*`;
};

async function autoSites() {
  const scripts = await chrome.scripting.getRegisteredContentScripts();
  return scripts.filter((script) => script.id.startsWith("auto ")).map((script) => script.id.slice(5));
}

/**
 * Starts localpin on `site` every time a page of it loads, or stops. The popup has asked for the
 * site already, since only it may; localhost needs no asking.
 */
async function setAuto(site, on, tabId) {
  const id = autoId(site);
  const registered = (await autoSites()).includes(site);
  if (on && !registered) {
    await chrome.scripting.registerContentScripts([
      { id, matches: [`${site}/*`], js: ["bridge.js", "picker.js"], runAt: "document_idle", persistAcrossSessions: true },
    ]);
    if (tabId) await showPicker(tabId, { pick: false }).catch(() => {});
  }
  if (!on && registered) {
    await chrome.scripting.unregisterContentScripts({ ids: [id] });
    const { hostname } = new URL(site);
    const others = (await autoSites()).some((other) => new URL(other).hostname === hostname);
    if (!LOCAL_HOSTS.has(hostname) && !others) await chrome.permissions.remove({ origins: [hostPattern(site)] }).catch(() => {});
  }
  return { auto: (await autoSites()).includes(site) };
}

// ---- Pages with localpin open ------------------------------------------------------------------

/** Each page with localpin open: its tab, site and address when it connected. */
const pages = new Map();

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== "localpin" || !port.sender?.tab) return;
  pages.set(port, { tabId: port.sender.tab.id, windowId: port.sender.tab.windowId, site: siteOf(port.sender.url), url: port.sender.url });
  // Its pings are what keep the extension awake while the page is open.
  port.onMessage.addListener(() => {});
  port.onDisconnect.addListener(() => pages.delete(port));
  void openStream();
});

/** The tab the person is looking at: the active tab of a focused browser window. */
async function tabInView() {
  try {
    const window = await chrome.windows.getLastFocused();
    if (!window.focused) return undefined;
    const [tab] = await chrome.tabs.query({ active: true, windowId: window.id });
    return tab?.id;
  } catch {
    return undefined;
  }
}

async function captureTab(tab) {
  const [active] = await chrome.tabs.query({ active: true, windowId: tab.windowId });
  if (active?.id !== tab.id) throw failure("not-in-view");
  try {
    return await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
  } catch (error) {
    // Without access to every site, Chrome lets an extension take a tab only once you have used its
    // icon or shortcut there; the picker then asks the browser to share the tab instead.
    throw /permission/i.test(error?.message ?? "") ? failure("no-access") : failure("capture", error?.message);
  }
}

// ---- Replies: the stream from localpin, the badge and notifications --------------------------

let stream;
let retries = 0;

/**
 * Listens to localpin for every site's replies, and keeps listening: after a break it connects
 * again, and on connecting picks up any reply that came while it wasn't.
 */
async function openStream() {
  if (stream) return;
  const { server, token } = await settings();
  if (!token || stream) return;
  const controller = new AbortController();
  stream = controller;
  try {
    const response = await fetch(`${server}/events`, {
      headers: { "x-localpin-token": token, accept: "text/event-stream" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (response.status === 403) await pair(server);
    if (!response.ok || !response.body) throw new Error(String(response.status));
    retries = 0;
    void catchUp();
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      for (let end = buffer.indexOf("\n\n"); end >= 0; end = buffer.indexOf("\n\n")) {
        const block = buffer.slice(0, end).split("\n");
        buffer = buffer.slice(end + 2);
        // Only unnamed events are replies; `hello` and the pings aren't.
        if (block.some((line) => line.startsWith("event:"))) continue;
        const data = block.filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
        if (!data) continue;
        try {
          await received(JSON.parse(data));
        } catch {
          // Not a reply.
        }
      }
    }
  } catch {
    // Not running, or the stream broke: try again below.
  } finally {
    if (stream === controller) stream = undefined;
    if (!controller.signal.aborted) {
      retries = Math.min(retries + 1, 5);
      setTimeout(openStream, [1, 2, 5, 10, 20, 30][retries] * 1000);
    }
  }
}

function restartStream() {
  stream?.abort();
  stream = undefined;
  void openStream();
}

/** Replies that came while the extension slept: every site's notes, and their replies. */
async function catchUp() {
  let notes;
  try {
    notes = await call("/notes");
  } catch {
    return;
  }
  for (const note of notes) {
    for (const reply of note.replies ?? []) await received({ ...reply, note: { origin: note.origin, url: note.url, comment: note.comment } });
  }
}

const keyOf = (reply) => `${reply.id}@${reply.at}`;

/**
 * A reply goes to the pages of its note's site. One that wants the person, work done or a question,
 * and isn't shown in the tab they are looking at, waits on the icon and in a notification.
 */
function received(reply) {
  return serial(async () => {
    if (!reply?.id || !reply.at) return;
    const key = keyOf(reply);
    const { since, handled = [] } = await local.get(["since", "handled"]);
    if ((since && reply.at < since) || handled.includes(key)) return;
    await local.set({ handled: [...handled, key].slice(-500) });
    const note = reply.note ?? {};
    const site = note.origin;
    const targets = [...new Set([...pages.values()].filter((page) => !site || page.site === site).map((page) => page.tabId))];
    const answers = await Promise.all(
      targets.map((tabId) =>
        chrome.tabs
          .sendMessage(tabId, { type: "reply", reply })
          .then((answer) => (answer?.shown ? tabId : undefined))
          .catch(() => undefined),
      ),
    );
    const kind = reply.kind ?? (reply.done === false ? "update" : "done");
    if (kind === "update") return;
    const looking = await tabInView();
    if (looking !== undefined && answers.includes(looking)) return;
    const { unread = {} } = await session.get("unread");
    unread[key] = { key, id: reply.id, kind, message: reply.message, at: reply.at, site, url: note.url, comment: note.comment };
    await session.set({ unread });
    await badge();
    notify(unread[key]);
  });
}

function notify(item) {
  const about = item.comment ? `On "${item.comment.length > 60 ? `${item.comment.slice(0, 59)}…` : item.comment}"` : (item.site ?? "");
  chrome.notifications.create(item.key, {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/128.png"),
    title: item.kind === "ask" || item.kind === "watch" ? "The agent has a question" : "The agent replied",
    message: item.message,
    contextMessage: about,
    priority: 1,
  });
}

function seen(key) {
  return serial(async () => {
    const { unread = {} } = await session.get("unread");
    if (!(key in unread)) return;
    delete unread[key];
    await session.set({ unread });
    chrome.notifications.clear(key);
    await badge();
  });
}

async function badge() {
  const { unread = {} } = await session.get("unread");
  const count = Object.keys(unread).length;
  await chrome.action.setBadgeBackgroundColor({ color: ACCENT });
  await chrome.action.setBadgeTextColor?.({ color: "#ffffff" });
  await chrome.action.setBadgeText({ text: count ? String(count) : "" });
}

/**
 * Takes the person to a reply: the tab with its note's page if one is open, else the page in a new
 * tab, with localpin on it where the extension may run, and the note's card open.
 */
async function openReply(key) {
  const { unread = {} } = await session.get("unread");
  const item = unread[key];
  chrome.notifications.clear(key);
  if (!item) return;
  const path = (url) => {
    try {
      return new URL(url).pathname;
    } catch {
      return undefined;
    }
  };
  const open = [...pages.values()].filter((page) => page.site === item.site);
  const page = open.find((each) => path(each.url) === path(item.url)) ?? open[0];
  if (page) {
    await chrome.tabs.update(page.tabId, { active: true });
    await chrome.windows.update(page.windowId, { focused: true });
    await chrome.tabs.sendMessage(page.tabId, { type: "open", id: item.id }).catch(() => {});
    await seen(key);
    return;
  }
  if (!item.url) return;
  const tab = await chrome.tabs.create({ url: item.url });
  const loaded = (tabId, change) => {
    if (tabId !== tab.id || change.status !== "complete") return;
    chrome.tabs.onUpdated.removeListener(loaded);
    showPicker(tab.id, { pick: false }).catch(() => {});
  };
  chrome.tabs.onUpdated.addListener(loaded);
  await seen(key);
}

chrome.notifications.onClicked.addListener((key) => void openReply(key));

// ---- Messages from pages and the popup ---------------------------------------------------------

async function fromPage(message, sender) {
  const tab = sender.tab;
  const site = siteOf(sender.url);
  if (!tab || !site) throw failure("not-a-page");
  if (message.type === "post") {
    if (!PAGE_POSTS.has(message.path)) throw failure("not-allowed");
    return { json: await call(message.path, { method: "POST", body: JSON.stringify(message.body), type: "application/json", site }) };
  }
  if (message.type === "shot") return { json: await call("/shot", { method: "POST", body: bytesOf(message.data), type: message.mime, site }) };
  if (message.type === "notes") return { json: await call("/notes", { site }) };
  if (message.type === "capture") return { dataUrl: await captureTab(tab) };
  if (message.type === "hook") {
    // The hook goes into the page's own world, beside the page's scripts: it reads React's names for
    // the picker, and while Observe runs, the page's requests and errors.
    await chrome.scripting.executeScript({ target: { tabId: tab.id, frameIds: [sender.frameId ?? 0] }, world: "MAIN", files: ["hook.js"] });
    return { ok: true };
  }
  if (message.type === "seen") {
    await seen(`${message.id}@${message.at}`);
    return { ok: true };
  }
  throw failure("not-allowed");
}

async function fromPopup(message) {
  if (message.type === "status") {
    const { server } = await settings();
    const paired = await pair(server);
    if (!paired.error) void openStream();
    const { project, version } = await settings();
    const { unread = {} } = await session.get("unread");
    return {
      server,
      project,
      version,
      error: paired.error,
      unread: Object.values(unread).sort((a, b) => String(b.at).localeCompare(String(a.at))),
      auto: await autoSites(),
    };
  }
  if (message.type === "connect") {
    const server = String(message.server ?? "").trim().replace(/\/+$/, "") || DEFAULT_SERVER;
    // Kept even if it isn't running yet, so the extension connects once it starts.
    await local.set({ server });
    return pair(server);
  }
  if (message.type === "pick") {
    await showPicker(message.tabId, { pick: true });
    return { ok: true };
  }
  if (message.type === "auto") return setAuto(message.site, Boolean(message.on), message.tabId);
  if (message.type === "open") {
    await openReply(message.key);
    return { ok: true };
  }
  throw failure("not-allowed");
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  const popup = sender.url?.startsWith(chrome.runtime.getURL("popup.html"));
  (popup ? fromPopup(message) : fromPage(message, sender)).then(respond, (error) => respond({ error: error.message, code: error.code }));
  return true;
});

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-picker" && tab?.id !== undefined) void showPicker(tab.id, { pick: true }).catch(() => {});
});

// ---- Waking up ---------------------------------------------------------------------------------

// The browser stops the extension when it's idle; this brings it back to listen for replies.
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "listen") void openStream();
});

async function wake() {
  if (!(await chrome.alarms.get("listen"))) await chrome.alarms.create("listen", { periodInMinutes: 0.5 });
  const { server, token } = await settings();
  if (!token) await pair(server);
  await badge();
  void openStream();
}

void wake();
