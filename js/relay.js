// Public ntfy servers from https://docs.ntfy.sh/integrations/#alternative-ntfy-servers that keep messages for 12 hours.
// ntfy.sh itself stopped accepting messages from other websites in December 2026.
// The order is part of every lot link, so add new servers at the end.
const PUBLIC_RELAYS = ["ntfy.hostux.net", "ntfy.mzte.de", "ntfy.envs.net", "ntfy.tedomum.fr"];

// A lot id ends in ".2" when the lot lives on server 2. relay_server.js sets OWN_RELAY, and then there is only one.
function relayUrl(id) {
  if (globalThis.OWN_RELAY) return globalThis.OWN_RELAY + id;
  const [code, server] = id.split(".");
  return "https://" + (PUBLIC_RELAYS[Number(server) || 0] || PUBLIC_RELAYS[0]) + "/goingonce-" + code;
}

function post(url, event) {
  const signal = globalThis.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
  return fetch(url, { method: "POST", body: JSON.stringify(event), signal });
}

// Opens the lot on the first server that takes the message and can hand it back to a late phone.
async function openOnRelay(event) {
  const code = newId(10);
  const ids = globalThis.OWN_RELAY ? [code] : PUBLIC_RELAYS.map((_, server) => code + "." + server);
  for (const id of ids) {
    try {
      const sent = await post(relayUrl(id), event);
      if (!sent.ok) continue;
      const kept = await fetch(relayUrl(id) + "/json?poll=1&since=12h");
      if (kept.ok && (await kept.text()).includes((await sent.json()).id)) return id;
    } catch (error) {
      continue;
    }
  }
  return "";
}

function newId(length) {
  const letters = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length || 10);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => letters[byte % letters.length]).join("");
}

function startRelay(id, onChange) {
  const url = relayUrl(id);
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
      const reply = await fetch(url + "/json?poll=1&since=12h");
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
      const source = new EventSource(url + "/sse");
      source.addEventListener("open", catchUp);
      // Browsers retry a dropped line by themselves, but give up for good when the server answers with an error.
      source.addEventListener("error", () => {
        if (source.readyState === 2) setTimeout(listen, 3000);
      });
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
      const reply = await post(url, event);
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
