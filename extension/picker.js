// Built from src/picker.js by `npm run build:extension`. Change that file, not this one.
// localpin picker: point at an element, leave a note, and it goes to the local localpin server.
// The server fills in its own address and this run's token when it serves the file; the extension
// builds its own copy, which asks the extension instead.
(() => {
  if (window.__localpin) {
    window.__localpin.toggle();
    return;
  }
  const SERVER = "";
  const TOKEN = "";
  const VERSION = "extension-0.4.0";
  // The localpin mark's paths, a compass in a 200 × 200 box; the server puts them in.
  const MARK = ["M192.2 100.0C192.3 104.0 192.1 108.1 191.8 112.1C191.4 116.1 190.8 120.1 189.9 124.1C189.1 128.1 187.9 132.0 186.4 135.8C184.9 139.6 183.1 143.3 181.0 146.8C178.9 150.3 176.5 153.6 173.9 156.7C171.4 159.9 168.5 162.8 165.6 165.6C162.7 168.4 159.7 171.1 156.5 173.6C153.2 176.0 149.9 178.4 146.4 180.3C142.9 182.3 139.1 184.0 135.3 185.3C131.5 186.6 127.6 187.5 123.6 188.1C119.7 188.8 115.7 188.9 111.7 189.0C107.8 189.0 103.9 188.8 100.0 188.6C96.1 188.3 92.3 188.0 88.5 187.6C84.6 187.1 80.8 186.7 77.0 186.0C73.1 185.3 69.3 184.5 65.5 183.2C61.8 182.0 58.1 180.5 54.6 178.6C51.1 176.8 47.8 174.6 44.6 172.2C41.5 169.7 38.6 167.0 35.8 164.2C33.1 161.4 30.5 158.3 28.1 155.2C25.7 152.0 23.5 148.7 21.6 145.3C19.6 141.8 17.9 138.2 16.5 134.6C15.2 130.9 14.1 127.1 13.3 123.2C12.4 119.4 11.9 115.5 11.5 111.6C11.1 107.8 10.9 103.9 10.8 100.0C10.7 96.1 10.6 92.2 10.8 88.3C10.9 84.3 11.2 80.3 11.8 76.4C12.4 72.4 13.2 68.4 14.5 64.6C15.8 60.8 17.4 57.0 19.4 53.5C21.4 50.0 23.8 46.6 26.4 43.5C28.9 40.4 31.8 37.5 34.7 34.7C37.6 31.9 40.6 29.2 43.8 26.7C46.9 24.2 50.2 21.8 53.6 19.6C57.0 17.5 60.6 15.4 64.3 13.8C68.0 12.2 71.9 10.8 75.8 9.8C79.8 8.8 83.8 8.2 87.9 7.9C91.9 7.6 96.0 7.6 100.0 7.8C104.0 8.1 108.0 8.6 111.9 9.3C115.9 10.1 119.7 11.1 123.5 12.4C127.2 13.7 130.9 15.3 134.3 17.1C137.8 19.0 141.1 21.2 144.1 23.5C147.2 25.9 150.1 28.5 152.9 31.1C155.7 33.7 158.3 36.4 160.9 39.1C163.5 41.8 166.1 44.5 168.7 47.3C171.3 50.1 173.9 52.9 176.3 55.9C178.7 59.0 181.1 62.2 183.1 65.6C185.0 69.0 186.8 72.6 188.1 76.4C189.5 80.1 190.4 84.1 191.1 88.0C191.8 91.9 192.1 96.0 192.2 100.0ZM177.5 89.2C176.8 85.9 175.9 82.6 174.7 79.5C173.5 76.4 172.0 73.4 170.3 70.5C168.7 67.7 166.7 65.0 164.7 62.4C162.8 59.9 160.6 57.5 158.4 55.1C156.3 52.8 154.1 50.6 151.9 48.3C149.7 46.1 147.5 43.8 145.1 41.7C142.7 39.6 140.3 37.4 137.7 35.5C135.1 33.7 132.3 31.9 129.4 30.5C126.5 29.1 123.4 27.9 120.3 27.1C117.1 26.2 113.9 25.7 110.6 25.3C107.4 24.9 104.2 24.8 100.9 24.8C97.6 24.8 94.4 24.8 91.1 25.1C87.9 25.4 84.6 25.7 81.3 26.3C78.1 27.0 74.9 27.8 71.7 28.9C68.6 30.0 65.5 31.4 62.6 33.0C59.7 34.6 56.9 36.5 54.2 38.5C51.6 40.5 49.0 42.7 46.6 45.0C44.2 47.3 41.9 49.8 39.8 52.4C37.7 55.1 35.8 57.8 34.1 60.7C32.5 63.6 31.0 66.8 29.9 69.9C28.8 73.1 28.1 76.4 27.5 79.6C26.9 82.9 26.6 86.2 26.4 89.5C26.2 92.8 26.1 96.0 26.1 99.3C26.0 102.6 26.0 105.8 26.2 109.1C26.4 112.4 26.6 115.8 27.2 119.1C27.8 122.3 28.5 125.7 29.7 128.8C30.8 131.9 32.4 135.0 34.1 137.9C35.9 140.7 38.0 143.4 40.2 145.9C42.4 148.4 44.9 150.6 47.4 152.8C49.9 154.9 52.6 156.9 55.3 158.7C58.0 160.5 60.8 162.2 63.7 163.7C66.6 165.1 69.6 166.4 72.7 167.4C75.7 168.5 78.9 169.3 82.0 169.9C85.1 170.5 88.3 171.0 91.4 171.3C94.6 171.7 97.7 171.9 100.9 172.1C104.1 172.2 107.3 172.3 110.5 172.2C113.7 172.1 117.0 171.9 120.2 171.4C123.4 170.8 126.7 170.0 129.7 168.9C132.8 167.8 135.8 166.4 138.7 164.7C141.5 163.1 144.2 161.2 146.9 159.2C149.5 157.2 152.0 155.0 154.4 152.8C156.9 150.6 159.3 148.3 161.6 145.9C163.9 143.4 166.2 140.9 168.2 138.2C170.2 135.4 172.2 132.5 173.7 129.4C175.2 126.4 176.4 123.1 177.3 119.8C178.2 116.5 178.7 113.0 179.0 109.6C179.3 106.2 179.2 102.7 179.0 99.3C178.7 95.9 178.2 92.5 177.5 89.2Z","M105.0 45.5Q106.1 59.7 107.8 73.8A4.4 4.4 0 0 0 114.0 77.3Q119.7 74.8 125.2 72.1A3.9 3.9 0 0 1 130.2 77.9Q126.8 81.9 124.2 86.5A4.3 4.3 0 0 0 127.3 93.3Q141.4 93.4 155.2 95.8A3.6 3.6 0 0 1 155.5 103.0Q142.0 106.3 128.2 107.9A4.0 4.0 0 0 0 125.3 113.6Q127.0 119.7 130.8 124.7A4.4 4.4 0 0 1 124.6 130.6Q119.5 127.4 114.2 124.8A4.0 4.0 0 0 0 108.4 127.4Q103.6 145.7 99.9 164.3A3.4 3.4 0 0 1 93.2 163.8Q90.8 146.3 90.7 128.6A4.8 4.8 0 0 0 83.9 124.6Q79.8 126.9 75.4 128.6A3.9 3.9 0 0 1 70.4 122.9Q74.3 118.8 76.3 113.5A4.0 4.0 0 0 0 73.3 107.4Q59.8 105.6 46.3 104.6A3.9 3.9 0 0 1 46.0 96.9Q59.5 95.9 72.5 92.2A5.1 5.1 0 0 0 76.2 85.0Q72.3 79.0 70.0 72.3A3.8 3.8 0 0 1 75.6 67.5Q80.6 70.9 85.5 74.5A3.9 3.9 0 0 0 91.6 72.1Q95.1 58.8 97.0 45.1A4.1 4.1 0 0 1 105.0 45.5ZM113.0 96.1C112.9 95.0 112.7 93.8 112.2 92.8C111.7 91.8 111.0 90.8 110.2 90.0C109.3 89.3 108.2 88.8 107.2 88.3C106.2 87.7 105.2 87.2 104.1 86.9C103.1 86.6 101.9 86.5 100.8 86.7C99.7 86.8 98.7 87.5 97.7 87.9C96.8 88.4 95.9 88.9 95.1 89.5C94.2 90.0 93.4 90.6 92.7 91.3C91.9 91.9 91.2 92.6 90.5 93.4C89.7 94.2 88.8 95.1 88.4 96.1C87.9 97.1 87.6 98.3 87.5 99.4C87.5 100.5 88.0 101.7 88.3 102.7C88.6 103.8 89.0 104.9 89.5 105.9C90.1 106.9 90.8 107.9 91.6 108.6C92.4 109.3 93.5 109.9 94.5 110.3C95.5 110.8 96.6 111.1 97.6 111.3C98.7 111.5 99.8 111.5 100.8 111.5C101.8 111.4 102.9 111.2 103.9 111.0C104.9 110.8 106.1 110.7 107.1 110.2C108.0 109.8 109.0 109.1 109.7 108.3C110.4 107.5 110.8 106.4 111.2 105.4C111.7 104.5 112.1 103.5 112.4 102.5C112.7 101.5 113.0 100.5 113.1 99.4C113.2 98.3 113.2 97.2 113.0 96.1Z","M107.2 100.4C107.3 101.1 107.2 102.0 106.9 102.7C106.6 103.4 106.1 104.1 105.5 104.6C104.9 105.1 104.1 105.3 103.4 105.5C102.7 105.7 102.0 105.9 101.3 105.8C100.6 105.7 100.0 105.3 99.4 105.1C98.7 104.8 97.9 104.7 97.4 104.3C96.8 103.9 96.3 103.3 96.0 102.6C95.6 102.0 95.5 101.1 95.5 100.4C95.6 99.7 95.9 99.0 96.1 98.3C96.4 97.6 96.6 96.8 97.2 96.3C97.7 95.7 98.5 95.5 99.2 95.2C99.9 95.0 100.6 94.8 101.3 94.8C102.0 94.8 102.8 95.0 103.4 95.4C104.0 95.7 104.6 96.1 105.1 96.6C105.5 97.1 105.7 97.8 106.1 98.4C106.4 99.0 107.1 99.7 107.2 100.4Z"];
  // Built into the extension, the picker runs in the extension's own world, beside its bridge.
  const EXTENSION = "yes" === "yes";
  // Observe's hook into the page's own world, src/hook.js, which the server puts in; the extension
  // runs its copy there instead.
  const HOOK = null;
  if (EXTENSION) {
    // A picker the page loaded itself, from the bookmark or a script tag, already has the page.
    if (document.querySelector("localpin-root:not([data-extension])")) return;
    // One left by an earlier copy of the extension, which can no longer reach it, goes.
    for (const stale of document.querySelectorAll("localpin-root[data-extension]")) stale.remove();
  }

  /**
   * How this picker reaches localpin. Served by localpin, it calls the server with this run's token.
   * In the extension it asks the extension, which holds the token where the page's scripts can't
   * read it, and which takes screenshots without asking to share the tab.
   */
  const link = EXTENSION
    ? globalThis.__localpinBridge
    : {
        async post(path, body) {
          const response = await fetch(`${SERVER}${path}`, {
            method: "POST",
            headers: { "content-type": "application/json", "x-localpin-token": TOKEN },
            body: JSON.stringify(body),
          });
          if (!response.ok) throw new Error(`${response.status}`);
          return response.json();
        },
        async shot(blob) {
          const response = await fetch(`${SERVER}/shot`, {
            method: "POST",
            headers: { "content-type": blob.type || "image/png", "x-localpin-token": TOKEN },
            body: blob,
          });
          if (!response.ok) throw new Error(`screenshot ${response.status}`);
          return (await response.json()).shot;
        },
        async notes() {
          const response = await fetch(`${SERVER}/notes?t=${TOKEN}`);
          if (!response.ok) throw new Error(`${response.status}`);
          return response.json();
        },
        listen({ hello, reply }) {
          const events = new EventSource(`${SERVER}/events?t=${TOKEN}`);
          events.addEventListener("hello", (event) => {
            try {
              hello(JSON.parse(event.data).version);
            } catch {
              // An older server says nothing of its version.
            }
          });
          events.onmessage = (event) => {
            try {
              reply(JSON.parse(event.data));
            } catch {
              // Not a reply.
            }
          };
          return () => events.close();
        },
        async hook() {
          if (typeof HOOK === "function") HOOK();
        },
      };
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform);
  const SEND_KEYS = MAC ? "⌘↵" : "Ctrl↵";
  const AREA_MIN = 6;
  const MAX_PICKS = 20;

  // Everything lives in a shadow root, so the app's styles can't touch it and it can't touch them.
  const host = document.createElement("localpin-root");
  host.style.cssText = "all: initial; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647";
  if (EXTENSION) host.dataset.extension = "";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
<style>
  :host { --bg: #ffffff; --fg: #14171a; --muted: #5b6670; --line: #dfe4e8; --well: #f5f6f8; --accent: #1b7fc4; --accent-fg: #ffffff; --ok: #1f8a52; --ok-soft: rgba(31, 138, 82, 0.35); --ask: #b45f06; --bar: rgba(255, 255, 255, 0.72); --bar-fg: #6e6e73; --key: #ffffff; --key-fg: #1d1d1f; --chip: #f1f3f5; --shadow: rgba(0, 0, 0, 0.18); --rec: #d1242f; --rec-soft: rgba(209, 36, 47, 0.18); --link: #135f94; --fg2: #30363d; --seg: #e6e9ed; --bar-solid: rgba(255, 255, 255, 0.86); --tick-you: #8a949e; --tick-req: #0f8a83; --k-ch: #e3f0fa; --k-ch-fg: #135f94; --k-rq: #def3f1; --k-rq-fg: #0b625d; --k-er: #fde8e9; --k-er-fg: #b3141f; --k-yo: #eceff2; --k-yo-fg: #4a545e; --k-mk: #d5dae0; }
  @media (prefers-color-scheme: dark) { :host { --bg: #1a1e22; --fg: #eef1f4; --muted: #a3adb7; --line: #323940; --well: #23282d; --accent: #5fb4ec; --accent-fg: #0d1a24; --ok: #5cc98e; --ok-soft: rgba(92, 201, 142, 0.4); --ask: #f0a04b; --bar: rgba(30, 34, 38, 0.72); --bar-fg: #a3adb7; --key: #2c3238; --key-fg: #eef1f4; --chip: #2a3036; --shadow: rgba(0, 0, 0, 0.45); --rec: #f2555a; --rec-soft: rgba(242, 85, 90, 0.28); --link: #7cc4f5; --fg2: #c3ccd5; --seg: #2c3238; --bar-solid: rgba(30, 34, 38, 0.86); --tick-you: #8b96a1; --tick-req: #5fd0c5; --k-ch: rgba(95, 180, 236, 0.16); --k-ch-fg: #7cc4f5; --k-rq: rgba(95, 208, 197, 0.14); --k-rq-fg: #5fd0c5; --k-er: rgba(255, 138, 143, 0.14); --k-er-fg: #ff8a8f; --k-yo: rgba(255, 255, 255, 0.08); --k-yo-fg: #c3ccd5; --k-mk: #3a4148; } }
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", ui-sans-serif, system-ui, "Segoe UI", sans-serif; }
  button { cursor: pointer; }
  button:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  [hidden] { display: none !important; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

  .dock { pointer-events: auto; position: fixed; right: 16px; bottom: 16px; display: flex; align-items: center; gap: 8px; }
  .gear { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 9999px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 6px 20px var(--shadow); cursor: pointer; }
  .gear[aria-expanded="true"] { color: var(--accent); }
  .prefs { pointer-events: auto; position: fixed; right: 16px; bottom: 62px; width: 264px; display: grid; gap: 6px; padding: 12px 14px; border-radius: 12px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 10px 30px var(--shadow); font-size: 13px; }
  .prefs .setting { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-weight: 600; }
  .prefs p { margin: 0; color: var(--muted); font-size: 12px; line-height: 1.45; }
  .switch { position: relative; flex: none; width: 34px; height: 20px; padding: 0; border: 0; border-radius: 9999px; background: var(--line); cursor: pointer; transition: background 0.15s; }
  .switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 9999px; background: #ffffff; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25); transition: transform 0.15s; }
  .switch[aria-checked="true"] { background: var(--accent); }
  .switch[aria-checked="true"]::after { transform: translateX(14px); }
  .fab { display: flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border: 0; border-radius: 9999px; background: var(--fg); color: var(--bg); font-size: 13px; font-weight: 600; box-shadow: 0 6px 20px var(--shadow); }
  .fab[aria-pressed="true"] { background: var(--accent); color: var(--accent-fg); }

  .box { position: fixed; pointer-events: none; }
  .hl { box-shadow: 0 0 0 2px var(--accent); }
  .start { border: 1.5px dashed var(--accent); opacity: 0.7; }
  .faint { box-shadow: 0 0 0 2px var(--accent); opacity: 0.45; }
  .area { border: 2px dashed var(--accent); border-radius: 6px; }
  .flash { box-shadow: 0 0 0 3px var(--ok-soft); animation: flash 1.4s ease-out forwards; }
  .flash.locate { box-shadow: 0 0 0 3px var(--accent); }
  @keyframes flash { 0%, 60% { opacity: 1; } 100% { opacity: 0; } }

  .tag { position: fixed; display: flex; align-items: center; gap: 6px; max-width: 520px; height: 24px; padding: 0 8px; border-radius: 6px; background: var(--accent); color: var(--accent-fg); font-size: 12px; white-space: nowrap; overflow: hidden; }
  .tag b { font-weight: 700; }
  .tag .dim { opacity: 0.75; }
  .tag .size { opacity: 0.8; font-variant-numeric: tabular-nums; }

  .bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; align-items: center; gap: 14px; height: 38px; padding: 0 12px; border-radius: 12px; background: var(--bar); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); color: var(--bar-fg); font-size: 12px; font-weight: 500; box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.12), 0 8px 28px rgba(0, 0, 0, 0.12); white-space: nowrap; }
  .bar span { display: inline-flex; align-items: center; gap: 6px; }
  kbd { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 5px; background: var(--key); color: var(--key-fg); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.18), 0 1px 0 rgba(0, 0, 0, 0.14); font-size: 11px; font-weight: 600; transition: background-color 120ms, color 120ms; }
  kbd.on { background: var(--accent); color: var(--accent-fg); }

  .badge { position: fixed; display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border: 2px solid var(--bg); border-radius: 9999px; background: var(--accent); color: var(--accent-fg); font-size: 10px; font-weight: 700; box-shadow: 0 2px 6px var(--shadow); }

  .pop { pointer-events: auto; position: fixed; width: 340px; display: grid; gap: 10px; padding: 12px; border-radius: 12px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 16px 40px var(--shadow); }
  .target { font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .target b { color: var(--fg); font-weight: 600; }
  .picked { margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; font-size: 12px; color: var(--muted); }
  .picked li { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .picked li span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .picked b { color: var(--fg); font-weight: 600; }
  .num { flex: none; display: grid; place-items: center; width: 16px; height: 16px; border-radius: 9999px; background: var(--accent); color: var(--accent-fg); font-size: 9px; font-weight: 700; }
  textarea { width: 100%; min-height: 76px; resize: vertical; padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; background: transparent; color: var(--fg); font-size: 14px; line-height: 1.45; }
  .row { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  .ghost { height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: transparent; color: var(--fg); font-size: 13px; font-weight: 500; }
  .primary { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 10px 0 14px; border: 0; border-radius: 8px; background: var(--accent); color: var(--accent-fg); font-size: 13px; font-weight: 600; }
  .primary kbd { min-width: 0; height: 18px; background: rgba(255, 255, 255, 0.2); color: inherit; box-shadow: none; }
  .primary:disabled, .fixed:disabled { opacity: 0.5; cursor: default; }
  .fixed { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border: 0; border-radius: 8px; background: var(--ok); color: #ffffff; font-size: 13px; font-weight: 600; }

  .tools { pointer-events: auto; position: fixed; display: flex; align-items: center; gap: 6px; }
  .tip { position: absolute; right: calc(100% + 6px); top: 2px; display: flex; align-items: center; height: 28px; padding: 0 10px; border-radius: 7px; background: var(--fg); color: var(--bg); font-size: 12px; white-space: nowrap; pointer-events: none; }
  .tip.below { right: auto; left: 0; top: calc(100% + 6px); }
  .observe { display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px 0 11px; border: 0; border-radius: 9999px; background: var(--bg); color: var(--fg); font-size: 13px; font-weight: 600; box-shadow: 0 0 0 1px var(--line), 0 6px 16px var(--shadow); }
  .observe[aria-busy="true"] { cursor: progress; opacity: 0.6; }
  .dot { flex: none; width: 9px; height: 9px; border-radius: 9999px; background: var(--rec); }
  .cam { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 9999px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 6px 16px var(--shadow); }
  .cam:hover { color: var(--accent); }
  .cam[aria-busy="true"] { cursor: progress; opacity: 0.6; }
  .shot { position: relative; justify-self: start; max-width: 100%; }
  .shot canvas { display: block; max-width: 100%; max-height: 120px; border-radius: 8px; box-shadow: 0 0 0 1px var(--line); }
  .shot .x { position: absolute; top: 4px; right: 4px; margin: 0; width: 22px; height: 22px; border-radius: 9999px; background: rgba(0, 0, 0, 0.62); color: #ffffff; }

  .work { position: fixed; overflow: visible; pointer-events: none; }
  .work rect { fill: none; stroke: var(--accent); stroke-width: 2; stroke-dasharray: 6 4; animation: march 0.7s linear infinite; }
  @keyframes march { to { stroke-dashoffset: -10; } }
  @media (prefers-reduced-motion: reduce) { .work rect, .flash, .dots i { animation: none; } .dots i { opacity: 0.6; } .switch, .switch::after { transition: none; } }

  .pin { pointer-events: auto; position: fixed; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border: 2px solid var(--bg); border-radius: 9999px; background: var(--accent); color: var(--accent-fg); font-size: 11px; font-weight: 700; box-shadow: 0 2px 8px var(--shadow); }
  .pin.done { background: var(--ok); color: #ffffff; }
  .pin.ask { background: var(--ask); color: #ffffff; }

  .card { pointer-events: auto; position: fixed; width: 360px; display: grid; gap: 10px; padding: 12px; border-radius: 12px; background: var(--bg); color: var(--fg); font-size: 13px; line-height: 1.45; box-shadow: 0 0 0 1px var(--line), 0 16px 40px var(--shadow); }
  .card header { display: flex; align-items: center; gap: 8px; }
  .av { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 9999px; background: var(--fg); color: var(--bg); font-size: 11px; font-weight: 700; }
  .who { font-weight: 600; }
  .when { color: var(--muted); font-size: 12px; }
  .x { margin-left: auto; display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--muted); }
  .quote { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; height: 30px; padding: 0 8px; border: 0; border-radius: 8px; background: var(--well); color: var(--muted); font-size: 12px; text-align: left; }
  .quote .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .msg { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  .msg code { padding: 1px 4px; border-radius: 4px; background: var(--chip); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chips code { display: inline-flex; align-items: center; height: 22px; padding: 0 6px; border-radius: 5px; background: var(--chip); color: var(--muted); }
  .card textarea { min-height: 56px; font-size: 13px; }
  .thread { display: grid; gap: 10px; max-height: 300px; overflow-y: auto; overscroll-behavior: contain; }
  .bubble { display: grid; gap: 4px; min-width: 0; }
  .bubble .from { font-size: 11px; font-weight: 600; color: var(--muted); }
  .bubble.you { justify-self: end; max-width: 88%; padding: 7px 10px; border-radius: 10px; background: var(--well); }
  .bubble.you .from { justify-self: end; }
  .typing { display: flex; align-items: center; gap: 8px; color: var(--muted); font-size: 12px; }
  .dots { display: inline-flex; align-items: center; gap: 3px; height: 14px; }
  .dots i { width: 6px; height: 6px; border-radius: 9999px; background: var(--accent); animation: dot 1.2s ease-in-out infinite; }
  .dots i:nth-child(2) { animation-delay: 0.15s; }
  .dots i:nth-child(3) { animation-delay: 0.3s; }
  @keyframes dot { 0%, 80%, 100% { opacity: 0.3; transform: translateY(0); } 40% { opacity: 1; transform: translateY(-3px); } }

  .ring { position: fixed; pointer-events: none; box-shadow: 0 0 0 2px var(--rec); }
  .rec-tag { position: fixed; display: flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px; border-radius: 6px; background: var(--rec); color: #ffffff; font-size: 12px; white-space: nowrap; }
  .rec-tag i { width: 7px; height: 7px; border-radius: 9999px; background: #ffffff; }
  .rec-tag b { font-weight: 700; }
  .rec-tag span { opacity: 0.85; }
  .rec { pointer-events: auto; position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; flex-direction: column; gap: 4px; padding: 6px 6px 6px 14px; border-radius: 12px; background: var(--bar-solid); -webkit-backdrop-filter: saturate(180%) blur(20px); backdrop-filter: saturate(180%) blur(20px); box-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.12), 0 8px 28px rgba(0, 0, 0, 0.12); color: var(--muted); font-size: 12px; font-weight: 500; white-space: nowrap; }
  .rec.agent { padding-bottom: 10px; }
  .rec-row { display: flex; align-items: center; gap: 12px; height: 32px; }
  .rec-title { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; color: var(--fg); }
  .rec-title .dot { box-shadow: 0 0 0 3px var(--rec-soft); }
  .rec-time { font-variant-numeric: tabular-nums; }
  .rec-time b { font-weight: 600; color: var(--fg); }
  .sep { flex: none; width: 1px; height: 18px; background: var(--line); }
  .none { color: var(--ok); font-weight: 600; }
  .latest { display: inline-flex; align-items: center; gap: 8px; max-width: 340px; font-size: 11.5px; }
  .latest .k { padding: 1px 6px; font-size: 11.5px; font-weight: 500; line-height: normal; }
  .latest .what { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--fg); }
  .stop { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px 0 12px; border: 0; border-radius: 8px; background: var(--fg); color: var(--bg); font-size: 13px; font-weight: 600; }
  .rec.agent .stop { margin-left: 8px; }
  .stop kbd { min-width: 0; height: 18px; background: color-mix(in srgb, var(--bg) 22%, transparent); color: inherit; box-shadow: none; }
  .rec-instr { font-size: 12.5px; color: var(--fg2); white-space: normal; max-width: 560px; }

  .k { justify-self: start; padding: 0 6px; border-radius: 4px; font-size: 10.5px; font-weight: 600; line-height: 18px; }
  .ch { background: var(--k-ch); color: var(--k-ch-fg); }
  .rq { background: var(--k-rq); color: var(--k-rq-fg); }
  .er { background: var(--k-er); color: var(--k-er-fg); }
  .yo { background: var(--k-yo); color: var(--k-yo-fg); }
  .mk { color: var(--muted); box-shadow: inset 0 0 0 1px var(--k-mk); }

  .pop.wide { width: 460px; }
  .pop.wide textarea { min-height: 56px; }
  .obs { display: grid; gap: 9px; padding: 10px; border-radius: 10px; background: var(--well); }
  .obs-head { display: flex; align-items: center; gap: 7px; height: 22px; }
  .obs-head > svg { flex: none; color: var(--accent); }
  .obs-head b { font-size: 13px; font-weight: 600; }
  .more { margin-left: auto; display: inline-flex; align-items: center; gap: 2px; height: 22px; padding: 0 4px 0 6px; border: 0; border-radius: 6px; background: transparent; color: var(--link); font-size: 12px; font-weight: 600; }
  .obs-head .x { margin-left: 0; width: 22px; height: 22px; }
  .counts { display: flex; flex-wrap: wrap; gap: 6px; }
  .count { display: inline-flex; align-items: center; height: 22px; padding: 0 8px; border-radius: 6px; font-size: 11.5px; font-weight: 600; }
  .ticks { position: relative; height: 32px; }
  .ticks .axis { position: absolute; left: 0; right: 0; top: 10px; height: 1px; background: var(--k-mk); }
  .ticks i { position: absolute; top: 3px; width: 3px; height: 14px; border-radius: 2px; }
  .ticks .end { position: absolute; top: 20px; font-size: 10.5px; color: var(--muted); }
  .film { display: flex; gap: 8px; }
  .film canvas { display: block; width: 64px; height: 40px; border-radius: 5px; box-shadow: 0 0 0 1px var(--line); }
  .film .at { display: block; margin-top: 3px; font-size: 10.5px; color: var(--muted); }
  .segs { display: inline-flex; justify-self: start; padding: 2px; border-radius: 9px; background: var(--seg); }
  .seg { height: 24px; padding: 0 9px; border: 0; border-radius: 7px; background: transparent; color: var(--muted); font-size: 12px; font-weight: 500; }
  .seg[aria-pressed="true"] { background: var(--bg); color: var(--fg); font-weight: 600; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12); }
  .events { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; max-height: min(380px, 40vh); overflow-y: auto; overscroll-behavior: contain; }
  .events li { display: grid; grid-template-columns: 40px 56px minmax(0, 1fr); gap: 8px; align-items: baseline; font-size: 12px; line-height: 18px; }
  .events .t { font-size: 11px; color: var(--muted); }
  .events .d { overflow-wrap: anywhere; }
  .events .d b { font-weight: 600; color: var(--k-er-fg); }
  .events .quiet { color: var(--muted); }
  .hint { margin: 0; font-size: 12px; line-height: 17px; color: var(--muted); }

  .ask-watch { display: grid; gap: 8px; padding: 10px; border-radius: 10px; box-shadow: inset 0 0 0 1px var(--line); }
  .ask-watch .head { display: flex; align-items: center; gap: 7px; }
  .ask-watch .head b { font-weight: 600; }
  .ask-watch .limit { margin-left: auto; font-size: 12px; color: var(--muted); }
  .ask-watch p { margin: 0; }
  .ask-watch .instr { padding: 7px 10px; border-radius: 8px; background: var(--well); }
  .ask-watch .small { font-size: 12px; line-height: 17px; color: var(--muted); }
  .primary.watch { padding: 0 14px 0 12px; }
  .primary.watch i { width: 8px; height: 8px; border-radius: 9999px; background: currentColor; }

  .toasts { position: fixed; right: 16px; bottom: 64px; display: grid; gap: 8px; justify-items: end; }
  .toast { pointer-events: auto; max-width: 360px; padding: 10px 12px; border-radius: 10px; background: var(--bg); color: var(--fg); font-size: 13px; line-height: 1.45; box-shadow: 0 0 0 1px var(--line), 0 10px 30px var(--shadow); }
  .toast b { font-weight: 600; }
</style>
<div class="layer"></div>
<div class="box hl" hidden></div>
<div class="box start" hidden></div>
<div class="box area" hidden></div>
<div class="tools" hidden>
  <span class="tip" id="observe-tip" role="tooltip" hidden></span>
  <button class="observe" type="button" aria-describedby="observe-tip"><span class="dot"></span>Observe</button>
  <button class="cam" type="button" aria-label="Screenshot" title="Screenshot"></button>
</div>
<div class="tag" hidden></div>
<div class="bar" hidden>
  <span><kbd data-key="up">↑</kbd>Parent</span>
  <span><kbd data-key="down">↓</kbd>Child</span>
  <span><kbd data-key="shift">⇧</kbd>Add</span>
  <span><kbd data-key="drag">Drag</kbd>Area</span>
  <span><kbd data-key="esc">Esc</kbd>Stop</span>
</div>
<form class="pop" hidden>
  <div class="target"></div>
  <ol class="picked" hidden></ol>
  <section class="obs" aria-label="What was observed" hidden></section>
  <div class="shot" hidden></div>
  <textarea aria-label="Your note" placeholder="What should change here?"></textarea>
  <div class="row">
    <button class="ghost cancel" type="button">Cancel</button>
    <button class="primary send" type="submit">Send<kbd>${SEND_KEYS}</kbd></button>
  </div>
</form>
<div class="pins"></div>
<div class="rec-layer"></div>
<div class="rec" hidden>
  <div class="rec-row">
    <span class="rec-title" role="status"><span class="dot"></span><span class="rec-name"></span></span>
    <span class="rec-time"></span>
    <span class="sep"></span>
    <span class="rec-counts"></span>
    <span class="sep latest-sep" hidden></span>
    <span class="latest mono" hidden></span>
    <button class="stop" type="button">Stop<kbd>Esc</kbd></button>
  </div>
  <span class="rec-instr" hidden></span>
</div>
<div class="cards" role="status" aria-live="polite"></div>
<div class="toasts" role="status" aria-live="polite"></div>
<div class="prefs" role="dialog" aria-label="localpin settings" hidden>
  <div class="setting"><span id="keep-label">Keep picker on</span><button class="switch" type="button" role="switch" aria-checked="false" aria-labelledby="keep-label"></button></div>
  <p>After you send a note, keep picking until you click Picking or press Esc.</p>
</div>
<div class="dock"><button class="gear" type="button" aria-label="Settings" aria-expanded="false" title="Settings"></button><button class="fab" type="button" aria-pressed="false" title="Pick an element to comment on${EXTENSION ? "" : " (Alt+Shift+F)"}"></button></div>`;
  document.documentElement.appendChild(host);

  const $ = (selector) => root.querySelector(selector);
  const fab = $(".fab");
  const hl = $(".hl");
  const startBox = $(".start");
  const areaBox = $(".area");
  const cam = $(".cam");
  const tools = $(".tools");
  const observeButton = $(".observe");
  const tip = $(".tip");
  const obsBox = $(".obs");
  const recLayer = $(".rec-layer");
  const rec = $(".rec");
  const dock = $(".dock");
  const shotBox = $(".pop .shot");
  const tag = $(".tag");
  const bar = $(".bar");
  const pop = $(".pop");
  const targetLine = $(".target");
  const pickedList = $(".picked");
  const note = $(".pop textarea");
  const sendButton = $(".send");
  const layer = $(".layer");
  const pinsLayer = $(".pins");
  const cards = $(".cards");
  const toasts = $(".toasts");

  const SVG_NS = "http://www.w3.org/2000/svg";
  const icon = (paths, size = 14, width = 2) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    for (const [key, value] of Object.entries({ "aria-hidden": "true", width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round" }))
      svg.setAttribute(key, String(value));
    for (const d of paths) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  };
  /** The localpin mark, filled in the text colour. */
  const mark = (size) => {
    const svg = document.createElementNS(SVG_NS, "svg");
    for (const [key, value] of Object.entries({ "aria-hidden": "true", width: size, height: size, viewBox: "0 0 200 200", fill: "currentColor", "fill-rule": "evenodd" }))
      svg.setAttribute(key, String(value));
    for (const d of MARK) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  };
  const TICK = ["M5 12.5l4.5 4.5L19 7.5"];
  const SLIDERS = ["M4 8h3", "M11 8h9", "M11 8a2 2 0 1 1-4 0a2 2 0 1 1 4 0", "M4 16h9", "M17 16h3", "M17 16a2 2 0 1 1-4 0a2 2 0 1 1 4 0"];
  const CLOSE = ["M6 6l12 12M18 6L6 18"];
  const LOCATE = ["M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14", "M12 2v3M12 19v3M2 12h3M19 12h3"];
  const PULSE = ["M22 12h-4l-3 9L9 3l-3 9H2"];
  const CHEVRON_RIGHT = ["M9 6l6 6-6 6"];
  const CHEVRON_UP = ["M6 15l6-6 6 6"];
  const CAMERA = ["M4 8.5h3.2l1.8-2.5h6l1.8 2.5H20v10.5H4z", "M12 10.5a3.25 3.25 0 1 0 0 6.5a3.25 3.25 0 1 0 0-6.5"];

  const el = (name, props = {}, ...children) => {
    const node = document.createElement(name);
    for (const [key, value] of Object.entries(props)) {
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    }
    node.append(...children.filter(Boolean));
    return node;
  };

  // ---- What an element is ----------------------------------------------------------------------

  const cssEscape = (value) => (window.CSS && CSS.escape ? CSS.escape(value) : value.replace(/[^\w-]/g, "\\$&"));

  function selectorOf(target) {
    const parts = [];
    for (let node = target; node && node.nodeType === 1 && node !== document.body && parts.length < 7; node = node.parentElement) {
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

  // React keeps each element's fiber on the DOM node in development, and its owners name the
  // components. Only the page's own world can see it (the extension's world can't), so the hook reads
  // it there and answers at once: an event's listeners run before dispatchEvent returns.
  let reactAnswer;
  document.addEventListener("localpin:react-answer", (event) => (reactAnswer = event.detail), true);
  function askReact(target, what) {
    reactAnswer = undefined;
    target.dispatchEvent(new CustomEvent("localpin:react", { detail: what }));
    if (typeof reactAnswer !== "string") return undefined;
    try {
      return JSON.parse(reactAnswer);
    } catch {
      return undefined;
    }
  }
  const nameList = (list) => (Array.isArray(list) ? list.filter((name) => typeof name === "string").map((name) => name.slice(0, 80)) : []);
  function reactOf(target) {
    const answer = askReact(target, "of");
    return { components: nameList(answer?.components), source: typeof answer?.source === "string" ? answer.source.slice(0, 300) : undefined };
  }
  /** The component an element is the outermost node of, so a step out names the card, not its tag. */
  function ownName(target) {
    const name = askReact(target, "own")?.name;
    return typeof name === "string" ? name.slice(0, 80) : undefined;
  }
  const stepName = (target) => ownName(target) ?? target.localName;
  const textOf = (target, max) => (target.innerText || target.textContent || "").replace(/\s+/g, " ").trim().slice(0, max);
  const quickText = (target, max) => (target.textContent || "").slice(0, max * 4).replace(/\s+/g, " ").trim().slice(0, max);
  const sizeOf = (rect) => `${Math.round(rect.width)} × ${Math.round(rect.height)}`;

  function describe(target) {
    const rect = target.getBoundingClientRect();
    const react = reactOf(target);
    return {
      selector: selectorOf(target),
      tag: target.localName,
      text: textOf(target, 300),
      label:
        target.getAttribute("aria-label") || target.getAttribute("title") || target.getAttribute("alt") || target.getAttribute("placeholder") || undefined,
      role: target.getAttribute("role") || undefined,
      components: react.components,
      source: react.source,
      html: target.outerHTML.replace(/\s+/g, " ").slice(0, 800),
      rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
    };
  }

  /**
   * "ProjectCard button “Open”": the component it sits in, its tag and the start of its text. A hover
   * reads the text cheaply; the note reads it as the page shows it, words spaced.
   */
  function phrase(target, quick = false) {
    const component = reactOf(target).components.at(-1);
    const text = quick ? quickText(target, 40) : textOf(target, 40);
    return { strong: component ?? target.localName, rest: [component ? target.localName : undefined, text && `“${text}”`].filter(Boolean).join(" ") };
  }

  // ---- Boxes drawn over the page ---------------------------------------------------------------

  const radiusOf = (target) => parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;

  function place(node, rect, radius) {
    Object.assign(node.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    if (radius !== undefined) node.style.borderRadius = `${radius}px`;
    node.hidden = false;
  }

  /** The dashed line that moves clockwise round what the agent is working on. */
  function workBox() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "work");
    svg.setAttribute("aria-hidden", "true");
    svg.append(document.createElementNS(SVG_NS, "rect"));
    layer.append(svg);
    return svg;
  }
  function placeWork(svg, rect, radius) {
    const width = rect.width + 4;
    const height = rect.height + 4;
    Object.assign(svg.style, { left: `${rect.left - 2}px`, top: `${rect.top - 2}px` });
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    const box = svg.firstChild;
    for (const [key, value] of Object.entries({ x: 1, y: 1, width: Math.max(0, width - 2), height: Math.max(0, height - 2), rx: radius + 1 }))
      box.setAttribute(key, String(value));
  }

  function flash(rect, radius, kind = "") {
    const node = el("div", { class: `box flash ${kind}` });
    layer.append(node);
    place(node, rect, radius);
    setTimeout(() => node.remove(), 1500);
  }

  // ---- Picking ---------------------------------------------------------------------------------

  let picking = false;
  let hovered = null; // what the pointer is over
  let current = null; // what is chosen now: the hovered element, or one ↑ and ↓ stepped to
  let below = []; // the elements ↑ stepped out of, so ↓ goes back the same way
  let picks = []; // elements ⇧ Click added
  let drag = null; // { x, y, active }
  let dragArea = null; // the rect being dragged, in viewport coordinates
  let skipClick = false;
  let pickBoxes = [];
  let composing = null; // { elements, area }

  const isOurs = (target) => target === host || host.contains(target);
  const keyNode = (name) => bar.querySelector(`[data-key="${name}"]`);
  const pressKey = (name, ms = 450) => {
    const node = keyNode(name);
    node.classList.add("on");
    clearTimeout(node.timer);
    if (ms) node.timer = setTimeout(() => node.classList.remove("on"), ms);
  };
  const releaseKey = (name) => keyNode(name).classList.remove("on");

  function showLabel(target, rect) {
    tag.textContent = "";
    if (hovered && target !== hovered) {
      // Stepped out: the trail from its parent down to where it started.
      const parent = target.parentElement && target.parentElement !== document.body ? stepName(target.parentElement) : undefined;
      const child = below.at(-1) ? stepName(below.at(-1)) : undefined;
      if (parent) tag.append(el("span", { class: "dim", text: parent }), el("span", { class: "dim", text: "›" }));
      tag.append(el("b", { text: stepName(target) }));
      if (child) tag.append(el("span", { class: "dim", text: "›" }), el("span", { class: "dim", text: child }));
    } else {
      const { strong, rest } = phrase(target, true);
      tag.append(el("b", { text: strong }));
      if (rest) tag.append(el("span", { class: "dim", text: rest }));
    }
    tag.append(el("span", { class: "size", text: sizeOf(rect) }));
    tag.hidden = false;
    const left = Math.max(4, Math.min(rect.left, window.innerWidth - tag.offsetWidth - 4));
    Object.assign(tag.style, { left: `${left}px`, top: `${rect.top > 30 ? rect.top - 30 : rect.bottom + 6}px` });
  }

  function showCurrent() {
    if (!current || !current.isConnected || observing) {
      hl.hidden = true;
      tag.hidden = true;
      startBox.hidden = true;
      return;
    }
    const rect = current.getBoundingClientRect();
    place(hl, rect, radiusOf(current));
    if (composing) tag.hidden = true;
    else showLabel(current, rect);
    if (hovered && hovered !== current && hovered.isConnected) place(startBox, hovered.getBoundingClientRect(), radiusOf(hovered));
    else startBox.hidden = true;
  }

  function drawPicks() {
    for (const node of pickBoxes) node.remove();
    pickBoxes = [];
    picks.forEach((target, index) => {
      if (!target.isConnected) return;
      const rect = target.getBoundingClientRect();
      const box = el("div", { class: "box hl" });
      const badge = el("span", { class: "badge", text: String(index + 1) });
      layer.append(box, badge);
      place(box, rect, radiusOf(target));
      Object.assign(badge.style, { left: `${rect.left - 9}px`, top: `${rect.top - 9}px` });
      pickBoxes.push(box, badge);
    });
  }

  /** The outermost elements wholly inside an area: the cards in it, not every span in each card. */
  function elementsIn(area) {
    const inside = [];
    for (const node of document.body.querySelectorAll("*")) {
      if (isOurs(node)) continue;
      const rect = node.getBoundingClientRect();
      // A 1px box is text kept for screen readers, not something on screen.
      if (rect.width < 2 || rect.height < 2) continue;
      if (rect.left < area.left || rect.top < area.top || rect.right > area.left + area.width || rect.bottom > area.top + area.height) continue;
      // Hidden copies, such as a control kept for another screen size, are left out.
      if (node.checkVisibility && !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      inside.push(node);
    }
    const set = new Set(inside);
    let outer = inside.filter((node) => !set.has(node.parentElement));
    // An area round three cards also holds the row they sit in: name the cards, not the row.
    while (outer.length === 1) {
      const within = [...outer[0].children].filter((child) => set.has(child));
      if (within.length < 2) break;
      outer = within;
    }
    return outer.slice(0, MAX_PICKS);
  }

  const areaFrom = (event) => ({
    left: Math.min(drag.x, event.clientX),
    top: Math.min(drag.y, event.clientY),
    width: Math.abs(event.clientX - drag.x),
    height: Math.abs(event.clientY - drag.y),
  });

  let insideBoxes = [];
  let insideTimer = 0;
  function drawInside(area) {
    for (const node of insideBoxes) node.remove();
    insideBoxes = [];
    const found = elementsIn(area);
    for (const target of found) {
      const box = el("div", { class: "box faint" });
      layer.append(box);
      place(box, target.getBoundingClientRect(), radiusOf(target));
      insideBoxes.push(box);
    }
    return found;
  }

  function areaLabel(found, area) {
    tag.textContent = "";
    const names = [...new Set(found.map(stepName))];
    const what = found.length === 0 ? undefined : names.length === 1 ? `${found.length} ${names[0]}${found.length > 1 ? "s" : ""}` : `${found.length} elements`;
    tag.append(el("b", { text: "Area" }));
    if (what) tag.append(el("span", { class: "dim", text: what }));
    tag.append(el("span", { class: "size", text: sizeOf(area) }));
    tag.hidden = false;
    Object.assign(tag.style, { left: `${Math.max(4, area.left)}px`, top: `${area.top > 30 ? area.top - 30 : area.top + area.height + 6}px` });
  }

  function onMove(event) {
    if (drag) {
      if (!drag.active && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > AREA_MIN) {
        drag.active = true;
        hl.hidden = true;
        startBox.hidden = true;
        pressKey("drag", 0);
      }
      if (drag.active) {
        dragArea = areaFrom(event);
        place(areaBox, { left: dragArea.left, top: dragArea.top, width: dragArea.width, height: dragArea.height });
        clearTimeout(insideTimer);
        insideTimer = setTimeout(() => areaLabel(drawInside(dragArea), dragArea), 60);
        return;
      }
    }
    const target = event.target;
    if (!(target instanceof Element) || isOurs(target) || target === hovered) return;
    hovered = target;
    current = target;
    below = [];
    showCurrent();
  }

  function swallow(event) {
    if (isOurs(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  // The drag is read from pointer events: cancelling pointerdown, which keeps the app from
  // reacting, also stops the browser sending the mouse events that would follow it.
  function onDown(event) {
    if (isOurs(event.target) || event.button !== 0) return;
    swallow(event);
    drag = { x: event.clientX, y: event.clientY, active: false };
  }

  function onUp(event) {
    if (isOurs(event.target)) return;
    swallow(event);
    if (drag?.active) {
      const area = areaFrom(event);
      const found = elementsIn(area);
      const middle = document.elementFromPoint(area.left + area.width / 2, area.top + area.height / 2);
      const elements = found.length ? found : middle && !isOurs(middle) ? [middle] : [];
      skipClick = true;
      drag = null;
      releaseKey("drag");
      setTimeout(() => {
        skipClick = false;
        if (elements.length) openComposer({ elements, area });
        else clearArea();
      }, 0);
    }
    drag = null;
  }

  function onClick(event) {
    if (isOurs(event.target)) return;
    swallow(event);
    if (skipClick) {
      skipClick = false;
      return;
    }
    if (!(event.target instanceof Element)) return;
    // A step out with ↑ is kept when the click lands inside what was stepped to.
    const target = current && current.contains(event.target) ? current : event.target;
    if (event.shiftKey) {
      const at = picks.indexOf(target);
      if (at >= 0) picks.splice(at, 1);
      else if (picks.length < MAX_PICKS) picks.push(target);
      drawPicks();
      return;
    }
    const elements = picks.includes(target) ? picks : [...picks, target];
    openComposer({ elements: elements.slice(0, MAX_PICKS) });
  }

  function onKey(event) {
    if (!picking || !pop.hidden) return;
    if (event.key === "Shift") pressKey("shift", 0);
    if (event.key === "ArrowUp" && current) {
      event.preventDefault();
      const parent = current.parentElement;
      if (parent && parent !== document.documentElement && parent !== document.body) {
        below.push(current);
        current = parent;
        showCurrent();
      }
      pressKey("up");
    } else if (event.key === "ArrowDown" && current) {
      event.preventDefault();
      const child = below.pop() ?? current.firstElementChild;
      if (child) {
        current = child;
        showCurrent();
      }
      pressKey("down");
    } else if (event.key === "Enter" && (current || picks.length)) {
      event.preventDefault();
      const elements = current && !picks.includes(current) ? [...picks, current] : picks;
      openComposer({ elements });
    } else if (event.key === "Escape") {
      event.preventDefault();
      pressKey("esc");
      setPicking(false);
    }
  }
  const onKeyUp = (event) => {
    if (event.key === "Shift") releaseKey("shift");
  };

  function clearArea() {
    areaBox.hidden = true;
    for (const node of insideBoxes) node.remove();
    insideBoxes = [];
    dragArea = null;
  }

  function setPicking(on) {
    picking = on;
    fab.setAttribute("aria-pressed", String(on));
    fab.replaceChildren(mark(18), document.createTextNode(on ? "Picking" : "localpin"));
    bar.hidden = !on;
    const options = { capture: true };
    const method = on ? "addEventListener" : "removeEventListener";
    document[method]("pointermove", onMove, options);
    document[method]("pointerdown", onDown, options);
    document[method]("pointerup", onUp, options);
    document[method]("click", onClick, options);
    for (const type of ["mousedown", "mouseup", "dblclick", "contextmenu"]) document[method](type, swallow, options);
    document.documentElement.style.cursor = on ? "crosshair" : "";
    // Dragging out an area would otherwise select the page's text.
    document.documentElement.style.userSelect = on ? "none" : "";
    if (!on) {
      drag = null;
      hovered = null;
      if (!composing) {
        current = null;
        below = [];
        picks = [];
        drawPicks();
        clearArea();
        showCurrent();
      }
    }
  }

  // ---- The note --------------------------------------------------------------------------------

  const union = (rects) => {
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const right = Math.max(...rects.map((r) => r.right));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  function openComposer(target) {
    composing = target;
    setPicking(false);
    const { elements, area } = target;
    picks = elements.length > 1 && !area ? elements : [];
    drawPicks();
    if (elements.length === 1 && !area) {
      current = elements[0];
      hovered = elements[0];
      below = [];
      showCurrent();
    } else {
      // Several, or an area: no single element stays highlighted under the note.
      current = null;
      hovered = null;
      below = [];
      hl.hidden = true;
      startBox.hidden = true;
      tag.hidden = true;
    }
    targetLine.textContent = "";
    pickedList.textContent = "";
    pickedList.hidden = true;
    if (area) {
      targetLine.append(el("b", { text: "Area" }), document.createTextNode(` · ${elements.length} element${elements.length === 1 ? "" : "s"}`));
    } else if (elements.length === 1) {
      const { strong, rest } = phrase(elements[0]);
      targetLine.append(el("b", { text: strong }), document.createTextNode(rest ? ` ${rest}` : ""));
    } else {
      targetLine.append(el("b", { text: `${elements.length} elements` }));
      elements.forEach((each, index) => {
        const { strong, rest } = phrase(each);
        pickedList.append(el("li", {}, el("span", { class: "num", text: String(index + 1) }), el("span", {}, el("b", { text: strong }), document.createTextNode(rest ? ` ${rest}` : ""))));
      });
      pickedList.hidden = false;
    }
    composerRect = rectOfComposing(target);
    const what = area ? "this area" : elements.length > 1 ? "these elements" : "this element";
    cam.setAttribute("aria-label", `Screenshot ${what}`);
    cam.title = `Screenshot ${what}`;
    observeButton.setAttribute("aria-label", `Observe ${what}`);
    tip.textContent = `Watch what happens to ${elements.length > 1 && !area ? "them" : "it"} while you use the page`;
    removeShot();
    removeObserved();
    pop.hidden = false;
    placeComposer();
    note.value = "";
    note.focus();
  }

  /** Where what the note is about is now: the area as dragged, or round the elements picked. */
  const rectOfComposing = ({ elements, area }) =>
    area ? { ...area, right: area.left + area.width, bottom: area.top + area.height } : union(elements.map((each) => each.getBoundingClientRect()));

  /**
   * The note box below what it is about, or above where there's no room; between them, a row with
   * Observe and the camera, until what was observed is in the note.
   */
  let composerRect = null;
  function placeComposer() {
    const rect = composerRect;
    if (!rect) return;
    const width = pop.offsetWidth || 340;
    const height = pop.offsetHeight || 180;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    const row = Boolean(composing) && !observed && !observing;
    // The camera leaves the row once its screenshot is taken.
    const camera = row && CAN_SHOOT && !shot;
    const under = rect.top + rect.height + (row ? 50 : 10);
    const above = rect.top - height - 10;
    const floor = floorFor(left, width);
    // Below where it fits, else above; where neither does, as low as the window lets it, so it
    // covers the least of what it is about.
    const top =
      under + height < floor
        ? under
        : above >= 8
          ? above
          : Math.max(8, Math.min(under, floor - height - 8));
    Object.assign(pop.style, { left: `${left}px`, top: `${top}px` });
    tools.hidden = !row;
    cam.hidden = !camera;
    if (row) {
      // Just below what's picked, at its right; inside its corner where the page ends first.
      const below = rect.bottom + 8;
      const rowWidth = tools.offsetWidth;
      Object.assign(tools.style, {
        left: `${Math.min(Math.max(8, rect.right - rowWidth), window.innerWidth - rowWidth - 8)}px`,
        top: `${below + 32 < window.innerHeight ? below : rect.bottom - 40}px`,
      });
    }
  }

  /** How far down a box may reach: the window's end, or above the dock where the two would meet. */
  function floorFor(left, width) {
    const box = dock.hidden ? null : dock.getBoundingClientRect();
    return box && left + width > box.left - 8 ? box.top - 8 : window.innerHeight;
  }

  /** The tip says what Observe does, to its left, or under it where the window ends first. */
  function showTip(on) {
    tip.hidden = !on;
    if (on) tip.classList.toggle("below", tools.getBoundingClientRect().left < tip.offsetWidth + 14);
  }

  // ---- Screenshots -------------------------------------------------------------------------------

  // The extension takes the tab's picture itself. Otherwise the browser asks the person to share this
  // tab, which only a page served over https or from localhost may ask; elsewhere there's no camera.
  const CAN_SHARE = Boolean(navigator.mediaDevices?.getDisplayMedia) && window.isSecureContext;
  const CAN_SHOOT = EXTENSION || CAN_SHARE;
  const MAX_SHOT_WIDTH = 1600;
  let shot = null; // { blob, width, height }

  /** Where an area falls in a captured frame of this tab, kept inside it and at most `max` pixels wide. */
  function cropOf(area, frame, viewport, max = MAX_SHOT_WIDTH) {
    const scale = frame.width / viewport.width;
    const sx = Math.min(Math.max(0, Math.round(area.left * scale)), frame.width - 1);
    const sy = Math.min(Math.max(0, Math.round(area.top * scale)), frame.height - 1);
    const sw = Math.max(1, Math.min(frame.width - sx, Math.round(area.width * scale)));
    const sh = Math.max(1, Math.min(frame.height - sy, Math.round(area.height * scale)));
    const fit = Math.min(1, max / sw);
    return { sx, sy, sw, sh, width: Math.max(1, Math.round(sw * fit)), height: Math.max(1, Math.round(sh * fit)) };
  }

  /** What the browser is asked to share: this tab, and nothing else. */
  const SHARE_TAB = {
    video: { displaySurface: "browser" },
    audio: false,
    preferCurrentTab: true,
    selfBrowserSurface: "include",
    surfaceSwitching: "exclude",
    monitorTypeSurfaces: "exclude",
  };

  const waitFor = (promise, ms) => Promise.race([promise, new Promise((done) => setTimeout(done, ms))]);

  /**
   * A frame of this tab with localpin's own marks out of it: hidden, two frames painted, then the
   * next frame the capture brings, or after a moment where the page sends none because nothing moves.
   */
  async function cleanFrame(video) {
    host.style.visibility = "hidden";
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    if (video.requestVideoFrameCallback) await waitFor(new Promise((done) => video.requestVideoFrameCallback(() => done())), 400);
    else await new Promise((done) => setTimeout(done, 200));
  }

  /** The area cut from a picture of the whole tab, `frame` pixels across its viewport, as a canvas. */
  function cut(source, frame, area, max) {
    const crop = cropOf(area, frame, { width: window.innerWidth, height: window.innerHeight }, max);
    const canvas = document.createElement("canvas");
    canvas.width = crop.width;
    canvas.height = crop.height;
    canvas.getContext("2d").drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.width, crop.height);
    return { canvas, width: crop.width, height: crop.height };
  }

  /** The area cut from a picture of the whole tab, as a PNG to send. */
  async function cropped(source, frame, area) {
    const { canvas, width, height } = cut(source, frame, area);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("The screenshot couldn't be made.");
    return { blob, canvas, width, height };
  }

  /**
   * The area as the person sees it. The extension takes the visible tab with localpin's own marks
   * hidden for two frames; where it may not yet (until its icon or shortcut is used on this tab),
   * the browser asks to share the tab instead.
   */
  async function capture(area) {
    if (EXTENSION) {
      host.style.visibility = "hidden";
      try {
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const image = await link.capture();
        return await cropped(image, { width: image.width, height: image.height }, area);
      } catch (error) {
        if (error?.code !== "no-access" || !CAN_SHARE) throw error;
        toast([[true, "Share this tab to take it. "], [false, "To skip this, start localpin from its toolbar icon or shortcut."]]);
      } finally {
        host.style.visibility = "";
      }
    }
    const stream = await navigator.mediaDevices.getDisplayMedia(SHARE_TAB);
    const [track] = stream.getVideoTracks();
    try {
      const surface = track?.getSettings().displaySurface;
      if (surface && surface !== "browser") throw new Error("Share this tab, not a window or the screen.");
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.srcObject = stream;
      await video.play();
      await cleanFrame(video);
      return await cropped(video, { width: video.videoWidth, height: video.videoHeight }, area);
    } finally {
      host.style.visibility = "";
      for (const each of stream.getTracks()) each.stop();
    }
  }

  /** The screenshot in the note box, as drawn (a canvas, which the page's content rules can't block). */
  function attachShot(taken) {
    shot = taken;
    taken.canvas.setAttribute("role", "img");
    taken.canvas.setAttribute("aria-label", `Screenshot, ${taken.width} × ${taken.height}`);
    shotBox.replaceChildren(
      taken.canvas,
      el("button", { type: "button", class: "x", "aria-label": "Remove screenshot", title: "Remove screenshot", onclick: () => { removeShot(); placeComposer(); note.focus(); } }, icon(CLOSE, 14)),
    );
    shotBox.hidden = false;
    placeComposer();
    note.focus();
  }

  function removeShot() {
    shot = null;
    shotBox.replaceChildren();
    shotBox.hidden = true;
  }

  const SHOT_MARGIN = 8;

  /**
   * What the screenshot takes: the area as dragged, or the picked elements where they are now, with a
   * little of what's around them, cut to the window. Nothing when they're out of view.
   */
  function shotArea({ elements, area }) {
    if (area) return area;
    const rects = elements.map((each) => each.getBoundingClientRect()).filter((rect) => rect.width || rect.height);
    if (!rects.length) return null;
    const box = union(rects);
    const left = Math.max(0, box.left - SHOT_MARGIN);
    const top = Math.max(0, box.top - SHOT_MARGIN);
    const right = Math.min(window.innerWidth, box.left + box.width + SHOT_MARGIN);
    const bottom = Math.min(window.innerHeight, box.top + box.height + SHOT_MARGIN);
    return right - left >= 1 && bottom - top >= 1 ? { left, top, width: right - left, height: bottom - top } : null;
  }

  async function shoot() {
    if (!composing || cam.getAttribute("aria-busy") === "true") return;
    const area = shotArea(composing);
    if (!area) {
      toast([[true, "No screenshot. "], [false, "Scroll what you picked into view, then try again."]]);
      return;
    }
    cam.setAttribute("aria-busy", "true");
    try {
      attachShot(await capture(area));
    } catch (error) {
      // Choosing not to share is a decision, not a fault: nothing more to say than that.
      if (error?.name === "NotAllowedError") toast([[true, "No screenshot. "], [false, "Sharing this tab wasn't allowed."]]);
      else toast([[true, "No screenshot. "], [false, error?.message ?? "It couldn't be taken."]]);
    } finally {
      cam.removeAttribute("aria-busy");
    }
  }

  function closeComposer() {
    pop.hidden = true;
    tools.hidden = true;
    removeShot();
    removeObserved();
    composerRect = null;
    composing = null;
    current = null;
    hovered = null;
    below = [];
    picks = [];
    drawPicks();
    clearArea();
    showCurrent();
  }

  // ---- Observe ---------------------------------------------------------------------------------

  // Observe watches what's picked while the person uses the page: what changes on it and round it,
  // the page's requests and errors, and what the person did, typing only as a count. It stops after a
  // minute, or 500 events, or when the person says; an agent asking to watch says for how long.
  const MAX_SECONDS = 60;
  const MAX_EVENTS = 500;
  const MAX_FRAMES = 12;
  const SHOWN_FRAMES = 4;
  const FRAME_WIDTH = 640;
  // A box that stops changing for this long has settled; changes this far apart are separate moments.
  const SETTLE_MS = 120;
  const BURST_MS = 200;
  const CHANGES = new Set(["attr", "text", "size", "move", "node", "anim"]);
  const CATEGORY = { attr: "ch", text: "ch", size: "ch", move: "ch", node: "ch", anim: "ch", request: "rq", error: "er", you: "yo", start: "mk", stop: "mk", again: "mk" };
  const TICK_COLORS = { ch: "var(--accent)", rq: "var(--tick-req)", er: "var(--rec)", yo: "var(--tick-you)" };
  const FILTERS = [["all", "All"], ["ch", "Changes"], ["rq", "Requests"], ["er", "Errors"], ["yo", "You"]];
  // Why it stopped, as the agent reads it, and as the timeline on the page tells the person.
  const STOPPED = { person: "the person stopped it", time: "the time ran out", full: `it reached ${MAX_EVENTS} events` };
  const STOPPED_YOU = { ...STOPPED, person: "you stopped it" };
  // What a frame's caption names first, when more happened than it has room for.
  const CAPTION_ORDER = ["error", "text", "size", "move", "node", "attr", "anim", "request"];
  const OBSERVE_OPTIONS = { attributes: true, attributeOldValue: true, characterData: true, childList: true, subtree: true };
  const CLICKABLE = "button, a, input, select, textarea, summary, label, [role=button], [role=link], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [role=option]";
  const TYPED = /^(?:text|search|email|url|tel|password|number)$/;

  let observing = null; // what is being observed now
  let observed = null; // what was, in the note box until the note is sent
  let starting = false;

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const quote = (text) => `“${text}”`;
  const clipText = (text, max) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
  const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
  const twoFrames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  const andList = (parts) => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`);
  const textKey = (node) => (node.textContent || "").slice(0, 5000).replace(/\s+/g, " ").trim();
  /** A box in the page's own coordinates, so scrolling the window doesn't move it. */
  const pageRect = (node) => {
    const rect = node.getBoundingClientRect();
    return { x: Math.round(rect.left + window.scrollX), y: Math.round(rect.top + window.scrollY), w: Math.round(rect.width), h: Math.round(rect.height) };
  };
  const sameRect = (a, b) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
  const distance = (dx, dy) =>
    [dx < 0 ? `${-dx} px left` : dx > 0 ? `${dx} px right` : "", dy < 0 ? `${-dy} px up` : dy > 0 ? `${dy} px down` : ""].filter(Boolean).join(", ");

  /** “Save” → “Saving…”, shown near where they differ when that is further in than shows. */
  function textChange(before, after) {
    let at = 0;
    while (at < before.length && before[at] === after[at]) at += 1;
    const from = at > 40 ? at - 20 : 0;
    const shown = (text) => (from ? "…" : "") + clipText(text.slice(from), 60);
    return `${quote(shown(before))} → ${quote(shown(after))}`;
  }

  /** What a field is called on the page: its label, or what it says it is for. */
  function fieldName(field) {
    const label = field.labels?.[0] ? quickText(field.labels[0], 40) : "";
    return label || field.getAttribute("aria-label") || field.getAttribute("placeholder") || field.getAttribute("name") || `<${field.localName}>`;
  }

  /** What was clicked, as the person would say it: “Save”, or the field's name. */
  function clickedName(target) {
    const node = target.closest(CLICKABLE) ?? target;
    const field = node.matches("input:not([type=button], [type=submit], [type=reset]), select, textarea");
    const words = field
      ? fieldName(node)
      : quickText(node, 40) || node.getAttribute("aria-label") || node.getAttribute("title") || node.getAttribute("value") || "";
    return words && !words.startsWith("<") ? quote(clipText(words, 40)) : `<${node.localName}>`;
  }

  /** What is observed: its name for the label on the page, and the timeline's first line. */
  function targetOf(nodes, area) {
    if (area) return { name: "Area", start: `Area ${area.width} × ${area.height} at ${area.x}, ${area.y}, ${plural(nodes.length, "element")}` };
    if (nodes.length > 1) return { name: `${nodes.length} elements`, start: `${nodes.length} elements: ${nodes.map((node) => phrase(node).strong).join(", ")}` };
    if (nodes.length === 1) {
      const { strong, rest } = phrase(nodes[0]);
      const rect = pageRect(nodes[0]);
      return { name: strong, start: `${strong}${rest ? ` ${rest}` : ""}, ${rect.w} × ${rect.h} at ${rect.x}, ${rect.y}` };
    }
    return { name: "the page", start: "the page" };
  }

  /** The elements beside one observed, to tell when its change moves them. */
  const siblingsOf = (node) =>
    [...(node.parentElement?.children ?? [])]
      .filter((each) => each !== node && !isOurs(each))
      .slice(0, 8)
      .map((each) => {
        const rect = pageRect(each);
        return { node: each, name: quickText(each, 20) || stepName(each), start: rect, rect };
      });

  function watchRoot(o, node) {
    const root = { node, selector: selectorOf(node), text: textKey(node), stable: pageRect(node), radius: radiusOf(node), moving: null, siblings: siblingsOf(node), gone: false, styled: -Infinity, looked: 0 };
    root.observer = new MutationObserver((records) => changed(o, root, records));
    root.observer.observe(node, OBSERVE_OPTIONS);
    return root;
  }

  /** One event in the timeline, at `at` (now unless said), counted, and on the bar. */
  function record(o, kind, text, extra = {}) {
    if (observing !== o || o.events.length >= MAX_EVENTS) return;
    const { at = performance.now(), ...fields } = extra;
    const event = { t: Number((Math.max(0, at - o.started) / 1000).toFixed(2)), kind, text: text.slice(0, 300), ...fields };
    o.events.push(event);
    if (CHANGES.has(kind)) {
      o.counts.changes += 1;
      // The first change after a quiet moment is a new moment, and gets a frame.
      if (at - o.lastChange > BURST_MS) {
        o.bursts.push(event.t);
        scheduleFrame(o, event.t);
      }
      o.lastChange = Math.max(o.lastChange, at);
    } else if (kind === "request") {
      o.counts.requests += 1;
      if (!fields.status || fields.status >= 400) o.counts.failed += 1;
    } else if (kind === "error") o.counts.errors += 1;
    else if (kind === "you") o.counts.you += 1;
    o.latest = event;
    showRec(o);
    if (o.events.length >= MAX_EVENTS) void stopObserving("full");
  }

  /** One batch of the page's changes to an observed element: its attributes, its text, what came and went. */
  function changed(o, root, records) {
    if (observing !== o) return;
    const at = performance.now();
    const attributes = new Map();
    const added = [];
    const removed = [];
    for (const each of records) {
      if (each.type === "attributes") {
        const names = attributes.get(each.target) ?? new Map();
        if (!names.has(each.attributeName)) names.set(each.attributeName, each.oldValue);
        attributes.set(each.target, names);
      } else if (each.type === "childList") {
        for (const node of each.addedNodes) if (node.nodeType === 1 && !isOurs(node)) added.push(node);
        for (const node of each.removedNodes) if (node.nodeType === 1 && !isOurs(node)) removed.push(node);
      }
    }
    const prefix = o.roots.length > 1 ? `${stepName(root.node)}: ` : "";
    const parts = [];
    let styleOnly = true;
    for (const [node, names] of attributes) {
      const who = node === root.node ? "" : `${node.localName} `;
      for (const [name, was] of names) {
        const now = node.getAttribute(name);
        if (now === was) continue;
        if (name !== "style") styleOnly = false;
        if (name === "class") {
          const before = new Set((was ?? "").split(/\s+/).filter(Boolean));
          const after = new Set((now ?? "").split(/\s+/).filter(Boolean));
          const diff = [...[...after].filter((each) => !before.has(each)).map((each) => `+${each}`), ...[...before].filter((each) => !after.has(each)).map((each) => `−${each}`)];
          if (diff.length) parts.push(`${who}class ${diff.join(" ")}`);
        } else if (name === "style") parts.push(`${who}style changed`);
        else if (was === null) parts.push(now ? `${who}${name} ${quote(clipText(now, 30))} added` : `${who}${name} added`);
        else if (now === null) parts.push(`${who}${name} removed`);
        else parts.push(`${who}${name} ${quote(clipText(was, 30))} → ${quote(clipText(now, 30))}`);
      }
    }
    // A script animating an inline style changes it every frame: that is said once in a while.
    if (parts.length && !(styleOnly && at - root.styled < 500)) {
      if (styleOnly) root.styled = at;
      record(o, "attr", prefix + (parts.length > 4 ? `${parts.slice(0, 4).join(" · ")} · …` : parts.join(" · ")), { at });
    }
    const text = textKey(root.node);
    if (text !== root.text) {
      record(o, "text", prefix + textChange(root.text, text), { at });
      root.text = text;
    }
    // What came and is still there, and what went and didn't come back.
    const came = added.filter((node) => node.isConnected);
    const went = removed.filter((node) => !node.isConnected);
    const named = (node) => {
      const words = quickText(node, 30);
      return `<${node.localName}>${words ? ` ${quote(words)}` : ""}`;
    };
    const list = (nodes) => (nodes.length > 3 ? `${nodes.slice(0, 3).map(named).join(", ")} and ${nodes.length - 3} more` : nodes.map(named).join(", "));
    const moved = [came.length ? `added ${list(came)}` : "", went.length ? `removed ${list(went)}` : ""].filter(Boolean);
    if (moved.length) record(o, "node", prefix + moved.join(" · "), { at });
  }

  /** Each frame: has an observed element's box changed, and has a change stopped changing? */
  function sample(o, now) {
    for (const root of o.roots) {
      if (!root.node.isConnected) {
        if (now - root.looked > 250) {
          root.looked = now;
          refind(o, root);
        }
        continue;
      }
      const rect = pageRect(root.node);
      if (!root.moving) {
        if (!sameRect(rect, root.stable)) root.moving = { since: now, last: now, rect };
      } else if (!sameRect(rect, root.moving.rect)) {
        root.moving.rect = rect;
        root.moving.last = now;
      } else if (now - root.moving.last >= SETTLE_MS) settle(o, root);
    }
  }

  /** A box that changed has settled: one event, from how it was to how it is, and what it pushed. */
  function settle(o, root) {
    const { since, rect } = root.moving;
    const from = root.stable;
    root.moving = null;
    root.stable = rect;
    const resized = rect.w !== from.w || rect.h !== from.h;
    // Moving with a scroll, as a fixed box or one in a panel scrolled, isn't a change.
    const scrolled = o.scrolledAt >= since - 50;
    const parts = [];
    if (resized) parts.push(`${from.w} × ${from.h} → ${rect.w} × ${rect.h}`);
    // A box that grew from one edge, or from its middle, didn't move.
    const kept = (start, size, was, wasSize) =>
      start === was || (resized && (start + size === was + wasSize || Math.abs(start + size / 2 - (was + wasSize / 2)) <= 1));
    const dx = kept(rect.x, rect.w, from.x, from.w) ? 0 : rect.x - from.x;
    const dy = kept(rect.y, rect.h, from.y, from.h) ? 0 : rect.y - from.y;
    if (!scrolled && (dx || dy)) parts.push(`moved ${distance(dx, dy)}`);
    const pushed = [];
    for (const sibling of root.siblings) {
      if (!sibling.node.isConnected) continue;
      const now = pageRect(sibling.node);
      if (!scrolled && (now.x !== sibling.rect.x || now.y !== sibling.rect.y))
        pushed.push(sameRect(now, sibling.start) ? `${sibling.name} moved back` : `${sibling.name} moved ${distance(now.x - sibling.rect.x, now.y - sibling.rect.y)}`);
      sibling.rect = now;
    }
    if (!parts.length) return;
    const prefix = o.roots.length > 1 ? `${stepName(root.node)}: ` : "";
    record(o, resized ? "size" : "move", prefix + [...parts, ...pushed.slice(0, 3)].join(" · "), { at: since });
  }

  /** An observed element the app replaced is found again by its selector, or said to be gone. */
  function refind(o, root) {
    let found = null;
    try {
      found = document.querySelector(root.selector);
    } catch {
      // Not a selector this page can use.
    }
    if (found && !isOurs(found)) {
      root.observer.disconnect();
      Object.assign(root, { node: found, text: textKey(found), stable: pageRect(found), radius: radiusOf(found), moving: null, siblings: siblingsOf(found), gone: false });
      root.observer.observe(found, OBSERVE_OPTIONS);
      record(o, "node", `replaced by a new <${found.localName}>`);
    } else if (!root.gone) {
      root.gone = true;
      record(o, "node", "removed from the page");
    }
  }

  function onAnimation(event) {
    const o = observing;
    if (!o || !(event.target instanceof Element) || isOurs(event.target) || !o.roots.some((root) => root.node.contains(event.target))) return;
    if (!o.anims.size) o.animAt = performance.now();
    o.anims.add(event.type === "transitionrun" ? `transition ${event.propertyName}` : `animation ${event.animationName}`);
  }
  /** The transitions and animations one frame started, as one event. */
  function flushAnims(o) {
    if (!o.anims.size) return;
    const all = [...o.anims];
    o.anims.clear();
    const of = (kind) => all.filter((each) => each.startsWith(kind)).map((each) => each.slice(kind.length + 1));
    const said = [["transition", of("transition")], ["animation", of("animation")]].filter(([, names]) => names.length).map(([kind, names]) => `${kind} ${names.join(", ")}`);
    record(o, "anim", said.join(" · "), { at: o.animAt });
  }

  function onYouClick(event) {
    if (!observing || !(event.target instanceof Element) || isOurs(event.target)) return;
    flushTyping(observing);
    record(observing, "you", `clicked ${clickedName(event.target)}`);
  }
  /** Typing is counted, never kept: a field's keystrokes become one event when the person moves on. */
  function onYouInput(event) {
    const o = observing;
    const field = event.target;
    if (!o || !(field instanceof Element) || isOurs(field)) return;
    if (!(field.isContentEditable || field.localName === "textarea" || (field.localName === "input" && TYPED.test(field.type)))) return;
    if (o.typing?.field !== field) {
      flushTyping(o);
      o.typing = { field, at: performance.now(), typed: 0, deleted: 0 };
    }
    const typing = o.typing;
    if (String(event.inputType).startsWith("delete")) typing.deleted += 1;
    else typing.typed += event.data?.length || 1;
    clearTimeout(typing.timer);
    typing.timer = setTimeout(() => flushTyping(o), 1500);
  }
  function flushTyping(o) {
    const typing = o.typing;
    if (!typing) return;
    clearTimeout(typing.timer);
    o.typing = null;
    const did = [typing.typed ? `typed ${plural(typing.typed, "character")}` : "", typing.deleted ? `deleted ${plural(typing.deleted, "character")}` : ""].filter(Boolean).join(" and ");
    record(o, "you", `${did} in ${fieldName(typing.field)}`, { at: typing.at });
  }
  function onYouChange(event) {
    const field = event.target;
    if (!observing || !(field instanceof HTMLSelectElement) || isOurs(field)) return;
    record(observing, "you", `chose ${quote(clipText(field.selectedOptions[0]?.textContent?.trim() ?? "", 40))} in ${fieldName(field)}`);
  }
  function onYouKey(event) {
    if (!observing || event.key !== "Enter" || !(event.target instanceof HTMLInputElement) || isOurs(event.target)) return;
    flushTyping(observing);
    record(observing, "you", `pressed Enter in ${fieldName(event.target)}`);
  }
  const onObservedScroll = () => {
    if (observing) observing.scrolledAt = performance.now();
  };

  /** A request or an error from the hook in the page's world. */
  function onHook(event) {
    const o = observing;
    if (!o || typeof event.detail !== "string") return;
    let data;
    try {
      data = JSON.parse(event.detail);
    } catch {
      return;
    }
    const at = Math.min(Math.max(Number(data.at) || 0, o.started), performance.now());
    if (data.type === "request") {
      // One begun before observing is left out, and so are localpin's own.
      if (!(Number(data.at) >= o.started) || (!EXTENSION && String(data.url).startsWith(SERVER))) return;
      const status = Number(data.status) || 0;
      const ms = Number(data.ms) || 0;
      record(o, "request", `${data.method} ${data.url} → ${status || "failed"}${status ? ` in ${ms} ms` : ""}`, { at, method: String(data.method), url: String(data.url), status, ms });
    } else if (data.type === "error") {
      const text = String(data.text);
      // An error caught and logged again is told once.
      if (o.lastError?.text === text && at - o.lastError.at < 1000) return;
      o.lastError = { text, at };
      record(o, "error", text, { at });
    }
  }

  const watchers = [
    ["click", onYouClick],
    ["input", onYouInput],
    ["change", onYouChange],
    ["keydown", onYouKey],
    ["transitionrun", onAnimation],
    ["animationstart", onAnimation],
    ["localpin:hook", onHook],
  ];

  // ---- Frames: what it looked like at each moment ------------------------------------------------

  /** Where a frame is taken: what's observed now, with a little round it, cut to the window. */
  function frameArea(o) {
    if (o.area) {
      const left = Math.max(0, o.area.x - window.scrollX);
      const top = Math.max(0, o.area.y - window.scrollY);
      const right = Math.min(window.innerWidth, o.area.x - window.scrollX + o.area.width);
      const bottom = Math.min(window.innerHeight, o.area.y - window.scrollY + o.area.height);
      return right - left >= 1 && bottom - top >= 1 ? { left, top, width: right - left, height: bottom - top } : null;
    }
    return shotArea({ elements: o.roots.map((root) => root.node).filter((node) => node.isConnected) });
  }

  /** How the observed elements look, to tell a frame that's back where it started. */
  const lookOf = (o) =>
    o.roots
      .map((root) => {
        const rect = root.node.getBoundingClientRect();
        return `${textKey(root.node)} ${Math.round(rect.width)}×${Math.round(rect.height)}`;
      })
      .join("\n");

  /**
   * A frame of what's observed, with localpin's own marks out of it. The bar stays where the frame
   * doesn't take it in, so it doesn't blink.
   */
  async function shotFrame(o, source) {
    const box = frameArea(o);
    if (!box) return null;
    const bar = rec.getBoundingClientRect();
    host.style.visibility = "hidden";
    if (!rec.hidden && (bar.right < box.left || bar.left > box.left + box.width || bar.bottom < box.top || bar.top > box.top + box.height)) rec.style.visibility = "visible";
    try {
      await twoFrames();
      const taken = await source.grab(box);
      return { canvas: taken.canvas, scale: taken.width / box.width, look: lookOf(o) };
    } finally {
      host.style.visibility = "";
      rec.style.visibility = "";
    }
  }

  /**
   * How frames are taken while observing. The extension takes the visible tab; where it may not yet,
   * or in a picker localpin served, the browser asks to share this tab, once for the whole time. No
   * frames where neither can be.
   */
  async function frameSource(o) {
    if (EXTENSION) {
      const source = {
        // The browser lets an extension take a tab twice a second.
        spacing: 550,
        grab: async (box) => {
          const image = await link.capture();
          return cut(image, { width: image.width, height: image.height }, box, FRAME_WIDTH);
        },
        stop() {},
      };
      try {
        return { ...source, first: await shotFrame(o, source) };
      } catch (error) {
        if (error?.code !== "no-access") return null;
      }
    }
    if (!CAN_SHARE) return null;
    let stream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia(SHARE_TAB);
    } catch {
      return null;
    }
    const stop = () => {
      for (const track of stream.getTracks()) track.stop();
    };
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    try {
      const surface = stream.getVideoTracks()[0]?.getSettings().displaySurface;
      if (surface && surface !== "browser") throw new Error("not this tab");
      await video.play();
    } catch {
      stop();
      return null;
    }
    const source = {
      spacing: 0,
      grab: async (box) => {
        if (video.requestVideoFrameCallback) await waitFor(new Promise((done) => video.requestVideoFrameCallback(() => done())), 400);
        else await sleep(200);
        return cut(video, { width: video.videoWidth, height: video.videoHeight }, box, FRAME_WIDTH);
      },
      stop,
    };
    try {
      return { ...source, first: await shotFrame(o, source) };
    } catch {
      return source;
    }
  }

  /** A moment's frame, a little after it begins, one at a time, at most MAX_FRAMES. */
  function scheduleFrame(o, t) {
    if (!o.source || o.frames.length + o.pending >= MAX_FRAMES) return;
    o.pending += 1;
    setTimeout(() => {
      o.grabs = o.grabs.then(async () => {
        try {
          const wait = o.source.spacing - (performance.now() - o.lastGrab);
          if (wait > 0) await sleep(wait);
          if (observing !== o) return;
          const frame = await shotFrame(o, o.source);
          if (frame) o.frames.push({ ...frame, t });
        } catch {
          // No frame this time; the timeline still has what happened.
        } finally {
          o.lastGrab = performance.now();
          o.pending -= 1;
        }
      });
    }, 150);
  }

  /**
   * The frames to keep: those of moments not seen before, the first and three spread over the rest
   * when there are more; where there are fewer, the repeats after them.
   */
  function pickFrames(frames) {
    const sorted = frames.slice().sort((a, b) => a.t - b.t);
    const fresh = sorted.filter((frame) => frame.caption !== "again");
    const n = fresh.length - 1;
    const chosen =
      fresh.length > SHOWN_FRAMES
        ? [fresh[0], ...[1, 2, 3].map((i) => fresh[Math.round((i * n) / 3)])]
        : [...fresh, ...sorted.filter((frame) => frame.caption === "again").slice(0, SHOWN_FRAMES - fresh.length)];
    return chosen.sort((a, b) => a.t - b.t);
  }

  /** A frame's caption: start, again, back where it began, or the kinds of change in its moment. */
  function captionOf(frame, o, events, rows) {
    if (frame.t === 0) return "start";
    if (rows.some((row) => row.kind === "again" && frame.t >= row.t && frame.t <= row.until)) return "again";
    const next = o.bursts.find((t) => t > frame.t) ?? Infinity;
    const kinds = new Set(events.filter((event) => event.t >= frame.t && event.t < next).map((event) => event.kind));
    const named = CAPTION_ORDER.filter((kind) => kinds.has(kind));
    const first = o.frames.find((each) => each.t === 0);
    if (first && first.look === frame.look) return ["back", ...named].slice(0, 2).join(", ");
    return named.slice(0, 2).join(", ");
  }

  /** The frames side by side, each with its time and caption: one picture the agent can read. */
  async function framesSheet(frames) {
    if (!frames.length) return null;
    const u = frames[0].scale || 1;
    const cellWidth = Math.max(...frames.map((frame) => frame.canvas.width));
    const cellHeight = Math.max(...frames.map((frame) => frame.canvas.height));
    const width = Math.round(32 * u + frames.length * cellWidth + (frames.length - 1) * 16 * u);
    const height = Math.round(16 * u + cellHeight + 20 * u + 16 * u);
    // A wide sheet is drawn smaller, so it stays one picture.
    const fit = Math.min(1, 2400 / width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * fit));
    canvas.height = Math.max(1, Math.round(height * fit));
    const g = canvas.getContext("2d");
    g.scale(fit, fit);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, width, height);
    g.font = `${11 * u}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    g.textBaseline = "top";
    frames.forEach((frame, index) => {
      const x = 16 * u + index * (cellWidth + 16 * u);
      const y = 16 * u;
      g.drawImage(frame.canvas, x + (cellWidth - frame.canvas.width) / 2, y + (cellHeight - frame.canvas.height) / 2);
      g.strokeStyle = "#e3e7eb";
      g.lineWidth = u;
      g.beginPath();
      if (g.roundRect) g.roundRect(x - u / 2, y - u / 2, cellWidth + u, cellHeight + u, 6 * u);
      else g.rect(x - u / 2, y - u / 2, cellWidth + u, cellHeight + u);
      g.stroke();
      g.fillStyle = "#5b6670";
      g.fillText(`+${frame.t.toFixed(2)} ${frame.caption}`, x, y + cellHeight + 6 * u);
    });
    return new Promise((done) => canvas.toBlob(done, "image/png"));
  }

  /** A frame as a small picture in the note box. */
  function thumbOf(frame) {
    const ratio = window.devicePixelRatio || 1;
    const canvas = el("canvas", { role: "img", "aria-label": `Frame at ${frame.t.toFixed(1)} seconds` });
    canvas.width = Math.round(64 * ratio);
    canvas.height = Math.round(40 * ratio);
    const g = canvas.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, canvas.width, canvas.height);
    const fit = Math.min(canvas.width / frame.canvas.width, canvas.height / frame.canvas.height);
    const w = frame.canvas.width * fit;
    const h = frame.canvas.height * fit;
    g.drawImage(frame.canvas, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    return canvas;
  }

  // ---- Observing: starting, the bar, stopping --------------------------------------------------

  /**
   * Starts observing what's picked, or what the agent asked to watch. The extension's hook and the
   * browser's question about sharing the tab come first, so the clock starts after them.
   */
  async function startObserving({ mode, elements = [], area, entry, seconds = MAX_SECONDS, instruction }) {
    if (observing || starting) return;
    starting = true;
    observeButton.setAttribute("aria-busy", "true");
    try {
      const nodes = elements.filter((node) => node.isConnected && !isOurs(node)).slice(0, MAX_PICKS);
      const pageArea = area
        ? { x: Math.round(area.left + window.scrollX), y: Math.round(area.top + window.scrollY), width: Math.round(area.width), height: Math.round(area.height) }
        : undefined;
      const o = {
        mode,
        entry,
        instruction,
        area: pageArea,
        roots: nodes.map((node) => ({ node })),
        target: targetOf(nodes, pageArea),
        limit: Math.min(Math.max(Math.round(seconds) || MAX_SECONDS, 5), MAX_SECONDS),
        events: [],
        counts: { changes: 0, requests: 0, failed: 0, errors: 0, you: 0 },
        frames: [],
        bursts: [],
        pending: 0,
        grabs: Promise.resolve(),
        lastGrab: 0,
        lastChange: -Infinity,
        typing: null,
        anims: new Set(),
        animAt: 0,
        scrolledAt: -Infinity,
        lastError: null,
        latest: null,
        rings: [],
        chip: null,
      };
      const [source] = await Promise.all([frameSource(o), Promise.resolve(link.hook?.()).catch(() => {})]);
      // The note was put aside while the browser asked.
      if ((mode === "person" && !composing) || observing) {
        source?.stop();
        return;
      }
      o.source = source;
      o.started = performance.now();
      if (source?.first) {
        o.frames.push({ ...source.first, t: 0 });
        o.lastGrab = o.started;
      }
      o.roots = nodes.map((node) => watchRoot(o, node));
      o.events.push({ t: 0, kind: "start", text: o.target.start });
      observing = o;
      document.dispatchEvent(new CustomEvent("localpin:arm", { detail: "on" }));
      for (const [type, handler] of watchers) document.addEventListener(type, handler, true);
      window.addEventListener("scroll", onObservedScroll, { capture: true, passive: true });
      setPicking(false);
      showPrefs(false);
      showTip(false);
      showObserving(true);
      showRec(o);
      o.clock = setInterval(() => {
        if (observing !== o) return;
        if ((performance.now() - o.started) / 1000 >= o.limit) void stopObserving("time");
        else showRec(o);
      }, 250);
      const loop = () => {
        if (observing !== o) return;
        sample(o, performance.now());
        flushAnims(o);
        placeRec(o);
        o.frame = requestAnimationFrame(loop);
      };
      o.frame = requestAnimationFrame(loop);
    } finally {
      starting = false;
      observeButton.removeAttribute("aria-busy");
    }
  }

  /** While observing, the page is the person's: the note box, the dock, pins and cards step aside. */
  function showObserving(on) {
    for (const node of [layer, pinsLayer, cards, dock]) node.hidden = on;
    if (on) for (const node of [pop, tools, hl, startBox, tag, areaBox]) node.hidden = true;
    else {
      rec.hidden = true;
      recLayer.replaceChildren();
      if (composing?.area) areaBox.hidden = false;
      showCurrent();
      drawPicks();
      placeAll();
    }
  }

  /** The bar: who is watching, the clock, what has happened so far, and Stop. */
  function showRec(o) {
    if (observing !== o) return;
    const agent = o.mode === "agent";
    rec.hidden = false;
    rec.classList.toggle("agent", agent);
    $(".rec-name").textContent = agent ? "The agent is watching" : "Observing";
    const elapsed = Math.min((performance.now() - o.started) / 1000, o.limit);
    $(".rec-time").replaceChildren(el("b", { text: clock(elapsed) }), ` / ${clock(o.limit)}`);
    const { changes, requests, errors } = o.counts;
    const counts = $(".rec-counts");
    counts.replaceChildren([plural(changes, "change"), requests ? plural(requests, "request") : ""].filter(Boolean).join(" · "));
    if (errors) counts.append(` · ${plural(errors, "error")}`);
    else if (agent) counts.append(" · ", el("span", { class: "none", text: "no errors" }));
    const latest = agent ? null : o.latest;
    $(".latest-sep").hidden = !latest;
    const latestBox = $(".latest");
    latestBox.hidden = !latest;
    if (latest)
      latestBox.replaceChildren(
        el("span", { text: `+${latest.t.toFixed(2)}` }),
        el("span", { class: `k ${CATEGORY[latest.kind]}`, text: latest.kind }),
        el("span", { class: "what", text: latest.text }),
      );
    const instruction = $(".rec-instr");
    instruction.hidden = !(agent && o.instruction);
    instruction.textContent = o.instruction ? quote(o.instruction) : "";
  }

  /** The red line round what's observed, and its label, kept on it as the page moves. */
  function placeRec(o) {
    const rects = o.area
      ? [{ left: o.area.x - window.scrollX, top: o.area.y - window.scrollY, width: o.area.width, height: o.area.height, radius: 6 }]
      : o.roots
          .filter((root) => root.node.isConnected)
          .map((root) => {
            const rect = root.node.getBoundingClientRect();
            return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, radius: root.radius };
          });
    while (o.rings.length < rects.length) {
      const ring = el("div", { class: "ring" });
      recLayer.append(ring);
      o.rings.push(ring);
    }
    o.rings.forEach((ring, index) => {
      if (rects[index]) place(ring, rects[index], rects[index].radius);
      else ring.hidden = true;
    });
    if (!o.chip) {
      o.chip = el("div", { class: "rec-tag" }, el("i"), el("b", { text: o.mode === "agent" ? "Agent is watching" : "Observing" }), el("span", { text: o.target.name }));
      recLayer.append(o.chip);
    }
    o.chip.hidden = !rects.length;
    if (!rects.length) return;
    const box = union(rects.map((rect) => ({ left: rect.left, top: rect.top, right: rect.left + rect.width, bottom: rect.top + rect.height })));
    const width = o.chip.offsetWidth;
    Object.assign(o.chip.style, {
      left: `${Math.max(4, Math.min(box.right - width, window.innerWidth - width - 4))}px`,
      top: `${box.top > 30 ? box.top - 30 : box.bottom + 6}px`,
    });
  }

  function endObserving(o) {
    clearInterval(o.clock);
    cancelAnimationFrame(o.frame);
    clearTimeout(o.typing?.timer);
    for (const root of o.roots) root.observer?.disconnect();
    for (const [type, handler] of watchers) document.removeEventListener(type, handler, true);
    window.removeEventListener("scroll", onObservedScroll, { capture: true });
    document.dispatchEvent(new CustomEvent("localpin:arm", { detail: "off" }));
  }

  /**
   * Stops: what's still settling is told, the frames still being taken are waited for, and what was
   * observed goes into the note box, or, when the agent asked, to the agent.
   */
  async function stopObserving(reason) {
    const o = observing;
    if (!o) return;
    flushTyping(o);
    for (const root of o.roots) if (root.moving) settle(o, root);
    flushAnims(o);
    const elapsed = (performance.now() - o.started) / 1000;
    o.events.push({ t: Number(elapsed.toFixed(2)), kind: "stop", text: STOPPED[reason], reason });
    observing = null;
    endObserving(o);
    showObserving(false);
    await o.grabs;
    o.source?.stop();
    const result = resultOf(o, elapsed, reason);
    if (o.mode === "agent") {
      if (composing) {
        pop.hidden = false;
        placeComposer();
      }
      await sendWatched(o.entry, result);
      return;
    }
    if (!composing) return;
    observed = result;
    pop.hidden = false;
    composerRect = rectOfComposing(composing);
    renderObserved();
    placeComposer();
    note.focus();
  }

  /** What a stretch between two things the person did adds up to: 6 changes, POST → 500 and the TypeError. */
  function summaryOf(stretch) {
    const changes = stretch.filter((event) => CHANGES.has(event.kind)).length;
    return andList(
      [
        changes ? plural(changes, "change") : "",
        ...stretch.filter((event) => event.kind === "request").map((event) => `${event.method} → ${event.status || "failed"}`),
        ...stretch.filter((event) => event.kind === "error").map((event) => `the ${event.text.match(/^[\w.]+/)?.[0] ?? "error"}`),
      ].filter(Boolean),
    );
  }

  /**
   * The timeline's rows: every event, except that what the page did after something the person did,
   * when it is all the same as an earlier time, is one row saying so.
   */
  function rowsOf(events) {
    const rows = [];
    const seen = new Map();
    let stretch = [];
    const close = () => {
      if (!stretch.length) return;
      const key = stretch
        .map((event) => (event.kind === "request" ? `request ${event.method} ${event.url} ${event.status}` : `${event.kind} ${event.text}`))
        .sort()
        .join("\n");
      const first = seen.get(key);
      if (first !== undefined && stretch.length > 1)
        rows.push({ t: stretch[0].t, kind: "again", text: `the same as at +${first.toFixed(2)}: ${summaryOf(stretch)}`, until: stretch.at(-1).t });
      else {
        rows.push(...stretch);
        if (first === undefined) seen.set(key, stretch[0].t);
      }
      stretch = [];
    };
    for (const event of events) {
      if (event.kind === "you" || event.kind === "start" || event.kind === "stop") {
        close();
        rows.push(event);
      } else stretch.push(event);
    }
    close();
    return rows;
  }

  function resultOf(o, elapsed, reason) {
    const events = o.events.slice().sort((a, b) => a.t - b.t);
    const rows = rowsOf(events);
    const frames = pickFrames(o.frames.map((frame) => ({ ...frame, caption: captionOf(frame, o, events, rows) })));
    return { mode: o.mode, target: o.target.start, instruction: o.instruction, duration: Number(elapsed.toFixed(1)), reason, counts: { ...o.counts }, events, rows, frames, open: false, filter: "all" };
  }

  /** What was observed as the server keeps it, the frames picture named by its upload. */
  function observationOf(result, file) {
    const out = ({ t, kind, text, reason, method, url, status, ms }) => ({ t, kind, text, ...(kind === "request" ? { method, url, status, ms } : {}), ...(reason ? { reason } : {}) });
    return {
      mode: result.mode,
      target: result.target,
      ...(result.instruction ? { instruction: result.instruction } : {}),
      duration: result.duration,
      stopped: STOPPED[result.reason],
      counts: result.counts,
      events: result.events.map(out),
      rows: result.rows.map(out),
      ...(file ? { frames: { file, at: result.frames.map((frame) => frame.t) } } : {}),
    };
  }

  async function uploadFrames(result) {
    const sheet = await framesSheet(result.frames);
    return sheet ? link.shot(sheet) : undefined;
  }

  // ---- What was observed, in the note box -------------------------------------------------------

  function removeObserved() {
    observed = null;
    renderObserved();
  }

  /** A row of the timeline: when, what kind, and what; a failed request's status stands out. */
  function rowOf(row) {
    let what;
    if (row.kind === "stop") what = el("span", { class: "d quiet", text: STOPPED_YOU[row.reason] ?? row.text });
    else if (row.kind === "request") {
      const status = String(row.status || "failed");
      const failed = !row.status || row.status >= 400;
      what = el("span", { class: "d" }, `${row.method} ${row.url} → `, failed ? el("b", { text: status }) : status, row.status ? ` in ${row.ms} ms` : "");
    } else what = el("span", { class: "d", text: row.text });
    return el("li", {}, el("span", { class: "t mono", text: `+${row.t.toFixed(2)}` }), el("span", { class: `k ${CATEGORY[row.kind]}`, text: row.kind }), what);
  }

  /**
   * How long it was observed, with Timeline and remove. Closed: the counts, a tick for each event,
   * and the frames. Open: the timeline, which can show one kind of event.
   */
  function renderObserved(focus) {
    const o = observed;
    obsBox.hidden = !o;
    pop.classList.toggle("wide", Boolean(o?.open));
    if (!o) {
      obsBox.replaceChildren();
      if (!pop.hidden) placeComposer();
      return;
    }
    const more = el("button", { type: "button", class: "more", "aria-expanded": String(o.open) }, document.createTextNode("Timeline"), icon(o.open ? CHEVRON_UP : CHEVRON_RIGHT, 13, 2.4));
    more.addEventListener("click", () => {
      o.open = !o.open;
      renderObserved(".more");
    });
    const remove = el("button", { type: "button", class: "x", "aria-label": "Remove what was observed", title: "Remove what was observed" }, icon(CLOSE, 14, 2.2));
    remove.addEventListener("click", () => {
      removeObserved();
      note.focus();
    });
    const parts = [el("div", { class: "obs-head" }, icon(PULSE, 15, 2.2), el("b", { text: `Observed ${o.duration.toFixed(1)} s` }), more, remove)];
    if (!o.open) {
      parts.push(
        el(
          "div",
          { class: "counts" },
          el("span", { class: "count ch", text: plural(o.counts.changes, "change") }),
          o.counts.requests ? el("span", { class: "count rq", text: plural(o.counts.requests, "request") }) : null,
          o.counts.errors ? el("span", { class: "count er", text: plural(o.counts.errors, "error") }) : null,
        ),
      );
      const ticks = el("div", { class: "ticks", "aria-hidden": "true" }, el("span", { class: "axis" }));
      // Errors and requests are drawn last, so a change at the same moment doesn't hide them.
      const order = ["yo", "ch", "rq", "er"];
      const ticked = o.events.filter((event) => TICK_COLORS[CATEGORY[event.kind]]).sort((a, b) => order.indexOf(CATEGORY[a.kind]) - order.indexOf(CATEGORY[b.kind]));
      for (const event of ticked) {
        const color = TICK_COLORS[CATEGORY[event.kind]];
        const tick = el("i");
        tick.style.left = `calc((100% - 3px) * ${o.duration ? Math.min(1, event.t / o.duration) : 0})`;
        tick.style.background = color;
        ticks.append(tick);
      }
      const start = el("span", { class: "end mono", text: "0 s" });
      const end = el("span", { class: "end mono", text: `${o.duration.toFixed(1)} s` });
      start.style.left = "0";
      end.style.right = "0";
      ticks.append(start, end);
      parts.push(ticks);
      if (o.frames.length) {
        parts.push(el("div", { class: "film" }, ...o.frames.map((frame) => el("span", {}, (frame.thumb ??= thumbOf(frame)), el("span", { class: "at mono", text: `+${frame.t.toFixed(1)} s` })))));
      }
    } else {
      const counts = { all: o.events.filter((event) => event.kind !== "start" && event.kind !== "stop").length, ch: o.counts.changes, rq: o.counts.requests, er: o.counts.errors, yo: o.counts.you };
      parts.push(
        el(
          "div",
          { class: "segs", role: "group", "aria-label": "Show" },
          ...FILTERS.filter(([key]) => key === "all" || counts[key]).map(([key, label]) => {
            const seg = el("button", { type: "button", class: "seg", "aria-pressed": String(o.filter === key), text: `${label} ${counts[key]}` });
            seg.addEventListener("click", () => {
              o.filter = key;
              renderObserved('.seg[aria-pressed="true"]');
            });
            return seg;
          }),
        ),
      );
      const rows = o.filter === "all" ? o.rows : o.events.filter((event) => CATEGORY[event.kind] === o.filter);
      parts.push(el("ol", { class: "events" }, ...rows.map(rowOf)));
      parts.push(el("p", { class: "hint", text: "Typing is kept as a count, never the words. A request keeps its method, address, status and time, not what it carried." }));
    }
    obsBox.replaceChildren(...parts);
    if (!pop.hidden) placeComposer();
    if (focus) obsBox.querySelector(focus)?.focus();
  }

  function observeComposing() {
    if (!composing) return;
    void startObserving({ mode: "person", elements: composing.elements, area: composing.area });
  }

  // ---- When the agent asks to watch ----------------------------------------------------------------

  /** What the agent asks to watch, for how long and what it asks you to do, with Not now and Start. */
  function watchAsk(entry, watch) {
    const nodes = entry.area ? [] : entry.elements.filter((node) => node.isConnected);
    const name = entry.area ? "the area" : nodes.length > 1 ? `${nodes.length} elements` : nodes.length ? phrase(nodes[0]).strong : "the page";
    const what = entry.area ? "the area" : nodes.length > 1 ? "them" : nodes.length ? textOf(nodes[0], 30) || name : "the page";
    const seconds = Math.min(Math.max(Math.round(watch.seconds) || 30, 5), MAX_SECONDS);
    const later = el("button", { type: "button", class: "ghost", text: "Not now" });
    later.addEventListener("click", () => void declineWatch(entry, later));
    const start = el("button", { type: "button", class: "primary watch" }, el("i"), document.createTextNode("Start watching"));
    start.addEventListener("click", () => {
      const area = entry.area ? rectsOf(entry)[0] : undefined;
      void startObserving({ mode: "agent", entry, elements: area ? elementsIn(area) : nodes, area, seconds, instruction: watch.instruction });
    });
    return el(
      "section",
      { class: "ask-watch", "aria-label": "The agent asks to watch" },
      el("div", { class: "head" }, el("span", { class: "dot" }), el("b", { text: `Watch ${name}` }), el("span", { class: "limit", text: `up to ${seconds} s` })),
      watch.instruction ? el("p", { class: "instr", text: quote(watch.instruction) }) : null,
      el("p", { class: "small", text: `The agent gets what happens to ${what}, with requests and errors. Typing shows only as a count.` }),
      el("div", { class: "row" }, later, start),
    );
  }

  async function declineWatch(entry, button) {
    button.disabled = true;
    try {
      await post("/answer", { id: entry.id, kind: "declined" });
      entry.status = "working";
      setPin(entry);
      placeAll();
      showCard(entry);
    } catch (error) {
      toast([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]);
      button.disabled = false;
    }
  }

  /** What was watched goes straight to the agent, which then works on, as after any answer. */
  async function sendWatched(entry, result) {
    try {
      await post("/answer", { id: entry.id, kind: "observed", observation: observationOf(result, await uploadFrames(result)) });
      entry.status = "working";
    } catch (error) {
      toast([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]);
    }
    setPin(entry);
    placeAll();
    showCard(entry);
  }

  // ---- Notes, pins and replies -----------------------------------------------------------------

  const notes = new Map();

  function toast(parts, ms = 6000) {
    const item = el("div", { class: "toast" });
    for (const [bold, text] of parts) item.append(el(bold ? "b" : "span", { text }));
    toasts.append(item);
    setTimeout(() => item.remove(), ms);
  }

  /** Where a note is now: each element's box, or the area dragged out, moved with the page's scroll. */
  function rectsOf(entry) {
    if (entry.area) {
      return [{ left: entry.area.x - window.scrollX, top: entry.area.y - window.scrollY, width: entry.area.width, height: entry.area.height, radius: 6 }];
    }
    return entry.elements.filter((each) => each.isConnected).map((each) => {
      const rect = each.getBoundingClientRect();
      return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, radius: radiusOf(each) };
    });
  }

  function setPin(entry) {
    const pin = entry.pin;
    pin.className = "pin";
    pin.textContent = "";
    if (entry.status === "done") {
      pin.classList.add("done");
      pin.append(icon(TICK, 12, 3.5));
      pin.setAttribute("aria-label", `Note ${entry.n}, answered`);
    } else if (entry.status === "ask" || entry.status === "watch") {
      pin.classList.add("ask");
      pin.textContent = "?";
      pin.setAttribute("aria-label", entry.status === "watch" ? `Note ${entry.n}, the agent asks to watch` : `Note ${entry.n}, a question for you`);
    } else {
      pin.textContent = String(entry.n);
      pin.setAttribute("aria-label", `Note ${entry.n}, being worked on`);
    }
  }

  function placeAll() {
    if (picks.length) drawPicks();
    // Mid-drag the area and its label are drawn by the drag itself.
    if (current && !drag?.active) showCurrent();
    for (const entry of notes.values()) {
      const rects = rectsOf(entry);
      const working = entry.status === "working" || entry.status === "update";
      entry.work.forEach((svg, index) => {
        const rect = rects[index];
        svg.style.display = rect && working ? "" : "none";
        if (rect && working) placeWork(svg, rect, rect.radius);
      });
      if (entry.card) placeCard(entry);
      const first = rects[0];
      entry.pin.hidden = !first || entry.status === "cleared";
      if (first) Object.assign(entry.pin.style, { left: `${Math.max(2, first.left + first.width - 12)}px`, top: `${Math.max(2, first.top - 10)}px` });
    }
  }
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(placeAll);
  };
  window.addEventListener("scroll", schedule, { capture: true, passive: true });
  window.addEventListener("resize", schedule);
  // The app re-renders and reflows under us; a slow tick keeps the boxes on their elements, and
  // finds the elements of notes put back after a reload once the app has drawn them.
  const timers = [
    setInterval(() => {
      if (!notes.size) return;
      resolveRestored();
      schedule();
    }, 500),
  ];

  const post = (path, body) => link.post(path, body);

  async function send(event) {
    event.preventDefault();
    const comment = note.value.trim();
    if (!comment || !composing) return;
    sendButton.disabled = true;
    const { elements, area } = composing;
    try {
      const pageArea = area ? { x: area.left + window.scrollX, y: area.top + window.scrollY, width: area.width, height: area.height } : undefined;
      const described = elements.map(describe);
      let taken;
      if (shot) taken = { file: await link.shot(shot.blob), width: shot.width, height: shot.height };
      const observation = observed ? observationOf(observed, await uploadFrames(observed)) : undefined;
      const { id } = await post("/feedback", {
        comment,
        url: location.href,
        title: document.title,
        element: described[0],
        ...(described.length > 1 ? { elements: described } : {}),
        ...(pageArea ? { area: pageArea } : {}),
        ...(taken ? { shot: taken } : {}),
        ...(observation ? { observation } : {}),
        viewport: { width: window.innerWidth, height: window.innerHeight },
      });
      const entry = { id, n: notes.size + 1, comment, elements, selectors: described.map((each) => each.selector), area: pageArea, status: "working", reply: undefined, thread: [], draft: "", card: undefined };
      entry.work = (pageArea ? [0] : elements).map(() => workBox());
      entry.pin = el("button", { type: "button", class: "pin", onclick: () => openCard(entry) });
      pinsLayer.append(entry.pin);
      setPin(entry);
      notes.set(id, entry);
      closeComposer();
      placeAll();
      // The note becomes its thread at once: what was said, and the agent working on it.
      showCard(entry);
      if (keepPicking) setPicking(true);
    } catch (error) {
      toast([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]);
    } finally {
      sendButton.disabled = false;
    }
  }

  const ago = (at) => {
    const minutes = Math.floor((Date.now() - at) / 60_000);
    if (minutes < 1) return "now";
    if (minutes < 60) return `${minutes} min`;
    return `${Math.floor(minutes / 60)} h`;
  };

  /** The reply's words, with `code` in backticks shown as code, and the files it names as chips. */
  function words(message) {
    const text = el("p", { class: "msg" });
    message.split(/(`[^`]+`)/).forEach((piece) => {
      if (piece.startsWith("`") && piece.endsWith("`") && piece.length > 2) text.append(el("code", { text: piece.slice(1, -1) }));
      else if (piece) text.append(document.createTextNode(piece));
    });
    const plain = message.replace(/`[^`]+`/g, " ");
    const files = [...new Set(plain.match(/[\w@./-]+\.(?:tsx?|jsx?|mjs|cjs|css|scss|html|vue|svelte|astro|py|rb|go|rs|md|json)\b/g) ?? [])].slice(0, 4);
    const chips = files.length ? el("div", { class: "chips" }, ...files.map((file) => el("code", { text: file.split("/").at(-1) }))) : undefined;
    return [text, chips];
  }

  function locate(entry) {
    const rects = rectsOf(entry);
    const target = entry.area ? undefined : entry.elements.find((each) => each.isConnected);
    if (target) target.scrollIntoView({ block: "center", behavior: "smooth" });
    else if (entry.area) window.scrollTo({ top: Math.max(0, entry.area.y - 120), behavior: "smooth" });
    setTimeout(() => {
      for (const rect of rectsOf(entry).length ? rectsOf(entry) : rects) flash(rect, rect.radius, "locate");
    }, 350);
  }

  function clearNote(entry) {
    entry.status = "cleared";
    hideCard(entry);
    entry.pin.hidden = true;
    placeAll();
    for (const rect of rectsOf(entry)) flash(rect, rect.radius);
  }

  /**
   * The person answered: their words join the thread, the card stays open, and it shows the agent
   * working, as the moving line round the element does, until the next reply comes into it.
   */
  function backToWork(entry, message) {
    entry.thread.push(message);
    entry.draft = "";
    entry.status = "working";
    setPin(entry);
    placeAll();
    showCard(entry);
  }

  /** Closes the thread, as fixed or resolved: the agent hears which, and the pin and card go. */
  async function closeThread(entry, kind, button) {
    if (button) button.disabled = true;
    try {
      await post("/answer", { id: entry.id, kind });
      clearNote(entry);
    } catch (error) {
      toast([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]);
      if (button) button.disabled = false;
    }
  }

  function answerBox(entry, kind, card) {
    const prompt = { answer: "Your answer", reply: "Your reply", "not-quite": "What's still wrong" }[kind];
    const box = el("textarea", { "aria-label": prompt, placeholder: prompt });
    // A reply arriving while the person writes re-draws the card; what they wrote stays.
    box.value = entry.draft ?? "";
    box.addEventListener("input", () => (entry.draft = box.value));
    const sendAnswer = el("button", { type: "button", class: "primary" }, document.createTextNode("Send"), el("kbd", { text: SEND_KEYS }));
    const submit = async () => {
      const text = box.value.trim();
      if (!text) return;
      sendAnswer.disabled = true;
      try {
        await post("/answer", { id: entry.id, kind, text });
        backToWork(entry, { from: "you", text, kind, at: new Date().toISOString() });
      } catch (error) {
        toast([[true, "Not sent. "], [false, `Is localpin still running? (${error.message})`]]);
        sendAnswer.disabled = false;
      }
    };
    sendAnswer.addEventListener("click", submit);
    box.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        submit();
      }
      event.stopPropagation();
    });
    const row = el("div", { class: "row" });
    // A question can be let go unanswered; a reply or a "not quite" opened by mistake, put back.
    if (kind === "answer") row.append(el("button", { type: "button", class: "ghost", text: "Resolve", onclick: () => closeThread(entry, "resolved") }));
    else row.append(el("button", { type: "button", class: "ghost", text: "Cancel", onclick: () => showCard(entry) }));
    row.append(sendAnswer);
    card.append(el("label", {}, box), row);
    setTimeout(() => box.focus(), 0);
  }

  /**
   * A card sits right below what it answers, as a comment thread does on a canvas; above it where
   * there is no room below, and in the corner when the element is gone.
   */
  function placeCard(entry) {
    const card = entry.card;
    if (!card) return;
    const rects = rectsOf(entry);
    const width = card.offsetWidth || 360;
    const height = card.offsetHeight || 200;
    if (rects.length === 0) {
      Object.assign(card.style, { left: `${window.innerWidth - width - 16}px`, top: `${window.innerHeight - height - 64}px` });
      return;
    }
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.top + r.height));
    const x = Math.min(Math.max(8, left), window.innerWidth - width - 8);
    const floor = floorFor(x, width);
    let y = bottom + 10;
    if (y + height > floor - 8) y = top - height - 10;
    if (y < 8) y = Math.max(8, Math.min(floor - height - 8, bottom + 10));
    Object.assign(card.style, { left: `${x}px`, top: `${y}px` });
  }

  const SEEN_KEY = "localpin:seen";
  const seenReplies = () => {
    try {
      return new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]"));
    } catch {
      return new Set();
    }
  };
  const replyKey = (entry) => `${entry.id}@${entry.reply?.at}`;
  /** The tab is showing and its window has focus: you are looking at it, not at your terminal. */
  const inView = () => document.visibilityState === "visible" && document.hasFocus();
  // The card open in this tab, so a reload, or this picker swapping itself for a newer one, opens it again.
  const OPEN_KEY = "localpin:open";
  const remember = (id) => {
    try {
      if (id) sessionStorage.setItem(OPEN_KEY, id);
      else sessionStorage.removeItem(OPEN_KEY);
    } catch {
      // Storage refused: the card stays closed after a reload, which is harmless.
    }
  };
  const remembered = () => {
    try {
      return sessionStorage.getItem(OPEN_KEY);
    } catch {
      return null;
    }
  };
  function markSeen(entry) {
    try {
      const seen = seenReplies();
      seen.add(replyKey(entry));
      sessionStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-200)));
    } catch {
      // Storage refused: a reply may open again after a reload, which is harmless.
    }
    // The extension counts replies not yet seen on its icon; one shown in the tab you are in is seen.
    if (EXTENSION && entry.reply && inView()) link.seen(entry.id, entry.reply.at);
  }

  /** The reply as a card: who and when, the note it answers, its words, and what the person can do. */
  function showCard(entry, { answering = false } = {}) {
    const reply = entry.reply;
    if (reply) markSeen(entry);
    const card = el("article", { class: `card${answering ? " answering" : ""}`, "aria-label": `Reply to note ${entry.n}` });
    const when = el("span", { class: "when", text: reply ? ago(reply.received) : "" });
    const close = el("button", { type: "button", class: "x", "aria-label": "Close", onclick: () => (entry.status === "done" ? clearNote(entry) : hideCard(entry)) }, icon(CLOSE, 14, 2.2));
    card.append(el("header", {}, el("span", { class: "av", "aria-hidden": "true", text: "A" }), el("span", { class: "who", text: "Agent" }), when, close));
    const asking = entry.status === "ask" || entry.status === "watch";
    const badge = el("span", { class: "num", text: asking ? "?" : String(entry.n) });
    if (entry.status === "done") badge.style.background = "var(--ok)";
    if (asking) badge.style.background = "var(--ask)";
    card.append(el("button", { type: "button", class: "quote", "aria-label": `Show note ${entry.n} on the page`, onclick: () => locate(entry) }, badge, el("span", { class: "text", text: entry.comment }), icon(LOCATE, 14)));
    // The whole conversation: each reply and each of the person's answers, oldest first, then the
    // agent at work where the next word is theirs.
    const thread = el("div", { class: "thread" });
    const messages = entry.thread?.length ? entry.thread : reply ? [{ from: "agent", text: reply.message }] : [];
    for (const message of messages) {
      const mine = message.from === "you";
      thread.append(
        el(
          "div",
          { class: `bubble ${mine ? "you" : "agent"}` },
          el("span", { class: "from", text: mine ? "You" : "Agent" }),
          ...(mine ? [el("p", { class: "msg", text: message.text })] : words(message.text).filter(Boolean)),
        ),
      );
    }
    if (entry.status === "working")
      thread.append(
        el(
          "div",
          { class: "typing", role: "status" },
          el("span", { class: "dots", "aria-hidden": "true" }, el("i"), el("i"), el("i")),
          el("span", { text: "Agent is working on it" }),
        ),
      );
    card.append(thread);
    // Every reply can be answered and closed: work done is Fixed or Not quite; a question is answered
    // or let go; anything else, an update or an answer to the person's question, gets Reply or Resolve.
    const closing = (kind, label) => {
      const button = el("button", { type: "button", class: "fixed" }, icon(TICK, 14, 3), document.createTextNode(label));
      button.addEventListener("click", () => closeThread(entry, kind, button));
      return button;
    };
    if (reply && entry.status === "done" && !answering) {
      card.append(el("div", { class: "row" }, el("button", { type: "button", class: "ghost", text: "Not quite", onclick: () => showCard(entry, { answering: true }) }), closing("fixed", "Fixed")));
    } else if (reply && entry.status === "done" && answering) {
      answerBox(entry, "not-quite", card);
    } else if (reply && entry.status === "ask") {
      answerBox(entry, "answer", card);
    } else if (reply && entry.status === "watch") {
      card.append(watchAsk(entry, reply.watch ?? {}));
    } else if (reply && entry.status === "update" && !answering) {
      card.append(el("div", { class: "row" }, el("button", { type: "button", class: "ghost", text: "Reply", onclick: () => showCard(entry, { answering: true }) }), closing("resolved", "Resolve")));
    } else if (reply && entry.status === "update" && answering) {
      answerBox(entry, "reply", card);
    }
    // One thread open at a time; any other stays a click away on its pin.
    for (const other of notes.values()) if (other !== entry && other.card) hideCard(other);
    if (entry.card) entry.card.replaceWith(card);
    else cards.append(card);
    entry.card = card;
    entry.when = when;
    placeCard(entry);
    thread.scrollTop = thread.scrollHeight;
    remember(entry.id);
  }

  function hideCard(entry) {
    entry.card?.remove();
    entry.card = undefined;
    if (remembered() === entry.id) remember(undefined);
  }

  function openCard(entry) {
    if (entry.card) hideCard(entry);
    else showCard(entry);
  }

  timers.push(
    setInterval(() => {
      for (const entry of notes.values()) if (entry.card && entry.reply && entry.when) entry.when.textContent = ago(entry.reply.received);
    }, 30_000),
  );

  const samePage = (url) => {
    try {
      const sent = new URL(url);
      return sent.origin === location.origin && sent.pathname === location.pathname;
    } catch {
      return false;
    }
  };
  /**
   * Finds a note's elements again by their selectors: after a reload, once the app has drawn them,
   * and whenever a re-render has replaced the ones it had.
   */
  function resolveRestored() {
    for (const entry of notes.values()) {
      if (!entry.selectors || entry.area || entry.elements.some((each) => each.isConnected)) continue;
      entry.elements = entry.selectors.flatMap((selector) => {
        try {
          const found = document.querySelector(selector);
          return found && !isOurs(found) ? [found] : [];
        } catch {
          return [];
        }
      });
      if (entry.elements.length && entry.work.length !== entry.elements.length) {
        for (const svg of entry.work) svg.remove();
        entry.work = entry.elements.map(() => workBox());
      }
    }
  }

  /** A note's conversation, oldest first: the agent's replies and the person's answers that had words. */
  function threadOf(note) {
    return [
      ...note.replies.map((reply) => ({ from: "agent", text: reply.message, kind: reply.kind, at: reply.at })),
      ...note.answers.filter((answer) => answer.text).map((answer) => ({ from: "you", text: answer.text, kind: answer.kind, at: answer.at })),
    ].sort((a, b) => String(a.at).localeCompare(String(b.at)));
  }

  /** Where a note stands from its replies and the person's answers, the latest of either deciding. */
  function standing(note) {
    const events = [
      ...note.replies.map((reply) => ({ at: reply.at, reply })),
      ...note.answers.map((answer) => ({ at: answer.at, answer })),
    ].sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const last = events.at(-1);
    const reply = note.replies.at(-1);
    if (!last) return { status: "working" };
    if (last.answer) return last.answer.kind === "fixed" || last.answer.kind === "resolved" ? { status: "cleared" } : { status: "working", reply };
    const kind = last.reply.kind ?? (last.reply.done === false ? "update" : "done");
    return { status: kind === "ask" || kind === "watch" || kind === "update" ? kind : "done", reply };
  }

  /**
   * After a reload, often the agent's own change reloading the app, puts back this page's notes:
   * their pins and lines, and the card of any reply not yet seen in this tab.
   */
  async function restore() {
    let list;
    try {
      list = await link.notes();
    } catch {
      return;
    }
    const seen = seenReplies();
    for (const note of list) {
      if (notes.has(note.id) || !samePage(note.url)) continue;
      const { status, reply } = standing(note);
      if (status === "cleared") continue;
      const entry = {
        id: note.id,
        n: notes.size + 1,
        comment: note.comment,
        elements: [],
        selectors: note.selectors?.length ? note.selectors : note.selector ? [note.selector] : [],
        area: note.area,
        status,
        reply: reply ? { ...reply, received: Date.parse(reply.at) || Date.now() } : undefined,
        thread: threadOf(note),
        draft: "",
        card: undefined,
        work: note.area ? [workBox()] : [],
      };
      entry.pin = el("button", { type: "button", class: "pin", onclick: () => openCard(entry) });
      pinsLayer.append(entry.pin);
      setPin(entry);
      notes.set(note.id, entry);
    }
    resolveRestored();
    placeAll();
    // The newest reply not yet seen opens; the others wait on their pins, already counted as seen.
    const unseen = [...notes.values()]
      .filter((entry) => entry.reply && (entry.status === "done" || entry.status === "ask" || entry.status === "watch") && !seen.has(replyKey(entry)))
      .sort((a, b) => String(a.reply.at).localeCompare(String(b.reply.at)));
    for (const entry of unseen.slice(0, -1)) markSeen(entry);
    // A reply not yet seen is the news; otherwise the card that was open stays open.
    const open = notes.get(remembered() ?? "");
    if (unseen.length) showCard(unseen.at(-1));
    else if (open) showCard(open);
  }

  // ---- Updating itself ------------------------------------------------------------------------

  let unlisten;
  /**
   * localpin restarted with a newer picker: once nothing is being written, this copy takes itself
   * down and loads the new one, which puts the notes back.
   */
  function update(version) {
    const busy =
      picking || !pop.hidden || observing || starting || [...notes.values()].some((entry) => entry.card?.querySelector("textarea")?.value.trim());
    if (busy) {
      setTimeout(() => update(version), 2000);
      return;
    }
    teardown();
    const script = document.createElement("script");
    script.src = `${SERVER}/picker.js?t=${TOKEN}&v=${version}`;
    document.documentElement.appendChild(script);
  }

  function teardown() {
    if (observing) {
      const o = observing;
      observing = null;
      endObserving(o);
      o.source?.stop();
    }
    setPicking(false);
    unlisten?.();
    for (const timer of timers) clearInterval(timer);
    document.removeEventListener("keydown", onDocumentKey, true);
    document.removeEventListener("keyup", onKeyUp, true);
    document.removeEventListener("pointerdown", closePrefsOutside, true);
    window.removeEventListener("scroll", schedule, { capture: true });
    window.removeEventListener("resize", schedule);
    document.removeEventListener("visibilitychange", onBack);
    window.removeEventListener("focus", onBack);
    host.remove();
    delete window.__localpin;
  }

  /** A reply to one of this page's notes goes into its card; says whether the note was this page's. */
  function onReply(reply) {
    const entry = notes.get(reply?.id);
    if (!entry) return false; // a note from another page or an earlier visit
    // The extension may bring a reply twice, when it reconnects after the browser put it to sleep.
    if (entry.thread.some((message) => message.from === "agent" && message.at && message.at === reply.at)) return true;
    const kind = reply.kind ?? (reply.done === false ? "update" : "done");
    entry.reply = { ...reply, received: Date.now() };
    entry.thread.push({ from: "agent", text: reply.message, kind, at: reply.at });
    entry.status = kind === "ask" || kind === "watch" || kind === "update" ? kind : "done";
    setPin(entry);
    placeAll();
    // While observing, the card waits on its pin.
    if (!observing) showCard(entry);
    return true;
  }

  function listen() {
    unlisten = link.listen({
      // The extension carries its own picker, so only a served one swaps itself for a newer one.
      hello: (version) => {
        if (!EXTENSION && version && version !== VERSION) update(version);
      },
      reply: onReply,
    });
  }

  // A reply that came while you were in another tab or app is seen when you come back to its card.
  function onBack() {
    if (!EXTENSION || !inView()) return;
    for (const entry of notes.values()) if (entry.card && entry.reply) link.seen(entry.id, entry.reply.at);
  }
  document.addEventListener("visibilitychange", onBack);
  window.addEventListener("focus", onBack);

  // ---- Wiring ------------------------------------------------------------------------------------

  fab.replaceChildren(mark(18), document.createTextNode("localpin"));
  fab.addEventListener("click", () => {
    if (!pop.hidden) closeComposer();
    setPicking(!picking);
  });
  // Keep picker on: after a note is sent or put aside, picking goes on until Picking or Esc. The
  // choice is kept for this site.
  const KEEP_KEY = "localpin:keep-picking";
  let keepPicking = false;
  try {
    keepPicking = localStorage.getItem(KEEP_KEY) === "on";
  } catch {
    // Storage refused: the switch starts off.
  }
  const gear = $(".gear");
  const prefs = $(".prefs");
  const keepSwitch = $(".switch");
  const showPrefs = (open) => {
    prefs.hidden = !open;
    gear.setAttribute("aria-expanded", String(open));
  };
  const closePrefsOutside = (event) => {
    if (!prefs.hidden && !isOurs(event.target)) showPrefs(false);
  };
  gear.append(icon(SLIDERS, 17));
  gear.addEventListener("click", () => showPrefs(prefs.hidden));
  keepSwitch.setAttribute("aria-checked", String(keepPicking));
  keepSwitch.addEventListener("click", () => {
    keepPicking = !keepPicking;
    keepSwitch.setAttribute("aria-checked", String(keepPicking));
    try {
      localStorage.setItem(KEEP_KEY, keepPicking ? "on" : "off");
    } catch {
      // Storage refused: the choice lasts until the page reloads.
    }
  });
  document.addEventListener("pointerdown", closePrefsOutside, true);
  const putAside = () => {
    closeComposer();
    if (keepPicking) setPicking(true);
  };
  root.querySelector(".cancel").addEventListener("click", putAside);
  pop.addEventListener("submit", send);
  cam.append(icon(CAMERA, 17));
  cam.addEventListener("click", () => void shoot());
  observeButton.addEventListener("click", observeComposing);
  for (const [type, on] of [["mouseenter", true], ["focus", true], ["mouseleave", false], ["blur", false]]) observeButton.addEventListener(type, () => showTip(on));
  $(".stop").addEventListener("click", () => void stopObserving("person"));
  note.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) send(event);
    if (event.key === "Escape") putAside();
    event.stopPropagation();
  });
  function onDocumentKey(event) {
    // Esc stops observing, and only that.
    if (observing && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      void stopObserving("person");
      return;
    }
    if (observing) return;
    if (event.key === "Escape" && !prefs.hidden) {
      event.preventDefault();
      showPrefs(false);
      return;
    }
    // In the extension the shortcut is the browser's, so it works before localpin is on the page.
    if (!EXTENSION && event.altKey && event.shiftKey && event.code === "KeyF") {
      event.preventDefault();
      if (!pop.hidden) closeComposer();
      setPicking(!picking);
      return;
    }
    onKey(event);
  }
  document.addEventListener("keydown", onDocumentKey, true);
  document.addEventListener("keyup", onKeyUp, true);

  listen();
  // The hook in the page's world reads React's names now; it watches requests only once Observe arms it.
  Promise.resolve(link.hook?.()).catch(() => {});
  restore();
  window.__localpin = {
    toggle: () => {
      if (observing || starting) return;
      if (!pop.hidden) closeComposer();
      setPicking(!picking);
    },
    teardown,
    // The extension opens a note's card when its notification is clicked.
    open: (id) => {
      const entry = notes.get(id);
      if (entry) showCard(entry);
      return Boolean(entry);
    },
  };
})();
