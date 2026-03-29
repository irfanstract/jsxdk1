import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Test: imports pattern matching and wildcard expansion
// - #alias -> ./lib/internal.js
// - #plug/* -> ./plugins/*.js

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-imp-"));
const pkg = path.join(tmp, "imppkg");
fs.mkdirSync(path.join(pkg, "lib"), { recursive: true });
fs.mkdirSync(path.join(pkg, "plugins"), { recursive: true });
fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({
  name: "imppkg",
  imports: {
    "#alias": "./lib/internal.js",
    "#plug/*": "./plugins/*.js"
  }
}, null, 2));
fs.writeFileSync(path.join(pkg, "lib", "internal.js"), "export const i = 1", "utf8");
fs.writeFileSync(path.join(pkg, "plugins", "one.js"), "export const one = 1", "utf8");

const r = new NodeResolver();
const parent = pathToFileURL(path.join(pkg, "caller.js")).href;

const res1 = r.resolve("#alias", parent);
if (!res1.url.startsWith("file:")) throw new Error(`expected file: url for imports alias, got ${res1.url}`);
if (!res1.url.endsWith("/lib/internal.js") && !res1.url.endsWith("\\lib\\internal.js")) throw new Error(`unexpected imports alias resolution: ${res1.url}`);

const res2 = r.resolve("#plug/one", parent);
if (!res2.url.startsWith("file:")) throw new Error(`expected file: url for imports pattern, got ${res2.url}`);
if (!res2.url.endsWith("/plugins/one.js") && !res2.url.endsWith("\\plugins\\one.js")) throw new Error(`unexpected imports pattern resolution: ${res2.url}`);

console.log("imports-patterns.test.ts OK");
