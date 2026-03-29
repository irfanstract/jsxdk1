import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Tests: pattern exports combined with extensionless lookup
// - exports './feature/*' -> './lib/*.js' and request 'pkg/feature/bar' should resolve to lib/bar.js
// - ensure extensionless pattern replacement yields correct .js target

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-pattern-"));
const pkg = path.join(tmp, "patpkg");
fs.mkdirSync(path.join(pkg, "lib"), { recursive: true });
fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({
  name: "patpkg",
  exports: {
    "./feature/*": "./lib/*.js"
  }
}, null, 2));
fs.writeFileSync(path.join(pkg, "lib", "bar.js"), "export const bar = 1", "utf8");

const r = new NodeResolver();
const parent = pathToFileURL(path.join(pkg, "caller.js")).href;
const res = r.resolve("patpkg/feature/bar", parent);
if (!res.url.startsWith("file:")) throw new Error(`expected file url, got ${res.url}`);
if (!res.url.endsWith("/lib/bar.js") && !res.url.endsWith("\\lib\\bar.js")) throw new Error(`unexpected pattern resolution: ${res.url}`);

console.log("pattern-extensionless-combo.test.ts OK");
