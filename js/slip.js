function slipDuration(seconds) {
  return clockText(Math.max(0, seconds));
}

function mountSlip(root, options) {
  root.innerHTML = `
    <div class="slip-tray" data-printed="${options.hidden ? "hidden" : "false"}">
      <div class="slip-rise">
        <div class="slip-tilt">
          <div class="slip">
            <div class="slip-face slip-front">
              <div class="slip-head"><span class="slip-mark">Going Once</span><span class="slip-code"></span></div>
              <h3 class="slip-title"></h3>
              <p class="slip-sub"></p>
              <dl class="slip-rows">
                <div><dt>Opened at</dt><dd data-k="open"></dd></div>
                <div><dt>People who bid</dt><dd data-k="bidders"></dd></div>
                <div><dt>Sold to</dt><dd data-k="winner"></dd></div>
                <div><dt>Sold for</dt><dd data-k="final"></dd></div>
                <div><dt>The factory would pay</dt><dd data-k="factory"></dd></div>
              </dl>
              <p class="slip-diff"><b data-k="diff"></b><span data-k="diffnote"></span></p>
              <p class="slip-foot"></p>
            </div>
            <div class="slip-face slip-back" aria-hidden="true">
              <h3 class="slip-title">Every bid, in order</h3>
              <ol class="slip-bids"></ol>
              <p class="slip-foot"></p>
            </div>
          </div>
        </div>
      </div>
      <div class="slip-slot"></div>
    </div>
    <div class="slip-actions">
      <button class="pill dark-line" type="button" data-act="flip" disabled>Turn it over</button>
      <button class="pill solid" type="button" data-act="save" disabled>Save the record</button>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const tray = find(".slip-tray");
  const tilt = find(".slip-tilt");
  const slip = find(".slip");
  const flipButton = find('[data-act="flip"]');
  const saveButton = find('[data-act="save"]');
  const value = (key) => find(`[data-k="${key}"]`);
  let closed = false;
  let latest = null;
  let shown = "";
  let printTimer = null;

  flipButton.addEventListener("click", () => {
    const flipped = slip.classList.toggle("flipped");
    flipButton.textContent = flipped ? "Turn it back" : "Turn it over";
    find(".slip-front").setAttribute("aria-hidden", String(flipped));
    find(".slip-back").setAttribute("aria-hidden", String(!flipped));
  });
  saveButton.addEventListener("click", () => options.onSave && options.onSave());
  if (!options.save) saveButton.hidden = true;

  let frame = 0;
  tilt.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || tray.dataset.printed !== "true") return;
    const box = tilt.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      slip.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
      slip.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
    });
  });
  tilt.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    slip.style.setProperty("--rx", "0deg");
    slip.style.setProperty("--ry", "0deg");
  });

  function paint(data) {
    const key = JSON.stringify([data.phase, data.title, data.kilos, data.seller, data.winner, data.finalBid, data.bids.length]);
    if (key === shown) return;
    shown = key;
    const isClosed = data.phase === "sold" || data.phase === "unsold";
    setText(find(".slip-front .slip-title"), data.title);
    setText(find(".slip-sub"), `${data.kilos} kg, from ${data.seller}`);
    setText(find(".slip-code"), options.code);
    setText(value("open"), money(data.openingBid));
    setText(value("bidders"), isClosed || data.bids.length ? String(data.bidders) : "");
    setText(value("winner"), data.sold ? data.winner : "");
    setText(value("final"), data.sold ? money(data.finalBid) : "");
    setText(value("factory"), money(data.factory));
    if (data.sold) {
      setText(value("diff"), money(data.ahead));
      setText(value("diffnote"), data.ahead > 0 ? "more than the factory would have paid." : "so no more than the factory would have paid.");
    } else if (data.phase === "unsold") {
      setText(value("diff"), "No bids.");
      setText(value("diffnote"), "The box stays with the seller.");
    } else {
      setText(value("diff"), "");
      setText(value("diffnote"), "");
    }
    const foot = options.practice
      ? "Practice round. Nothing was sold."
      : "The winner pays the seller in person. No money is taken here.";
    root.querySelectorAll(".slip-foot").forEach((node) => setText(node, foot));
    const list = find(".slip-bids");
    list.innerHTML = "";
    if (!data.bids.length) {
      const item = document.createElement("li");
      item.className = "none";
      item.textContent = "Nobody bid.";
      list.appendChild(item);
    }
    data.bids.forEach((bid) => {
      const item = document.createElement("li");
      const when = document.createElement("span");
      when.textContent = "+" + slipDuration(bid.after);
      const who = document.createElement("b");
      who.textContent = bid.name;
      const amount = document.createElement("span");
      amount.textContent = money(bid.amount);
      item.append(when, who, amount);
      list.appendChild(item);
    });
    slip.dataset.state = data.sold ? "sold" : data.phase === "unsold" ? "unsold" : "open";
  }

  function update(data) {
    latest = data;
    const isClosed = data.phase === "sold" || data.phase === "unsold";
    if (!isClosed) {
      if (closed) reset();
      paint(data);
      return;
    }
    if (closed) {
      if (tray.dataset.printed === "true") paint(data);
      return;
    }
    closed = true;
    clearTimeout(printTimer);
    printTimer = setTimeout(() => {
      tray.dataset.printed = "out";
      printTimer = setTimeout(() => {
        paint(latest);
        tray.dataset.printed = "true";
        flipButton.disabled = false;
        saveButton.disabled = false;
      }, options.hidden ? 0 : 1000);
    }, options.delay == null ? 2600 : options.delay);
  }

  function reset() {
    closed = false;
    clearTimeout(printTimer);
    tray.dataset.printed = options.hidden ? "hidden" : "false";
    slip.classList.remove("flipped");
    flipButton.textContent = "Turn it over";
    flipButton.disabled = true;
    saveButton.disabled = true;
  }

  return { update, reset, element: tray };
}

function mountSlipForm(root, options) {
  root.innerHTML = `
    <form class="slip-tilt form-tilt" novalidate>
      <div class="slip slip-blank">
        <div class="slip-face slip-front">
          <div class="slip-head"><span class="slip-mark">Going Once</span><span class="slip-code">Blank slip</span></div>
          <label class="fill big" for="f-title">What is in the box
            <input id="f-title" name="title" type="text" maxlength="20" value="Khalas dates" autocomplete="off" required>
          </label>
          <div class="fill-row">
            <label class="fill" for="f-kilos">Kilos
              <input id="f-kilos" name="kilos" type="number" inputmode="decimal" min="0.5" max="500" step="0.5" value="3" required>
            </label>
            <label class="fill" for="f-open">Opening bid, Dh
              <input id="f-open" name="openingBid" type="number" inputmode="numeric" min="1" max="100000" step="1" value="18" required>
            </label>
          </div>
          <label class="fill" for="f-seller">Who is selling it
            <input id="f-seller" name="seller" type="text" maxlength="40" placeholder="The farm or family" autocomplete="off" required>
          </label>
          <fieldset class="fill-time">
            <legend>How long the bidding runs</legend>
            <label class="choice"><input type="radio" name="seconds" value="60"><span>1 minute</span></label>
            <label class="choice"><input type="radio" name="seconds" value="120" checked><span>2 minutes</span></label>
            <label class="choice"><input type="radio" name="seconds" value="300"><span>5 minutes</span></label>
          </fieldset>
          <p class="slip-diff"><b id="f-factory">Dh18</b><span>is what the factory would pay for this box. Bidding opens there.</span></p>
          <p class="slip-terms">No money is taken on this page. The winner pays the seller in person. First names and bids pass through a public relay, ntfy.sh, so the room can see them live, and stay there about 12 hours.</p>
          <button class="pill solid" type="submit">Open the lot</button>
          <p class="form-error" id="form-error" role="alert" hidden></p>
        </div>
      </div>
    </form>`;
  const form = root.querySelector("form");
  const kilos = form.querySelector("#f-kilos");
  const opening = form.querySelector("#f-open");
  const factory = form.querySelector("#f-factory");
  const slip = form.querySelector(".slip");
  let openingTouched = false;
  opening.addEventListener("input", () => { openingTouched = true; });
  kilos.addEventListener("input", () => {
    const value = Number(kilos.value);
    if (value > 0) factory.textContent = money(Math.round(value * FACTORY_DH_PER_KG));
    if (!openingTouched && value > 0) opening.value = Math.max(1, Math.round(value * FACTORY_DH_PER_KG));
  });

  form.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || form.matches(":focus-within")) return;
    const box = form.getBoundingClientRect();
    slip.style.setProperty("--rx", (-((event.clientY - box.top) / box.height - 0.5) * 6).toFixed(2) + "deg");
    slip.style.setProperty("--ry", (((event.clientX - box.left) / box.width - 0.5) * 8).toFixed(2) + "deg");
  });
  form.addEventListener("pointerleave", () => {
    slip.style.setProperty("--rx", "0deg");
    slip.style.setProperty("--ry", "0deg");
  });
  form.addEventListener("focusin", () => {
    slip.style.setProperty("--rx", "0deg");
    slip.style.setProperty("--ry", "0deg");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = form.querySelector("#form-error");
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
    const sent = await options.onOpen(lot);
    button.disabled = false;
    if (!sent) {
      error.textContent = "The relay could not be reached. Check the connection and try again.";
      error.hidden = false;
    }
  });
}
