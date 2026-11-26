// localpin picker: point at an element, leave a note, and it goes to the local localpin server.
// The server fills in its own address and this run's token when it serves the file.
(() => {
  if (window.__localpin) {
    window.__localpin.toggle();
    return;
  }
  const SERVER = "__LOCALPIN_SERVER__";
  const TOKEN = "__LOCALPIN_TOKEN__";

  // Everything lives in a shadow root, so the app's styles can't touch it and it can't touch them.
  const host = document.createElement("localpin-root");
  host.style.cssText = "all: initial; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
<style>
  :host { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; --bg: #ffffff; --fg: #14171a; --muted: #5b6670; --line: #dfe4e8; --accent: #1b7fc4; --accent-fg: #ffffff; --ok: #1f8a52; }
  @media (prefers-color-scheme: dark) { :host { --bg: #1a1e22; --fg: #eef1f4; --muted: #a3adb7; --line: #323940; --accent: #5fb4ec; --accent-fg: #0d1a24; --ok: #5cc98e; } }
  * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  button { font: inherit; cursor: pointer; }
  .fab { pointer-events: auto; position: fixed; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border: 0; border-radius: 9999px; background: var(--fg); color: var(--bg); font-size: 13px; font-weight: 600; box-shadow: 0 6px 20px rgb(0 0 0 / 22%); }
  .fab[aria-pressed="true"] { background: var(--accent); color: var(--accent-fg); }
  .fab:focus-visible, .pop button:focus-visible, .pop textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .hl { position: fixed; border-radius: 4px; outline: 2px solid var(--accent); background: rgb(27 127 196 / 10%); transition: all 60ms ease-out; }
  .tag { position: fixed; max-width: 360px; padding: 3px 8px; border-radius: 6px; background: var(--accent); color: var(--accent-fg); font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pop { pointer-events: auto; position: fixed; width: 320px; display: grid; gap: 8px; padding: 12px; border-radius: 12px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 16px 40px rgb(0 0 0 / 22%); }
  .target { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .target b { color: var(--fg); font-weight: 600; }
  textarea { width: 100%; min-height: 76px; resize: vertical; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: transparent; color: var(--fg); font-size: 14px; line-height: 1.45; }
  .row { display: flex; align-items: center; gap: 8px; }
  .hint { flex: 1; font-size: 12px; color: var(--muted); }
  .cancel { height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: transparent; color: var(--fg); font-size: 13px; }
  .send { height: 30px; padding: 0 14px; border: 0; border-radius: 8px; background: var(--accent); color: var(--accent-fg); font-size: 13px; font-weight: 600; }
  .send:disabled { opacity: 0.5; cursor: default; }
  .pin { pointer-events: auto; position: fixed; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 6px; border: 2px solid var(--bg); border-radius: 9999px; background: var(--accent); color: var(--accent-fg); font-size: 11px; font-weight: 700; box-shadow: 0 2px 8px rgb(0 0 0 / 25%); }
  .pin.done { background: var(--ok); }
  .toasts { position: fixed; right: 16px; bottom: 64px; display: grid; gap: 8px; justify-items: end; }
  .toast { pointer-events: auto; max-width: 360px; padding: 10px 12px; border-radius: 10px; background: var(--bg); color: var(--fg); font-size: 13px; line-height: 1.45; box-shadow: 0 0 0 1px var(--line), 0 10px 30px rgb(0 0 0 / 20%); }
  .toast b { font-weight: 600; }
  [hidden] { display: none !important; }
</style>
<button class="fab" type="button" aria-pressed="false" title="Pick an element to comment on (Alt+Shift+F)">Feedback</button>
<div class="hl" hidden></div>
<div class="tag" hidden></div>
<form class="pop" hidden>
  <div class="target"></div>
  <textarea aria-label="Your note" placeholder="What should change here?"></textarea>
  <div class="row">
    <span class="hint">Ctrl+Enter to send</span>
    <button class="cancel" type="button">Cancel</button>
    <button class="send" type="submit">Send</button>
  </div>
</form>
<div class="pins"></div>
<div class="toasts" role="status" aria-live="polite"></div>`;
  document.documentElement.appendChild(host);

  const $ = (selector) => root.querySelector(selector);
  const fab = $(".fab");
  const hl = $(".hl");
  const tag = $(".tag");
  const pop = $(".pop");
  const targetLine = $(".target");
  const note = $("textarea");
  const sendButton = $(".send");
  const pinsLayer = $(".pins");
  const toasts = $(".toasts");

  let picking = false;
  let hovered = null;
  let chosen = null;
  const pins = new Map();

  // ---- What the chosen element is ------------------------------------------------------------

  const cssEscape = (value) => (window.CSS && CSS.escape ? CSS.escape(value) : value.replace(/[^\w-]/g, "\\$&"));

  function selectorOf(el) {
    const parts = [];
    for (let node = el; node && node.nodeType === 1 && node !== document.body && parts.length < 7; node = node.parentElement) {
      if (node.id && document.querySelectorAll(`#${cssEscape(node.id)}`).length === 1) {
        parts.unshift(`#${cssEscape(node.id)}`);
        break;
      }
      let part = node.localName;
      for (const attr of ["data-testid", "data-slot", "aria-label", "name"]) {
        const value = node.getAttribute(attr);
        if (value && value.length < 60) {
          part += `[${attr}="${value.replace(/"/g, '\\"')}"]`;
          break;
        }
      }
      const parent = node.parentElement;
      if (parent) {
        const same = Array.from(parent.children).filter((child) => child.localName === node.localName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(node) + 1})`;
      }
      parts.unshift(part);
    }
    return parts.join(" > ");
  }

  // Framework layers (routers, providers, boundaries) say nothing about where in the app it is.
  const FRAMEWORK = /^(LayoutRouterContext|SegmentViewNode|ClientPageRoot|ClientSegmentRoot|InnerLayoutRouter|OuterLayoutRouter|RenderFromTemplateContext|ScrollAndFocusHandler|InnerScrollAndFocusHandler|LoadingBoundary|HotReload|AppRouter|Router|ServerRoot|Root|AppContainer|ReactDevOverlay|DevRootHTTPAccessFallbackBoundary)$|(Provider|Context|Boundary|Consumer|Handler|HandlerNew|Router)$/;

  // React keeps each element's fiber on the DOM node in development; its owners name the components.
  function reactOf(el) {
    for (let node = el; node; node = node.parentElement) {
      const key = Object.keys(node).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
      if (!key) continue;
      const names = [];
      let source;
      for (let fiber = node[key]; fiber && names.length < 8; fiber = fiber.return) {
        const type = fiber.type;
        if (!type || typeof type === "string") continue;
        const name =
          type.displayName || type.name || type.render?.displayName || type.render?.name || type.type?.displayName || type.type?.name;
        if (name && name.length > 2 && !/^(Anonymous|Fragment|Suspense)$/.test(name) && !FRAMEWORK.test(name) && names[names.length - 1] !== name)
          names.push(name);
        if (!source && fiber._debugSource) source = `${fiber._debugSource.fileName}:${fiber._debugSource.lineNumber}`;
      }
      return { components: names.reverse(), source };
    }
    return { components: [], source: undefined };
  }

  function describe(el) {
    const rect = el.getBoundingClientRect();
    const react = reactOf(el);
    const text = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    return {
      selector: selectorOf(el),
      tag: el.localName,
      text: text.slice(0, 300),
      label:
        el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("alt") || el.getAttribute("placeholder") || undefined,
      role: el.getAttribute("role") || undefined,
      components: react.components,
      source: react.source,
      html: el.outerHTML.replace(/\s+/g, " ").slice(0, 800),
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
    };
  }

  const shortName = (el) => {
    const react = reactOf(el);
    const component = react.components[react.components.length - 1];
    const text = (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return [component, `<${el.localName}>`, text && `“${text}”`].filter(Boolean).join(" ");
  };

  // ---- Picking ---------------------------------------------------------------------------------

  const isOurs = (el) => el === host || host.contains(el);

  function show(el) {
    const rect = el.getBoundingClientRect();
    Object.assign(hl.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    hl.hidden = false;
    tag.textContent = shortName(el);
    tag.hidden = false;
    tag.style.left = `${Math.max(4, Math.min(rect.left, window.innerWidth - tag.offsetWidth - 4))}px`;
    tag.style.top = `${rect.top > 28 ? rect.top - 26 : rect.bottom + 4}px`;
  }

  function onMove(event) {
    const el = event.target;
    if (!(el instanceof Element) || isOurs(el) || el === hovered) return;
    hovered = el;
    show(el);
  }

  function swallow(event) {
    if (isOurs(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function onClick(event) {
    if (isOurs(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.target instanceof Element) choose(event.target);
  }

  function setPicking(on) {
    picking = on;
    fab.setAttribute("aria-pressed", String(on));
    fab.textContent = on ? "Click an element · Esc to stop" : "Feedback";
    const options = { capture: true };
    if (on) {
      document.addEventListener("mousemove", onMove, options);
      document.addEventListener("click", onClick, options);
      for (const type of ["mousedown", "mouseup", "pointerdown", "pointerup"]) document.addEventListener(type, swallow, options);
      document.documentElement.style.cursor = "crosshair";
    } else {
      document.removeEventListener("mousemove", onMove, options);
      document.removeEventListener("click", onClick, options);
      for (const type of ["mousedown", "mouseup", "pointerdown", "pointerup"]) document.removeEventListener(type, swallow, options);
      document.documentElement.style.cursor = "";
      if (!chosen) {
        hl.hidden = true;
        tag.hidden = true;
      }
      hovered = null;
    }
  }

  function choose(el) {
    chosen = el;
    setPicking(false);
    show(el);
    targetLine.innerHTML = "";
    const strong = document.createElement("b");
    strong.textContent = shortName(el);
    targetLine.append(strong);
    const rect = el.getBoundingClientRect();
    const width = 320;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    const below = rect.bottom + 8;
    const top = below + 170 < window.innerHeight ? below : Math.max(8, rect.top - 178);
    Object.assign(pop.style, { left: `${left}px`, top: `${top}px` });
    pop.hidden = false;
    note.value = "";
    note.focus();
  }

  function closePop() {
    pop.hidden = true;
    chosen = null;
    hl.hidden = true;
    tag.hidden = true;
  }

  // ---- Sending, pins and replies ---------------------------------------------------------------

  function toast(html, ms = 6000) {
    const item = document.createElement("div");
    item.className = "toast";
    item.append(html);
    toasts.append(item);
    setTimeout(() => item.remove(), ms);
  }

  const textNode = (parts) => {
    const span = document.createElement("span");
    for (const [bold, text] of parts) {
      const piece = document.createElement(bold ? "b" : "span");
      piece.textContent = text;
      span.append(piece);
    }
    return span;
  };

  function placePins() {
    for (const pin of pins.values()) {
      if (!pin.el.isConnected) {
        pin.node.hidden = true;
        continue;
      }
      const rect = pin.el.getBoundingClientRect();
      pin.node.hidden = false;
      pin.node.style.left = `${Math.max(2, rect.right - 12)}px`;
      pin.node.style.top = `${Math.max(2, rect.top - 10)}px`;
    }
  }
  let frame = 0;
  const schedulePins = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(placePins);
  };
  window.addEventListener("scroll", schedulePins, { capture: true, passive: true });
  window.addEventListener("resize", schedulePins);

  async function send(event) {
    event.preventDefault();
    const comment = note.value.trim();
    if (!comment || !chosen) return;
    sendButton.disabled = true;
    const el = chosen;
    try {
      const response = await fetch(`${SERVER}/feedback`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-localpin-token": TOKEN },
        body: JSON.stringify({
          comment,
          url: location.href,
          title: document.title,
          element: describe(el),
          viewport: { width: window.innerWidth, height: window.innerHeight },
        }),
      });
      if (!response.ok) throw new Error(`${response.status}`);
      const { id } = await response.json();
      const node = document.createElement("button");
      node.type = "button";
      node.className = "pin";
      node.textContent = String(pins.size + 1);
      node.title = comment;
      node.addEventListener("click", () => toast(textNode([[true, `#${id} `], [false, comment]])));
      pinsLayer.append(node);
      pins.set(id, { el, node, comment });
      placePins();
      closePop();
      toast(textNode([[true, "Sent. "], [false, "Your agent has it."]]), 3500);
    } catch (error) {
      toast(textNode([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]));
    } finally {
      sendButton.disabled = false;
    }
  }

  function listen() {
    const events = new EventSource(`${SERVER}/events?t=${TOKEN}`);
    events.onmessage = (event) => {
      let reply;
      try {
        reply = JSON.parse(event.data);
      } catch {
        return;
      }
      const pin = pins.get(reply.id);
      if (pin && reply.done) {
        pin.node.classList.add("done");
        pin.node.textContent = "✓";
      }
      toast(textNode([[true, pin ? `On “${pin.comment.length > 40 ? `${pin.comment.slice(0, 40)}…` : pin.comment}”: ` : `#${reply.id}: `], [false, reply.message]]), 10000);
    };
  }

  // ---- Wiring ------------------------------------------------------------------------------------

  fab.addEventListener("click", () => {
    if (!pop.hidden) closePop();
    setPicking(!picking);
  });
  root.querySelector(".cancel").addEventListener("click", closePop);
  pop.addEventListener("submit", send);
  note.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) send(event);
    if (event.key === "Escape") closePop();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.altKey && event.shiftKey && event.code === "KeyF") {
        event.preventDefault();
        if (!pop.hidden) closePop();
        setPicking(!picking);
      } else if (event.key === "Escape" && picking) {
        setPicking(false);
      }
    },
    true,
  );

  listen();
  window.__localpin = { toggle: () => setPicking(!picking) };
})();
