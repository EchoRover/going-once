function mountPhone(root, session, options) {
  const mode = options.mode || "frame";
  root.innerHTML = `
    <div class="phone-ui ${mode}${options.practice ? " practice" : ""}${options.inert ? " inert" : ""}" data-phase="waiting" data-standing="none" data-call="">
      <div class="ph-top">
        ${options.home ? '<a class="ph-home" href="./">Going Once</a>' : ""}
        <p class="ph-who"></p>
        <p class="ph-lot"></p>
        <p class="ph-price-label"></p>
        <p class="ph-price"><span class="dh" data-t="dh">Dh</span><span class="odo" role="img"></span></p>
        <p class="ph-status" aria-live="polite"></p>
        <p class="ph-clock"></p>
        <div class="ph-line"><span></span></div>
      </div>
      <div class="ph-mid">
        <p class="ph-personal" hidden></p>
        <p class="ph-ahead"></p>
        <p class="ph-empty" hidden data-t="bidsAppear"></p>
        <ol class="ph-feed" data-t-aria="bidsNewest"></ol>
        <form class="ph-join" hidden novalidate>
          <label><span data-t="firstName"></span><input type="text" maxlength="20" autocomplete="given-name" autocapitalize="words" required></label>
          <p class="ph-terms" data-t="relayTerms"></p>
          <button class="pill solid" type="submit" data-t="joinBidding"></button>
        </form>
        <p class="ph-arabic" data-t="arabicNote"></p>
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
  markLangable(ui);
  paintWords(ui);
  onLang(() => {
    paintWords(ui);
    shownBids = -1;
    render();
  });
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
  let wasLive = false;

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
    if (!sent) note = "bidFailed";
    render();
  }

  if (!options.inert) {
    buttons.forEach((button) => button.addEventListener("click", () => placeBid(Number(button.dataset.amount))));
    join.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = cleanName(join.querySelector("input").value);
      if (!name) {
        note = "typeName";
        render();
        return;
      }
      options.setName(name);
      wantsToJoin = false;
      note = "";
      render();
      const sent = await session.send({ type: "join", name, device: options.device });
      if (!sent) note = "inNotTold";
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
      setText(find(".ph-lot"), session.reached() ? t("lotNotOpen") : t("lookingLot"));
      setText(find(".ph-status"), session.reached() ? t("keptHours") : "");
      bar.hidden = true;
      join.hidden = true;
      return;
    }
    const lot = state.lot;
    const floor = floorOf(lot);
    const amount = top ? top.amount : lot.openingBid;
    setText(find(".ph-price-label"), top ? t("currentBid") : t("openingBid"));
    find(".ph-empty").hidden = Boolean(top) || options.inert || phase !== "ready";
    ui.dataset.digits = String(String(amount).length);
    const mine = standing === "lead";
    const named = Boolean(options.name());
    const label = options.labelKey ? t(options.labelKey, options.labelVars) : options.label || "";
    const myName = options.name() === "You" ? t("you") : options.name();
    setText(find(".ph-who"), options.inert ? t("simulatedAccount", { label }) : options.practice ? t("yourAccount", { name: myName }) : named ? options.name() : label);
    setText(find(".ph-lot"), t("lotLine", { title: lotTitle(lot), kilos: lot.kilos }));
    if (amount !== shownAmount) {
      setDigits(find(".odo"), amount);
      shownAmount = amount;
    }

    let status = "";
    if (phase === "sold") status = mine ? (options.inert ? t("wonLot") : t("youWon")) : t("soldTo", { name: bidderName(top.name) });
    else if (phase === "unsold") status = t("noBidsStays");
    else if (standing === "lead") status = options.inert ? t("leading") : t("youLead");
    else if (standing === "outbid") status = options.inert ? t("outbid") : t("youOutbid");
    else if (top) status = top.name === "You" ? t("youLead") : t("leads", { name: bidderName(top.name) });
    else status = options.inert ? t("readyToBid") : t("placeFirst");
    setText(find(".ph-status"), status);

    if (options.vibrate && lastStanding === "lead" && standing === "outbid" && phase === "live" && navigator.vibrate) navigator.vibrate([140]);
    lastStanding = standing;

    let clock = "";
    if (call === "once" || call === "twice" || call === "last") clock = callWords(call);
    else if (phase === "ready") clock = options.practice ? t("bidToStart") : options.label || options.labelKey ? "" : t("waitingSeller");
    else if (phase === "live") clock = t("left", { clock: clockText(left) });
    else clock = t("closed");
    const clockNode = find(".ph-clock");
    if (clockNode.textContent !== clock) {
      setText(clockNode, clock);
      if (call) restartAnimation(clockNode, "pop");
    }
    clockNode.dataset.call = call;
    find(".ph-line span").style.transform = `scaleX(${phase === "live" ? Math.min(1, left / lot.seconds) : phase === "ready" ? 1 : 0})`;

    const ahead = aboveFloor(state);
    setText(find(".ph-ahead"), ahead > 0 ? t("aboveFloor", { ahead: money(ahead) }) + "." : t("floorLine", { floor: money(floor) }));
    const personal = find(".ph-personal");
    personal.hidden = !options.inert;
    if (options.inert) {
      const ownBids = state.bids.filter((bid) => bid.device === options.device);
      setText(personal, ownBids.length ? t("theirLast", { amount: money(ownBids[ownBids.length - 1].amount) }) : t("noBidsAccount"));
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
        setText(buttons[i], i === 0 ? t("bidAmount", { amount: money(value) }) : money(value));
        buttons[i].disabled = Boolean(options.inert) || !canBid || mine || sending;
      });
    }
    if (options.needsJoin && named && phase === "ready") note = note || "youAreIn";
    if (phase !== "ready" && note === "youAreIn") note = "";
    setText(find(".ph-note"), note ? t(note, { name: options.name() }) : "");

    if (state.bids.length !== shownBids) {
      const fresh = shownBids >= 0 && state.bids.length > shownBids;
      feed.innerHTML = "";
      state.bids.slice(-(options.rows || 3)).reverse().forEach((bid, i) => {
        const item = document.createElement("li");
        if (i === 0 && fresh) item.className = "in";
        const who = document.createElement("b");
        who.textContent = bid.device === options.device && !options.inert ? t("you") : bidderName(bid.name);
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
      // In the first real round a bidder missed the slip below the result, so the phone shows it once it has printed.
      if (closed && wasLive) {
        const from = window.scrollY;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        setTimeout(() => {
          if (Math.abs(window.scrollY - from) < 80) find(".ph-slip").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "end" });
        }, 4500);
      }
      wasLive = phase === "live";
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
