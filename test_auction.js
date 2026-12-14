const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const context = vm.createContext({});
const source = ["js/data.js", "js/auction.js"].map((file) => fs.readFileSync(__dirname + "/" + file, "utf8")).join("\n");
vm.runInContext(source + "\nthis.api = { readAuction, highestBid, nextBid, phaseAt, secondsLeft, factoryValue, aheadOfFactory, stepFor, auctionRecord, EXTEND_SECONDS };", context);
const { readAuction, highestBid, nextBid, phaseAt, secondsLeft, factoryValue, aheadOfFactory, stepFor, auctionRecord, EXTEND_SECONDS } = context.api;

const lot = { title: "Khalas dates", kilos: 3, seller: "Test farm", openingBid: 18, seconds: 120 };
const open = { type: "open", lot, device: "host", at: 1000 };
const start = { type: "start", device: "host", at: 1010 };
const bid = (device, name, amount, at) => ({ type: "bid", device, name, amount, at });

assert.strictEqual(phaseAt(readAuction([]), 5), "waiting");
assert.strictEqual(phaseAt(readAuction([open]), 1005), "ready");
assert.strictEqual(readAuction([{ ...open, lot: { ...lot, seller: "" } }]).lot, null, "a lot needs a seller");
assert.strictEqual(readAuction([open, { ...open, lot: { ...lot, title: "Other" } }]).lot.title, "Khalas dates", "the first open wins");

assert.strictEqual(readAuction([open, bid("a", "Sara", 18, 1005)]).bids.length, 0, "no bids before the start");
assert.strictEqual(readAuction([open, { type: "start", device: "stranger", at: 1006 }]).startedAt, null, "only the host starts");

let state = readAuction([open, start]);
assert.strictEqual(phaseAt(state, 1011), "live");
assert.strictEqual(secondsLeft(state, 1010), 120);
assert.strictEqual(nextBid(state), 18);
assert.strictEqual(factoryValue(state.lot), 18);

state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 20, 1021), bid("b", "Arjun", 23, 1022), bid("a", "Sara", 23, 1023), bid("a", "Sara", 28, 1024), bid("b", "", 40, 1025), bid("b", "Arjun", 33.5, 1026)]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(state.bids.map((b) => [b.name, b.amount]))), [["Sara", 18], ["Arjun", 23], ["Sara", 28]], "low, unnamed and fractional bids are dropped");
assert.strictEqual(highestBid(state).name, "Sara");
assert.strictEqual(nextBid(state), 33);
assert.strictEqual(aheadOfFactory(state), 10);

state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("a", "Sara", 30, 1021)]);
assert.strictEqual(state.bids.length, 1, "the leader cannot outbid herself");

state = readAuction([open, start, bid("a", "Sara", 18, 1125)]);
assert.strictEqual(state.endsAt, 1125 + EXTEND_SECONDS, "a late bid extends the clock");
assert.strictEqual(phaseAt(state, 1135), "live");
assert.strictEqual(phaseAt(state, 1141), "sold");
state = readAuction([open, start, bid("a", "Sara", 18, 1125), bid("b", "Arjun", 23, 1141)]);
assert.strictEqual(state.bids.length, 1, "a bid after the close is dropped");
assert.strictEqual(phaseAt(readAuction([open, start]), 1131), "unsold");

state = readAuction([open, { type: "join", name: "Noor", device: "n" }, { type: "join", name: "Noor again", device: "n" }, start, bid("a", "Sara", 18, 1020)]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(state.people.map((p) => p.name))), ["Noor", "Sara"]);

assert.strictEqual(stepFor(18), 5);
assert.strictEqual(stepFor(100), 10);
assert.strictEqual(stepFor(500), 25);

const record = auctionRecord(readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 60, 1030)]), 2000);
assert.strictEqual(record.phase, "sold");
assert.strictEqual(record.winner, "Arjun");
assert.strictEqual(record.finalBid, 60);
assert.strictEqual(record.aheadOfFactory, 42);
assert.strictEqual(record.biddersWhoBid, 2);

console.log("auction.js: all checks pass");
