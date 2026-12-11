import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * Where a project's notes live: `inbox.jsonl` (notes from the page), `replies.jsonl` (answers
 * sent back), `shots/` (screenshots notes carry), `observations/` (what Observe saw, a timeline
 * each) and `server.json` (the running server's port and token, so `reply` can reach it).
 */
export function storeAt(dir = ".localpin") {
  const root = resolve(dir);
  mkdirSync(root, { recursive: true });
  // Notes are working data for one person's session, never something to commit.
  const ignore = join(root, ".gitignore");
  if (!existsSync(ignore)) writeFileSync(ignore, "*\n");
  return {
    root,
    inbox: join(root, "inbox.jsonl"),
    replies: join(root, "replies.jsonl"),
    serverFile: join(root, "server.json"),
    tokenFile: join(root, "token"),
    shots: join(root, "shots"),
    observations: join(root, "observations"),
  };
}

export function appendLine(file, value) {
  appendFileSync(file, `${JSON.stringify(value)}\n`);
}

export function readLines(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
}
