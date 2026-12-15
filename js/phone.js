function mountPhone(root, session, options) {
  const mode = options.mode || "frame";
  root.innerHTML = `
    <div class="phone-ui ${mode}${options.practice ? " practice" : ""}${options.inert ? " inert" : ""}" data-phase="waiting" data-standing="none" data-call="">
      <div class="ph-top">
        ${options.home ? '<a class="ph-home" href="./">Going Once</a>' : ""}
        <p class="ph-who"></p>
        <p class="ph-lot"></p>
        <p class="ph-price-label">Current bid</p>
        <p class="ph-price"><span class="dh">Dh</span><span class="odo" role="img"></span></p>
        <p class="ph-status" aria-live="polite"></p>
        <p class="ph-clock"></p>
        <div class="ph-line"><span></span></div>
      </div>
      <div class="ph-mid">
        <p class="ph-personal" hidden></p>
        <p class="ph-ahead"></p>
        <p class="ph-empty" hidden>Bids will appear here as the auction runs.</p>
        <ol class="ph-feed" aria-label="Bids, newest first"></ol>
        <form class="ph-join" hidden novalidate>
          <label>Your first name<input type="text" maxlength="20" autocomplete="given-name" autocapitalize="words" required></label>
          <p class="ph-terms">${RELAY_TERMS}</p>
          <button class="pill solid" type="submit">Join the bidding</button>
        </form>
        <p class="ph-note" role="status"></p>
        <div class="ph-slip" hidden></div>
      </div>
      <div class="ph-bar" hidden>
        <button class="bid main" type="button"></button>
        <button class="bid" type="button"></button>
        <button class="bid" type="button"></button>
      </div>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const ui = find(".phone-ui");
  const bar = find(".ph-bar");
  const join = find(".ph-join");
  const feed = find(".ph-feed");
  const buttons = [...root.querySelectorAll(".bid")];
  let slip = null;
  let shownAmount = null;
  let shownBids = -1;
  let lastStanding = "none";
  let sending = false;
  let wantsToJoin = false;
  let note = "";

  if (options.slip) {
    slip = mountSlip(find(".ph-slip"), { code: options.code, practice: false, hidden: true, save: false });
  }

  async function placeBid(amount) {
    if (sending || options.inert) return;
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

  if (!options.inert) {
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
  }

  function render() {
    const v = viewOf(session, options.device);
    const { state, phase, call, top, left, standing } = v;
    ui.dataset.phase = phase;
    ui.dataset.standing = standing;
    ui.dataset.call = call;
    if (!v.open) {
      setText(find(".ph-lot"), session.reached() ? "This lot is not open." : "Looking for the lot.");
      setText(find(".ph-status"), session.reached() ? "Lots are kept for about 12 hours. Ask the seller for a new code." : "");
      bar.hidden = true;
      join.hidden = true;
      return;
    }
    const lot = state.lot;
    const factory = factoryValue(lot);
    const amount = top ? top.amount : lot.openingBid;
    setText(find(".ph-price-label"), top ? "Current bid" : "Opening bid");
    find(".ph-empty").hidden = Boolean(top) || options.inert || phase !== "ready";
    ui.dataset.digits = String(String(amount).length);
    const mine = standing === "lead";
    const named = Boolean(options.name());
    setText(find(".ph-who"), options.inert ? `${options.label} · Simulated` : options.practice ? `Your account · ${options.name()}` : named ? options.name() : options.label || "");
    setText(find(".ph-lot"), `${lot.title}, ${lot.kilos} kg`);
    if (amount !== shownAmount) {
      setDigits(find(".odo"), amount);
      shownAmount = amount;
    }

    let status = "";
    if (phase === "sold") status = mine ? (options.inert ? "Won the lot." : "You won it.") : `Sold to ${top.name}.`;
    else if (phase === "unsold") status = "No bids. The box stays with the seller.";
    else if (standing === "lead") status = options.inert ? "Leading." : "You lead.";
    else if (standing === "outbid") status = options.inert ? "Outbid." : "You are outbid.";
    else if (top) status = top.name === "You" ? "You lead." : `${top.name} leads.`;
    else status = options.inert ? "Ready to bid." : "Place your first bid.";
    setText(find(".ph-status"), status);

    if (options.vibrate && lastStanding === "lead" && standing === "outbid" && phase === "live" && navigator.vibrate) navigator.vibrate([140]);
    lastStanding = standing;

    let clock = "";
    if (call === "once" || call === "twice" || call === "last") clock = callWords(call);
    else if (phase === "ready") clock = options.practice ? "Bid to start the clock" : options.label ? "" : "Waiting for the seller to start";
    else if (phase === "live") clock = `${clockText(left)} left`;
    else clock = "Closed";
    const clockNode = find(".ph-clock");
    if (clockNode.textContent !== clock) {
      setText(clockNode, clock);
      if (call) restartAnimation(clockNode, "pop");
    }
    clockNode.dataset.call = call;
    find(".ph-line span").style.transform = `scaleX(${phase === "live" ? Math.min(1, left / lot.seconds) : phase === "ready" ? 1 : 0})`;

    const ahead = aheadOfFactory(state);
    let aheadText = `Example benchmark: ${money(factory)} for this box.`;
    if (ahead > 0) aheadText += ` ${money(ahead)} above the benchmark.`;
    setText(find(".ph-ahead"), aheadText);
    const personal = find(".ph-personal");
    personal.hidden = !options.inert;
    if (options.inert) {
      const ownBids = state.bids.filter((bid) => bid.device === options.device);
      personal.textContent = ownBids.length ? `Their last bid: ${money(ownBids[ownBids.length - 1].amount)}` : "No bids from this account yet.";
    }

    const canBid = phase === "live" || (options.practice && phase === "ready");
    const showJoin = options.needsJoin && !named && (wantsToJoin || phase === "ready" || phase === "live");
    join.hidden = !showJoin;
    bar.hidden = !(canBid || options.showBar) || showJoin || options.host;
    if (!bar.hidden) {
      const base = nextBid(state);
      const step = stepFor(base);
      [base, base + step, base + step * 4].forEach((value, i) => {
        buttons[i].dataset.amount = value;
        buttons[i].textContent = i === 0 ? `Bid ${money(value)}` : money(value);
        buttons[i].disabled = Boolean(options.inert) || !canBid || mine || sending;
      });
    }
    if (options.needsJoin && named && phase === "ready") note = note || `You are in as ${options.name()}.`;
    if (phase !== "ready" && note.startsWith("You are in as")) note = "";
    setText(find(".ph-note"), note);

    if (state.bids.length !== shownBids) {
      const fresh = shownBids >= 0 && state.bids.length > shownBids;
      feed.innerHTML = "";
      state.bids.slice(-(options.rows || 3)).reverse().forEach((bid, i) => {
        const item = document.createElement("li");
        if (i === 0 && fresh) item.className = "in";
        const who = document.createElement("b");
        who.textContent = bid.device === options.device && !options.inert ? "You" : bid.name;
        const what = document.createElement("span");
        what.textContent = money(bid.amount);
        item.append(who, what);
        feed.appendChild(item);
      });
      shownBids = state.bids.length;
    }

    if (slip) {
      const closed = phase === "sold" || phase === "unsold";
      find(".ph-slip").hidden = !closed;
      slip.update(slipOf(state, v.now));
    }
  }

  render();
  const timer = setInterval(render, 250);
  return {
    render,
    stop: () => clearInterval(timer),
    bid: (amount) => placeBid(amount),
    nextAmount: () => {
      const state = readAuction(session.events());
      return state.lot ? nextBid(state) : 0;
    },
  };
}
