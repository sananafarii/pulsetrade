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

Design tokens (from the blueprint): bg `#0B0E14`, surface `#121722`, border `#232B3D`,
green `#16C784`, red `#EA3943`, accent gold `#F0B90B`. Inter for UI, JetBrains Mono for numbers.

## Roadmap — Sana's next 14 days

Already done by Muse (Day 0): project scaffold, layout, watchlist, simulated + Binance feed,
canvas chart, order book, buy/sell math, mock orders, responsive shell, this README.

- **Day 1 (Sana, start here):** Figma file `PulseTrade` — design system page with the tokens above,
  desktop 1440 frame matching this dashboard, mobile 390 frame. Then run the app, click every coin,
  place mock buy/sell orders, screenshot it, post Day 1 content.
- **Day 2:** Read `hooks/useMarketFeed.ts` end to end; tweak tick speed/volatility; add a coin.
- **Day 3:** Price flash polish + loading skeletons; verify Binance live mode (or document demo mode).
- **Day 4:** Swap canvas chart for `lightweight-charts` (TradingView) behind the same props.
- **Day 5:** Order book depth chart + recent-trades pause on hover.
- **Day 6:** Buy/sell validation (insufficient balance, min amount) + Vitest tests for the math in `lib/`.
- **Day 7:** Rest / catch-up + first demo video post.
- **Day 8–9:** **Wallet connect with wagmi + viem + RainbowKit** (the #1 resume upgrade):
  connect MetaMask, show address + ETH balance, handle pending/confirmed/failed states.
  Replace the Topbar placeholder button.
- **Day 10:** `/dashboard/[symbol]` route + coin search from URL; mobile polish at 390px.
- **Day 11:** Portfolio page (mock balances, allocation donut, PnL cards), empty/error states everywhere.
- **Day 12:** Landing page (`/` sells the template, dashboard moves to `/dashboard`) + deploy demo on Vercel.
- **Day 13:** Sales setup — crypto checkout (USDT), license text, zip packaging.
- **Day 14:** Launch posts (X, LinkedIn, Instagram, Reddit r/nextjs, Indie Hackers) + client DM script.

Later: Solana Wallet Adapter, Playwright E2E, Storybook, price alerts, light theme, MA/EMA indicators.

## Notes

- Mock trading only: this is a UI template. Connect your own exchange/API for real trading.
- Never commit API keys or seed phrases. Wallet features must use the user's own wallet signing.
