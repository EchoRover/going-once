function money(amount) {
  return "Dh" + Number(amount).toLocaleString("en-US");
}

function clockText(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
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

function viewOf(session, device) {
  const state = readAuction(session.events());
  const now = session.now();
  const phase = phaseAt(state, now);
  const open = Boolean(state.lot);
  return {
    state,
    now,
    phase,
    open,
    call: open ? callAt(state, now) : "",
    top: open ? highestBid(state) : null,
    standing: open ? standingOf(state, device) : "none",
    left: open ? secondsLeft(state, now) : 0,
  };
}

function callWords(call) {
  return { once: "Going once", twice: "Going twice", last: "Last call", sold: "Sold", unsold: "No bids" }[call] || "";
}

function restartAnimation(node, name) {
  node.classList.remove(name);
  void node.offsetWidth;
  node.classList.add(name);
}

function saveRecord(state, now, id) {
  const blob = new Blob([JSON.stringify(auctionRecord(state, now), null, 2)], { type: "application/json" });
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = "going-once-" + id + ".json";
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

const RELAY_TERMS = "No money is taken here. If you win, you pay the seller in person. Your first name and bids pass through a public relay, ntfy.sh, so the room can see them, and stay there about 12 hours.";
