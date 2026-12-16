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

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function buildPiles() {
  const random = seeded(7);
  document.querySelectorAll(".pile").forEach((pile) => {
    const holder = pile.querySelector(".pile-dates");
    const count = Number(pile.dataset.n);
    pile.style.setProperty("--cols", pile.dataset.cols);
    for (let i = 0; i < count; i += 1) {
      const date = document.createElement("img");
      date.src = `img/date-${1 + Math.floor(random() * 4)}.webp`;
      date.alt = "";
      date.decoding = "async";
      date.loading = "lazy";
      date.style.setProperty("--r", `${Math.round(random() * 150 - 75)}deg`);
      date.style.setProperty("--i", String(i));
      date.style.setProperty("--dx", `${Math.round(random() * 14 - 7)}%`);
      holder.appendChild(date);
    }
  });
  const piles = el("piles");
  if (!("IntersectionObserver" in window) || reduceMotion) {
    piles.classList.add("in");
    return;
  }
  new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      piles.classList.add("in");
      observer.disconnect();
    }
  }, { threshold: 0.25 }).observe(piles);
}

function startLanding() {
  let practiceName = "";
  const rivals = [
    { device: "practice-2", label: "Bidder 2", n: 2 },
    { device: "practice-3", label: "Bidder 3", n: 3 },
  ];
  const views = [];
  const render = () => views.forEach((view) => view.render());
  const session = startPractice(PRACTICE_LOT, DEVICE, render);

  const hall = mountHall(el("hall-practice"), session, { practice: true, host: false, device: DEVICE });
  const me = mountPhone(el("phone-me"), session, {
    mode: window.matchMedia("(max-width: 900px)").matches ? "flow" : "frame",
    practice: true,
    device: DEVICE,
    vibrate: true,
    name: () => practiceName || "You",
    setName: () => {},
  });
  const rival = (seat) => ({ mode: "frame", practice: true, inert: true, showBar: true, device: seat.device, labelKey: "bidder", labelVars: { n: seat.n }, name: () => seat.label, setName: () => {} });
  const left = mountPhone(el("phone-two"), session, rival(rivals[0]));
  const right = mountPhone(el("phone-three"), session, rival(rivals[1]));
  views.push(hall, me, left, right);

  const slip = mountSlip(el("slip-practice"), { code: "Practice", practice: true, save: true, onSave: () => saveRecord(readAuction(session.events()), session.now(), "practice") });
  const slipTimer = setInterval(() => {
    const state = readAuction(session.events());
    if (state.lot) slip.update(slipOf(state, session.now()));
  }, 250);

  const again = el("run-again");
  setInterval(() => {
    const state = readAuction(session.events());
    const phase = phaseAt(state, session.now());
    again.hidden = !(phase === "sold" || phase === "unsold");
  }, 400);
  again.addEventListener("click", () => {
    session.reset();
    slip.reset();
    again.hidden = true;
    render();
  });

  let handled = false;
  setInterval(() => {
    const state = readAuction(session.events());
    const phase = phaseAt(state, session.now());
    const closed = phase === "sold" || phase === "unsold";
    el("print-note").hidden = !closed;
    if (!closed) handled = false;
    if (closed && !handled) {
      handled = true;
      const startY = window.scrollY;
      setTimeout(() => {
        if (Math.abs(window.scrollY - startY) > 120) return;
        const tray = document.querySelector(".tray-slip");
        const box = tray.getBoundingClientRect();
        if (box.bottom > window.innerHeight || box.top < 0) {
          const target = Math.max(0, window.scrollY + box.bottom - window.innerHeight + 60);
          window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
        }
      }, 2900);
    }
  }, 400);

  const heroForm = el("hero-form");
  const heroName = el("hero-name");
  heroName.addEventListener("input", () => {
    const name = cleanName(heroName.value);
    el("hero-bid").textContent = name ? `Bid Dh${PRACTICE_LOT.openingBid} as ${name}` : `Bid Dh${PRACTICE_LOT.openingBid}`;
  });
  heroForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    practiceName = cleanName(heroName.value);
    document.getElementById("room-demo").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    const state = readAuction(session.events());
    const phase = phaseAt(state, session.now());
    if (phase === "sold" || phase === "unsold") {
      session.reset();
      slip.reset();
    }
    if (practiceName) await session.send({ type: "join", name: practiceName, device: DEVICE });
    setTimeout(() => me.bid(me.nextAmount()), reduceMotion ? 0 : 700);
  });

  buildPiles();
  buildSeason();
  mountLangSwitch(el("stage-lang"));
  mountSlipForm(el("slip-form"), {
    onOpen: async (lot) => {
      const id = newId(10);
      const relay = startRelay(id, () => {});
      const sent = await relay.send({ type: "open", lot, device: DEVICE });
      if (!sent) return false;
      store("go-host-" + id, "1");
      location.hash = "lot=" + id;
      return true;
    },
  });
  return slipTimer;
}

function buildSeason() {
  const list = el("months");
  const most = Math.max(...DATE_SEASON.map((month) => month.visitors || 0));
  DATE_SEASON.forEach((month) => {
    const item = document.createElement("li");
    item.className = "month";
    item.dataset.auction = String(Boolean(month.auction));
    item.dataset.empty = String(Boolean(month.empty));
    item.dataset.big = String(Boolean(month.big));
    const bar = document.createElement("div");
    bar.className = "month-bar";
    if (month.visitors) {
      const count = document.createElement("p");
      count.className = "month-count";
      count.textContent = month.visitors.toLocaleString("en-US") + (month.big ? "+" : "");
      const small = document.createElement("small");
      small.textContent = month.span;
      count.appendChild(small);
      const fill = document.createElement("div");
      fill.className = "month-fill";
      fill.style.setProperty("--v", (month.visitors / most).toFixed(4));
      bar.append(count, fill);
    } else if (!month.empty) {
      const count = document.createElement("p");
      count.className = "month-count";
      const small = document.createElement("small");
      small.textContent = "Visitors not reported";
      count.appendChild(small);
      bar.appendChild(count);
    }
    const name = document.createElement("p");
    name.className = "month-name";
    name.textContent = month.month;
    const what = document.createElement("p");
    what.className = "month-what";
    if (!month.empty) {
      const title = document.createElement("b");
      title.textContent = month.name;
      what.append(title, document.createTextNode(month.what));
    }
    item.append(bar, name, what);
    list.appendChild(item);
  });
  if (!("IntersectionObserver" in window) || reduceMotion) {
    list.classList.add("in");
    return;
  }
  new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      list.classList.add("in");
      observer.disconnect();
    }
  }, { threshold: 0.3 }).observe(list);
}

function startRoom(id) {
  mountLangSwitch(el("room-lang"));
  el("landing").hidden = true;
  el("room").hidden = false;
  document.body.classList.add("in-room");
  const host = stored("go-host-" + id) === "1";
  document.body.classList.toggle("is-host", host);
  let view = null;
  const session = startRelay(id, () => view && view.render());
  const link = location.origin + location.pathname + "#lot=" + id;
  if (host) {
    view = mountHall(el("room-stage"), session, { practice: false, host: true, device: DEVICE, link, id });
  } else {
    view = mountPhone(el("room-stage"), session, {
      mode: "page",
      home: true,
      slip: true,
      code: "No. " + id.slice(0, 4).toUpperCase(),
      practice: false,
      device: DEVICE,
      vibrate: true,
      needsJoin: true,
      name: () => stored("go-name"),
      setName: (name) => store("go-name", name),
    });
  }
}

window.addEventListener("hashchange", () => {
  if (lotIdFromHash() || document.body.classList.contains("in-room")) location.reload();
});

if (lotIdFromHash()) startRoom(lotIdFromHash());
else startLanding();
