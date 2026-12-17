// relay_server.js sets OWN_RELAY when it serves the page; anywhere else the free public relay is used.
const RELAY = globalThis.OWN_RELAY || "https://ntfy.sh/goingonce-";

function newId(length) {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length || 10);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => letters[byte % letters.length]).join("");
}

function startRelay(id, onChange) {
  const seen = new Set();
  const events = [];
  let offset = 0;
  let reached = false;

  function add(message, live) {
    if (!message || message.event !== "message" || seen.has(message.id)) return false;
    seen.add(message.id);
    let body = null;
    try {
      body = JSON.parse(message.message);
    } catch (error) {
      return false;
    }
    if (!body || typeof body !== "object") return false;
    events.push({ ...body, at: message.time, id: message.id });
    if (live) {
      const measured = message.time + 0.5 - Date.now() / 1000;
      if (Math.abs(measured - offset) > 1.5) offset = measured;
    }
    return true;
  }

  async function catchUp() {
    try {
      const reply = await fetch(RELAY + id + "/json?poll=1&since=12h");
      const lines = (await reply.text()).trim().split("\n").filter(Boolean);
      lines.forEach((line) => {
        try {
          add(JSON.parse(line), false);
        } catch (error) {
          return;
        }
      });
      reached = true;
    } catch (error) {
      reached = reached || false;
    }
    onChange();
  }

  function listen() {
    try {
      const source = new EventSource(RELAY + id + "/sse");
      source.addEventListener("open", catchUp);
      source.addEventListener("message", (event) => {
        try {
          if (add(JSON.parse(event.data), true)) onChange();
        } catch (error) {
          return;
        }
      });
    } catch (error) {
      catchUp();
    }
  }

  async function send(event) {
    try {
      const reply = await fetch(RELAY + id, { method: "POST", body: JSON.stringify(event) });
      if (!reply.ok) return false;
      add(await reply.json(), true);
      onChange();
      return true;
    } catch (error) {
      return false;
    }
  }

  listen();
  return {
    send,
    events: () => [...events].sort(compareEvents),
    now: () => Date.now() / 1000 + offset,
    reached: () => reached,
  };
}

function startPractice(lot, me, onChange) {
  const rivals = [
    { device: "practice-2", name: "Bidder 2", ceiling: Math.round(lot.openingBid * 3.4) },
    { device: "practice-3", name: "Bidder 3", ceiling: Math.round(lot.openingBid * 5.6) },
  ];
  let events = [];
  let pending = null;
  const now = () => Date.now() / 1000;

  function reset() {
    clearTimeout(pending);
    pending = null;
    events = [{ type: "open", lot, device: me, at: now() }];
  }

  function answer() {
    pending = null;
    const state = readAuction(events);
    if (phaseAt(state, now()) !== "live") return;
    const top = highestBid(state);
    const amount = nextBid(state);
    const able = rivals.filter((rival) => rival.ceiling >= amount && (!top || top.device !== rival.device));
    if (!able.length) return;
    const rival = able[Math.floor(Math.random() * able.length)];
    events.push({ type: "bid", name: rival.name, amount, device: rival.device, at: now() });
    onChange();
    if (Math.random() < 0.45) pending = setTimeout(answer, 2200 + Math.random() * 2600);
  }

  function send(event) {
    events.push({ ...event, at: now() });
    if (event.type === "bid") {
      clearTimeout(pending);
      pending = setTimeout(answer, 1500 + Math.random() * 2400);
    }
    onChange();
    return Promise.resolve(true);
  }

  reset();
  return { send, events: () => events, now, reached: () => true, reset };
}
