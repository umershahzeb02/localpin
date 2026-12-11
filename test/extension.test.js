import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { extensionFiles } from "../scripts/build-extension.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(root, path), "utf8");

test("the extension's picker and mark are built from the current source", () => {
  for (const [path, text] of Object.entries(extensionFiles())) {
    assert.equal(read(path), text, `${path} is behind: run npm run build:extension`);
  }
});

test("the extension's picker asks the extension, and carries no server or token of its own", () => {
  const picker = read("extension/picker.js");
  assert.doesNotMatch(picker, /__LOCALPIN_[A-Z]+__/);
  assert.match(picker, /const EXTENSION = "yes" === "yes";/);
  assert.match(picker, /const SERVER = "";/);
  assert.match(picker, /const TOKEN = "";/);
  assert.match(picker, /const MARK = \["M/);
});

test("the extension's manifest has the package's version, and every file it names is there", () => {
  const manifest = JSON.parse(read("extension/manifest.json"));
  assert.equal(manifest.version, JSON.parse(read("package.json")).version);
  const named = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    ...Object.values(manifest.icons),
    ...Object.values(manifest.action.default_icon),
  ];
  for (const file of named) assert.ok(existsSync(join(root, "extension", file)), file);
  // It reaches localpin on this machine by itself, and any other site only when asked.
  assert.deepEqual(manifest.host_permissions, ["http://localhost/*", "http://127.0.0.1/*"]);
  assert.ok(!manifest.permissions.includes("tabs"));
  assert.ok(!JSON.stringify(manifest).includes("<all_urls>"));
});

test("the popup and the scripts the extension puts on a page are there", () => {
  for (const file of ["popup.html", "popup.js", "popup.css", "bridge.js", "picker.js", "mark.js", "hook.js"]) {
    assert.ok(existsSync(join(root, "extension", file)), file);
  }
  const background = read("extension/background.js");
  assert.match(background, /files: \["bridge\.js", "picker\.js"\]/);
});

test("the store zip holds every extension file, manifest at the top, the same bytes each time", async () => {
  const { packExtension } = await import("../scripts/pack-extension.js");
  const { version } = JSON.parse(read("package.json"));
  const { name, names, zip } = packExtension();
  assert.equal(name, `localpin-extension-${version}.zip`);
  for (const path of ["manifest.json", "background.js", "bridge.js", "picker.js", "popup.html", "icons/128.png"]) assert.ok(names.includes(path), path);
  assert.ok(names.every((path) => !path.startsWith("extension/")));
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50);
  assert.ok(packExtension().zip.equals(zip));
});
