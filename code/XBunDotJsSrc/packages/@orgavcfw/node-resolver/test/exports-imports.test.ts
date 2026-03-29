import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import NodeResolver from "../src/resolver";

// Test: package exports (main and pattern) and imports mapping
// Expectations:
// - resolving package name from inside the package resolves to exports['.'] target
// - resolving package subpath that matches an exports pattern resolves correctly
// - resolving an imports specifier (#alias) resolves to the imports target

const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "nr-test-"));
const pkgDir = path.join(tmpBase, "my-pkg");
fs.mkdirSync(pkgDir, { recursive: true });
fs.mkdirSync(path.join(pkgDir, "lib"), { recursive: true });

const packageJson = {
  name: "my-pkg",
  exports: {
    ".": "./main.js",
    "./feature/*": "./lib/*.js"
  },
  imports: {
    "#alias": "./lib/internal.js"
  }
};
fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify(packageJson, null, 2), "utf8");
fs.writeFileSync(path.join(pkgDir, "main.js"), "export default 'main'", "utf8");
fs.writeFileSync(path.join(pkgDir, "lib", "foo.js"), "export const x = 1", "utf8");
fs.writeFileSync(path.join(pkgDir, "lib", "internal.js"), "export const i = true", "utf8");

const r = new NodeResolver();
// parent URL inside the package scope
const parent = pathToFileURL(path.join(pkgDir, "somefile.js")).href;

// 1) package self resolve -> main.js
const resMain = r.resolve("my-pkg", parent);
if (!resMain.url.startsWith("file:")) throw new Error(`expected file: url for main, got ${resMain.url}`);
if (!resMain.url.endsWith("/main.js") && !resMain.url.endsWith("\\main.js")) throw new Error(`unexpected main resolution: ${resMain.url}`);

// 2) exports pattern: my-pkg/feature/foo -> lib/foo.js
const resFeature = r.resolve("my-pkg/feature/foo", parent);
if (!resFeature.url.startsWith("file:")) throw new Error(`expected file: url for feature, got ${resFeature.url}`);
if (!resFeature.url.endsWith("/lib/foo.js") && !resFeature.url.endsWith("\\lib\\foo.js")) throw new Error(`unexpected feature resolution: ${resFeature.url}`);

// 3) imports: #alias -> lib/internal.js
const resImport = r.resolve("#alias", parent);
if (!resImport.url.startsWith("file:")) throw new Error(`expected file: url for import, got ${resImport.url}`);
if (!resImport.url.endsWith("/lib/internal.js") && !resImport.url.endsWith("\\lib\\internal.js")) throw new Error(`unexpected imports resolution: ${resImport.url}`);

console.log("exports-imports.test.ts OK");
