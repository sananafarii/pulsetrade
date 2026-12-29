"use client";

import { useEffect, useRef, useState } from "react";
import type { Candle, Coin, Trade } from "@/types/market";
import { makeTrade, seedCandles, seedCoins, tickCoin, TICK_MS, updateCandles } from "@/lib/mockFeed";

export type FeedMode = "connecting" | "live" | "demo";

/**
 * Market data feed.
 *
 * Tries Binance public miniTicker WebSocket (no API key). If it does not
 * deliver within 3s (blocked region, offline, firewall) it falls back to a
 * simulated random-walk feed so the demo never looks dead.
 */
export function useMarketFeed(selectedSymbol: string, timeframe: string) {
  const [coins, setCoins] = useState<Coin[]>(() => seedCoins());
  const [candles, setCandles] = useState<Candle[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [mode, setMode] = useState<FeedMode>("connecting");
  const liveRef = useRef(false);
  const coinsRef = useRef(coins);
  coinsRef.current = coins;

  // (Re)seed candles when symbol or timeframe changes.
  useEffect(() => {
    const coin = coinsRef.current.find((c) => c.symbol === selectedSymbol);
    if (!coin) return;
    const vol = timeframe === "1m" ? 0.0015 : timeframe === "1D" ? 0.02 : 0.004;
    setCandles(seedCandles(coin.price, 56, vol));
    setTrades(Array.from({ length: 8 }, () => makeTrade(coin.price)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSymbol, timeframe]);

  // Simulated ticking — always runs for candles/trades; drives prices in demo mode.
  useEffect(() => {
    const id = setInterval(() => {
      setCoins((prev) => (liveRef.current ? prev : prev.map(tickCoin)));
      const selected = coinsRef.current.find((c) => c.symbol === selectedSymbol);
      if (!selected) return;
      const price = liveRef.current
        ? selected.price
        : selected.price * (1 + (Math.random() - 0.485) * 0.0032);
      setCandles((prev) => updateCandles(prev, price));
      setTrades((prev) => [makeTrade(price), ...prev].slice(0, 12));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [selectedSymbol]);

  // Binance public WebSocket attempt.
  useEffect(() => {
    let ws: WebSocket | null = null;
    let closed = false;
    const streams = coinsRef.current
      .map((c) => `${c.symbol.toLowerCase()}usdt@miniTicker`)
      .join("/");
    const fallbackTimer = setTimeout(() => {
      if (!liveRef.current && !closed) setMode("demo");
    }, 3000);
    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string);
          const d = msg?.data;
          if (!d?.s || !d?.c) return;
          const symbol = String(d.s).replace("USDT", "");
          const price = parseFloat(d.c);
          const open = parseFloat(d.o);
          if (!Number.isFinite(price)) return;
          if (!liveRef.current) {
            liveRef.current = true;
            setMode("live");
          }
          setCoins((prev) =>
            prev.map((c) =>
              c.symbol === symbol
                ? {
                    ...c,
                    price,
                    change24h: open ? ((price - open) / open) * 100 : c.change24h,
                    history: [...c.history.slice(-40), price],
                    direction: price > c.price ? "up" : price < c.price ? "down" : "flat",
                  }
                : c,
            ),
          );
        } catch {
          /* ignore malformed frames */
        }
      };
      ws.onerror = () => {
        if (!closed) {
          liveRef.current = false;
          setMode("demo");
        }
      };
      ws.onclose = () => {
        if (!closed) {
          liveRef.current = false;
          setMode("demo");
        }
      };
    } catch {
      setMode("demo");
    }
    return () => {
      closed = true;
      clearTimeout(fallbackTimer);
      ws?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = coins.find((c) => c.symbol === selectedSymbol) ?? coins[0];
  return { coins, selected, candles, trades, mode };
}
