const EXTEND_SECONDS = 15;
const MAX_BID = 100000;

function stepFor(amount) {
  if (amount < 100) return 5;
  if (amount < 500) return 10;
  return 25;
}

function cleanName(raw) {
  return String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, 20);
}

function cleanLot(lot) {
  if (!lot || typeof lot !== "object") return null;
  const title = cleanName(lot.title);
  const seller = String(lot.seller == null ? "" : lot.seller).replace(/\s+/g, " ").trim().slice(0, 40);
  const kilos = Number(lot.kilos);
  const openingBid = Number(lot.openingBid);
  const seconds = Number(lot.seconds);
  if (!title || !seller) return null;
  if (!(kilos > 0 && kilos <= 500)) return null;
  if (!Number.isInteger(openingBid) || openingBid < 1 || openingBid > MAX_BID) return null;
  if (!Number.isInteger(seconds) || seconds < 20 || seconds > 3600) return null;
  return { title, seller, kilos, openingBid, seconds };
}

const EVENT_RANK = { open: 0, join: 1, start: 2, bid: 3 };

// The relay stamps whole seconds, and each phone hears its own bid first. Ties must not
// depend on arrival order, or two phones can name different winners.
function compareEvents(a, b) {
  const rank = (event) => EVENT_RANK[event.type] ?? 4;
  const amount = (event) => Number(event.amount) || 0;
  return a.at - b.at || rank(a) - rank(b) || amount(a) - amount(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function readAuction(events) {
  const state = { lot: null, host: "", startedAt: null, endsAt: null, bids: [], people: [] };
  for (const event of events) {
    if (!event || typeof event !== "object") continue;
    const device = String(event.device == null ? "" : event.device);
    if (event.type === "open") {
      const lot = cleanLot(event.lot);
      if (!state.lot && lot && device) {
        state.lot = lot;
        state.host = device;
      }
      continue;
    }
    if (!state.lot) continue;
    if (event.type === "join") {
      const name = cleanName(event.name);
      if (name && device && !state.people.some((person) => person.device === device)) state.people.push({ name, device });
      continue;
    }
    if (event.type === "start") {
      if (state.startedAt === null && device === state.host) {
        state.startedAt = event.at;
        state.endsAt = event.at + state.lot.seconds;
      }
      continue;
    }
    if (event.type === "bid") {
      const name = cleanName(event.name);
      const amount = Number(event.amount);
      const top = highestBid(state);
      if (state.startedAt === null || event.at > state.endsAt) continue;
      if (!name || !device || !Number.isInteger(amount) || amount > MAX_BID) continue;
      if (top && top.device === device) continue;
      if (amount < nextBid(state)) continue;
      state.bids.push({ name, amount, device, at: event.at });
      if (!state.people.some((person) => person.device === device)) state.people.push({ name, device });
      if (state.endsAt - event.at < EXTEND_SECONDS) state.endsAt = event.at + EXTEND_SECONDS;
    }
  }
  return state;
}

function highestBid(state) {
  return state.bids.length ? state.bids[state.bids.length - 1] : null;
}

function nextBid(state) {
  const top = highestBid(state);
  return top ? top.amount + stepFor(top.amount) : state.lot.openingBid;
}

function phaseAt(state, now) {
  if (!state.lot) return "waiting";
  if (state.startedAt === null) return "ready";
  if (now <= state.endsAt) return "live";
  return state.bids.length ? "sold" : "unsold";
}

function secondsLeft(state, now) {
  if (state.endsAt === null) return 0;
  return Math.max(0, Math.ceil(state.endsAt - now));
}

function floorOf(lot) {
  return lot.openingBid;
}

function contextValue(lot) {
  return Math.round(lot.kilos * CONTEXT_DH_PER_KG);
}

function aboveFloor(state) {
  const top = highestBid(state);
  return top ? Math.max(0, top.amount - floorOf(state.lot)) : 0;
}

function auctionRecord(state, now) {
  const top = highestBid(state);
  return {
    lot: state.lot,
    phase: phaseAt(state, now),
    startedAt: state.startedAt === null ? null : new Date(state.startedAt * 1000).toISOString(),
    endedAt: state.endsAt === null ? null : new Date(state.endsAt * 1000).toISOString(),
    sellersFloor: state.lot ? floorOf(state.lot) : null,
    finalBid: top ? top.amount : null,
    winner: top ? top.name : null,
    aboveFloor: state.lot ? aboveFloor(state) : null,
    context: state.lot ? { note: "Festival auction average for this weight, October 2026. Context only, not a quote.", dhPerKg: CONTEXT_DH_PER_KG, forThisWeight: contextValue(state.lot) } : null,
    biddersWhoBid: new Set(state.bids.map((bid) => bid.device)).size,
    peopleInTheRoom: state.people.length,
    bids: state.bids.map((bid) => ({ name: bid.name, amount: bid.amount, at: new Date(bid.at * 1000).toISOString() })),
  };
}

const CALL_SECONDS = 10;

function callAt(state, now) {
  const phase = phaseAt(state, now);
  if (phase === "sold" || phase === "unsold") return phase;
  if (phase !== "live") return "";
  const left = secondsLeft(state, now);
  if (left > CALL_SECONDS) return "";
  if (!state.bids.length) return "last";
  return left > CALL_SECONDS / 2 ? "once" : "twice";
}

function standingOf(state, device) {
  const top = highestBid(state);
  if (!top || !device) return "none";
  if (top.device === device) return "lead";
  return state.bids.some((bid) => bid.device === device) ? "outbid" : "none";
}

function ladderOf(state) {
  const floor = floorOf(state.lot);
  const top = highestBid(state);
  const price = top ? top.amount : floor;
  let ceiling = Math.max(floor, 1) * 2;
  while (price > ceiling * 0.86) ceiling = Math.ceil((ceiling * 1.5) / 5) * 5;
  return {
    floor,
    price,
    ceiling,
    ahead: aboveFloor(state),
    floorShare: Math.min(1, floor / ceiling),
    priceShare: top ? top.amount / ceiling : 0,
    rungs: state.bids.map((bid) => ({ name: bid.name, amount: bid.amount, device: bid.device, share: bid.amount / ceiling })),
  };
}

function bidLog(state) {
  return state.bids.map((bid) => ({ name: bid.name, amount: bid.amount, device: bid.device, after: Math.max(0, Math.round(bid.at - state.startedAt)) }));
}

function slipOf(state, now) {
  const phase = phaseAt(state, now);
  const top = highestBid(state);
  const lot = state.lot;
  return {
    phase,
    title: lot.title,
    kilos: lot.kilos,
    seller: lot.seller,
    openingBid: lot.openingBid,
    floor: floorOf(lot),
    sold: phase === "sold",
    winner: phase === "sold" ? top.name : "",
    winnerDevice: phase === "sold" ? top.device : "",
    finalBid: phase === "sold" ? top.amount : null,
    ahead: phase === "sold" ? aboveFloor(state) : 0,
    bidders: new Set(state.bids.map((bid) => bid.device)).size,
    closedAt: state.endsAt === null ? null : state.endsAt,
    bids: bidLog(state),
  };
}
