function mountHall(root, session, options) {
  const real = Boolean(options.host);
  root.innerHTML = `
    <section class="hall" data-phase="waiting" data-call="" data-real="${real}">
      <div class="hall-main">
        <p class="hall-lot"></p>
        <p class="hall-price"><span class="dh">Dh</span><span class="odo" role="img"></span></p>
        <p class="hall-leader" aria-live="polite"></p>
        <p class="hall-ahead"></p>
        <div class="hall-foot">
          <p class="hall-clock"></p>
          <div class="hall-line"><span></span></div>
          <div class="hall-actions">
            <button class="pill solid" type="button" data-act="start" hidden>Start the bidding</button>
            <button class="pill dark-line" type="button" data-act="save" hidden>Save the record</button>
            <a class="pill dark-line" href="./#run" data-act="again" hidden>Open another lot</a>
          </div>
        </div>
        <div class="hall-call" aria-hidden="true"><p class="call-word"></p><p class="call-sub"></p></div>
      </div>
      <div class="ladder" role="img" aria-label="Price ladder">
        <div class="lad-bar">
          <div class="lad-layer lad-extra"></div>
          <div class="lad-layer lad-base"></div>
        </div>
        <div class="lad-layer lad-line"><span class="lad-factory">What the factory pays <b></b></span></div>
        <div class="lad-rungs"></div>
      </div>
      ${real ? `<aside class="hall-aside">
        <div class="aside-join">
          <div class="qr-plate"><div class="qr"></div></div>
          <p class="scan">Scan to bid</p>
          <p class="local" hidden>This code points at this computer. Phones can scan it once the page is published.</p>
          <p class="people-count" aria-live="polite"></p>
          <ul class="people"></ul>
        </div>
        <div class="aside-slip"></div>
      </aside>` : ""}
    </section>`;

  const find = (selector) => root.querySelector(selector);
  const hall = find(".hall");
  const odo = find(".odo");
  const rungs = find(".lad-rungs");
  let shownAmount = null;
  let shownLeader = "";
  let shownRungs = -1;
  let shownCall = "";
  let shownPeople = -1;
  let slip = null;
  let latest = null;

  const startButton = find('[data-act="start"]');
  const saveButton = find('[data-act="save"]');
  if (real) {
    const code = qrcode(0, "M");
    code.addData(options.link);
    code.make();
    find(".qr").innerHTML = code.createSvgTag({ cellSize: 6, margin: 0, scalable: true });
    find(".qr svg").setAttribute("aria-label", "QR code that opens this lot");
    find(".local").hidden = !/^(localhost|127\.|\[::1\])/.test(location.hostname);
    slip = mountSlip(find(".aside-slip"), { code: "No. " + options.id.slice(0, 4).toUpperCase(), practice: false, hidden: true, save: true, onSave: () => latest && saveRecord(latest, session.now(), options.id) });
    startButton.addEventListener("click", async () => {
      startButton.disabled = true;
      const sent = await session.send({ type: "start", device: options.device });
      startButton.disabled = false;
      if (!sent) find(".people-count").textContent = "The clock did not start. Check the connection and press again.";
    });
    saveButton.addEventListener("click", () => latest && saveRecord(latest, session.now(), options.id));
  }

  function renderLadder(state) {
    const ladder = ladderOf(state);
    const bar = find(".lad-bar");
    const set = (selector, share) => { find(selector).style.setProperty("--s", share.toFixed(4)); };
    set(".lad-base", ladder.factoryShare);
    set(".lad-extra", ladder.priceShare);
    find(".lad-line").style.setProperty("--s", ladder.factoryShare.toFixed(4));
    setText(find(".lad-factory b"), money(ladder.factory));
    if (shownRungs !== state.bids.length) {
      rungs.innerHTML = "";
      ladder.rungs.forEach((rung, index) => {
        const node = document.createElement("div");
        node.className = "rung" + (index >= ladder.rungs.length - 3 ? "" : " old");
        node.style.setProperty("--s", rung.share.toFixed(4));
        const label = document.createElement("span");
        label.textContent = `${rung.name} ${money(rung.amount)}`;
        node.appendChild(label);
        if (shownRungs >= 0 && index === ladder.rungs.length - 1 && ladder.rungs.length > shownRungs) node.classList.add("fresh");
        rungs.appendChild(node);
      });
      shownRungs = state.bids.length;
    } else {
      [...rungs.children].forEach((node, index) => node.style.setProperty("--s", ladder.rungs[index].share.toFixed(4)));
    }
    return bar && ladder;
  }

  function render() {
    const v = viewOf(session, options.device);
    const { state, phase, call, top, left } = v;
    latest = state;
    hall.dataset.phase = phase;
    if (!v.open) {
      setText(find(".hall-lot"), session.reached() ? "This lot is not open." : "Looking for the lot.");
      setText(find(".hall-leader"), session.reached() ? "Lots are kept for about 12 hours. Ask the seller for a new code." : "");
      return;
    }
    const lot = state.lot;
    const factory = factoryValue(lot);
    const amount = top ? top.amount : lot.openingBid;
    hall.dataset.digits = String(String(amount).length);
    setText(find(".hall-lot"), `${lot.title}, ${lot.kilos} kg. From ${lot.seller}.`);
    if (amount !== shownAmount) {
      setDigits(odo, amount);
      shownAmount = amount;
    }

    let leader = "";
    if (phase === "sold") leader = top.name;
    else if (phase === "unsold") leader = "No bids";
    else if (top) leader = top.name;
    else leader = lot.openingBid === factory ? "Opens at what the factory pays" : "Opening bid";
    const leaderKey = leader + "|" + state.bids.length;
    if (leaderKey !== shownLeader) {
      setText(find(".hall-leader"), leader);
      find(".hall-leader").classList.toggle("long", leader.length > 11);
      if (shownLeader) restartAnimation(find(".hall-leader"), "leap");
      shownLeader = leaderKey;
    }
    hall.classList.toggle("has-leader", Boolean(top));

    const ahead = aheadOfFactory(state);
    setText(find(".hall-ahead"), ahead > 0 ? `${money(ahead)} the seller would not have had` : `The factory would pay ${money(factory)}`);
    hall.classList.toggle("is-ahead", ahead > 0);

    let clock = "";
    if (phase === "ready") clock = options.practice ? "Bid to start the clock" : real ? "The room is joining" : "Waiting for the seller to start";
    else if (phase === "live") clock = clockText(left);
    else if (phase === "sold") clock = "Closed";
    else if (phase === "unsold") clock = "Closed";
    setText(find(".hall-clock"), clock);
    const share = phase === "live" ? Math.min(1, left / lot.seconds) : phase === "ready" ? 1 : 0;
    find(".hall-line span").style.transform = `scaleX(${share})`;

    renderLadder(state);

    hall.dataset.call = call;
    if (call !== shownCall) {
      if (call) {
        setText(find(".call-word"), callWords(call));
        setText(find(".call-sub"), call === "sold" ? `to ${top.name} for ${money(top.amount)}` : call === "unsold" ? "The box stays with the seller" : call === "last" ? "Nobody has bid yet" : `${top.name} at ${money(top.amount)}`);
        restartAnimation(find(".hall-call"), "pop");
      }
      shownCall = call;
    } else if (call === "once" || call === "twice") {
      setText(find(".call-sub"), `${top.name} at ${money(top.amount)}`);
    }

    if (real) {
      startButton.hidden = phase !== "ready";
      saveButton.hidden = !(phase === "sold" || phase === "unsold");
      find('[data-act="again"]').hidden = saveButton.hidden;
      const others = state.people.filter((person) => person.device !== options.device);
      const closed = phase === "sold" || phase === "unsold";
      find(".aside-join").hidden = closed;
      hall.dataset.closed = String(closed);
      if (others.length !== shownPeople) {
        const list = find(".people");
        list.innerHTML = "";
        others.forEach((person, index) => {
          const item = document.createElement("li");
          item.textContent = person.name;
          if (shownPeople >= 0 && index >= shownPeople) item.className = "in";
          list.appendChild(item);
        });
        shownPeople = others.length;
      }
      setText(find(".people-count"), others.length ? (others.length === 1 ? "1 person is in." : `${others.length} people are in.`) : "Nobody has scanned yet.");
      slip.update(slipOf(state, v.now));
    }
  }

  render();
  const timer = setInterval(render, 250);
  return { render, stop: () => clearInterval(timer) };
}
