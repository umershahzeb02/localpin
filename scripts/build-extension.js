#!/usr/bin/env node
// Builds the extension's copy of the picker from src/picker.js, so the extension and the server run
// the same picker; Observe's hook from src/hook.js, which the extension runs in the page's own world;
// and the mark from src/logo.js for the extension's popup. Run it after changing any of them:
// `npm run build:extension`. A test fails while the built files are behind.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { MARK_PATHS } from "../src/logo.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BUILT = "// Built from src/%s by `npm run build:extension`. Change that file, not this one.\n";

/** Each built file's path in the repository, and what it holds. */
export function extensionFiles() {
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const source = readFileSync(join(root, "src", "picker.js"), "utf8");
  const hook = readFileSync(join(root, "src", "hook.js"), "utf8").trim();
  const swaps = [
    ['"__LOCALPIN_EXTENSION__"', '"yes"'],
    ['"__LOCALPIN_SERVER__"', '""'],
    ['"__LOCALPIN_TOKEN__"', '""'],
    ['"__LOCALPIN_VERSION__"', JSON.stringify(`extension-${version}`)],
    ['"__LOCALPIN_MARK__"', JSON.stringify(MARK_PATHS)],
    // The extension runs the hook itself, as hook.js.
    ['"__LOCALPIN_HOOK__"', "null"],
  ];
  let picker = source;
  for (const [placeholder, value] of swaps) {
    if (!picker.includes(placeholder)) throw new Error(`src/picker.js no longer has ${placeholder}`);
    picker = picker.replace(placeholder, () => value);
  }
  return {
    "extension/picker.js": BUILT.replace("%s", "picker.js") + picker,
    "extension/hook.js": `${BUILT.replace("%s", "hook.js") + hook}();\n`,
    "extension/mark.js": `${BUILT.replace("%s", "logo.js")}export const MARK = ${JSON.stringify(MARK_PATHS)};\n`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [path, text] of Object.entries(extensionFiles())) {
    writeFileSync(join(root, path), text);
    process.stdout.write(`wrote ${path}\n`);
  }
}
