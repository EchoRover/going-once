const WORDS = {
  currentBid: ["Current bid", "أعلى مزايدة"],
  openingBid: ["Opening bid", "سعر الافتتاح"],
  sellersFloor: ["Seller's floor", "أقل سعر يقبله البائع"],
  floorLine: ["The seller's floor is {floor}. Bids start there.", "أقل سعر يقبله البائع {floor}. تبدأ المزايدة منه."],
  aboveFloor: ["{ahead} above the seller's floor", "أعلى من أقل سعر يقبله البائع بـ {ahead}"],
  floorIs: ["Seller's floor: {floor}", "أقل سعر يقبله البائع: {floor}"],
  aboveFloorSlip: ["above the seller's floor.", "فوق أقل سعر يقبله البائع."],
  atFloorSlip: ["at the seller's floor.", "عند أقل سعر يقبله البائع."],
  placeFirst: ["Place your first bid.", "قدّم أول مزايدة."],
  readyToBid: ["Ready to bid.", "جاهز للمزايدة."],
  youLead: ["You lead.", "أنت في المقدمة."],
  leading: ["Leading.", "في المقدمة."],
  youOutbid: ["You are outbid.", "زايد عليك غيرك."],
  outbid: ["Outbid.", "زايد عليه غيره."],
  leads: ["{name} leads.", "{name} في المقدمة."],
  youWon: ["You won it.", "فزت بالصندوق."],
  wonLot: ["Won the lot.", "فاز بالصندوق."],
  soldTo: ["Sold to {name}.", "بيع إلى {name}."],
  noBidsStays: ["No bids. The box stays with the seller.", "لا مزايدات. يبقى الصندوق مع البائع."],
  boxStays: ["The box stays with the seller", "يبقى الصندوق مع البائع"],
  nobodyYet: ["Nobody has bid yet", "لم يزايد أحد بعد"],
  toFor: ["to {name} for {amount}", "إلى {name} بسعر {amount}"],
  nameAt: ["{name} at {amount}", "{name} بسعر {amount}"],
  left: ["{clock} left", "باقٍ {clock}"],
  closed: ["Closed", "أُغلق المزاد"],
  bidToStart: ["Bid to start the clock", "زايد ليبدأ العدّ"],
  waitingSeller: ["Waiting for the seller to start", "بانتظار أن يبدأ البائع"],
  roomJoining: ["The room is joining", "الحاضرون ينضمون"],
  once: ["Going once", "مرة أولى"],
  twice: ["Going twice", "مرة ثانية"],
  last: ["Last call", "النداء الأخير"],
  sold: ["Sold", "بيع"],
  unsold: ["No bids", "لا مزايدات"],
  lookingLot: ["Looking for the lot.", "جارٍ البحث عن المزاد."],
  lotNotOpen: ["This lot is not open.", "هذا المزاد غير مفتوح."],
  keptHours: ["Lots are kept for about 12 hours. Ask the seller for a new code.", "يُحفظ المزاد نحو 12 ساعة. اطلب من البائع رمزاً جديداً."],
  bidsAppear: ["Bids will appear here as the auction runs.", "ستظهر المزايدات هنا أثناء المزاد."],
  bidsNewest: ["Bids, newest first", "المزايدات، الأحدث أولاً"],
  firstName: ["Your first name", "اسمك الأول"],
  joinBidding: ["Join the bidding", "انضم إلى المزايدة"],
  relayTerms: ["No money is taken here. If you win, you pay the seller in person. Your first name and bids pass through a public relay, ntfy.sh, so the room can see them, and stay there about 12 hours.", "لا يُدفع أي مال هنا. إن فزت تدفع للبائع يداً بيد. يمر اسمك الأول ومزايداتك عبر خادم عام، ntfy.sh، ليراها الحاضرون، وتبقى هناك نحو 12 ساعة."],
  bidAmount: ["Bid {amount}", "زايد {amount}"],
  youAreIn: ["You are in as {name}.", "انضممت باسم {name}."],
  typeName: ["Type a first name to join.", "اكتب اسمك الأول لتنضم."],
  bidFailed: ["That bid did not go through. Check the connection and try again.", "لم تصل المزايدة. تحقّق من الاتصال وحاول مرة أخرى."],
  inNotTold: ["You are in, but the room could not be told. Your first bid will do it.", "انضممت، لكن لم يصل الخبر إلى الحاضرين. أول مزايدة لك ستوصله."],
  you: ["You", "أنت"],
  yourAccount: ["Your account · {name}", "حسابك · {name}"],
  simulatedAccount: ["{label} · Simulated", "{label} · محاكاة"],
  theirLast: ["Their last bid: {amount}", "آخر مزايدة له: {amount}"],
  noBidsAccount: ["No bids from this account yet.", "لا مزايدات من هذا الحساب بعد."],
  bidder: ["Bidder {n}", "مزايد {n}"],
  lotLine: ["{title}, {kilos} kg", "{title}، {kilos} كغ"],
  lotFrom: ["{title}, {kilos} kg. From {seller}.", "{title}، {kilos} كغ. من {seller}."],
  slipSub: ["{kilos} kg, from {seller}", "{kilos} كغ، من {seller}"],
  startBidding: ["Start the bidding", "ابدأ المزايدة"],
  saveRecord: ["Save the record", "احفظ السجل"],
  openAnother: ["Open another lot", "افتح مزاداً آخر"],
  scanToBid: ["Scan to bid", "امسح الرمز لتزايد"],
  localCode: ["This code points at this computer. Phones can scan it once the page is published.", "هذا الرمز يشير إلى هذا الجهاز. تستطيع الهواتف مسحه بعد نشر الصفحة."],
  nobodyScanned: ["Nobody has scanned yet.", "لم يمسح أحد الرمز بعد."],
  peopleIn: ["{n} in the room.", "عدد المنضمين: {n}"],
  clockFailed: ["The clock did not start. Check the connection and press again.", "لم يبدأ العدّ. تحقّق من الاتصال واضغط مرة أخرى."],
  priceLadder: ["Price ladder", "سلّم الأسعار"],
  peopleWhoBid: ["People who bid", "عدد المزايدين"],
  soldToRow: ["Sold to", "بيع إلى"],
  soldFor: ["Sold for", "بسعر"],
  everyBid: ["Every bid, in order", "كل المزايدات بالترتيب"],
  nobodyBid: ["Nobody bid.", "لم يزايد أحد."],
  turnOver: ["Turn it over", "اقلب الورقة"],
  turnBack: ["Turn it back", "أعدها"],
  practiceFoot: ["Practice round. Nothing was sold.", "جولة تجريبية. لم يُبع شيء."],
  realFoot: ["The winner pays the seller in person. No money is taken here.", "يدفع الفائز للبائع يداً بيد. لا يُدفع أي مال هنا."],
  practiceCode: ["Practice", "تجريبي"],
  blankSlip: ["Blank slip", "ورقة فارغة"],
  whatInBox: ["What is in the box", "ما في الصندوق"],
  kilos: ["Kilos", "الوزن، كغ"],
  yourFloor: ["Your floor, Dh", "أقل سعر تقبله، درهم"],
  whoSelling: ["Who is selling it", "من البائع"],
  farmOrFamily: ["The farm or family", "المزرعة أو العائلة"],
  howLong: ["How long the bidding runs", "مدة المزايدة"],
  min1: ["1 minute", "دقيقة"],
  min2: ["2 minutes", "دقيقتان"],
  min5: ["5 minutes", "5 دقائق"],
  floorHelp: ["The opening bid is your floor: the least you would take for this box. Nobody can bid under it.", "سعر الافتتاح هو أقل سعر تقبله لهذا الصندوق. لا أحد يستطيع المزايدة بأقل منه."],
  contextLine: ["For context only: at the October 2026 Al Dhafra auction, dates averaged Dh{perKg} a kilo, about {amount} for {kilos} kg. That is not a promise for this box.", "للاستئناس فقط: في مزاد الظفرة للتمور في أكتوبر 2026 بلغ متوسط الكيلو {perKg} درهماً، أي نحو {amount} مقابل {kilos} كغ. وهذا ليس وعداً بسعر هذا الصندوق."],
  slipTerms: ["No money is taken on this page. The winner pays the seller in person. First names and bids pass through a public relay, ntfy.sh, so the room can see them live, and stay there about 12 hours.", "لا يُدفع أي مال في هذه الصفحة. يدفع الفائز للبائع يداً بيد. تمر الأسماء الأولى والمزايدات عبر خادم عام، ntfy.sh، ليراها الحاضرون مباشرة، وتبقى هناك نحو 12 ساعة."],
  openLot: ["Open the lot", "افتح المزاد"],
  formError: ["Fill in what is in the box, its weight, a whole-dirham floor and who is selling it.", "املأ ما في الصندوق ووزنه وأقل سعر بالدرهم الصحيح واسم البائع."],
  relayDown: ["The relay could not be reached. Check the connection and try again.", "تعذّر الوصول إلى الخادم. تحقّق من الاتصال وحاول مرة أخرى."],
  dh: ["Dh", "درهم"],
  practiceTitle: ["Khalas dates", "تمر خلاص"],
  practiceSeller: ["a practice seller", "بائع تجريبي"],
  arabicNote: ["", "الترجمة العربية آلية ولم يراجعها متحدث أصلي بعد."],
};

let LANG = (() => {
  try {
    return localStorage.getItem("go-lang") === "ar" ? "ar" : "en";
  } catch (error) {
    return "en";
  }
})();

// Served by relay_server.js, bids never reach ntfy.sh, so the privacy lines must not say so.
if (globalThis.OWN_RELAY) {
  WORDS.relayTerms = ["No money is taken here. If you win, you pay the seller in person. Your first name and bids pass through the seller's laptop, so the room can see them, and are gone when it is switched off.", "لا يُدفع أي مال هنا. إن فزت تدفع للبائع يداً بيد. يمر اسمك الأول ومزايداتك عبر حاسوب البائع ليراها الحاضرون، وتُحذف عند إيقافه."];
  WORDS.slipTerms = ["No money is taken on this page. The winner pays the seller in person. First names and bids pass through the seller's laptop, so the room can see them live, and are gone when it is switched off.", "لا يُدفع أي مال في هذه الصفحة. يدفع الفائز للبائع يداً بيد. تمر الأسماء الأولى والمزايدات عبر حاسوب البائع ليراها الحاضرون مباشرة، وتُحذف عند إيقافه."];
}

function t(key, vars) {
  const pair = WORDS[key];
  let text = pair ? pair[LANG === "ar" ? 1 : 0] : key;
  if (vars) Object.keys(vars).forEach((name) => { text = text.split("{" + name + "}").join(String(vars[name])); });
  return text;
}

function dirOf() {
  return LANG === "ar" ? "rtl" : "ltr";
}

const langListeners = [];

function saveLang(value) {
  try {
    localStorage.setItem("go-lang", value);
  } catch (error) {
    return;
  }
}

function paintWords(root) {
  root.querySelectorAll("[data-t]").forEach((node) => setText(node, t(node.dataset.t)));
  root.querySelectorAll("[data-t-aria]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.tAria)));
  root.querySelectorAll("[data-t-ph]").forEach((node) => node.setAttribute("placeholder", t(node.dataset.tPh)));
}

function setLang(next) {
  LANG = next === "ar" ? "ar" : "en";
  saveLang(LANG);
  document.querySelectorAll("[data-langable]").forEach((node) => {
    node.setAttribute("lang", LANG);
    node.setAttribute("dir", dirOf());
  });
  document.querySelectorAll(".lang-switch button").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === LANG)));
  langListeners.forEach((listener) => listener(LANG));
}

function onLang(listener) {
  langListeners.push(listener);
}

function mountLangSwitch(root) {
  root.innerHTML = `
    <div class="lang-switch" role="group" aria-label="Language">
      <button type="button" data-lang="en" lang="en">English</button>
      <button type="button" data-lang="ar" lang="ar">عربي</button>
    </div>`;
  root.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === LANG));
    button.addEventListener("click", () => setLang(button.dataset.lang));
  });
}

function markLangable(node) {
  node.setAttribute("data-langable", "");
  node.setAttribute("lang", LANG);
  node.setAttribute("dir", dirOf());
}

function isPracticeLot(lot) {
  return lot.title === PRACTICE_LOT.title && lot.seller === PRACTICE_LOT.seller;
}

function lotTitle(lot) {
  return isPracticeLot(lot) ? t("practiceTitle") : lot.title;
}

function lotSeller(lot) {
  return isPracticeLot(lot) ? t("practiceSeller") : lot.seller;
}

function bidderName(name) {
  if (name === "You") return t("you");
  const match = /^Bidder (\d)$/.exec(name);
  return match ? t("bidder", { n: match[1] }) : name;
}
