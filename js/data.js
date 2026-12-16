const SOURCES = {
  farmGate: {
    claim: "A Liwa farm owner said the Al Foah factory paid him Dh6 a kilo for his surplus dates. It is the only Liwa farm-gate price we found.",
    where: "The National, 8 October 2017",
    link: "https://www.thenationalnews.com/uae/heritage/uae-farmers-present-their-wares-at-the-liwa-date-auction-1.665157",
    kind: "reported",
  },
  festival2026: {
    claim: "The fifth Al Dhafra Dates Festival, 16 to 25 October 2026 in Zayed City, sold 37,230 kg of dates in 11,308 boxes at its auction for Dh2,422,030.",
    where: "Al Ittihad, 26 October 2026",
    link: "https://www.aletihad.ae/news/%D8%A7%D9%84%D8%A5%D9%85%D8%A7%D8%B1%D8%A7%D8%AA/4701364/%D9%85%D9%87%D8%B1%D8%AC%D8%A7%D9%86-%D8%A7%D9%84%D8%B8%D9%81%D8%B1%D8%A9-%D9%84%D9%84%D8%AA%D9%85%D9%88%D8%B1-%D9%8A%D8%AE%D8%AA%D8%AA%D9%85-%D9%81%D8%B9%D8%A7%D9%84%D9%8A%D8%A7%D8%AA%D9%87-%D8%A8%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B2%D8%A7%D9%8A%D8%AF",
    kind: "reported",
  },
  festival2024: {
    claim: "The third Liwa Date Festival and Auction, 11 to 20 October 2024 in Zayed City, sold 45,000 kg of dates in 13,986 boxes at its auction for Dh2,067,150, with more than 71,000 visitors.",
    where: "Abu Dhabi Media Office, 27 October 2024",
    link: "https://www.mediaoffice.abudhabi/ar/arts-culture/3rd-liwa-date-festival-and-auction-concludes-in-al-dhafra-region/",
    kind: "reported",
  },
  oneDay2025: {
    claim: "\"In the daily dates auction\", Dh361,660 for 5,076 kg in 1,692 boxes, top box Dh2,500. The article gives no date and does not say whether this is one day or a running total. A 25 October 2025 report on abudhabienv.ae gives the same figures as one day's sales, and single days in 2026 sold 2,703 to 5,085 kg, so it is most likely one day.",
    where: "Gulf News, 25 October 2025",
    link: "https://gulfnews.com/uae/people/al-dhafra-festival-where-culture-creativity-and-camels-take-centre-stage-1.500321122",
    kind: "reported",
  },
  julyFestival: {
    claim: "The 22nd Liwa Dates Festival, 14 to 23 July 2026, has 23 rutab, fruit and farm competitions. The announcement lists no auction.",
    where: "Abu Dhabi Media Office, 2026",
    link: "https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-mansour-bin-zayed-22nd-liwa-dates-festival-to-take-place-in-al-dhafra-region/",
    kind: "reported",
  },
  alAin2025: {
    claim: "The first Al Ain Date Festival, 3 to 8 January 2025, sold 12,100 kg in 3,663 boxes at its daily auction for Dh1,007,000, with more than 40,000 visitors in six days.",
    where: "Al Watan, 9 January 2025",
    link: "https://alwatan.ae/posts/1507051",
    kind: "reported",
  },
  decemberCrowd: {
    claim: "Liwa International Festival 2025-26 had more than 700,000 visitors in 23 days, in December and early January.",
    where: "WAM, 24 February 2026",
    link: "https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over",
    kind: "reported",
  },
  whoBids: {
    claim: "At the first Liwa Date Auction the bidders were other farmers, and the organiser said farmers needed another market.",
    where: "The National, 8 October 2017",
    link: "https://www.thenationalnews.com/uae/heritage/uae-farmers-present-their-wares-at-the-liwa-date-auction-1.665157",
    kind: "reported",
  },
};

const FARM_GATE_DH_PER_KG = 6;

function festivalTotals(dirhams, kilos, boxes) {
  return { dirhams, kilos, boxes, dhPerKg: dirhams / kilos, dhPerBox: dirhams / boxes, kgPerBox: kilos / boxes };
}

const FESTIVAL_2026 = festivalTotals(2422030, 37230, 11308);
const FESTIVAL_2024 = festivalTotals(2067150, 45000, 13986);
const CONTEXT_DH_PER_KG = Math.round(FESTIVAL_2026.dhPerKg);

const DATE_SEASON = [
  { month: "Jul", name: "Liwa Dates Festival", what: "Rutab contests and a market. No auction in the 2026 programme.", auction: false, visitors: null },
  { month: "Aug", empty: true },
  { month: "Sep", empty: true },
  { month: "Oct", name: "Al Dhafra Dates Festival", what: "Daily date auction, Zayed City.", auction: true, visitors: 71000, span: "visitors in 10 days, 2024" },
  { month: "Nov", empty: true },
  { month: "Dec", name: "Liwa International Festival", what: "No date auction found.", auction: false, big: true, visitors: 700000, span: "visitors in 23 days, 2025-26" },
  { month: "Jan", name: "Al Ain and Al Wathba date festivals", what: "Daily date auctions.", auction: true, visitors: 40000, span: "visitors in 6 days, Al Ain 2025" },
];

const PRACTICE_LOT = { title: "Khalas dates", kilos: 3, seller: "a practice seller", openingBid: 40, seconds: 40 };
