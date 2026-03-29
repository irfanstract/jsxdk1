import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Tests: exports target arrays and object condition fallbacks
// - exports['.'] is an array; first existing target should be used
// - exports['.'] as object should pick condition 'import' given DEFAULT_CONDITIONS

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-condarr-"));
const pkgA = path.join(tmp, "arrpkg");
fs.mkdirSync(pkgA, { recursive: true });
fs.writeFileSync(path.join(pkgA, "package.json"), JSON.stringify({
  name: "arrpkg",
  exports: {
    ".": ["./notfound.mjs", "./fallback.mjs"]
  }
}, null, 2));
fs.writeFileSync(path.join(pkgA, "fallback.mjs"), "export default 'ok'", "utf8");

const pkgB = path.join(tmp, "objpkg");
fs.mkdirSync(pkgB, { recursive: true });
fs.writeFileSync(path.join(pkgB, "package.json"), JSON.stringify({
  name: "objpkg",
  exports: {
    ".": { "import": "./esm.js", "default": "./def.js" }
  }
}, null, 2));
fs.writeFileSync(path.join(pkgB, "esm.js"), "export default 'esm'", "utf8");
fs.writeFileSync(path.join(pkgB, "def.js"), "export default 'def'", "utf8");

const r = new NodeResolver();
const parentA = pathToFileURL(path.join(pkgA, "caller.js")).href;
const resA = r.resolve("arrpkg", parentA);
if (!resA.url.startsWith("file:")) throw new Error("arrpkg did not resolve to a file URL");
if (!resA.url.endsWith("/fallback.mjs") && !resA.url.endsWith("\\fallback.mjs")) throw new Error(`unexpected arrpkg resolution: ${resA.url}`);

const parentB = pathToFileURL(path.join(pkgB, "caller.js")).href;
const resB = r.resolve("objpkg", parentB);
if (!resB.url.endsWith("/esm.js") && !resB.url.endsWith("\\esm.js")) throw new Error(`unexpected objpkg resolution: ${resB.url}`);

console.log("condition-array.test.ts OK");
