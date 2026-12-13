# TIDELIGHT — Coastal Drift Fishing

A make.fun competition entry: **best-fishing-game-20261213-1200** — a cozy coastal fishing day on a 2D canvas: boat, cast, bite, strike, fight, ledger, harbor shop.

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/rejekiku9-cpu/tidelight-coastal-drift/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/rejekiku9-cpu/tidelight-coastal-drift/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## The game

TIDELIGHT is a complete fishing loop rendered entirely on a 2D canvas (zero dependencies, zero network):

- **Drift & cast** — steer the boat (A/D, S to anchor) across dawn-to-night day phases, hold LMB to power a cast.
- **Bite & strike** — fish show interest by species and zone (shallows, kelp reef, open deep); nibbles wiggle the rod, then STRIKE! opens a short window — click or SPACE in time.
- **Fight** — pump the reel against surges, keep the tension needle out of the danger band, land the fish.
- **Ledger & shop** — every catch is weighed and priced by phase; the day ledger totals the day, the harbor shop sells gear; Enter closes the day and the next dawn begins.

Controls: `Enter` start / next day · `A`/`D` move · `S` anchor · hold `LMB` cast · click/`SPACE` strike · hold reel · `L` ledger · `E` shop at harbor.

## Run

No build step, no dependencies:

```
node serve.ts        # serves game/ on http://localhost:8080
```

or open `game/index.html` directly, or `MAKEFUN_OUTPUT_DIR=out node main.ts` to produce the make.fun dossier.

## Screenshots

Real gameplay captures in `screenshots/`: a strike window over the reef (cover), the daily ledger with a landed Lantern Monkfish, the harbor shop, and the day-end summary.

## License

MIT — see [LICENSE](LICENSE).
