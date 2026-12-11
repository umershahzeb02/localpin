import { MARK } from "./mark.js";

const $ = (id) => document.getElementById(id);
const ask = (message) => chrome.runtime.sendMessage(message);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);
const SVG_NS = "http://www.w3.org/2000/svg";

function mark(size) {
  const svg = document.createElementNS(SVG_NS, "svg");
  for (const [key, value] of Object.entries({ "aria-hidden": "true", width: size, height: size, viewBox: "0 0 200 200", fill: "currentColor", "fill-rule": "evenodd" }))
    svg.setAttribute(key, String(value));
  for (const d of MARK) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.append(path);
  }
  return svg;
}
$("mark").append(mark(20));

function siteOf(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.origin : undefined;
  } catch {
    return undefined;
  }
}

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const site = siteOf(tab?.url);

const ago = (at) => {
  const minutes = Math.floor((Date.now() - Date.parse(at)) / 60_000);
  if (!Number.isFinite(minutes) || minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h`;
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

function showStatus(state, text) {
  $("status").dataset.state = state;
  $("status-text").textContent = text;
}

function showReplies(unread) {
  $("replies").hidden = unread.length === 0;
  $("list").replaceChildren(
    ...unread.map((item) =>
      el(
        "li",
        {},
        el(
          "button",
          { type: "button", class: "reply", onclick: () => ask({ type: "open", key: item.key }).then(() => window.close()) },
          el("span", { class: `head${item.kind === "ask" || item.kind === "watch" ? " ask" : ""}` }, el("span", { text: item.kind === "ask" || item.kind === "watch" ? "Question" : "Done" }), el("span", { class: "when", text: ago(item.at) })),
          el("span", { class: "msg", text: item.message }),
          ...(item.comment ? [el("span", { class: "about", text: `On "${item.comment}"` })] : []),
        ),
      ),
    ),
  );
}

async function refresh() {
  const status = await ask({ type: "status" });
  $("where").textContent = status.server.replace(/^https?:\/\//, "");
  $("server").value = status.server;
  showReplies(status.unread ?? []);
  if (status.error) {
    showStatus("off", status.error === "too-old" ? "Needs an update" : "Not running");
    $("ready").hidden = true;
    $("offline").hidden = false;
    const old = status.error === "too-old";
    $("offline-title").textContent = old ? "This localpin is too old for the extension" : "localpin isn't running";
    $("offline-text").textContent = old ? "Update it in your project, then try again." : "Start it in your project, then try again.";
    $("offline-command").firstElementChild.textContent = old ? "npx localpin@latest" : "npx localpin";
    return;
  }
  showStatus("on", status.project ? `Connected · ${status.project}` : "Connected");
  $("offline").hidden = true;
  $("ready").hidden = false;
  $("pick").disabled = !site;
  $("cannot").hidden = Boolean(site);
  $("auto-row").hidden = !site;
  if (site) {
    $("site").textContent = new URL(site).host;
    $("auto").setAttribute("aria-checked", String(status.auto.includes(site)));
  }
}

const [command] = (await chrome.commands.getAll()).filter((each) => each.name === "toggle-picker");
if (command?.shortcut) {
  $("keys").textContent = command.shortcut;
  $("keys").hidden = false;
}

$("pick").addEventListener("click", async () => {
  const answer = await ask({ type: "pick", tabId: tab.id });
  if (!answer?.error) {
    window.close();
    return;
  }
  // Chrome keeps extensions off some pages, such as its web store.
  $("cannot").textContent = "Chrome doesn't let localpin run on this page.";
  $("cannot").hidden = false;
});

$("auto").addEventListener("click", async () => {
  const toggle = $("auto");
  const on = toggle.getAttribute("aria-checked") !== "true";
  const { protocol, hostname } = new URL(site);
  // Asking for the site has to come straight from the click, before anything else is awaited.
  if (on && !LOCAL_HOSTS.has(hostname) && !(await chrome.permissions.request({ origins: [`${protocol}//${hostname}/*`] }))) return;
  toggle.disabled = true;
  const answer = await ask({ type: "auto", site, on, tabId: tab.id });
  toggle.disabled = false;
  if (!answer?.error) toggle.setAttribute("aria-checked", String(answer.auto));
});

$("retry").addEventListener("click", () => void refresh());

$("change").addEventListener("click", () => {
  $("server-form").hidden = !$("server-form").hidden;
  if (!$("server-form").hidden) $("server").select();
});

$("server-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  await ask({ type: "connect", server: $("server").value });
  $("server-form").hidden = true;
  await refresh();
});

await refresh();
