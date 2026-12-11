// The picker's line to the extension. It runs in the extension's own world beside the picker, so the
// page's scripts can see neither it nor the token, which only the extension's service worker holds.
(() => {
  if (globalThis.__localpinBridge) return;

  /** Asks the extension, and throws what went wrong, with its code, if it couldn't. */
  async function ask(message) {
    const answer = await chrome.runtime.sendMessage(message);
    if (!answer || answer.error) {
      const error = new Error(answer?.error ?? "the extension didn't answer");
      error.code = answer?.code;
      throw error;
    }
    return answer;
  }

  async function base64(blob) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let text = "";
    for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(text);
  }

  /** A data URL's image, decoded here, so the page's content rules have nothing to block. */
  function imageOf(dataUrl) {
    const [head, data] = dataUrl.split(",");
    const text = atob(data);
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i += 1) bytes[i] = text.charCodeAt(i);
    return createImageBitmap(new Blob([bytes], { type: head.slice(5).split(";")[0] }));
  }

  let handlers;

  globalThis.__localpinBridge = {
    post: async (path, body) => (await ask({ type: "post", path, body })).json,
    shot: async (blob) => (await ask({ type: "shot", mime: blob.type || "image/png", data: await base64(blob) })).json.shot,
    notes: async () => (await ask({ type: "notes" })).json,
    capture: async () => imageOf((await ask({ type: "capture" })).dataUrl),
    /** The hook, run by the extension in the page's own world, where React's names and the page's requests and errors are. */
    hook: async () => {
      await ask({ type: "hook" });
    },
    seen: (id, at) => {
      try {
        chrome.runtime.sendMessage({ type: "seen", id, at }).catch(() => {});
      } catch {
        // The extension was reloaded; nothing to count.
      }
    },
    /**
     * Replies come from the extension as messages. The open port, pinged now and then, keeps the
     * extension awake while this page has localpin, and when the browser puts it to sleep anyway the
     * port closes and opens again, which wakes it.
     */
    listen(given) {
      handlers = given;
      let port;
      let ping;
      let closed = false;
      const connect = () => {
        if (closed) return;
        // The extension was reloaded or removed: this copy can't reach it any more, so it goes.
        if (!chrome.runtime?.id) {
          window.__localpin?.teardown();
          return;
        }
        try {
          port = chrome.runtime.connect({ name: "localpin" });
        } catch {
          window.__localpin?.teardown();
          return;
        }
        port.onDisconnect.addListener(() => {
          clearInterval(ping);
          setTimeout(connect, 1000);
        });
        ping = setInterval(() => {
          try {
            port.postMessage({ type: "ping" });
          } catch {
            // Disconnected; onDisconnect connects again.
          }
        }, 20_000);
      };
      connect();
      return () => {
        closed = true;
        handlers = undefined;
        clearInterval(ping);
        port?.disconnect();
      };
    },
  };

  chrome.runtime.onMessage.addListener((message, _sender, respond) => {
    // Whether this page has the note, so the extension knows if the reply was shown.
    if (message?.type === "reply") respond({ shown: Boolean(handlers?.reply(message.reply)) });
    else if (message?.type === "open") respond({ shown: Boolean(window.__localpin?.open?.(message.id)) });
  });
})();
