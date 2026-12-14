# MarketLens

(C) 2026 Robert Reitz

MarketLens is a research app for stocks, ETFs, crypto, futures, precious metals and IPOs. It includes forecasts, news, big-investor tracking, play-money trading, a competition leaderboard and a "How I'm doing" report.

Live page: https://claude.ai/artifact/BuFvtJnZVyLwMuj6Rkg6BT

## Layout

| Path | What it is |
|---|---|
| `src/head.html` | Page shell and all CSS |
| `src/sp.js`, `src/real.js` | Baked-in market data: the Yahoo Finance snapshot, headlines and the S&P list |
| `src/engine.js` | Price series, forecasts, track-record backtests, big-move detection, live refresh (`applyRefresh`) |
| `src/app.js` | Core UI: price chart (with hover news on big moves), asset page, trade dialog |
| `src/gloss.js` | Glossary, news popups, news alerts, the "why it moved" popup |
| `src/pficons.js` | Portfolio sentiment and earnings icons and their popups |
| `src/inv.js` | Big investors, institutions and funds |
| `src/pf.js` | Play portfolio, trade log, export/import, competition |
| `src/report.js` | "How I'm doing" page: score, per-position story, hold/sell view |
| `src/ui2.js` | App shell, tabs, Discover, market mood, refresh button |
| `src/live.js` | Live prices, news and earnings through the viewer's Twelve Data connector |
| `data/real/` | Raw pulls used to build the snapshot and fund/COT data |
| `dist/MarketLens.html` | The built single-file page, as published |
| `tests/` | Playwright browser checks |

## Build

```bash
python3 build.py cdn     # dist/MarketLens.html (React, D3, htm from CDNs): what gets published
python3 build.py local   # dist/test.html with local libraries and debug hooks, used by tests
```

## Test

```bash
npm install
npm test                 # builds test.html, then runs the chart, trade-log and report checks
node tests/td.js batch   # live-data path against a mock Twelve Data connector (batch | single | noconn)
```

Tests use Chrome at `/usr/bin/google-chrome`. Set `CHROME=/path/to/chrome` to use another one.

## Data notes

- Prices come from a Yahoo Finance snapshot (latest close 2026-12-11). That gives about 25 real closes per asset over 5 years. Daily candles between those closes are filled in, so hotspots and backtests use the real closes only.
- When the page runs on claude.ai and the viewer has connected Twelve Data, it refreshes prices, news and earnings dates. Each viewer uses their own connection. Futures aren't covered by Twelve Data.
- Social sentiment is modeled, not read from social sites, and the app labels it as an estimate.
- The app is for learning with play money. It is not financial advice.
