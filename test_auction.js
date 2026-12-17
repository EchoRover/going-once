const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const context = vm.createContext({});
const source = ["js/data.js", "js/auction.js"].map((file) => fs.readFileSync(__dirname + "/" + file, "utf8")).join("\n");
vm.runInContext(source + "\nthis.api = { compareEvents, readAuction, highestBid, nextBid, phaseAt, secondsLeft, floorOf, aboveFloor, contextValue, stepFor, auctionRecord, EXTEND_SECONDS, callAt, standingOf, ladderOf, bidLog, slipOf, FESTIVAL_2026, FESTIVAL_2024, CONTEXT_DH_PER_KG };", context);
const { compareEvents, readAuction, highestBid, nextBid, phaseAt, secondsLeft, floorOf, aboveFloor, contextValue, stepFor, auctionRecord, EXTEND_SECONDS, callAt, standingOf, ladderOf, bidLog, slipOf, FESTIVAL_2026, FESTIVAL_2024, CONTEXT_DH_PER_KG } = context.api;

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
assert.strictEqual(floorOf(state.lot), 18, "the floor is the seller's own opening bid");
assert.strictEqual(contextValue(state.lot), 3 * 65, "context is the 2026 festival average per kilo times the weight");

state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 20, 1021), bid("b", "Arjun", 23, 1022), bid("a", "Sara", 23, 1023), bid("a", "Sara", 28, 1024), bid("b", "", 40, 1025), bid("b", "Arjun", 33.5, 1026)]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(state.bids.map((b) => [b.name, b.amount]))), [["Sara", 18], ["Arjun", 23], ["Sara", 28]], "low, unnamed and fractional bids are dropped");
assert.strictEqual(highestBid(state).name, "Sara");
assert.strictEqual(nextBid(state), 33);
assert.strictEqual(aboveFloor(state), 10);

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
assert.strictEqual(record.aboveFloor, 42);
assert.strictEqual(record.sellersFloor, 18);
assert.strictEqual(record.context.dhPerKg, 65);
assert.strictEqual(record.context.forThisWeight, 195);
assert.strictEqual(record.biddersWhoBid, 2);

assert.strictEqual(callAt(readAuction([open]), 1005), "", "nothing is called before the start");
state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 23, 1030)]);
assert.strictEqual(callAt(state, 1100), "", "no call while more than ten seconds are left");
assert.strictEqual(callAt(state, 1121), "once");
assert.strictEqual(callAt(state, 1126), "twice");
assert.strictEqual(callAt(state, 1131), "sold");
assert.strictEqual(callAt(readAuction([open, start]), 1125), "last", "with no bids the last ten seconds are a last call");
assert.strictEqual(callAt(readAuction([open, start]), 1131), "unsold");
state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 23, 1124)]);
assert.strictEqual(callAt(state, 1125), "", "a late bid lifts the call until ten seconds are left again");
assert.strictEqual(callAt(state, 1130), "once");

state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 23, 1030)]);
assert.strictEqual(standingOf(state, "b"), "lead");
assert.strictEqual(standingOf(state, "a"), "outbid");
assert.strictEqual(standingOf(state, "c"), "none", "someone who has not bid is neither");
assert.strictEqual(standingOf(readAuction([open, start]), "a"), "none");

let ladder = ladderOf(readAuction([open, start]));
assert.strictEqual(ladder.floor, 18);
assert.strictEqual(ladder.ceiling, 36);
assert.strictEqual(ladder.floorShare, 0.5);
assert.strictEqual(ladder.priceShare, 0, "nothing is filled before the first bid");
assert.strictEqual(ladder.ahead, 0);
ladder = ladderOf(readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 60, 1030)]));
assert.strictEqual(ladder.ahead, 42);
assert.ok(ladder.ceiling >= 60 / 0.86, "the scale grows so the top bid always fits");
assert.ok(ladder.priceShare > ladder.floorShare && ladder.priceShare <= 0.86);
assert.deepStrictEqual(JSON.parse(JSON.stringify(ladder.rungs.map((r) => [r.name, r.amount]))), [["Sara", 18], ["Arjun", 60]]);
assert.strictEqual(ladder.rungs[1].share, ladder.priceShare);
ladder = ladderOf(readAuction([{ ...open, lot: { ...lot, openingBid: 5 } }, start, bid("a", "Sara", 3, 1020), bid("a", "Sara", 5, 1021)]));
assert.strictEqual(ladder.rungs.length, 1, "a bid under the seller's floor is dropped");
assert.strictEqual(ladder.ahead, 0, "a sale at the floor is nothing above it");
assert.strictEqual(ladder.priceShare, ladder.floorShare);

state = readAuction([open, start, bid("a", "Sara", 18, 1020), bid("b", "Arjun", 60, 1030)]);
assert.deepStrictEqual(JSON.parse(JSON.stringify(bidLog(state).map((b) => [b.name, b.amount, b.after]))), [["Sara", 18, 10], ["Arjun", 60, 20]]);
let slip = slipOf(state, 1050);
assert.strictEqual(slip.sold, false, "the slip has no winner while the lot is live");
assert.strictEqual(slip.winner, "");
assert.strictEqual(slip.finalBid, null);
slip = slipOf(state, 2000);
assert.strictEqual(slip.sold, true);
assert.strictEqual(slip.winner, "Arjun");
assert.strictEqual(slip.finalBid, 60);
assert.strictEqual(slip.floor, 18);
assert.strictEqual(slip.ahead, 42);
assert.strictEqual(slip.bidders, 2);
assert.strictEqual(slip.bids.length, 2);
slip = slipOf(readAuction([open, start]), 2000);
assert.strictEqual(slip.phase, "unsold");
assert.strictEqual(slip.sold, false);
assert.strictEqual(slip.bids.length, 0);

const arrivedAs = (events) => readAuction([...events].sort(compareEvents));
const sara = { ...bid("a", "Sara", 18, 1020), id: "m2" };
const arjun = { ...bid("b", "Arjun", 18, 1020), id: "m1" };
assert.strictEqual(highestBid(arrivedAs([open, start, sara, arjun])).name, highestBid(arrivedAs([open, start, arjun, sara])).name, "two equal bids in one second give one winner on every phone");
assert.strictEqual(arrivedAs([open, start, { ...bid("b", "Arjun", 23, 1020), id: "m1" }, sara]).bids.length, 2, "a higher bid in the same second does not erase the lower one");
assert.strictEqual(phaseAt(arrivedAs([{ ...start, at: 1000, id: "a" }, { ...open, id: "b" }]), 1001), "live", "open comes before start in the same second");

// 200 bidders, 2,000 bids packed into 60 seconds, heard in a different order by 50 phones.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const crowd = [open, start];
for (let i = 0; i < 2000; i += 1) crowd.push({ ...bid("d" + Math.floor(random() * 200), "B", 18 + Math.floor(i / 8) * 5, 1011 + Math.floor((i * 60) / 2000)), id: "m" + Math.floor(random() * 1e9) });
const results = new Set();
for (let phone = 0; phone < 50; phone += 1) {
  const heard = [...crowd];
  for (let i = heard.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [heard[i], heard[j]] = [heard[j], heard[i]];
  }
  results.add(JSON.stringify(arrivedAs(heard)));
}
assert.strictEqual(results.size, 1, "every phone reads the same auction whatever order the bids arrive in");

assert.strictEqual(Math.round(FESTIVAL_2026.dhPerBox), 214, "2026: Dh2,422,030 over 11,308 boxes");
assert.strictEqual(Math.round(FESTIVAL_2026.dhPerKg), 65, "2026: Dh2,422,030 over 37,230 kg");
assert.strictEqual(FESTIVAL_2026.kgPerBox.toFixed(1), "3.3");
assert.strictEqual(Math.round(FESTIVAL_2024.dhPerKg), 46, "2024: Dh2,067,150 over 45,000 kg");
assert.strictEqual(Math.round(FESTIVAL_2024.dhPerBox), 148);
assert.strictEqual(CONTEXT_DH_PER_KG, 65);

console.log("auction.js: all checks pass");
