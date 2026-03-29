import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Test: conditional exports selection
// - exports['.'] is an object with keys for conditions (e.g., import, require, default)
// - with default resolver conditions ["node","import"] the 'import' branch should be chosen

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-cond-"));
const pkg = path.join(tmp, "condpkg");
fs.mkdirSync(pkg, { recursive: true });
fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({
  name: "condpkg",
  exports: {
    ".": { "import": "./esm.js", "require": "./cjs.js", "default": "./def.js" }
  }
}, null, 2));
fs.writeFileSync(path.join(pkg, "esm.js"), "export default 'esm'", "utf8");
fs.writeFileSync(path.join(pkg, "cjs.js"), "module.exports = 'cjs'", "utf8");
fs.writeFileSync(path.join(pkg, "def.js"), "export default 'def'", "utf8");

const r = new NodeResolver();
const parent = pathToFileURL(path.join(pkg, "caller.js")).href;

const res = r.resolve("condpkg", parent);
if (!res.url.startsWith("file:")) throw new Error(`expected file: url, got ${res.url}`);
if (!res.url.endsWith("/esm.js") && !res.url.endsWith("\\esm.js")) throw new Error(`unexpected conditional resolution: ${res.url}`);

console.log("exports-conditions.test.ts OK");
