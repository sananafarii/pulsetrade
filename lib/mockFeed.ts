import type { BookLevel, Candle, Coin, Trade } from "@/types/market";

export const SEED_COINS: Array<[string, string, number, number]> = [
  ["BTC", "Bitcoin", 97240, 2.41],
  ["ETH", "Ethereum", 3412, 1.86],
  ["SOL", "Solana", 214.6, -0.94],
  ["BNB", "BNB", 692.4, 0.62],
  ["XRP", "XRP", 2.31, 4.12],
  ["DOGE", "Dogecoin", 0.321, -2.08],
  ["ADA", "Cardano", 0.982, 1.15],
  ["LINK", "Chainlink", 22.41, 3.37],
  ["AVAX", "Avalanche", 38.72, -1.24],
  ["DOT", "Polkadot", 7.14, 0.88],
  ["NEAR", "NEAR Protocol", 5.24, 1.92],
];

/** Feed tuning — Day 2: tick speed and per-coin volatility live here. */
export const TICK_MS = 800;
const VOLATILITY: Record<string, number> = {
  BTC: 0.0011, ETH: 0.0014, SOL: 0.0022, DOGE: 0.0028, NEAR: 0.0024,
};
const DEFAULT_VOLATILITY = 0.0016;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function seedCoins(): Coin[] {
  return SEED_COINS.map(([symbol, name, price, change24h]) => {
    const history: number[] = [];
    let p = price * (1 - change24h / 100);
    for (let i = 0; i < 32; i++) {
      p *= 1 + rand(-0.004, 0.0045);
      history.push(p);
    }
    history.push(price);
    return { symbol, name, price, change24h, history, direction: "flat" as const };
  });
}

/** One random-walk tick for a coin. Volatility scales with price level. */
export function tickCoin(coin: Coin): Coin {
  const vol = VOLATILITY[coin.symbol] ?? DEFAULT_VOLATILITY;
  const drift = rand(-vol, vol * 1.06);
  const price = Math.max(coin.price * (1 + drift), 0.0001);
  return {
    ...coin,
    price,
    change24h: coin.change24h + drift * 100,
    history: [...coin.history.slice(-40), price],
    direction: price > coin.price ? "up" : price < coin.price ? "down" : "flat",
  };
}

export function seedCandles(basePrice: number, count = 56, volatility = 0.004): Candle[] {
  const candles: Candle[] = [];
  let price = basePrice * rand(0.97, 1.0);
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open * (1 + rand(-volatility, volatility * 1.08));
    candles.push({
      time: now - (count - i) * 60_000,
      open,
      close,
      high: Math.max(open, close) * (1 + rand(0, volatility * 0.4)),
      low: Math.min(open, close) * (1 - rand(0, volatility * 0.4)),
    });
    price = close;
  }
  // Anchor last candle to the live price so chart and header agree.
  const last = candles[candles.length - 1];
  last.close = basePrice;
  last.high = Math.max(last.high, basePrice);
  last.low = Math.min(last.low, basePrice);
  return candles;
}

export function updateCandles(candles: Candle[], price: number): Candle[] {
  if (candles.length === 0) return seedCandles(price);
  const next = candles.slice();
  const last = { ...next[next.length - 1] };
  last.close = price;
  last.high = Math.max(last.high, price);
  last.low = Math.min(last.low, price);
  next[next.length - 1] = last;
  // Roll a new candle roughly every 4 ticks.
  if (Math.random() < 0.25) {
    next.push({ time: Date.now(), open: price, high: price, low: price, close: price });
    next.shift();
  }
  return next;
}

export function makeOrderBook(mid: number, levels = 9): { asks: BookLevel[]; bids: BookLevel[]; spread: number } {
  const step = mid * 0.00008;
  const build = (dir: 1 | -1): BookLevel[] =>
    Array.from({ length: levels }, (_, i) => {
      const price = mid + dir * step * (i + 1) * rand(0.8, 1.6);
      const amount = rand(0.02, 2.4) * (mid > 1000 ? 1 : 40);
      return { price, amount, total: price * amount };
    });
  const asks = build(1).reverse();
  const bids = build(-1);
  return { asks, bids, spread: asks[asks.length - 1].price - bids[0].price };
}

let tradeId = 0;
export function makeTrade(mid: number): Trade {
  return {
    id: ++tradeId,
    price: mid * (1 + rand(-0.0006, 0.0006)),
    amount: rand(0.001, 0.9) * (mid > 1000 ? 1 : 60),
    side: Math.random() > 0.5 ? "buy" : "sell",
    time: new Date().toLocaleTimeString("en-GB"),
  };
}
