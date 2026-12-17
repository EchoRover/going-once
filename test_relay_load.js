// Pass rule R1: 200 simulated bidders, 2,000 bids, none lost, median bid-to-screen under 1 s.
// Every bidder runs the real js/relay.js and js/auction.js against relay_server.js on this machine.
//   node test_relay_load.js
const fs = require("fs");
const vm = require("vm");
const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const PHONES = 200;
const BIDS = 2000;
const SECONDS = 20;
const PORT = 8391;
const BASE = `http://127.0.0.1:${PORT}/goingonce-`;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const source = ["data", "auction", "relay"].map((name) => fs.readFileSync(path.join(__dirname, "js", name + ".js"), "utf8")).join("\n");
const script = new vm.Script(source + "\nthis.api = { startRelay, readAuction, highestBid };");
const sentAt = new Map();
const delays = [];

class EventSource {
  constructor(url) {
    this.on = {};
    http.get(url, { agent: false }, (reply) => {
      this.on.open();
      let text = "";
      reply.setEncoding("utf8");
      reply.on("data", (chunk) => {
        text += chunk;
        const blocks = text.split("\n\n");
        text = blocks.pop();
        for (const block of blocks) {
          if (!block.startsWith("data: ")) continue;
          const data = block.slice(6);
          const n = JSON.parse(JSON.parse(data).message).n;
          if (sentAt.has(n)) delays.push(performance.now() - sentAt.get(n));
          this.on.message({ data });
        }
      });
      reply.on("error", () => {});
    });
  }
  addEventListener(name, run) {
    this.on[name] = run;
  }
}

function phone() {
  const context = vm.createContext({ fetch, EventSource, console, OWN_RELAY: BASE });
  script.runInContext(context);
  const relay = context.api.startRelay("loadtest", () => {});
  return { relay, auction: () => context.api.readAuction(relay.events()), top: (state) => context.api.highestBid(state) };
}

async function run() {
  const server = spawn(process.execPath, [path.join(__dirname, "relay_server.js")], { env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: ["ignore", "pipe", "inherit"] });
  try {
    await new Promise((ready, fail) => {
      server.stdout.once("data", ready);
      server.once("exit", () => fail(new Error("the relay did not start")));
    });
    const phones = Array.from({ length: PHONES }, phone);
    await wait(2000);
    await phones[0].relay.send({ type: "open", device: "host", lot: { title: "Load test", kilos: 3, seller: "Nobody", openingBid: 20, seconds: 300 } });
    await phones[0].relay.send({ type: "start", device: "host" });
    const answers = [];
    for (let n = 0; n < BIDS; n += 1) {
      const i = (n * 7) % PHONES;
      // Groups of four bid the same amount at once, so exact ties are part of the test.
      const amount = 20 + Math.floor(n / 4) * 25;
      sentAt.set(n, performance.now());
      answers.push(phones[i].relay.send({ type: "bid", device: "d" + i, name: "B" + i, amount, n }));
      if (n % 4 === 3) await wait((SECONDS * 1000 * 4) / BIDS);
    }
    const accepted = (await Promise.all(answers)).filter(Boolean).length;
    await wait(2000);
    const missing = phones.reduce((sum, one) => sum + (accepted + 2 - one.relay.events().length), 0);
    const states = phones.map((one) => one.auction());
    const views = new Set(states.map((state) => JSON.stringify(state)));
    delays.sort((a, b) => a - b);
    const at = (share) => Math.round(delays[Math.floor((delays.length - 1) * share)]);
    const top = phones[0].top(states[0]);
    console.log(`${PHONES} phones, ${BIDS} bids sent, ${accepted} accepted by the relay`);
    console.log(`bids missing from a screen: ${missing} of ${accepted * PHONES}`);
    console.log(`bid to screen: median ${at(0.5)} ms, 95th percentile ${at(0.95)} ms, slowest ${at(1)} ms`);
    console.log(`different auctions across the screens: ${views.size} (1 means all agree); winner ${top.name} at Dh${top.amount}`);
    const pass = accepted === BIDS && missing === 0 && delays.length === BIDS * PHONES && views.size === 1 && at(0.5) < 1000;
    console.log(pass ? "R1 on one laptop: pass" : "R1 on one laptop: FAIL");
    process.exitCode = pass ? 0 : 1;
  } finally {
    server.kill();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => process.exit());
