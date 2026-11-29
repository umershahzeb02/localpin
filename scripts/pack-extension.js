#!/usr/bin/env node
// Packs the extension folder into dist/localpin-extension-<version>.zip, with manifest.json at the top,
// which is what the Chrome Web Store takes and what unzips to a folder for Load unpacked. The zip is
// the same bytes each time for the same files, so a release can be checked against a fresh build.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "extension");

function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith("."))
    .flatMap((entry) => (entry.isDirectory() ? filesIn(join(dir, entry.name)) : [join(dir, entry.name)]));
}

// 1 January 2000, in the zip's DOS format, for every file.
const DOS_TIME = 0;
const DOS_DATE = ((2000 - 1980) << 9) | (1 << 5) | 1;

export function packExtension() {
  const { version } = JSON.parse(readFileSync(join(folder, "manifest.json"), "utf8"));
  const names = filesIn(folder).map((file) => relative(folder, file).split(sep).join("/")).sort();
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const name of names) {
    const data = readFileSync(join(folder, name));
    const packed = deflateRawSync(data, { level: 9 });
    const [method, body] = packed.length < data.length ? [8, packed] : [0, data];
    const path = Buffer.from(name);
    const fields = (header) => {
      header.writeUInt16LE(method, header.length === 30 ? 8 : 10);
      const at = header.length === 30 ? 10 : 12;
      header.writeUInt16LE(DOS_TIME, at);
      header.writeUInt16LE(DOS_DATE, at + 2);
      header.writeUInt32LE(crc32(data), at + 4);
      header.writeUInt32LE(body.length, at + 8);
      header.writeUInt32LE(data.length, at + 12);
      header.writeUInt16LE(path.length, at + 16);
      return header;
    };
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt32LE(offset, 42);
    locals.push(fields(local), path, body);
    centrals.push(fields(central), path);
    offset += 30 + path.length + body.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(names.length, 8);
  end.writeUInt16LE(names.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return { name: `localpin-extension-${version}.zip`, names, zip: Buffer.concat([...locals, directory, end]) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { name, names, zip } = packExtension();
  mkdirSync(join(root, "dist"), { recursive: true });
  writeFileSync(join(root, "dist", name), zip);
  console.log(`wrote dist/${name}: ${names.length} files, ${(zip.length / 1024).toFixed(1)} kB`);
}
