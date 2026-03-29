import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Test: node_modules lookup including scoped packages
// - Create a parent folder with node_modules/@scope/pkg and
// - resolve relative paths
// - resolve @scope/pkg from a nested child

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "nr-nm-"));
const project = path.join(tmp, "proj");
const nested = path.join(project, "a", "b", "c");
fs.mkdirSync(nested, { recursive: true });
const pkgDir = path.join(project, "node_modules", "@scope", "scopedpkg");
fs.mkdirSync(pkgDir, { recursive: true });
fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify({ name: "@scope/scopedpkg", main: "index.js" }, null, 2));
fs.writeFileSync(path.join(pkgDir, "help.js" ), "module.exports =  3", "utf8");
fs.writeFileSync(path.join(pkgDir, "index.js"), "module.exports = 42", "utf8");

const r = new NodeResolver();

{
const parent = pathToFileURL(path.join(pkgDir, "index.js")).href ;

const res = r.resolve("./help", parent );
if (!res.url.startsWith("file:")) throw new Error(`expected file url, got ${res.url}`);
if (!(res.url.endsWith("/help.js") || res.url.endsWith("\\help.js"))) throw new Error(`unexpected resolution: ${res.url}`);
}

{
const parent = pathToFileURL(path.join(nested, "caller.js")).href;

const res = r.resolve("@scope/scopedpkg", parent);
if (!res.url.startsWith("file:")) throw new Error(`expected file url for scoped pkg, got ${res.url}`);
if (!res.url.endsWith("/index.js") && !res.url.endsWith("\\index.js")) throw new Error(`unexpected scoped resolution: ${res.url}`);
}

console.log("node-modules.test.ts OK");
