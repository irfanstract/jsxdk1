import NodeResolver from "../src/resolver";

// Test: builtin module resolution
// Expectation:
// - resolving a builtin by name (e.g. "util") yields a `node:util` URL
// - resolving an explicit `node:`-prefixed builtin returns the same `node:` URL
const r = new NodeResolver();
const parent = new URL("./", import.meta.url).href;

const res = r.resolve("util", parent);
if (res.url !== "node:util") throw new Error(`expected node:util, got ${res.url}`);

const explicit = r.resolve("node:util", parent);
if (explicit.url !== "node:util") throw new Error(`expected node:util for explicit, got ${explicit.url}`);

console.log("builtin.test.ts OK");
