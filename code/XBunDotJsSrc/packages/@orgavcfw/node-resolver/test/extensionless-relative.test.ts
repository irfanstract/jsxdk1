import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Tests: extensionless imports and relative imports
// - package-level extensionless import: `pkg/lib/file` should find `file.js`
// - relative import `./lib/file` should resolve relative to parent file URL

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-extrel-"));
const pkg = path.join(tmp, "extpkg");
fs.mkdirSync(path.join(pkg, "lib"), { recursive: true });
fs.writeFileSync(path.join(pkg, "package.json"), JSON.stringify({ name: "extpkg" }, null, 2));
fs.writeFileSync(path.join(pkg, "lib", "file.js"), "export const a = 1", "utf8");
fs.writeFileSync(path.join(pkg, "lib", "file.json"), JSON.stringify({ x: 2 }), "utf8");
fs.writeFileSync(path.join(pkg, "lib", "search.tsx"), 'export const C = () => ""', "utf8");

const r = new NodeResolver();
const parent = pathToFileURL(path.join(pkg, "caller.js")).href;

{
// extensionless package import should pick file.js if present
const resPkg = r.resolve("extpkg/lib/file", parent);
if (!resPkg.url.startsWith("file:")) throw new Error(`expected file: url, got ${resPkg.url}`);
if (!resPkg.url.endsWith("/lib/file.js") && !resPkg.url.endsWith("\\lib\\file.js")) throw new Error(`unexpected resolution: ${resPkg.url}`);
}

{
// extensionless package import should pick 'search.tsx' if 'conditions' include `"bun"` and the file is present
const resPkg = r.resolve("extpkg/lib/search", parent, ["bun"]);
if (!resPkg.url.startsWith("file:")) throw new Error(`expected file: url, got ${resPkg.url}`);
if (!(resPkg.url.endsWith("/lib/search.tsx") || resPkg.url.endsWith("\\lib\\search.tsx"))) throw new Error(`unexpected resolution: ${resPkg.url}`);
}

{
// relative import should resolve similarly
const relParent = pathToFileURL(path.join(pkg, "subdir", "caller.js")).href;
const relTarget = r.resolve("../lib/file", relParent);
if (!relTarget.url.startsWith("file:")) throw new Error(`expected file: url for relative, got ${relTarget.url}`);
}

{
// relative import should resolve similarly
const relParent = pathToFileURL(path.join(pkg, "subdir", "caller.js")).href;
const relTarget = r.resolve("../lib/search", relParent, ["bun"]);
if (!relTarget.url.startsWith("file:")) throw new Error(`expected file: url for relative, got ${relTarget.url}`);
}

console.log("extensionless-relative.test.ts OK");
