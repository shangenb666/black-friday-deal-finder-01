# DealSleuth — Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/shangenb666/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/shangenb666/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal finder for Black Friday and Cyber Monday 2026: **31 real deals**,
each checked at its store (or in a deals roundup naming the store) on
28 November 2026, with search and filters by category, store, discount and
verdict, sorting by saving, discount or price, a detail page per deal, and a
same-product comparison across stores.

## What it is

- `app/index.html` — the page shell (header, footer, the `#app` mount point).
- `app/style.css` — the whole look: a dark sale-night design, amber accents,
  responsive down to a phone.
- `app/data.js` — the 31 deals: product, store, sale price, usual price, link
  to the product at that store, when the price was checked, where it was read,
  and an honest verdict (`new-low`, `strong`, `routine`) with the evidence.
- `app/views.js` — HTML for the deal cards, the list page and the deal page.
- `app/main.js` — search, filters, sort and hash routing (`#/` list,
  `#/deal/<id>` detail). Everything runs in the browser; nothing is fetched.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.

## The deals

31 deals across 8 categories (TVs, Audio, Computing, Wearables, Gaming,
Smart Home, Home, Toys) at 4 stores (Amazon, Best Buy, Target, Walmart).
Headline cuts: Hisense 98" QD5 TV $799.99 (was $2,499.99, Best Buy),
LG 65" C6 OLED $1,399.99 (was $2,699.99, Best Buy), Sony WH-1000XM5 $169.99
(was $398, Best Buy), AirPods Pro 3 $149 (was $249, Amazon / Target),
Dyson V9 $269.99 (was $599.99, Target), Fire TV Stick 4K $19.99 (was $59.99,
Amazon). Every deal shows its check date and source, and a verdict that says
plainly when a sale is routine — the MacBook Neo is only $50 off, and the
site says so.

## How to run it

Serve `app/` with any static server and open `index.html`:

```sh
python3 -m http.server 8080 --directory app
# open http://localhost:8080
```

Or with Node 22 (no dependencies):

```sh
node --experimental-strip-types main.ts   # not needed to view the site
```

To build the hand-in output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Sources

Prices were read on 28 November 2026 from Best Buy product pages and
Target.com search results, and from deals roundups that name the store:
The Shortcut (checked Fri 27 Nov), QRazy Deals (read live 27 Nov),
TradingView / Benzinga (27 Nov) and Flash Deal Feed (checked 25 Nov).
Each deal's card names its source and check date. Prices move during the
sale — confirm on the store page before buying.

## Verdicts

Each deal carries one of three verdicts, with the evidence on its card:

- **New low** — the lowest price reported this season (7 deals).
- **Strong price** — a deep cut at or near the best price seen (18 deals).
- **Routine sale** — a small cut, or a sale price that is nothing special
  (6 deals). These stay in the finder so shoppers can see the whole sale
  honestly, not just the highlights.
