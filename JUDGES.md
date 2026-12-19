# For the judges: Going Once

A live auction for one box of Liwa dates. The seller sets the lowest price, visitors bid from their own phones, and every screen shows the same winner.

## See it working

- **Video, 55 seconds:** [docs/demo.mp4](https://echorover.github.io/going-once/docs/demo.mp4). A Galaxy S24 FE bids against a test bidder on a laptop while the hall screen follows. It is the real app. The lot is a demo and nothing was sold.
- **Try it alone, 1 minute:** open <https://echorover.github.io/going-once/>, type a name and press Bid. Two simulated bidders answer.
- **Try it for real, 2 minutes:** on the same page scroll to "Open one yourself", enter a floor price and a seller name, and open the lot. Scan the code with one or two phones, then press "Start the bidding".

## Real people used it

![The hall screen after the test round: sold to Gogo for Dh80, with three people bidding](docs/live-round.jpg)

On 19 December three friends of a teammate, none of them on the team, bid against each other on their own phones: 10 bids in two minutes, from Dh20 to Dh80. It was a test lot with no money. The full record is in [records/y64qx8wryv.md](records/y64qx8wryv.md).

| What we saw | What we changed that evening |
| --- | --- |
| Ten bids did not fit on the slip, so the winning one was hidden | The slip lists the newest bid first |
| One bidder never scrolled down to the slip | The phone scrolls to the slip after the close |

## What is real and what is simulated

| Part | Status |
| --- | --- |
| Opening a lot, the code, joining, bids between phones, the clock, the winner, the slip and the saved record | Live |
| English and Arabic on the join, phone, hall and slip screens | Live. The Arabic was written with AI help and has not been checked by a native speaker |
| Auction prices on the page | Real, from published reports, with a source on every row of [data/auction_days.csv](data/auction_days.csv) |
| The two rivals in the front-page practice room | Simulated, and labelled on screen |
| The 200 bidders in the load test | Simulated, on one laptop |
| Payment | Not in the app. The winner pays the seller by hand |
| A real box sold to real bidders | Not done. See [EVIDENCE.md](EVIDENCE.md) |

## How the data flows

```mermaid
flowchart LR
    S[Seller's slip<br>box, weight, floor, minutes] -->|open| R[(Message relay<br>stores and time-stamps)]
    H[Hall screen] -->|start| R
    P1[Bidder's phone] -->|join, bid| R
    P2[Bidder's phone] -->|join, bid| R
    R -->|same list of messages| H
    R -->|same list of messages| P1
    R -->|same list of messages| P2
    H --> W[Each screen works out<br>the winner by itself]
    P1 --> W
    P2 --> W
    W --> L[Slip and saved record]
```

The relay only stores messages and stamps the time. It knows nothing about auctions. There are two ways to run it:

- **On the internet:** the page picks the first public [ntfy](https://docs.ntfy.sh/integrations/#alternative-ntfy-servers) server that works and writes that choice into the lot's link, so every phone goes to the same one.
- **From one laptop, with no internet:** `node relay_server.js` serves the page and carries the bids over local Wi-Fi.

## How the code works

| File | What it does |
| --- | --- |
| [js/auction.js](js/auction.js) | The rules. `readAuction` turns the list of messages into the current state: floor, step, no outbidding yourself, late-bid extension, close |
| [js/relay.js](js/relay.js) | Sends, listens, catches up after a lost connection, and picks the server |
| [js/hall.js](js/hall.js), [js/phone.js](js/phone.js), [js/slip.js](js/slip.js) | The three screens |
| [relay_server.js](relay_server.js) | The laptop relay, Node only, nothing to install |

Plain HTML, CSS and JavaScript with no build step. To check it:

```
node test_auction.js       # the rules, and 2,000 bids heard in 50 different orders
node test_relay_pick.js    # blocked, dead and forgetful servers are skipped
node test_relay_load.js    # 200 simulated bidders, 2,000 bids, about 30 seconds
node relay_server.js       # run an auction from your own laptop
```

## What is new, and where to see it

- **No server decides the winner.** Every screen works it out from the same messages, with the same rule for exact ties: `compareEvents` and `readAuction` in [js/auction.js](js/auction.js). `test_auction.js` checks that 50 different arrival orders give one result.
- **A stall can run it alone.** The same page works from a public server or from one laptop with no internet, no accounts and no install: [relay_server.js](relay_server.js).
- **The seller's floor is the opening bid.** Our own data showed that two official auction days averaged less than supermarket retail, so we do not suggest a price.
- **The month.** We found date auctions in October and January, and the biggest Liwa crowd in December. [README](README.md#what-already-exists) lists what already exists.

## What broke, and what we changed

- **Two winners, 17 Dec.** Two people bidding the same amount in the same second could each see themselves win. Fixed in commit `7f2693a`, with a test.
- **The relay shut its door, 19 Dec.** On 16 Dec the public server we used, ntfy.sh, [stopped accepting messages from other websites](https://docs.ntfy.sh/publish/#publishing-from-a-website). We found on 19 Dec that no lot could open on the live page. Lots now open on the first of four other public servers that works.

## What we have not proved

- No real sale. The outside test round had three bidders and no money, and we have screenshots from one of the three phones.
- Ten UAE date sellers were asked on WhatsApp on 16 Dec. None has said yes, so we claim no partnership.
- The laptop relay has not been tried with a room of real phones on Wi-Fi.
