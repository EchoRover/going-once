const el = (id) => document.getElementById(id);

function stored(key) {
  try {
    return localStorage.getItem(key) || "";
  } catch (error) {
    return "";
  }
}

function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    return;
  }
}

const DEVICE = stored("go-device") || newId(12);
store("go-device", DEVICE);

function lotIdFromHash() {
  const match = /^#lot=([a-z0-9]{6,20})$/.exec(location.hash);
  return match ? match[1] : "";
}

function startLanding() {
  let view = null;
  const session = startPractice(PRACTICE_LOT, DEVICE, () => view && view.render());
  view = mountLot(el("practice"), session, {
    practice: true,
    rows: 4,
    host: false,
    device: DEVICE,
    name: () => "You",
    setName: () => {},
  });

  const form = el("lot-form");
  const kilos = el("f-kilos");
  const opening = el("f-open");
  let openingTouched = false;
  opening.addEventListener("input", () => { openingTouched = true; });
  kilos.addEventListener("input", () => {
    if (!openingTouched && Number(kilos.value) > 0) opening.value = Math.max(1, Math.round(Number(kilos.value) * FACTORY_DH_PER_KG));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = el("form-error");
    const data = new FormData(form);
    const lot = cleanLot({
      title: data.get("title"),
      seller: data.get("seller"),
      kilos: Number(data.get("kilos")),
      openingBid: Number(data.get("openingBid")),
      seconds: Number(data.get("seconds")),
    });
    error.hidden = true;
    if (!lot) {
      error.textContent = "Fill in what is in the box, its weight, a whole-dirham opening bid and who is selling it.";
      error.hidden = false;
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const id = newId(10);
    const relay = startRelay(id, () => {});
    const sent = await relay.send({ type: "open", lot, device: DEVICE });
    button.disabled = false;
    if (!sent) {
      error.textContent = "The relay could not be reached. Check the connection and try again.";
      error.hidden = false;
      return;
    }
    store("go-host-" + id, "1");
    location.hash = "lot=" + id;
  });
}

function startRoom(id) {
  el("landing").hidden = true;
  el("room").hidden = false;
  document.body.classList.add("in-room");
  const host = stored("go-host-" + id) === "1";
  let view = null;
  const session = startRelay(id, () => view && view.render());
  let latest = null;

  if (host) {
    el("host").hidden = false;
    const link = location.origin + location.pathname + "#lot=" + id;
    const code = qrcode(0, "M");
    code.addData(link);
    code.make();
    el("host-qr").innerHTML = code.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    el("host-qr").querySelector("svg").setAttribute("aria-label", "QR code that opens this lot");
    el("host-local").hidden = !/^(localhost|127\.|\[::1\])/.test(location.hostname);
    el("host-start").addEventListener("click", async () => {
      el("host-start").disabled = true;
      const sent = await session.send({ type: "start", device: DEVICE });
      el("host-start").disabled = false;
      if (!sent) el("host-people").textContent = "The clock did not start. Check the connection and press again.";
    });
    el("host-save").addEventListener("click", () => {
      if (!latest) return;
      const blob = new Blob([JSON.stringify(auctionRecord(latest, session.now()), null, 2)], { type: "application/json" });
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(blob);
      anchor.download = "going-once-" + id + ".json";
      anchor.click();
      URL.revokeObjectURL(anchor.href);
    });
  }

  view = mountLot(el("room-lot"), session, {
    practice: false,
    host,
    device: DEVICE,
    name: () => stored("go-name"),
    setName: (name) => store("go-name", name),
    onState: (state, phase) => {
      latest = state;
      if (!host) return;
      const others = state.people.filter((person) => person.device !== DEVICE).map((person) => person.name);
      if (phase === "ready" || phase === "live") {
        el("host-people").textContent = others.length ? `In the room: ${others.join(", ")}.` : "Nobody has scanned yet.";
      } else if (phase === "sold" || phase === "unsold") {
        el("host-people").textContent = `${new Set(state.bids.map((bid) => bid.device)).size} people bid.`;
      }
      el("host-start").hidden = phase !== "ready";
      el("host-save").hidden = !(phase === "sold" || phase === "unsold");
      el("host-again").hidden = !(phase === "sold" || phase === "unsold");
    },
  });
}

window.addEventListener("hashchange", () => {
  if (lotIdFromHash() || document.body.classList.contains("in-room")) location.reload();
});

if (lotIdFromHash()) startRoom(lotIdFromHash());
else startLanding();
