import NodeResolver from "../src/resolver";

// Test: resolve a data: URL containing base64-encoded JSON
// Expectation:
// - resolver.format should be "json"
// - resolver.data should be a Buffer containing decoded bytes
// - resolver.text should be the UTF-8 decoded string
// - parsed JSON should match the original object
const r = new NodeResolver();

const data = JSON.stringify({ hello: "world", num: 42 });
const b64 = Buffer.from(data, "utf8").toString("base64");
const dataUrl = `data:application/json;base64,${b64}`;

const res = r.resolve(dataUrl, undefined);
if (res.format !== "json") throw new Error(`expected format json, got ${res.format}`);
// ensure raw binary payload is present
if (!res.data || !(res.data instanceof Buffer)) throw new Error("expected data Buffer on result");
// ensure textual representation is provided and decodable
if (!res.text) throw new Error("expected text on result");
const parsed = JSON.parse(res.text);
if (parsed.hello !== "world" || parsed.num !== 42) throw new Error("parsed JSON did not match expected");

console.log("data-url.test.ts OK");
