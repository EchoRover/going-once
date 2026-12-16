# Official date auction days

`auction_days.csv` holds the daily results of official UAE date festival auctions, as published in news reports. `summarise.js` turns them into Dh per kilo and Dh per box.

```
node data/summarise.js
```

## What is in it

- Al Dhafra (called the Liwa Date Festival and Auction in 2024), Zayed City: October 2024, 2025 and 2026.
- Al Ain Date Festival: January 2025.
- Al Wathba Date Festival: January 2026 (two days only).

25 day rows, one row covering two days, and three festival totals. Only figures printed in a source are included. Days with no report we could find are simply missing; the table does not fill them in.

## Columns

| Column | Meaning |
| --- | --- |
| `festival`, `edition` | Which festival and year |
| `festival_day` | The day number when the report gives it |
| `date` | The day the sales happened |
| `date_confidence` | `firm`: the report names the day or its number. `medium`: the report says "yesterday" and we took the day before publication. `weak`: the report names no day; we inferred it from the publication date |
| `kind` | `day`, `two days` or `festival total` |
| `kg`, `boxes`, `dh` | As printed. `dh_note` says "more than" when the report gives a lower bound |
| `top_box_dh`, `top_box_variety` | The highest price paid for one box that day, and its variety |
| `source_url` | Where the figures were printed. Most are WAM texts republished by Arabic outlets |
| `checked` | `re-read`: we re-read the source text for these numbers while writing this table. `table`: taken from our first collection pass, which parsed each outlet's article text by script, and not re-read by hand |
| `note` | Anything odd about the row |

## Known problems

- The first 2024 day reads 4,277 kg for Dh16,600 (Dh3.9 a kilo). Every other day is Dh15 or more, so this is probably a typo in the press release. It is kept as printed and left out of the summary.
- The 2025 opening day gives sales as "more than Dh72,000", so its Dh/kg (about 19.8) is a lower bound.
- A day's average mixes grades. It is not the price of any one box.
- An abudhabienv.ae report for the third day of 2025 repeats a 2024 figure word for word; it is not included.

## What the data cannot say

Who bid, how many people bid, or what a box would fetch at a stall outside an official auction.
