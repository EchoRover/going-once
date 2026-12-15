# Going Once

One box of Liwa dates, and everyone at the festival can bid on it from their phone.

**Try it here: https://echorover.github.io/going-once/**

Tatweer Hackathon Edition 2, Track 2 (Community), Al Dhafra, UAE

![The opening screen: a box of dates, the name Going Once, and a field to type your first name and bid](docs/opening.jpg)

## Why we built this

We kept coming back to two numbers.

A Liwa farm owner told The National in 2017 that the factory paid him Dh6 a kilo for his surplus dates. At the Al Dhafra Dates Festival auction in October 2025, 5,076 kg sold for Dh361,660. That is about Dh71 a kilo, and one box went for Dh2,500.

The gap is there because at an auction people can see a box and compete for it. But that auction happens in one tent. In 2017 the bidders were mostly other farmers, and the organiser said back then that farmers needed another market. The visitors walking past the stalls never see a lot at all.

Track 2 asks how more of what a visit is worth can stay in Al Dhafra. Our answer is a small one: let the person standing at a stall bid on the box in front of them, against everyone else who is standing there.

To be fair to the numbers: these are not the same dates. The auction boxes are picked and packed, the Dh6 was for surplus, and the two prices are eight years apart. So we are not saying a box will fetch Dh71 a kilo. We are saying a box people can see and compete for does far better than bulk.

| What we say | Where it comes from | How far it goes |
| --- | --- | --- |
| Dh6 a kilo from the factory | [The National, 8 Oct 2017](https://www.thenationalnews.com/uae/heritage/uae-farmers-present-their-wares-at-the-liwa-date-auction-1.665157) | One farm owner, nine years ago |
| Dh361,660 for 5,076 kg at auction | [Gulf News, 25 Oct 2025](https://gulfnews.com/uae/people/al-dhafra-festival-where-culture-creativity-and-camels-take-centre-stage-1.500321122) | One festival week |
| Bidders were other farmers, and the organiser wanted another market | The National, same article | 2017. We don't know who bid in 2025 |

## How it works

![The practice room: a hall screen showing Dh23 and three phones, one outbid and one leading](docs/room.jpg)

1. The seller, or whoever is helping at the stall, opens a lot. They type what is in the box, how heavy it is and who is selling it. Bidding opens at the weight times Dh6, which is what the factory would have paid.
2. A code comes up on the screen. Visitors scan it, type a first name, and they are in. Their names show up on the seller's screen as they join.
3. The seller starts the clock: one, two or five minutes. Every bid lands on every screen at the same moment. Under the price there is a line that says how far ahead of the factory price the seller already is.
4. In the last ten seconds the clock says "Going once", then "Going twice". A late bid adds 15 seconds, so nobody wins by waiting for the last second.
5. It closes, and every screen shows the same winner and the same price. The winner pays the seller in person. The seller keeps the full record of the lot.

This is the screen the stall shows when a real lot is open. The code is live, so anyone who scans it joins that lot:

![The hall screen of a real lot with a large code to scan, the opening price and a Start the bidding button](docs/hall-screen.jpg)

And when the lot closes, a slip prints. You can tilt it, turn it over to see every bid in order, and save it. The same slip, blank, is the form the seller fills in to open a lot.

![The printed slip: Khalas dates, who it sold to, the price, and how much more that is than the factory would have paid](docs/slip.jpg)

## What you can try right now

- **The practice room** on the front page. Type a name and bid. The big screen is the hall, the middle phone is yours, and the two phones beside it are simulated bidders who bid against you. We label them as simulated.
- **A real lot.** Scroll to "Open one yourself", fill in the slip, and you get a screen with a code. Open that code on two or three phones and bid against each other. This part is real: the bids travel between the phones live.

## Where we are

Today is 15 December 2026.

What works: opening a lot, joining by code, starting the clock, bidding, the close, the result on every screen, and the saved record. The bidding rules have tests (`node test_auction.js`): the minimum step, no outbidding yourself, no bids before the start or after the close, and the late-bid extension.

We have used it ourselves, and friends and teammates have tried it too. They said it is useful. What we still owe is a properly measured round with a stopwatch, which is written out in [EVIDENCE.md](EVIDENCE.md), and we will fill that table in only with what we actually record.

What we have not done yet:

- No real Al Dhafra seller has put a box up. That is the thing we most want before the final.
- There are no payments, on purpose. The winner pays the seller by hand, at the stall.
- There are no seller accounts. Only the phone that opened a lot can start it, and someone determined could get around that check.

One thing you should know before you type a name: live bids pass through a free public relay, ntfy.sh, under a random lot code, and stay there for about 12 hours. Anyone who has the code can read the first names and the bids. The join screen says this too.

## Who gains

- **The seller**, a farm or a family with boxes to sell. They get the difference between what the room bids and what bulk would have paid, and the first names of people who wanted their dates.
- **The visitor** gets a reason to stop at the stall, and a box with a story.

We don't want to oversell this. Many Liwa farm owners have other incomes, and the 2017 article says so. This is a better price and a direct line to buyers. It is not a rescue.

## What already exists

- **eZad**, with Al Foah, runs online date auctions for trade buyers, with warehouse collection.
- **The Dubai Dates festival** runs a week-long auction with an auction company.
- **The Al Dhafra and Liwa date festivals** hold daily auctions, in person.

None of these sells one box in two minutes to a visitor standing at a stall. If the festival organisers wanted this they could build it themselves. Our case is that it costs nothing to try it at one stall first.

## What would prove us wrong

We wrote down four claims that can fail, with how to test each one, in [EVIDENCE.md](EVIDENCE.md):

1. Every screen always agrees on the winner and the price.
2. A visitor gets from scanning the code to their first bid in under 60 seconds.
3. With five or more bidders, one real box sells above what bulk would have paid for it.
4. A real Al Dhafra seller will put one box up.

## Run it yourself

Plain files. No build step and no keys.

```
python3 -m http.server 8000     # then open http://localhost:8000
node test_auction.js            # the bidding rules
```

Where things are: `index.html` and `evidence.html` are the two pages, `css/styles.css` is the look, and the code is in `js/`. `data.js` holds every number and its source, `auction.js` the rules, `relay.js` the live messages and the practice session, `hall.js` the hall screen, `phone.js` the bidder's phone, `slip.js` the slip, and `lot.js` and `main.js` tie them together.

## Credits

We are team Bueno: Evan Johan Tobias and Sumedh Nitin Jamsandekar. We wrote all of the code during the hackathon, except `js/vendor/qrcode.js`, which is Kazuhiko Arase's QR Code Generator (MIT). The footage and most of the photographs are free Pexels stock, and the closing photograph is from Wikimedia Commons (CC BY-SA 4.0). None of them shows a box actually being sold. Every file, its author and its licence are listed on the [evidence page](https://echorover.github.io/going-once/evidence.html).

MIT licence.
