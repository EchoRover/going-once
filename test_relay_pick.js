// A public server may refuse us, be down, or forget messages. The lot must open on the first one that works.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");
const source = fs.readFileSync(path.join(__dirname, "js", "relay.js"), "utf8") + "\nthis.api = { openOnRelay, relayUrl, PUBLIC_RELAYS };";

function browser(servers, extra) {
  const calls = [];
  const fetch = async (url, options) => {
    calls.push(url);
    const kind = servers[new URL(url).hostname] || "down";
    if (kind === "down") throw new TypeError("Failed to fetch");
    if (kind === "blocked") return { ok: false, status: 403 };
    if (options && options.method === "POST") return { ok: true, json: async () => ({ id: "m1" }) };
    return { ok: true, text: async () => (kind === "forgets" ? "" : '{"id":"m1"}') };
  };
  const context = vm.createContext({ fetch, crypto, URL, ...extra });
  vm.runInContext(source, context);
  return { ...context.api, calls };
}

(async () => {
  const [a, b, c, d] = browser({}).PUBLIC_RELAYS;
  let page = browser({ [a]: "ok", [b]: "ok" });
  let id = await page.openOnRelay({ type: "open" });
  assert.match(id, /^[a-z0-9]{10}\.0$/, "the first server is used when it works");
  assert.ok(page.relayUrl(id).startsWith("https://" + a + "/goingonce-"));

  page = browser({ [a]: "blocked", [b]: "forgets", [c]: "down", [d]: "ok" });
  id = await page.openOnRelay({ type: "open" });
  assert.match(id, /\.3$/, "blocked, forgetful and dead servers are skipped");
  assert.strictEqual(page.relayUrl(id), "https://" + d + "/goingonce-" + id.split(".")[0], "phones read the server from the link");

  assert.strictEqual(await browser({}).openOnRelay({ type: "open" }), "", "no server at all: the slip says so and no lot opens");

  page = browser({ "192.168.1.5": "ok" }, { OWN_RELAY: "http://192.168.1.5:8080/goingonce-" });
  id = await page.openOnRelay({ type: "open" });
  assert.match(id, /^[a-z0-9]{10}$/);
  assert.ok(page.calls.every((url) => url.startsWith("http://192.168.1.5:8080/")), "the laptop relay never touches a public server");
  console.log("relay.js: all checks pass");
})().catch((error) => { console.error(error); process.exit(1); });
