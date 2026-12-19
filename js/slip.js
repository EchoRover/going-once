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
                <div><dt data-t="sellersFloor"></dt><dd data-k="open"></dd></div>
                <div><dt data-t="peopleWhoBid"></dt><dd data-k="bidders"></dd></div>
                <div><dt data-t="soldToRow"></dt><dd data-k="winner"></dd></div>
                <div><dt data-t="soldFor"></dt><dd data-k="final"></dd></div>
              </dl>
              <p class="slip-diff"><b data-k="diff"></b><span data-k="diffnote"></span></p>
              <p class="slip-foot"></p>
            </div>
            <div class="slip-face slip-back" aria-hidden="true">
              <h3 class="slip-title" data-t="everyBid"></h3>
              <ol class="slip-bids"></ol>
              <p class="slip-foot"></p>
            </div>
          </div>
        </div>
      </div>
      <div class="slip-slot"></div>
    </div>
    <div class="slip-actions">
      <button class="pill dark-line" type="button" data-act="flip" hidden data-t="turnOver"></button>
      <button class="pill solid" type="button" data-act="save" hidden data-t="saveRecord"></button>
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
  markLangable(tray);
  markLangable(find(".slip-actions"));
  paintWords(root);
  onLang(() => {
    paintWords(root);
    if (slip.classList.contains("flipped")) setText(flipButton, t("turnBack"));
    shown = "";
    if (latest && (!closed || tray.dataset.printed === "true")) paint(latest);
  });

  flipButton.addEventListener("click", () => {
    const flipped = slip.classList.toggle("flipped");
    flipButton.textContent = flipped ? t("turnBack") : t("turnOver");
    find(".slip-front").setAttribute("aria-hidden", String(flipped));
    find(".slip-back").setAttribute("aria-hidden", String(!flipped));
  });
  saveButton.addEventListener("click", () => options.onSave && options.onSave());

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
    const key = JSON.stringify([LANG, data.phase, data.title, data.kilos, data.seller, data.winner, data.finalBid, data.bids.length]);
    if (key === shown) return;
    shown = key;
    const isClosed = data.phase === "sold" || data.phase === "unsold";
    setText(find(".slip-front .slip-title"), lotTitle(data));
    setText(find(".slip-sub"), t("slipSub", { kilos: data.kilos, seller: lotSeller(data) }));
    setText(find(".slip-code"), options.practice ? t("practiceCode") : options.code);
    setText(value("open"), money(data.openingBid));
    setText(value("bidders"), isClosed || data.bids.length ? String(data.bidders) : "");
    setText(value("winner"), data.sold ? bidderName(data.winner) : "");
    setText(value("final"), data.sold ? money(data.finalBid) : "");
    if (data.sold) {
      setText(value("diff"), data.ahead > 0 ? money(data.ahead) : "");
      setText(value("diffnote"), data.ahead > 0 ? t("aboveFloorSlip") : t("atFloorSlip"));
    } else if (data.phase === "unsold") {
      setText(value("diff"), t("unsold") + ".");
      setText(value("diffnote"), t("boxStays") + ".");
    } else {
      setText(value("diff"), "");
      setText(value("diffnote"), "");
    }
    const foot = options.practice ? t("practiceFoot") : t("realFoot");
    root.querySelectorAll(".slip-foot").forEach((node) => setText(node, foot));
    const list = find(".slip-bids");
    list.innerHTML = "";
    if (!data.bids.length) {
      const item = document.createElement("li");
      item.className = "none";
      item.textContent = t("nobodyBid");
      list.appendChild(item);
    }
    // Newest first, so the winning bid is never hidden below the edge of the slip.
    [...data.bids].reverse().forEach((bid) => {
      const item = document.createElement("li");
      const when = document.createElement("span");
      when.textContent = "+" + slipDuration(bid.after);
      const who = document.createElement("b");
      who.textContent = bidderName(bid.name);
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
        flipButton.hidden = false;
        saveButton.hidden = !options.save;
      }, options.hidden ? 0 : 1000);
    }, options.delay == null ? 2600 : options.delay);
  }

  function reset() {
    closed = false;
    clearTimeout(printTimer);
    tray.dataset.printed = options.hidden ? "hidden" : "false";
    slip.classList.remove("flipped");
    flipButton.textContent = t("turnOver");
    flipButton.hidden = true;
    saveButton.hidden = true;
  }

  return { update, reset, element: tray };
}

function mountSlipForm(root, options) {
  root.innerHTML = `
    <form class="slip-tilt form-tilt" novalidate>
      <div class="slip slip-blank">
        <div class="slip-face slip-front">
          <div class="slip-head"><span class="slip-mark">Going Once</span><span class="slip-code" data-t="blankSlip"></span></div>
          <label class="fill big" for="f-title"><span data-t="whatInBox"></span>
            <input id="f-title" name="title" type="text" maxlength="20" value="Khalas dates" autocomplete="off" required>
          </label>
          <div class="fill-row">
            <label class="fill" for="f-kilos"><span data-t="kilos"></span>
              <input id="f-kilos" name="kilos" type="number" inputmode="decimal" min="0.5" max="500" step="0.5" value="3" required>
            </label>
            <label class="fill" for="f-open"><span data-t="yourFloor"></span>
              <input id="f-open" name="openingBid" type="number" inputmode="numeric" min="1" max="100000" step="1" required aria-describedby="f-floor-help">
            </label>
          </div>
          <label class="fill" for="f-seller"><span data-t="whoSelling"></span>
            <input id="f-seller" name="seller" type="text" maxlength="40" data-t-ph="farmOrFamily" autocomplete="off" required>
          </label>
          <fieldset class="fill-time">
            <legend data-t="howLong"></legend>
            <label class="choice"><input type="radio" name="seconds" value="60"><span data-t="min1"></span></label>
            <label class="choice"><input type="radio" name="seconds" value="120" checked><span data-t="min2"></span></label>
            <label class="choice"><input type="radio" name="seconds" value="300"><span data-t="min5"></span></label>
          </fieldset>
          <p class="slip-help" id="f-floor-help" data-t="floorHelp"></p>
          <p class="slip-context" id="f-context"></p>
          <p class="slip-terms" data-t="slipTerms"></p>
          <button class="pill solid" type="submit" data-t="openLot"></button>
          <p class="form-error" id="form-error" role="alert" hidden></p>
          <p class="slip-arabic" data-t="arabicNote"></p>
        </div>
      </div>
    </form>`;
  const form = root.querySelector("form");
  const kilos = form.querySelector("#f-kilos");
  const context = form.querySelector("#f-context");
  const slip = form.querySelector(".slip");
  markLangable(form);
  const showContext = () => {
    const value = Number(kilos.value);
    setText(context, value > 0 ? t("contextLine", { perKg: CONTEXT_DH_PER_KG, amount: money(contextValue({ kilos: value })), kilos: value }) : "");
  };
  const repaint = () => {
    paintWords(form);
    showContext();
  };
  repaint();
  onLang(repaint);
  kilos.addEventListener("input", showContext);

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
      error.textContent = t("formError");
      error.hidden = false;
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    const sent = await options.onOpen(lot);
    button.disabled = false;
    if (!sent) {
      error.textContent = t("relayDown");
      error.hidden = false;
    }
  });
}
