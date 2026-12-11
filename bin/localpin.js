#!/usr/bin/env node
import { closeSync, existsSync, openSync, readFileSync, readSync, statSync, unwatchFile, watchFile } from "node:fs";
import { appendLine, readLines, storeAt } from "../src/store.js";
import { join } from "node:path";
import { lineFor, timelineLines } from "../src/format.js";
import { startServer } from "../src/server.js";

const HELP = `localpin: point at any element of your app, or any site, leave a note, and it lands in your agent's session.

Usage
  npx localpin [start]          Start the server (port 3999) and print the setup page
  npx localpin watch            Print each new note, and each answer to a reply, as it arrives
                                (run this in your agent's session)
  npx localpin reply <id> <message...> [--ask | --open]
                                Answer a note on the page. Plain: it's done, and the person can say
                                Fixed or Not quite. --ask: a question they answer on the page.
                                --open: an update while the work goes on
  npx localpin reply <id> <message...> --watch "<what to do>" [--for <seconds>]
                                Ask to watch the note's element while the person does what you say
                                (30 s, at most 60). What happens comes back as a timeline
  npx localpin timeline <id>    What Observe saw, one line per event
  npx localpin list             The latest notes and whether they have a reply
  npx localpin show <id>        Everything a note carries, as JSON

Options
  --port <n>          Port for the server (default 3999)
  --host <address>    Address to listen on (default 127.0.0.1)
  --dir <path>        Where notes are kept (default .localpin)
  --local-only        Accept notes only from pages on localhost (and any --allow-origin);
                      by default any site you open the picker on may send them
  --allow-origin <url>  With --local-only, also accept notes from this origin
`;

function parse(argv) {
  const options = { port: 3999, host: "127.0.0.1", dir: ".localpin", allowOrigins: [], localOnly: false, open: false, ask: false, watch: undefined, seconds: undefined };
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--port") options.port = Number(argv[++i]);
    else if (arg === "--host") options.host = argv[++i];
    else if (arg === "--dir") options.dir = argv[++i];
    else if (arg === "--allow-origin") options.allowOrigins.push(argv[++i]);
    else if (arg === "--local-only") options.localOnly = true;
    else if (arg === "--open") options.open = true;
    else if (arg === "--ask") options.ask = true;
    else if (arg === "--watch") options.watch = argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[++i] : "";
    else if (arg === "--for") options.seconds = Number(argv[++i]);
    else if (arg === "-h" || arg === "--help") positional.unshift("help");
    else positional.push(arg);
  }
  return { command: positional[0] ?? "start", args: positional.slice(1), options };
}

async function start(options) {
  const { port, token, store, stop } = await startServer(options);
  const self = `http://localhost:${port}`;
  process.stdout.write(
    `localpin is running at ${self}\n` +
      `  Setup page:  ${self}/\n` +
      `  Script tag:  <script src="${self}/picker.js?t=${token}" defer></script>\n` +
      `  Notes:       ${store.inbox}\n` +
      `  In your agent's session, run: npx localpin watch${options.dir !== ".localpin" ? ` --dir ${options.dir}` : ""}\n`,
  );
  const quit = async () => {
    await stop();
    process.exit(0);
  };
  process.on("SIGINT", quit);
  process.on("SIGTERM", quit);
}

function watch(options) {
  const { inbox } = storeAt(options.dir);
  let offset = existsSync(inbox) ? statSync(inbox).size : 0;
  let carry = "";
  // Only notes go to stdout, so a watcher that treats each line as an event sees nothing else.
  process.stderr.write(`localpin: watching ${inbox} for notes\n`);
  const readNew = () => {
    if (!existsSync(inbox)) return;
    const size = statSync(inbox).size;
    if (size < offset) offset = 0;
    if (size === offset) return;
    const fd = openSync(inbox, "r");
    const buffer = Buffer.alloc(size - offset);
    readSync(fd, buffer, 0, buffer.length, offset);
    closeSync(fd);
    offset = size;
    const lines = (carry + buffer.toString("utf8")).split("\n");
    carry = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        process.stdout.write(`${lineFor(JSON.parse(line))}\n`);
      } catch {
        // A line still being written is read again with the next change.
      }
    }
  };
  watchFile(inbox, { interval: 400 }, readNew);
  const quit = () => {
    unwatchFile(inbox);
    process.exit(0);
  };
  process.on("SIGINT", quit);
  process.on("SIGTERM", quit);
}

async function reply(options, args) {
  const [id, ...words] = args;
  const message = words.join(" ").trim();
  if (!id || !message) {
    process.stderr.write('Usage: npx localpin reply <id> <message...> [--ask | --open | --watch "<what to do>" [--for <seconds>]]\n');
    process.exit(2);
  }
  const store = storeAt(options.dir);
  const kind = options.watch !== undefined ? "watch" : options.ask ? "ask" : options.open ? "update" : "done";
  const done = kind === "done";
  const watch = kind === "watch" ? { ...(options.watch ? { instruction: options.watch } : {}), ...(options.seconds ? { seconds: options.seconds } : {}) } : undefined;
  if (existsSync(store.serverFile)) {
    const running = JSON.parse(readFileSync(store.serverFile, "utf8"));
    try {
      const response = await fetch(`http://127.0.0.1:${running.port}/reply`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-localpin-token": running.token },
        body: JSON.stringify({ id, message, kind, ...(watch ? { watch } : {}) }),
      });
      if (response.ok) {
        const { delivered, extensions } = await response.json();
        process.stdout.write(
          delivered
            ? `Replied to #${id} on ${delivered} open page(s).\n`
            : extensions
              ? `Replied to #${id}; the localpin extension has it.\n`
              : `Saved the reply to #${id}; no page is open to show it.\n`,
        );
        return;
      }
    } catch {
      // Not running after all: keep the reply in the file below.
    }
  }
  appendLine(store.replies, { id, message, kind, done, ...(watch ? { watch } : {}), at: new Date().toISOString() });
  process.stdout.write(`localpin isn't running, so the reply to #${id} is saved but not shown on a page.\n`);
}

function list(options) {
  const store = storeAt(options.dir);
  const replies = readLines(store.replies);
  const notes = readLines(store.inbox)
    .filter((entry) => entry.type !== "answer")
    .slice(-20);
  if (notes.length === 0) {
    process.stdout.write("No notes yet.\n");
    return;
  }
  for (const note of notes) {
    const answered = replies.some((r) => r.id === note.id);
    process.stdout.write(`${answered ? "✓" : "·"} ${lineFor(note)}\n`);
  }
}

function show(options, args) {
  const note = readLines(storeAt(options.dir).inbox).find((n) => n.type !== "answer" && n.id === args[0]);
  if (!note) {
    process.stderr.write(`No note #${args[0]}.\n`);
    process.exit(1);
  }
  process.stdout.write(`${JSON.stringify(note, null, 2)}\n`);
}

function timeline(options, args) {
  const id = args[0] ?? "";
  const file = join(storeAt(options.dir).observations, `${id}.json`);
  if (!/^[0-9a-f]{6}(?:-\d+)?$/.test(id) || !existsSync(file)) {
    process.stderr.write(`No timeline #${id}.\n`);
    process.exit(1);
  }
  process.stdout.write(`${timelineLines(JSON.parse(readFileSync(file, "utf8"))).join("\n")}\n`);
}

const { command, args, options } = parse(process.argv.slice(2));
if (command === "help") process.stdout.write(HELP);
else if (command === "start") await start(options);
else if (command === "watch") watch(options);
else if (command === "reply") await reply(options, args);
else if (command === "list") list(options);
else if (command === "show") show(options, args);
else if (command === "timeline") timeline(options, args);
else {
  process.stderr.write(`Unknown command "${command}".\n\n${HELP}`);
  process.exit(2);
}
