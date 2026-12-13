# Tidepool Ledger

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jackrichies/tidepool-ledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jackrichies/tidepool-ledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A dawn fishing game about reading the tide. You are the tidepool keeper:
every cast drops the tide one layer — **SURFACE → REEF → WRECK → ABYSS** —
then it rises again, and each layer holds its own six species.

- **24 species** (6 per stratum), from Dawn Sardine to The Tide King
- **4 tidepools** that bend bite speed, weight and rarity
- **12 lures** that fish one layer best, plus 3 harbour upgrades
- **12 harbour orders** stamped as you catch, a **catch log**, a **shop**,
  and a **day-end ledger** — a day is 20 casts
- Reel by reading: hold SPACE to pull, ease off when the TENSION bar
  sings red, lean ←/→ against the fish's run

## Play

Static files, no build step, no network. Serve `game/` with any static
server and open `index.html`, or just open the file in desktop Chrome.

Controls: hold/release **SPACE** cast & reel (mouse hold works too),
**←/→** nudge lure / lean, **1–4** tidepool, **Q/E** lure, **T** let the
tide pass, **L** log, **S** shop, **H** help, **Esc** close.

## Layout

- `game/index.html` + `game/style.css` — page shell
- `game/src/data-species.js` — strata, species, pools, lures, orders
- `game/src/tide-engine.js` — pure rules (tide, bites, reel physics, shop)
- `game/src/render-scene.js` — dawn sky, plum sea, keeper, fish
- `game/src/render-panels.js` — paper HUD, orders, log/shop/ledger screens
- `game/src/main.js` — input and cast/hook/reel flow
- `main.ts` — hands `game/` + `screenshots/` in with a dossier
  (`MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader)
- `screenshots/` — real renders of the game (first is the cover)

MIT licensed. Original names, art and numbers throughout.
