# Evidence and test plan

What we have measured, what we plan to measure, and how we could be wrong. Every row marked "Not run yet" will be filled only with what we actually record. Records go in [records/](records/).

## Claims

| # | Claim | How we test it | We are wrong if | Result |
| --- | --- | --- | --- | --- |
| C1 | Phones on different networks always agree on the winner and the price | Real-money round, bidders on at least two mobile carriers, screens photographed after the close | Any two screens show a different winner or price after the close | Not run by 19 Dec |
| C2 | A first-time bidder gets from scanning the code to a placed bid in under 60 seconds, with no help | Stopwatch per bidder, from the scan to the bid showing on the hall screen | The median is over 60 s | Not run by 19 Dec |
| C3 | With five or more bidders, a real box sells above its receipt price | One bought box, receipt kept, floor set below the receipt so the room decides | The final price is at or below the receipt price, or the box does not sell | Not run by 19 Dec |
| C4 | A real Al Dhafra seller will put one box up | Ask 2 or 3 sellers in person or by phone, log every answer | No seller we ask says yes | Open. 10 UAE date sellers asked on WhatsApp on 16 Dec, no yes yet. Not all of them are from Al Dhafra |
| R1 | The relay carries a room of 200 phones without losing a bid | Load test: 200 simulated bidders against our own relay | Any bid accepted by the relay is missing from a screen, or median bid-to-screen time is over 1 s | **Passed on one laptop**, 17 Dec 2026. Not yet tested with real phones on Wi-Fi |
| D1 | Every official auction day averages above Dh21/kg, a supermarket retail listing | `node data/summarise.js` over [data/auction_days.csv](data/auction_days.csv) | Any usable day is under Dh21/kg | **Failed.** Al Ain, 3 Jan 2025: Dh15.4/kg. Al Dhafra, 17 Oct 2025: about Dh19.8/kg (sales given as "more than Dh72,000"). Both are opening days |

C3 used to read "sells above its weight times Dh6". A 3 kg box clears that at Dh18, so it could hardly fail. The receipt price is a real bar.

D1 failing is why the opening bid is the seller's own floor and not a suggested price. Auctions do not always beat retail, so the seller decides the least they will take.

**Bug found and fixed before the round (17 Dec 2026).** When two people bid the same amount in the same second, each phone could show a different winner, because the relay stamps whole seconds and each phone hears its own bid first. Over ntfy.sh, five simulated bidders bidding at once left six screens disagreeing in 5 of 5 rounds. Every screen now breaks ties by the same rule (lower amount first, then the relay's message id), so the winner of an exact tie is arbitrary but the same everywhere. After the fix all six screens agreed in the 3 rounds where the relay accepted bids; it refused every bid in the other 2. `node test_auction.js` now checks 2,000 bids heard in 50 different orders. C1 itself still needs the real round.

**Relay blocked, found and fixed on 19 Dec 2026.** ntfy.sh stopped accepting messages from other websites on 16 Dec ([its docs](https://docs.ntfy.sh/publish/#publishing-from-a-website)). On 19 Dec every attempt to open a lot on the live page failed with HTTP 403. We tested the eight other servers on ntfy's public list from our page: six took our messages, and four of those keep them for 12 hours. A lot now opens on the first of those four that works. `node test_relay_pick.js` checks the choice with blocked, dead and forgetful servers.

**One phone, one laptop, 19 Dec 2026.** After the fix, a Galaxy S24 FE and a test bidder on a laptop ran a demo lot over a public server: 4 bids, and the phone, the laptop bidder and the hall screen all showed the same winner at Dh55. Both bidders were us, so this is a check of the software and not a user test. [Video](https://echorover.github.io/going-once/docs/demo.mp4).

**Three outside bidders, 19 Dec 2026.** Three friends of a teammate bid against each other on their own phones over Wi-Fi: 10 bids in two minutes, from the Dh20 floor to Dh80 ([record](records/y64qx8wryv.md)). A teammate there reports that all three phones showed the same winner and price, and screenshots from one phone match our record bid for bid. It was a test lot with no money, so it does not count as the round below.

- **What they said:** nothing was annoying or confusing.
- **What we saw:** one bidder never scrolled down to the slip. The slip also hid the winning bid, because ten bids did not fit.
- **What we changed the same evening:** the phone now scrolls to the slip after the close, and the slip lists the newest bid first.

Earlier that evening five friends of a teammate also opened a lot and bid among themselves. We kept no record of it.

## Pass rules (draft, to be fixed before testing)

These are drafts for Evan to approve. Once approved they are committed and tagged before the round, and not changed after.

1. **The round counts** only if at least 5 people bid from their own phones, on at least 2 mobile carriers, and every bidder agreed beforehand to pay if they win (or to a named charity receiving the money, said before the start).
2. **C1 passes** if every screen photographed after the close shows the same winner and the same price. One mismatch fails it.
3. **C2 passes** if the median scan-to-bid time over all first-time bidders is 60 s or less. Bidders who had used Going Once before are recorded but left out of the median.
4. **C3 passes** if the final price is strictly above the receipt price. The receipt is photographed before the round. The floor is set at half the receipt price, rounded down to a whole dirham, so the room and not the floor decides. A box that does not sell fails C3.
5. **C4 passes** if at least one seller says yes to putting one box up, without being paid to. Every answer is logged, including "no" and "no, because".
6. **R1 passes** if 200 simulated bidders placing 2,000 bids in total lose none, and the median time from a bid's POST to its appearance on a listening screen is under 1 s.
7. Anything that goes wrong during a round is written down in the round log, even if it makes a claim fail.

## The real-money round (not run by 19 Dec)

**Setup**

- Buy one real box of Emirati dates. Photograph the receipt and the box with its label. Note the variety, the weight and where it was bought. If it was bought in a shop, the lot says so honestly in "Who is selling it".
- Open the lot on a laptop or phone as the hall screen. Floor: half the receipt price (pass rule 4). Clock: 2 minutes.
- Five or more bidders, each on their own phone, on at least two carriers (Etisalat by e&, du or Virgin). Note each phone's carrier. Wi-Fi off.
- Before the start, read out: what is being sold, that the winner pays the stated price in cash and takes the box (or that the money goes to a named charity), that first names and bids pass through a public relay, and that photos are taken only with consent.
- One person holds a stopwatch and times each first-time bidder from the scan to their first bid showing on the hall screen.

**During**

- Do not help bidders unless they ask. Note every question they ask.
- If a bid does not go through, note the time and what the phone said.

**After**

- Photograph every screen showing the result.
- Save the record from the hall screen ("Save the record") and commit it to `records/`.
- The winner pays and takes the box. Photograph the handover only with consent.
- Ask each bidder: Did you understand what you were bidding on? What is the most you would really have paid? Would you bid like this at a festival stall? What would stop you? What confused you?
- Film 60 to 90 seconds of the round if everyone agrees.

**Round log**

| Date | Bidders | Carriers | Receipt (Dh) | Floor (Dh) | Final price (Dh) | Above receipt? | All screens agree? | Median scan to bid (s) | Record file |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Not run by 19 Dec | | | | | | | | | |

**Bidders** (first name only, with consent)

| First name | Relation to us | Carrier | Used it before? | Scan to bid (s) | Bid synced on all screens | Most they would really pay (Dh) | What confused them | What we changed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Not run by 19 Dec | | | | | | | | |

## Seller answers

Ask 2 or 3 date, honey or craft sellers, ideally at the Liwa Village souk during the festival, otherwise by phone or WhatsApp to a public business number. Questions:

1. Would you put one box up like this, at your stall, with your own floor price?
2. What would stop you?
3. Would you put a lot up in front of the hall on 26 Dec?

Record the answer word for word where possible. First name or business name only, with consent. A "no, because..." is as useful as a yes.

| Date | Seller (first name or business, with consent) | Sells | How we asked | Answer | Their reason, in their words | What we changed |
| --- | --- | --- | --- | --- | --- | --- |
| 16 Dec 2026 | A UAE date company (name withheld, consent not asked yet) | Dates | WhatsApp to its public business number, then email | Not yet. It asked us to email its management; emailed the same night | "Your app idea is nice!" It could not confirm taking part or set a box aside over chat (our translation from Arabic) | Nothing yet |
| 16 Dec 2026 | Nine other UAE date sellers (names withheld) | Dates | WhatsApp to their public numbers | No answer by 17 Dec. One sent only an automatic message | | |

## Load test (planned before 26 Dec)

`node test_relay_load.js` starts our own relay (`relay_server.js`) and drives 200 simulated bidders. It records bids sent, bids seen on every listening screen, and bid-to-screen times. Still to do: repeat against ntfy.sh with 35 subscribers from one IP to see whether the 30-subscription default applies there.

| Date | Relay | Simulated bidders | Bids sent | Bids lost | Median bid to screen (ms) | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 17 Dec 2026 (small check, not the R1 test) | ntfy.sh | 5, on 6 simulated screens, one laptop and one IP | 50 | 0 of the 37 accepted; 13 refused | Not measured | Bids were refused late in the second of two back-to-back runs, which fits the documented 60-request burst per IP. Bidders in a round should be on mobile data, not one shared Wi-Fi |
| 19 Dec 2026 (small check) | hostux, mzte, envs, tedomum | 1 laptop | 4 each | 0 | 129, 154, 159, 180 | One message at a time from our page, so this is speed and not load |
| 17 Dec 2026 | Our own, `relay_server.js` | 200, each running the real bidding code, all on one laptop | 2,000 in about 20 s, in groups of four equal bids | 0 (0 of 400,000 deliveries missing) | 36 | 95th percentile 64 ms, slowest 143 ms; all 200 screens agreed. Pass rule 6 was still a draft when this ran. No Wi-Fi or real phones involved |

## Official auction days

[data/auction_days.csv](data/auction_days.csv) and [data/README.md](data/README.md). Run `node data/summarise.js`. What it shows:

- 25 day rows, 24 usable (one 2024 figure of Dh3.9/kg looks like a typo and is left out). 13 usable days have firm dates; the rest say "yesterday" or are inferred from the publication date.
- A day's average ranges from Dh15 to Dh274 a kilo, median Dh55. A day's average box ranges from Dh51 to Dh909, median Dh174.
- The day's top box sold for 3.3 to 30 times that day's average box, median 7.7 (23 days with a top-box figure).
- The opening day was the cheapest reported day in 3 of the 4 editions where it could be checked. We do not know why: fewer bidders and weaker boxes on day 1 would both produce it.
- Festival totals: Oct 2024, Dh46/kg and Dh148/box; Oct 2026, Dh65/kg and Dh214/box; Jan 2025 (Al Ain), Dh83/kg and Dh275/box. Boxes average 3.2 to 3.3 kg.

What it does not show: who bid, how many bidders there were, or what a box at a stall would fetch.

## Earlier informal tries

The author, friends and teammates have tried the app informally. Nothing from those tries was measured, so none of it is counted here.
