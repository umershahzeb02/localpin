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
  const VERSION = "extension-0.3.1";
  // The localpin mark's paths, a compass in a 200 × 200 box; the server puts them in.
  const MARK = ["M192.2 100.0C192.3 104.0 192.1 108.1 191.8 112.1C191.4 116.1 190.8 120.1 189.9 124.1C189.1 128.1 187.9 132.0 186.4 135.8C184.9 139.6 183.1 143.3 181.0 146.8C178.9 150.3 176.5 153.6 173.9 156.7C171.4 159.9 168.5 162.8 165.6 165.6C162.7 168.4 159.7 171.1 156.5 173.6C153.2 176.0 149.9 178.4 146.4 180.3C142.9 182.3 139.1 184.0 135.3 185.3C131.5 186.6 127.6 187.5 123.6 188.1C119.7 188.8 115.7 188.9 111.7 189.0C107.8 189.0 103.9 188.8 100.0 188.6C96.1 188.3 92.3 188.0 88.5 187.6C84.6 187.1 80.8 186.7 77.0 186.0C73.1 185.3 69.3 184.5 65.5 183.2C61.8 182.0 58.1 180.5 54.6 178.6C51.1 176.8 47.8 174.6 44.6 172.2C41.5 169.7 38.6 167.0 35.8 164.2C33.1 161.4 30.5 158.3 28.1 155.2C25.7 152.0 23.5 148.7 21.6 145.3C19.6 141.8 17.9 138.2 16.5 134.6C15.2 130.9 14.1 127.1 13.3 123.2C12.4 119.4 11.9 115.5 11.5 111.6C11.1 107.8 10.9 103.9 10.8 100.0C10.7 96.1 10.6 92.2 10.8 88.3C10.9 84.3 11.2 80.3 11.8 76.4C12.4 72.4 13.2 68.4 14.5 64.6C15.8 60.8 17.4 57.0 19.4 53.5C21.4 50.0 23.8 46.6 26.4 43.5C28.9 40.4 31.8 37.5 34.7 34.7C37.6 31.9 40.6 29.2 43.8 26.7C46.9 24.2 50.2 21.8 53.6 19.6C57.0 17.5 60.6 15.4 64.3 13.8C68.0 12.2 71.9 10.8 75.8 9.8C79.8 8.8 83.8 8.2 87.9 7.9C91.9 7.6 96.0 7.6 100.0 7.8C104.0 8.1 108.0 8.6 111.9 9.3C115.9 10.1 119.7 11.1 123.5 12.4C127.2 13.7 130.9 15.3 134.3 17.1C137.8 19.0 141.1 21.2 144.1 23.5C147.2 25.9 150.1 28.5 152.9 31.1C155.7 33.7 158.3 36.4 160.9 39.1C163.5 41.8 166.1 44.5 168.7 47.3C171.3 50.1 173.9 52.9 176.3 55.9C178.7 59.0 181.1 62.2 183.1 65.6C185.0 69.0 186.8 72.6 188.1 76.4C189.5 80.1 190.4 84.1 191.1 88.0C191.8 91.9 192.1 96.0 192.2 100.0ZM177.5 89.2C176.8 85.9 175.9 82.6 174.7 79.5C173.5 76.4 172.0 73.4 170.3 70.5C168.7 67.7 166.7 65.0 164.7 62.4C162.8 59.9 160.6 57.5 158.4 55.1C156.3 52.8 154.1 50.6 151.9 48.3C149.7 46.1 147.5 43.8 145.1 41.7C142.7 39.6 140.3 37.4 137.7 35.5C135.1 33.7 132.3 31.9 129.4 30.5C126.5 29.1 123.4 27.9 120.3 27.1C117.1 26.2 113.9 25.7 110.6 25.3C107.4 24.9 104.2 24.8 100.9 24.8C97.6 24.8 94.4 24.8 91.1 25.1C87.9 25.4 84.6 25.7 81.3 26.3C78.1 27.0 74.9 27.8 71.7 28.9C68.6 30.0 65.5 31.4 62.6 33.0C59.7 34.6 56.9 36.5 54.2 38.5C51.6 40.5 49.0 42.7 46.6 45.0C44.2 47.3 41.9 49.8 39.8 52.4C37.7 55.1 35.8 57.8 34.1 60.7C32.5 63.6 31.0 66.8 29.9 69.9C28.8 73.1 28.1 76.4 27.5 79.6C26.9 82.9 26.6 86.2 26.4 89.5C26.2 92.8 26.1 96.0 26.1 99.3C26.0 102.6 26.0 105.8 26.2 109.1C26.4 112.4 26.6 115.8 27.2 119.1C27.8 122.3 28.5 125.7 29.7 128.8C30.8 131.9 32.4 135.0 34.1 137.9C35.9 140.7 38.0 143.4 40.2 145.9C42.4 148.4 44.9 150.6 47.4 152.8C49.9 154.9 52.6 156.9 55.3 158.7C58.0 160.5 60.8 162.2 63.7 163.7C66.6 165.1 69.6 166.4 72.7 167.4C75.7 168.5 78.9 169.3 82.0 169.9C85.1 170.5 88.3 171.0 91.4 171.3C94.6 171.7 97.7 171.9 100.9 172.1C104.1 172.2 107.3 172.3 110.5 172.2C113.7 172.1 117.0 171.9 120.2 171.4C123.4 170.8 126.7 170.0 129.7 168.9C132.8 167.8 135.8 166.4 138.7 164.7C141.5 163.1 144.2 161.2 146.9 159.2C149.5 157.2 152.0 155.0 154.4 152.8C156.9 150.6 159.3 148.3 161.6 145.9C163.9 143.4 166.2 140.9 168.2 138.2C170.2 135.4 172.2 132.5 173.7 129.4C175.2 126.4 176.4 123.1 177.3 119.8C178.2 116.5 178.7 113.0 179.0 109.6C179.3 106.2 179.2 102.7 179.0 99.3C178.7 95.9 178.2 92.5 177.5 89.2Z","M105.0 45.5Q106.1 59.7 107.8 73.8A4.4 4.4 0 0 0 114.0 77.3Q119.7 74.8 125.2 72.1A3.9 3.9 0 0 1 130.2 77.9Q126.8 81.9 124.2 86.5A4.3 4.3 0 0 0 127.3 93.3Q141.4 93.4 155.2 95.8A3.6 3.6 0 0 1 155.5 103.0Q142.0 106.3 128.2 107.9A4.0 4.0 0 0 0 125.3 113.6Q127.0 119.7 130.8 124.7A4.4 4.4 0 0 1 124.6 130.6Q119.5 127.4 114.2 124.8A4.0 4.0 0 0 0 108.4 127.4Q103.6 145.7 99.9 164.3A3.4 3.4 0 0 1 93.2 163.8Q90.8 146.3 90.7 128.6A4.8 4.8 0 0 0 83.9 124.6Q79.8 126.9 75.4 128.6A3.9 3.9 0 0 1 70.4 122.9Q74.3 118.8 76.3 113.5A4.0 4.0 0 0 0 73.3 107.4Q59.8 105.6 46.3 104.6A3.9 3.9 0 0 1 46.0 96.9Q59.5 95.9 72.5 92.2A5.1 5.1 0 0 0 76.2 85.0Q72.3 79.0 70.0 72.3A3.8 3.8 0 0 1 75.6 67.5Q80.6 70.9 85.5 74.5A3.9 3.9 0 0 0 91.6 72.1Q95.1 58.8 97.0 45.1A4.1 4.1 0 0 1 105.0 45.5ZM113.0 96.1C112.9 95.0 112.7 93.8 112.2 92.8C111.7 91.8 111.0 90.8 110.2 90.0C109.3 89.3 108.2 88.8 107.2 88.3C106.2 87.7 105.2 87.2 104.1 86.9C103.1 86.6 101.9 86.5 100.8 86.7C99.7 86.8 98.7 87.5 97.7 87.9C96.8 88.4 95.9 88.9 95.1 89.5C94.2 90.0 93.4 90.6 92.7 91.3C91.9 91.9 91.2 92.6 90.5 93.4C89.7 94.2 88.8 95.1 88.4 96.1C87.9 97.1 87.6 98.3 87.5 99.4C87.5 100.5 88.0 101.7 88.3 102.7C88.6 103.8 89.0 104.9 89.5 105.9C90.1 106.9 90.8 107.9 91.6 108.6C92.4 109.3 93.5 109.9 94.5 110.3C95.5 110.8 96.6 111.1 97.6 111.3C98.7 111.5 99.8 111.5 100.8 111.5C101.8 111.4 102.9 111.2 103.9 111.0C104.9 110.8 106.1 110.7 107.1 110.2C108.0 109.8 109.0 109.1 109.7 108.3C110.4 107.5 110.8 106.4 111.2 105.4C111.7 104.5 112.1 103.5 112.4 102.5C112.7 101.5 113.0 100.5 113.1 99.4C113.2 98.3 113.2 97.2 113.0 96.1Z","M107.2 100.4C107.3 101.1 107.2 102.0 106.9 102.7C106.6 103.4 106.1 104.1 105.5 104.6C104.9 105.1 104.1 105.3 103.4 105.5C102.7 105.7 102.0 105.9 101.3 105.8C100.6 105.7 100.0 105.3 99.4 105.1C98.7 104.8 97.9 104.7 97.4 104.3C96.8 103.9 96.3 103.3 96.0 102.6C95.6 102.0 95.5 101.1 95.5 100.4C95.6 99.7 95.9 99.0 96.1 98.3C96.4 97.6 96.6 96.8 97.2 96.3C97.7 95.7 98.5 95.5 99.2 95.2C99.9 95.0 100.6 94.8 101.3 94.8C102.0 94.8 102.8 95.0 103.4 95.4C104.0 95.7 104.6 96.1 105.1 96.6C105.5 97.1 105.7 97.8 106.1 98.4C106.4 99.0 107.1 99.7 107.2 100.4Z"];
  // Built into the extension, the picker runs in the extension's own world, beside its bridge.
  const EXTENSION = "yes" === "yes";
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
  :host { --bg: #ffffff; --fg: #14171a; --muted: #5b6670; --line: #dfe4e8; --well: #f5f6f8; --accent: #1b7fc4; --accent-fg: #ffffff; --ok: #1f8a52; --ok-soft: rgba(31, 138, 82, 0.35); --ask: #b45f06; --bar: rgba(255, 255, 255, 0.72); --bar-fg: #6e6e73; --key: #ffffff; --key-fg: #1d1d1f; --chip: #f1f3f5; --shadow: rgba(0, 0, 0, 0.18); }
  @media (prefers-color-scheme: dark) { :host { --bg: #1a1e22; --fg: #eef1f4; --muted: #a3adb7; --line: #323940; --well: #23282d; --accent: #5fb4ec; --accent-fg: #0d1a24; --ok: #5cc98e; --ok-soft: rgba(92, 201, 142, 0.4); --ask: #f0a04b; --bar: rgba(30, 34, 38, 0.72); --bar-fg: #a3adb7; --key: #2c3238; --key-fg: #eef1f4; --chip: #2a3036; --shadow: rgba(0, 0, 0, 0.45); } }
  * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", ui-sans-serif, system-ui, "Segoe UI", sans-serif; }
  button { cursor: pointer; }
  button:focus-visible, textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  [hidden] { display: none !important; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; }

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

  .cam { pointer-events: auto; position: fixed; display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 9999px; background: var(--bg); color: var(--fg); box-shadow: 0 0 0 1px var(--line), 0 6px 16px var(--shadow); }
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

  .toasts { position: fixed; right: 16px; bottom: 64px; display: grid; gap: 8px; justify-items: end; }
  .toast { pointer-events: auto; max-width: 360px; padding: 10px 12px; border-radius: 10px; background: var(--bg); color: var(--fg); font-size: 13px; line-height: 1.45; box-shadow: 0 0 0 1px var(--line), 0 10px 30px var(--shadow); }
  .toast b { font-weight: 600; }
</style>
<div class="layer"></div>
<div class="box hl" hidden></div>
<div class="box start" hidden></div>
<div class="box area" hidden></div>
<button class="cam" type="button" hidden aria-label="Screenshot" title="Screenshot"></button>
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
  <div class="shot" hidden></div>
  <textarea aria-label="Your note" placeholder="What should change here?"></textarea>
  <div class="row">
    <button class="ghost cancel" type="button">Cancel</button>
    <button class="primary send" type="submit">Send<kbd>${SEND_KEYS}</kbd></button>
  </div>
</form>
<div class="pins"></div>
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

  // Framework layers (routers, providers, boundaries) say nothing about where in the app it is.
  const FRAMEWORK = /^(LayoutRouterContext|SegmentViewNode|ClientPageRoot|ClientSegmentRoot|InnerLayoutRouter|OuterLayoutRouter|RenderFromTemplateContext|ScrollAndFocusHandler|InnerScrollAndFocusHandler|LoadingBoundary|HotReload|AppRouter|Router|ServerRoot|Root|AppContainer|ReactDevOverlay|DevRootHTTPAccessFallbackBoundary)$|(Provider|Context|Boundary|Consumer|Handler|HandlerNew|Router)$/;

  const fiberOf = (node) => {
    const key = Object.keys(node).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
    return key ? node[key] : undefined;
  };
  const nameOfType = (type) =>
    type && typeof type !== "string"
      ? type.displayName || type.name || type.render?.displayName || type.render?.name || type.type?.displayName || type.type?.name
      : undefined;
  const usable = (name) => name && name.length > 2 && !/^(Anonymous|Fragment|Suspense)$/.test(name) && !FRAMEWORK.test(name);

  // React keeps each element's fiber on the DOM node in development; its owners name the components.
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
    return { components: [], source: undefined };
  }

  /** The component an element is the outermost node of, so a step out names the card, not its tag. */
  function ownName(target) {
    const fiber = fiberOf(target);
    for (let owner = fiber?.return; owner && typeof owner.type !== "string"; owner = owner.return) {
      const name = nameOfType(owner.type);
      if (usable(name)) return name;
    }
    return undefined;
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
    if (!current || !current.isConnected) {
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
    composerRect = area ? { ...area, right: area.left + area.width, bottom: area.top + area.height } : union(elements.map((each) => each.getBoundingClientRect()));
    const what = area ? "this area" : elements.length > 1 ? "these elements" : "this element";
    cam.setAttribute("aria-label", `Screenshot ${what}`);
    cam.title = `Screenshot ${what}`;
    removeShot();
    pop.hidden = false;
    placeComposer();
    note.value = "";
    note.focus();
  }

  /** The note box below what it is about, or above where there's no room; the camera between. */
  let composerRect = null;
  function placeComposer() {
    const rect = composerRect;
    if (!rect) return;
    const width = 340;
    const height = pop.offsetHeight || 180;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
    // What's picked keeps a row under it for the camera, unless its screenshot is already taken.
    const camera = Boolean(composing) && CAN_SHOOT && !shot;
    const under = rect.top + rect.height + (camera ? 50 : 10);
    const above = rect.top - height - 10;
    // Below where it fits, else above; where neither does, as low as the window lets it, so it
    // covers the least of what it is about.
    const top =
      under + height < window.innerHeight
        ? under
        : above >= 8
          ? above
          : Math.max(8, Math.min(under, window.innerHeight - height - 8));
    Object.assign(pop.style, { left: `${left}px`, top: `${top}px` });
    cam.hidden = !camera;
    if (camera) {
      // Just below what's picked, at its right; inside its corner where the page ends first.
      const below = rect.bottom + 8;
      Object.assign(cam.style, {
        left: `${Math.min(Math.max(8, rect.right - 32), window.innerWidth - 40)}px`,
        top: `${below + 32 < window.innerHeight ? below : rect.bottom - 40}px`,
      });
    }
  }

  // ---- Screenshots -------------------------------------------------------------------------------

  // The extension takes the tab's picture itself. Otherwise the browser asks the person to share this
  // tab, which only a page served over https or from localhost may ask; elsewhere there's no camera.
  const CAN_SHARE = Boolean(navigator.mediaDevices?.getDisplayMedia) && window.isSecureContext;
  const CAN_SHOOT = EXTENSION || CAN_SHARE;
  const MAX_SHOT_WIDTH = 1600;
  let shot = null; // { blob, width, height }

  /** Where an area falls in a captured frame of this tab, kept inside it and at most MAX_SHOT_WIDTH wide. */
  function cropOf(area, frame, viewport) {
    const scale = frame.width / viewport.width;
    const sx = Math.min(Math.max(0, Math.round(area.left * scale)), frame.width - 1);
    const sy = Math.min(Math.max(0, Math.round(area.top * scale)), frame.height - 1);
    const sw = Math.max(1, Math.min(frame.width - sx, Math.round(area.width * scale)));
    const sh = Math.max(1, Math.min(frame.height - sy, Math.round(area.height * scale)));
    const fit = Math.min(1, MAX_SHOT_WIDTH / sw);
    return { sx, sy, sw, sh, width: Math.max(1, Math.round(sw * fit)), height: Math.max(1, Math.round(sh * fit)) };
  }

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

  /** The area cut from a picture of the whole tab, `frame` pixels across its viewport. */
  async function cropped(source, frame, area) {
    const crop = cropOf(area, frame, { width: window.innerWidth, height: window.innerHeight });
    const canvas = document.createElement("canvas");
    canvas.width = crop.width;
    canvas.height = crop.height;
    canvas.getContext("2d").drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, crop.width, crop.height);
    const blob = await new Promise((done) => canvas.toBlob(done, "image/png"));
    if (!blob) throw new Error("The screenshot couldn't be made.");
    return { blob, canvas, width: crop.width, height: crop.height };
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
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: "browser" },
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: "include",
      surfaceSwitching: "exclude",
      monitorTypeSurfaces: "exclude",
    });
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
    cam.hidden = true;
    removeShot();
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
    } else if (entry.status === "ask") {
      pin.classList.add("ask");
      pin.textContent = "?";
      pin.setAttribute("aria-label", `Note ${entry.n}, a question for you`);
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
      const { id } = await post("/feedback", {
        comment,
        url: location.href,
        title: document.title,
        element: described[0],
        ...(described.length > 1 ? { elements: described } : {}),
        ...(pageArea ? { area: pageArea } : {}),
        ...(taken ? { shot: taken } : {}),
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
    let y = bottom + 10;
    if (y + height > window.innerHeight - 8) y = top - height - 10;
    if (y < 8) y = Math.max(8, Math.min(window.innerHeight - height - 8, bottom + 10));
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
    const badge = el("span", { class: "num", text: entry.status === "ask" ? "?" : String(entry.n) });
    if (entry.status === "done") badge.style.background = "var(--ok)";
    if (entry.status === "ask") badge.style.background = "var(--ask)";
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
    return { status: kind === "ask" ? "ask" : kind === "update" ? "update" : "done", reply };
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
      .filter((entry) => entry.reply && (entry.status === "done" || entry.status === "ask") && !seen.has(replyKey(entry)))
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
      picking || !pop.hidden || [...notes.values()].some((entry) => entry.card?.querySelector("textarea")?.value.trim());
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
    entry.status = kind === "ask" ? "ask" : kind === "update" ? "update" : "done";
    setPin(entry);
    placeAll();
    showCard(entry);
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
  note.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) send(event);
    if (event.key === "Escape") putAside();
    event.stopPropagation();
  });
  function onDocumentKey(event) {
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
  restore();
  window.__localpin = {
    toggle: () => {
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
