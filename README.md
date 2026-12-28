# PulseTrade — Crypto Trading Dashboard

A production-style crypto trading dashboard UI built with **Next.js + TypeScript + Tailwind CSS**.
Live-ticking watchlist, candlestick chart, order book, recent trades, and a buy/sell panel with
mock order placement. Built by Sana Nafari as a portfolio project and sellable template MVP.

> Screenshot: _placeholder — add `public/screenshot.png` (1440×900 dashboard) and reference it here before publishing._

## Run it

```bash
cd pulsetrade
npm install
npm run dev
```

Open http://localhost:3000

Production build:

```bash
npm run build
npm run start
```

Requirements: Node.js 18.18+ (developed on Node 24). No API keys, no `.env` needed.

## What works today (MVP)

- **Watchlist** — 10 pairs (BTC, ETH, SOL, BNB, XRP, DOGE, ADA, LINK, AVAX, DOT) with search,
  sparklines, 24h change, and green/red flash on every tick. Click a coin to switch the whole dashboard.
- **Live prices with offline fallback** — tries the Binance public `miniTicker` WebSocket
  (no key required). If it doesn't deliver within 3 seconds (blocked region/offline), a simulated
  random-walk feed takes over and the header shows a **Demo data** badge. The UI never looks dead.
- **Candlestick chart** — hand-rolled canvas chart (grid, price axis, last-price line + tag),
  timeframe tabs 1m → 1D. No chart library dependency.
- **Order book** — bids/asks with depth bars and spread, updating with the mid price.
- **Buy/Sell panel** — price/amount inputs, 25/50/75/100% balance slider, total calculation,
  mock order placement with toast + order history tab. **No real orders, no funds.**
- **Recent trades** feed, dark trading theme (blueprint tokens), responsive layout
  (watchlist becomes horizontal chips on mobile).

## Architecture

```
app/
  layout.tsx        root layout + metadata
  page.tsx          dashboard composition, symbol/timeframe/order state
  globals.css       Tailwind + fonts + flash/toast animations
components/
  Topbar.tsx        logo, selected price, feed-mode badge, Connect Wallet (placeholder)
  Watchlist.tsx     search + coin rows
  Sparkline.tsx     tiny SVG price sparkline
  CandleChart.tsx   canvas candlestick chart
  OrderBook.tsx     bids/asks with depth bars
  BuySellPanel.tsx  order form, % slider, total math
hooks/
  useMarketFeed.ts  Binance WS attempt + simulated fallback, candles, trades
lib/
  mockFeed.ts       seed data, random-walk ticks, candle/book/trade generators
  format.ts         price/percent formatting (mono numbers everywhere)
types/
  market.ts         Coin, Candle, BookLevel, Trade, MockOrder
```

Design tokens: bg `#0B0E14`, surface `#121722`, border `#232B3D`,
green `#16C784`, red `#EA3943`, accent gold `#F0B90B`. Inter for UI, JetBrains Mono for numbers.

## Roadmap

- TradingView Lightweight Charts integration
- Wallet connect with wagmi + viem + RainbowKit
- Portfolio page with allocation and PnL
- Price alerts, MA/EMA indicators, light theme
- Playwright E2E tests and Storybook

## Notes

- Mock trading only: this is a UI template. Connect your own exchange/API for real trading.
- Never commit API keys or seed phrases. Wallet features must use the user's own wallet signing.
