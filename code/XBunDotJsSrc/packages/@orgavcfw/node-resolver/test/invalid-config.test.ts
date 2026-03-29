import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Test: invalid package configuration (exports object mixing dot and non-dot keys)
// Expectation: resolver should throw an Error indicating invalid package configuration

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-invalid-"));
const pkg = path.join(tmp, "badpkg");
fs.mkdirSync(pkg, { recursive: true });
fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({
  name: "badpkg",
  exports: {
    ".": "./main.js",
    "other": "./other.js"
  }
}, null, 2));
fs.writeFileSync(path.join(pkg, "main.js"), "export default 'x'", "utf8");

const r = new NodeResolver();
const parent = pathToFileURL(path.join(pkg, "caller.js")).href;

let threw = false;
try {
  r.resolve("badpkg", parent);
} catch (e) {
  threw = true;
}
if (!threw) throw new Error("expected invalid package configuration to throw");

console.log("invalid-config.test.ts OK");
