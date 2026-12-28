export interface Coin {
  symbol: string;       // BTC
  name: string;         // Bitcoin
  price: number;
  change24h: number;    // percent
  history: number[];    // recent prices for sparkline
  direction: "up" | "down" | "flat";
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface BookLevel {
  price: number;
  amount: number;
  total: number;
}

export interface Trade {
  id: number;
  price: number;
  amount: number;
  side: "buy" | "sell";
  time: string;
}

export interface MockOrder {
  id: number;
  symbol: string;
  side: "buy" | "sell";
  price: number;
  amount: number;
  total: number;
  time: string;
  status: "filled";
}
