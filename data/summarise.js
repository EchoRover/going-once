const fs = require("fs");

const RETAIL_DH_PER_KG = 21;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [head, ...body] = rows;
  return body.filter((cells) => cells.length === head.length).map((cells) => Object.fromEntries(head.map((name, i) => [name, cells[i]])));
}

function withRates(row) {
  const kg = Number(row.kg);
  const boxes = Number(row.boxes);
  const dh = Number(row.dh);
  const top = row.top_box_dh ? Number(row.top_box_dh) : null;
  const dhPerBox = dh / boxes;
  return { ...row, kg, boxes, dh, top, dhPerKg: dh / kg, dhPerBox, kgPerBox: kg / boxes, topOverAverage: top ? top / dhPerBox : null };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function isSuspect(row) {
  return /typo/i.test(row.note);
}

function summarise(rows) {
  const all = rows.map(withRates);
  const days = all.filter((row) => row.kind === "day");
  const usable = days.filter((row) => !isSuspect(row));
  const totals = all.filter((row) => row.kind === "festival total");
  const perKg = usable.map((row) => row.dhPerKg);
  const ratios = usable.filter((row) => row.topOverAverage).map((row) => row.topOverAverage);
  const openingDays = [...new Set(days.map((row) => row.festival + " " + row.edition))].map((edition) => {
    const own = usable.filter((row) => row.festival + " " + row.edition === edition);
    const first = own.find((row) => row.festival_day === "1");
    if (!first || own.length < 2) return { edition, usable: false };
    const others = own.filter((row) => row !== first).map((row) => row.dhPerKg);
    return { edition, usable: true, opening: first.dhPerKg, othersMin: Math.min(...others), othersMax: Math.max(...others), openingLowest: first.dhPerKg < Math.min(...others) };
  });
  return {
    rows: all,
    dayCount: days.length,
    usableDayCount: usable.length,
    excluded: days.filter(isSuspect),
    firmDates: usable.filter((row) => row.date_confidence === "firm").length,
    dhPerKg: { median: median(perKg), min: Math.min(...perKg), max: Math.max(...perKg) },
    dhPerBox: { median: median(usable.map((row) => row.dhPerBox)) },
    underRetail: usable.filter((row) => row.dhPerKg < RETAIL_DH_PER_KG),
    topOverAverage: { count: ratios.length, median: median(ratios), min: Math.min(...ratios), max: Math.max(...ratios) },
    totals,
    openingDays,
  };
}

function report(summary) {
  const fixed = (value, digits) => value.toFixed(digits === undefined ? 1 : digits);
  const lines = [];
  lines.push("date        festival                         kg    boxes   Dh        Dh/kg  Dh/box  top box  top/avg  date");
  summary.rows.forEach((row) => {
    lines.push([
      row.date.padEnd(11),
      (row.festival.split(",")[0].replace(" and Auction", "") + " " + row.edition.split(" ")[0]).slice(0, 32).padEnd(32),
      String(row.kg).padStart(6),
      String(row.boxes).padStart(6),
      ((row.dh_note ? ">" : "") + row.dh).padStart(9),
      fixed(row.dhPerKg).padStart(7),
      fixed(row.dhPerBox, 0).padStart(6),
      (row.top ? String(row.top) : "").padStart(8),
      (row.topOverAverage ? fixed(row.topOverAverage) : "").padStart(8),
      " " + (row.kind === "day" ? row.date_confidence : row.kind) + (isSuspect(row) ? ", suspect" : ""),
    ].join(" "));
  });
  lines.push("");
  lines.push(`Day rows: ${summary.dayCount}. Used: ${summary.usableDayCount} (excluded as a likely typo: ${summary.excluded.map((row) => row.date).join(", ")}). Firm dates among them: ${summary.firmDates}.`);
  lines.push(`Dh per kg on a day: median ${fixed(summary.dhPerKg.median)}, lowest ${fixed(summary.dhPerKg.min)}, highest ${fixed(summary.dhPerKg.max)}.`);
  lines.push(`Dh per box on a day: median ${fixed(summary.dhPerBox.median, 0)}.`);
  lines.push(`Days under Dh${RETAIL_DH_PER_KG}/kg (undated supermarket listing): ${summary.underRetail.map((row) => `${row.date} ${row.festival.split(",")[0]} Dh${fixed(row.dhPerKg)}${row.dh_note ? " (sales given as 'more than')" : ""}`).join("; ") || "none"}.`);
  lines.push(`Top box over the day's average box: ${summary.topOverAverage.count} days, median ${fixed(summary.topOverAverage.median)}x, range ${fixed(summary.topOverAverage.min)}x to ${fixed(summary.topOverAverage.max)}x.`);
  summary.totals.forEach((row) => lines.push(`Festival total, ${row.festival.split(",")[0]} ${row.edition}: ${row.kg} kg, ${row.boxes} boxes, Dh${row.dh} = Dh${fixed(row.dhPerKg)}/kg, Dh${fixed(row.dhPerBox, 0)}/box, ${fixed(row.kgPerBox)} kg/box.`));
  summary.openingDays.forEach((edition) => {
    if (!edition.usable) lines.push(`Opening day, ${edition.edition}: no usable opening-day figure.`);
    else lines.push(`Opening day, ${edition.edition}: Dh${fixed(edition.opening)}/kg against Dh${fixed(edition.othersMin)} to ${fixed(edition.othersMax)} on other reported days. Lowest: ${edition.openingLowest ? "yes" : "no"}.`);
  });
  return lines.join("\n");
}

if (require.main === module) {
  const file = process.argv[2] || __dirname + "/auction_days.csv";
  console.log(report(summarise(parseCsv(fs.readFileSync(file, "utf8")))));
}

module.exports = { parseCsv, summarise, report, RETAIL_DH_PER_KG };
