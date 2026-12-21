// Next's static export on Windows writes prefetch files as nested folders (__next.a/b/__PAGE__.txt)
// but the browser requests dotted names (__next.a.b.__PAGE__.txt). Flatten them; no-op elsewhere.
import fs from "node:fs";
import path from "node:path";

let moved = 0;
function flatten(dir, parent, prefix) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const from = path.join(dir, entry.name);
    const name = `${prefix}.${entry.name}`;
    if (entry.isDirectory()) flatten(from, parent, name);
    else { fs.renameSync(from, path.join(parent, name)); moved++; }
  }
  fs.rmdirSync(dir);
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) flatten(full, dir, entry.name);
    else if (entry.name !== "_next") walk(full);
  }
}
walk("out");
if (moved) console.log(`fix-export: renamed ${moved} prefetch files`);
