function money(amount) {
  return "Dh" + Number(amount).toLocaleString("en-US");
}

function clockText(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function setDigits(box, value) {
  const text = String(Math.round(value));
  if (box.children.length !== text.length) {
    box.innerHTML = "";
    for (let i = 0; i < text.length; i += 1) {
      const column = document.createElement("span");
      column.className = "odo-col";
      const strip = document.createElement("span");
      strip.className = "odo-strip";
      strip.textContent = "0123456789";
      column.appendChild(strip);
      box.appendChild(column);
    }
    box.getBoundingClientRect();
  }
  [...box.children].forEach((column, i) => {
    column.firstChild.style.transform = `translateY(-${Number(text[i]) * 10}%)`;
  });
  box.setAttribute("aria-label", text);
}

function mountLot(root, session, options) {
  root.innerHTML = `
    <article class="lot">
      <div class="lot-photo"></div>
      <div class="lot-body">
        <h2 class="lot-title"></h2>
        <p class="lot-seller"></p>
        <p class="lot-price"><span class="lot-dh">Dh</span><span class="odo" role="img"></span></p>
        <p class="lot-leader" aria-live="polite"></p>
        <div class="lot-clock">
          <p class="lot-time"></p>
          <div class="lot-line"><span></span></div>
        </div>
        <p class="lot-ahead"></p>
        <div class="lot-raise" hidden>
          <button class="bid main" type="button"></button>
          <button class="bid" type="button"></button>
          <button class="bid" type="button"></button>
        </div>
        <form class="lot-join" hidden novalidate>
          <label>Your first name<input type="text" maxlength="20" autocomplete="given-name" autocapitalize="words" required></label>
          <button class="pill solid" type="submit">Join the bidding</button>
          <p class="lot-terms">No money is taken here. If you win, you pay the seller in person. Your first name and bids pass through a public relay, ntfy.sh, so the room can see them, and stay there about 12 hours.</p>
        </form>
        <p class="lot-note" role="status"></p>
        <button class="pill dark-line lot-again" type="button" hidden>Run it again</button>
        <ol class="lot-feed" aria-label="Bids, newest first"></ol>
      </div>
    </article>`;

  const find = (selector) => root.querySelector(selector);
  const article = find(".lot");
  const raise = find(".lot-raise");
  const join = find(".lot-join");
  const buttons = [...root.querySelectorAll(".bid")];
  const feed = find(".lot-feed");
  let shownBids = -1;
  let shownAmount = null;
  let sending = false;
  let wantsToJoin = false;
  let note = "";

  async function placeBid(amount) {
    if (sending) return;
    if (!options.name()) {
      wantsToJoin = true;
      render();
      join.querySelector("input").focus();
      return;
    }
    sending = true;
    note = "";
    render();
    const state = readAuction(session.events());
    if (options.practice && state.startedAt === null) await session.send({ type: "start", device: options.device });
    const sent = await session.send({ type: "bid", name: options.name(), amount, device: options.device });
    sending = false;
    if (!sent) note = "That bid did not go through. Check the connection and try again.";
    render();
  }

  buttons.forEach((button) => button.addEventListener("click", () => placeBid(Number(button.dataset.amount))));

  join.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = cleanName(join.querySelector("input").value);
    if (!name) {
      note = "Type a first name to join.";
      render();
      return;
    }
    options.setName(name);
    wantsToJoin = false;
    note = "";
    render();
    const sent = await session.send({ type: "join", name, device: options.device });
    if (!sent) note = "You are in, but the room could not be told. Your first bid will do it.";
    render();
  });

  find(".lot-again").addEventListener("click", () => {
    session.reset();
    shownBids = -1;
    render();
  });

  function render() {
    const state = readAuction(session.events());
    const now = session.now();
    const phase = phaseAt(state, now);
    article.dataset.phase = phase;

    if (!state.lot) {
      find(".lot-title").textContent = session.reached() ? "This lot is not open." : "Looking for the lot.";
      find(".lot-seller").textContent = session.reached() ? "Lots are kept for about 12 hours. Ask the seller for a new code." : "";
      [".lot-price", ".lot-clock", ".lot-ahead", ".lot-feed"].forEach((selector) => { find(selector).hidden = true; });
      raise.hidden = true;
      join.hidden = true;
      if (options.onState) options.onState(state, phase, now);
      return;
    }
    [".lot-price", ".lot-clock", ".lot-ahead", ".lot-feed"].forEach((selector) => { find(selector).hidden = false; });

    const lot = state.lot;
    const top = highestBid(state);
    const mine = top && top.device === options.device;
    const named = Boolean(options.name());
    const factory = factoryValue(lot);
    const left = secondsLeft(state, now);
    const amount = top ? top.amount : lot.openingBid;

    find(".lot-title").textContent = `${lot.title}, ${lot.kilos} kg`;
    find(".lot-seller").textContent = `From ${lot.seller}`;
    if (amount !== shownAmount) {
      setDigits(find(".odo"), amount);
      shownAmount = amount;
    }

    let leader = "";
    if (phase === "sold") leader = mine ? "Sold to you." : `Sold to ${top.name}.`;
    else if (phase === "unsold") leader = "No bids. The box stays with the seller.";
    else if (top) leader = mine ? "You lead." : `${top.name} leads.`;
    else leader = lot.openingBid === factory ? "Opens at what the factory pays." : "Opening bid.";
    find(".lot-leader").textContent = leader;
    article.classList.toggle("mine", Boolean(mine));

    let time = "";
    if (phase === "ready") time = options.practice ? "Place a bid to start. Two simulated bidders will answer." : options.host ? "Start the clock when the room is in." : "Waiting for the seller to start the clock.";
    else if (phase === "live") time = left > 10 ? `${clockText(left)} left` : !top ? "Last call" : left > 5 ? "Going once" : "Going twice";
    else if (phase === "sold") time = "Sold";
    else time = "Closed";
    find(".lot-time").textContent = time;
    const share = phase === "live" ? Math.min(1, left / lot.seconds) : phase === "ready" ? 1 : 0;
    find(".lot-line span").style.transform = `scaleX(${share})`;
    article.classList.toggle("closing", phase === "live" && left <= 10);

    const ahead = aheadOfFactory(state);
    let aheadText = `The factory would pay ${money(factory)} for this box.`;
    if (phase === "sold" && ahead > 0) aheadText += ` ${money(ahead)} more goes to the seller.`;
    else if (ahead > 0) aheadText += ` The seller is ${money(ahead)} ahead.`;
    find(".lot-ahead").textContent = aheadText;

    const canBid = phase === "live" || (options.practice && phase === "ready");
    const showJoin = !options.practice && !options.host && !named && (wantsToJoin || phase === "ready" || phase === "live");
    join.hidden = !showJoin;
    raise.hidden = !canBid || showJoin || options.host;
    if (canBid) {
      const base = nextBid(state);
      const step = stepFor(base);
      [base, base + step, base + step * 4].forEach((value, i) => {
        buttons[i].dataset.amount = value;
        buttons[i].textContent = i === 0 ? `Bid ${money(value)}` : money(value);
        buttons[i].disabled = Boolean(mine) || sending;
      });
    }
    if (!options.practice && named && phase === "ready") note = note || `You are in as ${options.name()}.`;
    if (phase !== "ready" && note.startsWith("You are in as")) note = "";
    find(".lot-note").textContent = note;
    find(".lot-again").hidden = !(options.practice && (phase === "sold" || phase === "unsold"));

    if (state.bids.length !== shownBids) {
      const fresh = shownBids >= 0 && state.bids.length > shownBids;
      feed.innerHTML = "";
      state.bids.slice(-(options.rows || 6)).reverse().forEach((bid, i) => {
        const item = document.createElement("li");
        if (i === 0 && fresh) item.className = "in";
        const who = document.createElement("b");
        who.textContent = bid.device === options.device ? "You" : bid.name;
        const what = document.createElement("span");
        what.textContent = money(bid.amount);
        item.append(who, what);
        feed.appendChild(item);
      });
      shownBids = state.bids.length;
    }
    if (options.onState) options.onState(state, phase, now);
  }

  render();
  const timer = setInterval(render, 250);
  return { render, stop: () => clearInterval(timer) };
}
