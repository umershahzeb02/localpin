// Built from src/hook.js by `npm run build:extension`. Change that file, not this one.
// localpin's hook in the page's own world, where the page's requests, errors and React's names are.
// It reads React's component names for the picker from the start. Observe arms the rest:
// while armed it wraps fetch, XMLHttpRequest and console.error, and tells the picker of each request
// and error as a `localpin:hook` event on the document; disarmed, it puts them back as they were.
// A request is told by its method, address (no query), status and time, never what it carried.
// The server puts this into the picker it serves; the extension runs it as hook.js in the page's world.
(() => {
  if (window.__localpinHook) return;
  window.__localpinHook = true;
  const now = () => performance.now();
  const tell = (event) => document.dispatchEvent(new CustomEvent("localpin:hook", { detail: JSON.stringify(event) }));
  const address = (url) => {
    try {
      const parsed = new URL(String(url), location.href);
      return (parsed.origin === location.origin ? parsed.pathname : `${parsed.origin}${parsed.pathname}`).slice(0, 300);
    } catch {
      return String(url).split(/[?#]/)[0].slice(0, 300);
    }
  };
  const said = (value) => {
    if (value instanceof Error) return `${value.name}: ${value.message}`;
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value) ?? String(value);
    } catch {
      return String(value);
    }
  };

  const originals = {};
  const wrapped = {};
  const xhrs = new WeakMap();

  wrapped.fetch = function fetch(input, init) {
    const at = now();
    const method = String(init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const url = address(input instanceof Request ? input.url : input);
    const sent = originals.fetch.apply(window, arguments);
    sent.then(
      (response) => tell({ type: "request", at, method, url, status: response.status, ms: Math.round(now() - at) }),
      () => tell({ type: "request", at, method, url, status: 0, ms: Math.round(now() - at) }),
    );
    return sent;
  };
  wrapped.open = function open(method, url) {
    xhrs.set(this, { method: String(method).toUpperCase(), url: address(url) });
    return originals.open.apply(this, arguments);
  };
  wrapped.send = function send() {
    const request = xhrs.get(this);
    if (request) {
      const at = now();
      this.addEventListener("loadend", () => tell({ type: "request", at, ...request, status: this.status, ms: Math.round(now() - at) }), { once: true });
    }
    return originals.send.apply(this, arguments);
  };
  wrapped.error = function error(...args) {
    tell({ type: "error", at: now(), text: `console.error: ${args.map(said).join(" ")}`.slice(0, 300) });
    return originals.error.apply(this, args);
  };

  const onError = (event) => {
    if (!(event instanceof ErrorEvent)) return;
    const path = event.filename ? event.filename.split(/[?#]/)[0].replace(/^[a-z-]+:\/\/[^/]*/i, "") : "";
    const file = event.filename ? `${path.split("/").pop() || path || event.filename}:${event.lineno}` : "";
    tell({ type: "error", at: now(), text: `${String(event.message).replace(/^Uncaught /, "")}${file ? `, ${file}` : ""}`.slice(0, 300) });
  };
  const onRejection = (event) => tell({ type: "error", at: now(), text: `Unhandled rejection: ${said(event.reason)}`.slice(0, 300) });

  const homes = () => ({ fetch: window, open: window.XMLHttpRequest?.prototype, send: window.XMLHttpRequest?.prototype, error: console });
  function arm() {
    for (const [name, home] of Object.entries(homes())) {
      if (!home || typeof home[name] !== "function" || home[name] === wrapped[name]) continue;
      originals[name] = home[name];
      home[name] = wrapped[name];
    }
    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onRejection);
  }
  function disarm() {
    // Put back only what is still ours: anything the page replaced since stays the page's.
    for (const [name, home] of Object.entries(homes())) if (home && home[name] === wrapped[name]) home[name] = originals[name];
    window.removeEventListener("error", onError, true);
    window.removeEventListener("unhandledrejection", onRejection);
  }
  document.addEventListener("localpin:arm", (event) => (event.detail === "on" ? arm() : disarm()));

  // React keeps each element's fiber on the DOM node in development; its owners name the components.
  // The picker asks with `localpin:react` on the element and gets the answer back at once.
  // Framework layers (routers, providers, boundaries) say nothing about where in the app it is.
  const FRAMEWORK =
    /^(LayoutRouterContext|SegmentViewNode|ClientPageRoot|ClientSegmentRoot|InnerLayoutRouter|OuterLayoutRouter|RenderFromTemplateContext|ScrollAndFocusHandler|InnerScrollAndFocusHandler|LoadingBoundary|HotReload|AppRouter|Router|ServerRoot|Root|AppContainer|ReactDevOverlay|DevRootHTTPAccessFallbackBoundary)$|(Provider|Context|Boundary|Consumer|Handler|HandlerNew|Router)$/;
  const fiberOf = (node) => {
    const key = Object.keys(node).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
    return key ? node[key] : undefined;
  };
  const nameOfType = (type) =>
    type && typeof type !== "string"
      ? type.displayName || type.name || type.render?.displayName || type.render?.name || type.type?.displayName || type.type?.name
      : undefined;
  const usable = (name) => typeof name === "string" && name.length > 2 && !/^(Anonymous|Fragment|Suspense)$/.test(name) && !FRAMEWORK.test(name);
  function reactOf(target) {
    for (let node = target; node; node = node.parentElement) {
      const start = fiberOf(node);
      if (!start) continue;
      const names = [];
      let source;
      for (let fiber = start; fiber && names.length < 8; fiber = fiber.return) {
        const name = nameOfType(fiber.type);
        if (usable(name) && names[names.length - 1] !== name) names.push(name);
        if (!source && fiber._debugSource) source = `${fiber._debugSource.fileName}:${fiber._debugSource.lineNumber}`;
      }
      return { components: names.reverse(), source };
    }
    return { components: [] };
  }
  function ownName(target) {
    for (let owner = fiberOf(target)?.return; owner && typeof owner.type !== "string"; owner = owner.return) {
      const name = nameOfType(owner.type);
      if (usable(name)) return name;
    }
    return undefined;
  }
  document.addEventListener(
    "localpin:react",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      let answer;
      try {
        answer = event.detail === "own" ? { name: ownName(target) } : reactOf(target);
      } catch {
        answer = { components: [] };
      }
      document.dispatchEvent(new CustomEvent("localpin:react-answer", { detail: JSON.stringify(answer) }));
    },
    true,
  );
})();
