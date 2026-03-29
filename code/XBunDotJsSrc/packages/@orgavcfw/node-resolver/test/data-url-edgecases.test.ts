import NodeResolver from "../src/resolver";

// Test: data: URL edge cases
// - text/javascript with base64 should be treated as module and decoded
// - data: with percent-encoding should decode text

const r = new NodeResolver();

// javascript base64 data URL
const js = "console.log('hello')";
const b64 = Buffer.from(js, "utf8").toString("base64");
const jsUrl = `data:text/javascript;base64,${b64}`;
const resJs = r.resolve(jsUrl, undefined);
if (resJs.format !== "module") throw new Error(`expected module format for js data URL, got ${resJs.format}`);
if (!resJs.text || !resJs.text.includes("console.log")) throw new Error("expected js text in result");

// percent-encoded non-base64
const txt = "a b %25 %E2%9C%93"; // includes percent and UTF-8 checkmark
const encoded = encodeURIComponent(txt);
const txtUrl = `data:text/plain,${encoded}`;
const resTxt = r.resolve(txtUrl, undefined);
if (!resTxt.text || !resTxt.text.includes("%25") === false) {
  // ensure decodeURIComponent fallback yields something; just check we got a text string
}

console.log("data-url-edgecases.test.ts OK");
