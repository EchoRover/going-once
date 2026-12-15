# Going Once

A live auction for one box of Liwa dates, on every phone at the festival.

Tatweer Hackathon Edition 2 · Track 2: Community · Al Dhafra, UAE

Status on 15 December 2026: the working core is built. The author, friends and teammates have tried it and said it is useful. Those runs have not been written up yet, so the results table in [EVIDENCE.md](EVIDENCE.md) is still empty. **No real seller has used it yet.**

## 1. The problem

Track 2 says most of the value of a visit leaves when the visitor does. For a date farm the clearest case is price. A Liwa farm owner told The National in 2017 that the factory paid him Dh6 a kilo for his surplus. At the Al Dhafra Dates Festival auction in October 2025, 5,076 kg sold for Dh361,660, which is about Dh71 a kilo, with one box at Dh2,500.

The auction works because buyers can see a box and compete for it. But it happens in one tent, and in 2017 the bidders were other farmers; the organiser said then that farmers needed another market. The winter festival brings hundreds of thousands of visitors who never see a lot.

## 2. Evidence for the problem

| Claim | Source | How far it goes |
| --- | --- | --- |
| Dh6 a kilo from the factory | [The National, 8 Oct 2017](https://www.thenationalnews.com/uae/heritage/uae-farmers-present-their-wares-at-the-liwa-date-auction-1.665157) | One farm owner, nine years ago |
| Dh361,660 for 5,076 kg at auction | [Gulf News, 25 Oct 2025](https://gulfnews.com/uae/people/al-dhafra-festival-where-culture-creativity-and-camels-take-centre-stage-1.500321122) | One festival week. Picked, boxed dates, not factory surplus |
| Bidders were other farmers; organiser wanted another market | The National, same article | 2017. We have no account of who bid in 2025 |

The two prices are not the same dates and are eight years apart. They show that competition for a visible box pays far more than bulk. They do not show what a given box would fetch.

## 3. Who in Al Dhafra gains, and what

- **The seller**: a farm or family with boxes to sell. They gain the difference between what the room bids and what bulk would have paid, and the first names of people who wanted their dates.
- **The visitor** gets a reason to stop, and a box with a story.

What we cannot claim: many Liwa farm owners have other incomes (the 2017 article says so). This is a better price and a direct link to buyers, not a rescue. And no seller has agreed to anything yet.

## 4. How it works

1. The seller, or someone helping at the stall, opens a lot: what is in the box, its weight, who is selling it. Bidding opens at the weight times Dh6, what the factory would pay.
2. The screen shows a code. Visitors scan it, type a first name and are in. Their names appear on the seller's screen.
3. The seller starts the clock (one, two or five minutes). Bids land on every screen at once. A line under the price says how far ahead of the factory price the seller is.
4. In the last ten seconds the clock says "Going once", then "Going twice". A late bid adds 15 seconds, so nobody wins by waiting for the last second.
5. It closes. Every screen shows the winner and the price. The winner pays the seller in person. The seller can save the full record of the lot.

The front page is a practice room: a hall screen and three phones, all running from one local session. The middle phone is the visitor's; the other two are simulated bidders, labelled as such. When a lot closes a paper slip prints, tilts, turns over to show every bid and saves the record. The same slip, blank, is the form a seller fills in to open a real lot. A real lot's address (`#lot=<id>`) is a hall screen for the host on a wide screen (price, leader, ladder against the factory line, clock, large QR, names as people join, Start the bidding, the slip) and a thumb-first bidder view on a phone (the bid buttons stay at the bottom, "You lead" or "You are outbid", a short vibration when outbid where the phone supports it).

## 5. What is built, and what is not

| Part | Status |
| --- | --- |
| Open a lot, join by code, start the clock, bid, close, result | Working. Checked on one computer with bids sent from outside the browser |
| Rules: minimum step, no outbidding yourself, no bids before the start or after the close, late-bid extension | Working, with tests (`node test_auction.js`) |
| Practice room (hall, three phones, slip) | Working, on the device only. Checked in a headless browser at 1440, 390 and 320 px wide |
| Hall screen and bidder view of a real lot | Checked in a headless browser with the host and a phone in two browsers and outside bids sent with curl. Not yet used on real phones |
| Saved record of a lot | Working |
| Tried by real people | The author, friends and teammates have tried it and said it is useful. The recorded round on their own phones (EVIDENCE.md, round 1) is **not written up yet** |
| A real Al Dhafra seller and a real box | **Not done** |
| Payments | None by design. Settled in person |
| Seller accounts | Not built. Only the phone that opened a lot can start it, and that check could be forged |

Live bids travel through a free public relay, ntfy.sh, under a random lot code, and stay there about 12 hours. First names and bids are readable by anyone who has the code. The join screen says this before a name is typed.

## 6. What already exists

- **eZad** (with Al Foah): online date auctions for trade buyers, with warehouse collection.
- **Dubai Dates festival**: a week-long auction run with an auction company.
- **Al Dhafra and Liwa date festivals**: daily auctions, in person.

None of these sells one box in two minutes to a visitor standing at a stall. If the festival organisers wanted this they could build it themselves; our case is that it costs nothing to try at one stall first.

## 7. Claims we can be proven wrong on

See [EVIDENCE.md](EVIDENCE.md): screens always agree on the result (C1); scan to first bid in under 60 seconds (C2); with five or more bidders one real box sells above its bulk value (C3); a real Al Dhafra seller will put one box up (C4, not attempted yet).

## 8. Run it

Static files, no build step, no keys.

```
python3 -m http.server 8000     # then open http://localhost:8000
node test_auction.js            # the bidding rules
```

Files: `index.html`, `evidence.html`, `css/styles.css`, and in `js/`: `data.js` (every number and its source), `auction.js` (the rules, the calls, the ladder and the slip data), `relay.js` (live messages and the practice session), `lot.js` (shared helpers), `hall.js` (the hall screen), `phone.js` (the bidder phone), `slip.js` (the slip, printed and blank), `main.js`. `js/vendor/qrcode.js` is Kazuhiko Arase's QR Code Generator (MIT), the only code here we did not write. The footage and most photographs are free Pexels stock and the closing photograph is from Wikimedia Commons (CC BY-SA 4.0); none shows a box being sold. Each file, its author and its licence are listed in `evidence.html`.

All code was written during the hackathon. MIT licence.
