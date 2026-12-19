# Going Once

A live auction for one box of Liwa dates: the seller sets a floor, the people at the stall bid from their own phones, and the clock is the auctioneer.

Tatweer Hackathon Edition 2, Track 2 (Community: from visitors to opportunity), Al Dhafra, UAE.

**[Try it](https://echorover.github.io/going-once/)** · **[Evidence and sources](https://echorover.github.io/going-once/evidence.html)** · **[Claims and test plan](EVIDENCE.md)** · **[Auction data](data/)** · **[For the judges](JUDGES.md)** · **[Demo video](https://echorover.github.io/going-once/docs/demo.mp4)**

<img src="docs/phone.jpg" alt="A bidder's phone during a test lot: current bid Dh120, Bidder B leads, 1:06 left, Dh80 above the seller's floor, and buttons to bid Dh130, Dh140 or Dh170" width="300">

> **Real vs simulated.** Real: opening a lot, the code, live bids between phones, the close, the record. Simulated: the two rival bidders in the front-page practice room (labelled on screen) and the test lot in these screenshots (Bidders A to E, one laptop). No real box has been sold yet.

## Changes since Milestone 3

Milestone 3 was due on 15 December. Since then:

- **The opening bid is the seller's own floor.** It used to be a factory price from 2017.
- **Auction data:** 25 auction days from 5 festival editions, with a source on every row.
- **Arabic** on the join screen, phone, hall screen and slip.
- **Tie bug fixed:** same-second bids could show different winners on different phones.
- **Laptop relay:** the whole auction can run from one laptop with no internet, load-tested with 200 simulated bidders.
- **Public relay replaced:** ntfy.sh stopped accepting messages from other websites on 16 December, which stopped new lots on the live page. A lot now opens on the first of four public servers that works.
- **First outside test round:** three friends, 10 bids, and two fixes from what we saw.
- **Demo video** and [JUDGES.md](JUDGES.md).

## Results at a glance

| What | Status |
| --- | --- |
| Bidding rules (floor, step, no self-outbid, late-bid extension, close) | Measured: `node test_auction.js` passes |
| Official auction prices, 24 usable days from 5 festival editions | Collected from published reports, with a source on every row: [data/](data/) |
| One check on that data failed | Not every auction day beats supermarket retail. Two opening days averaged Dh15 and Dh20 a kilo, under a Dh21 retail listing |
| Test round with people outside the team | Three friends on their own phones, 19 Dec: 10 bids in two minutes, Dh20 to Dh80, same winner reported on all three phones. No money ([record](records/y64qx8wryv.md)) |
| Real-money round: 5+ bidders on their own phones, one real box | Not run by 19 Dec |
| Real date sellers asked whether they would put a box up | 10 UAE date sellers asked on WhatsApp, 16 Dec. No yes yet: one liked the idea and sent us to its management, nine have not answered ([log](EVIDENCE.md#seller-answers)) |
| Our own relay under load | 200 simulated bidders, 2,000 bids: none lost, median 36 ms from bid to screen, every screen agreed. All on one laptop, so real phones on real Wi-Fi are still to test: `node test_relay_load.js` |

## The problem

Liwa's date auctions and Liwa's biggest crowd happen in different months.

- **October:** the Al Dhafra Dates Festival in Zayed City runs a daily date auction. In 2026 it sold 37,230 kg in 11,308 boxes for Dh2,422,030 over ten days: **Dh65 a kilo, Dh214 for the average 3.3 kg box** ([Al Ittihad, 26 Oct 2026](https://www.aletihad.ae/news/%D8%A7%D9%84%D8%A5%D9%85%D8%A7%D8%B1%D8%A7%D8%AA/4701364/%D9%85%D9%87%D8%B1%D8%AC%D8%A7%D9%86-%D8%A7%D9%84%D8%B8%D9%81%D8%B1%D8%A9-%D9%84%D9%84%D8%AA%D9%85%D9%88%D8%B1-%D9%8A%D8%AE%D8%AA%D8%AA%D9%85-%D9%81%D8%B9%D8%A7%D9%84%D9%8A%D8%A7%D8%AA%D9%87-%D8%A8%D9%85%D8%AF%D9%8A%D9%86%D8%A9-%D8%B2%D8%A7%D9%8A%D8%AF)). In 2024 it sold 45,000 kg in 13,986 boxes for Dh2,067,150, about Dh46 a kilo, with 71,000 visitors ([Abu Dhabi Media Office, 27 Oct 2024](https://www.mediaoffice.abudhabi/ar/arts-culture/3rd-liwa-date-festival-and-auction-concludes-in-al-dhafra-region/)).
- **January:** Al Ain (2025: 12,100 kg for Dh1,007,000, 40,000 visitors in six days) and Al Wathba run daily date auctions.
- **July:** the Liwa Dates Festival judges rutab; its 2026 announcement lists no auction.
- **December:** Liwa International Festival had more than **700,000 visitors in 23 days** in 2025-26 ([WAM, 24 Feb 2026](https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over)). We found no report of a date auction at it (an absence in what we searched, not proof).

The only Liwa farm-gate price we found is one farmer's 2017 account: the factory paid **Dh6 a kilo** for his surplus ([The National](https://www.thenationalnews.com/uae/heritage/uae-farmers-present-their-wares-at-the-liwa-date-auction-1.665157)). We have no current figure.

The official auctions also need what a family stall does not have: an auction platform, a committee that sets base prices ([Gulf News, 25 Oct 2025](https://gulfnews.com/uae/people/al-dhafra-festival-where-culture-creativity-and-camels-take-centre-stage-1.500321122)), and in Al Ain a hired professional auctioneer ([abudhabienv, 6 Jan 2025](https://abudhabienv.ae/%d9%85%d9%86-%d9%8a%d8%b2%d9%8a%d8%af-%d9%85%d9%86-%d9%8a%d8%b2%d9%8a%d8%af-%d8%aa%d9%8f%d8%b4%d8%b9%d9%84-%d8%a3%d9%85%d8%b3%d9%8a%d8%a7%d8%aa-%d8%a7%d9%84%d9%85%d9%87%d8%b1%d8%ac%d8%a7%d9%86/)).

Correction: our earlier README called Dh361,660 for 5,076 kg "one festival week". Gulf News gives no date for it; it was most likely one day ([evidence page](https://echorover.github.io/going-once/evidence.html)).

## Who it is for

- **The seller:** a Liwa farm family with boxes to sell at a stall or the Liwa Village souk in December. They keep the whole price and the first names of everyone who bid.
- **The bidder:** a December visitor with a phone.

What we protect: the seller's floor. A box never sells under the least the seller said they would take, which matters because auctions do not always beat retail (below).

## What it does

1. The seller fills in a slip: the box, its weight, **their floor** (the least they would take, which is the opening bid), and one, two or five minutes. As context only, the slip shows the October 2026 auction average for that weight, and says it is not a promise.
2. Visitors scan the code on the hall screen and type a first name.
3. The seller starts the clock. Every bid shows on every phone and the hall screen.
4. The last ten seconds call "Going once", "Going twice". A bid in the last 15 seconds moves the close to 15 seconds after it.
5. Every screen shows the same winner and price, a slip prints with every bid, and the seller saves the record. The winner pays by hand.

Join screen, phone, hall and slip have an English / عربي switch. **Arabic text not yet checked by a native speaker** (written with machine help).

**Try it in 2 minutes:** on the [front page](https://echorover.github.io/going-once/), type a name and bid against two simulated bidders. Then "Open one yourself" and open the code on two or three phones.

![The hall screen of a test lot: opening bid Dh40, the seller's floor, a code to scan and a Start the bidding button](docs/hall-screen.jpg)

### Why the clock works this way

Hard-close online auctions draw far more last-second bidding than soft-close ones ([Roth and Ockenfels 2002, American Economic Review](https://www.jstor.org/stable/3083298)). On Yahoo! Auctions, where sellers could choose, a soft close raised prices by 13 to 20 percent over a hard close ([Glover and Raviv 2012, Journal of Economic Behavior and Organization](https://www.sciencedirect.com/science/article/abs/pii/S0167268111002319)). Our 15-second extension is a soft close. Both studies were online auctions, not stalls: this is the reason for the rule, not a promise of higher prices.

## Testable claims

Full protocol, draft pass rules and result tables: [EVIDENCE.md](EVIDENCE.md).

| Claim | We are wrong if | Result |
| --- | --- | --- |
| C1. Phones on different networks always agree on the winner and price | Any two screens disagree after the close | Not run by 19 Dec |
| C2. A first-time bidder goes from scan to first bid in under 60 s, unaided | The median is over 60 s | Not run by 19 Dec |
| C3. With 5+ bidders, a real box sells above its receipt price | It sells at or below the receipt price, or does not sell | Not run by 19 Dec |
| C4. A real Al Dhafra seller will put one box up | No seller we ask says yes | Open. 10 asked, no yes yet |
| D1. Official auction days always average above Dh21/kg retail | Any usable day averages under Dh21/kg | **Failed**: two opening days (Dh15.4 and about Dh20 a kilo) |

## Evidence

- **Auction data.** [data/auction_days.csv](data/auction_days.csv): 25 day rows and 3 festival totals from Al Dhafra (Oct 2024-26), Al Ain (Jan 2025) and Al Wathba (Jan 2026), each with its source and date confidence. On the 24 usable days the median was Dh55 a kilo (range Dh15 to Dh274), and the day's top box sold for 3 to 30 times that day's average box (median 7.7). That spread is our reason to price live, not a measured gain.
- **Real people.** Three outside bidders ran a test round on 19 Dec ([record](records/y64qx8wryv.md)). It showed us two problems, both fixed that evening: the slip hid the winning bid, and one bidder missed the slip. The real-money round and seller conversations are written out in [EVIDENCE.md](EVIDENCE.md) with empty tables.

## Feasibility and deployment

- **Cost:** AED 0 for software: static pages, no accounts, no keys, free public relays.
- **Kit and people:** one phone or laptop per stall for the hall screen, and one helper to open the lot and start the clock. Bidders use their own phones. No auctioneer.
- **Money:** none taken. The winner pays by hand, so no fees or payment rules.
- **Maintenance:** plain HTML, CSS and JavaScript, no build step.
- **What breaks first: the relay.** ntfy's documented defaults allow 30 open subscriptions per IP, a burst of 60 requests, then one every 5 seconds ([ntfy docs](https://docs.ntfy.sh/config/#rate-limiting)); we could not confirm what each public server runs. If a hall Wi-Fi or a carrier puts many phones behind one public IP, the room could stall at about 30 phones and refuse bids past the burst. The phone says "That bid did not go through"; nothing is miscounted, but the auction slows. Not tested yet.
- **If a public server stops working:** each lot opens on the first of four public ntfy servers that accepts it, and the lot's link carries the choice. If a server fails during an auction, that lot stops and has to be opened again.
- **Fallback, built:** `node relay_server.js` runs the whole auction from one laptop: it serves the site and carries the bids, with no per-phone limit, no install and no internet. Phones join the same Wi-Fi or the laptop's hotspot and scan the code as usual. Bids live in memory, so restarting it ends the auction. Chrome on Android may ask for access to nearby devices when a phone opens a laptop's address; the bidder has to allow it, so say so before the round. With mobile data, the hosted page avoids that step.

## Scalability

- **Any product.** A lot is a title, a weight and a floor: honey, bakhoor and crafts work the same way.
- **The whole calendar.** The October and January auctions (as an overflow or remote-bid screen), the July market, and December.
- **Lots of many boxes (next step, not built).** At the 2023 Liwa auction 90 farmers brought 2,400 boxes, about 27 each ([Al Watan](https://alwatan.ae/posts/1211230)), so one box per round is too slow. The fix: N identical boxes, the N highest bidders each win one at their own bid. It changes the tested rules and the hall and slip, so it waits until after the real round.
- **An organiser view** of every open lot at a souk.
- **A reorder list.** First names on the slip become the seller's contact list after the festival, with consent.

## What already exists

- **eZad**, with Al Foah, runs online date auctions for trade buyers who collect from a warehouse.
- **The official auctions** in Zayed City, Al Ain and Al Wathba: in person, in October and January, from committee base prices, with farmers registered through the festival app.
- **Shops and reorder pages** sell dates online at fixed prices.

None lets a family price one box live at their own stall in December. Organisers could build this themselves; it costs nothing to try at one stall first.

## Limits

- No seller has said yes and there is no real sale yet.
- No seller accounts. Only the phone that opened a lot can start it; someone determined could forge that check.
- First names and bids pass through a public relay under a random code for about 12 hours. The join screen says so.
- The auction data is messy: some dates are inferred, one 2024 figure looks like a typo (excluded), and a day's average mixes grades.
- Arabic text not yet checked by a native speaker.

## Run and verify

```
python3 -m http.server 8000     # then open http://localhost:8000
node test_auction.js            # bidding rules and the 2024 / 2026 festival arithmetic
node relay_server.js            # the auction from your own laptop; open the address it prints
node test_relay_pick.js         # which public server a lot opens on
node test_relay_load.js         # 200 simulated bidders, 2,000 bids, about 30 seconds
node data/summarise.js          # per-day Dh/kg and Dh/box from data/auction_days.csv
```

The tests check the floor, the step, no outbidding yourself, no bids outside the clock, the late-bid extension, the record, and the festival arithmetic. `js/data.js` holds every number and its source, `auction.js` the rules, `relay.js` the relay, `lang.js` the English and Arabic text.

## Tools and AI used

Plain HTML, CSS and JavaScript; Node for tests; Kazuhiko Arase's QR Code Generator (MIT) in `js/vendor/`. Code, copy, data collection and the Arabic were written with help from AI assistants (Claude). Every number links to its source.

## Credits

Team Bueno: Evan Johan Tobias, Sumedh Nitin Jamsandekar, Paul Tiju and Tarunika. The footage and most photographs are free Pexels stock, and the closing photograph is from Wikimedia Commons (CC BY-SA 4.0). None of them shows a box being sold. Every file, author and licence is on the [evidence page](https://echorover.github.io/going-once/evidence.html).

MIT licence.
