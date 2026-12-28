"use client";

import { useEffect, useState } from "react";
import type { Coin, MockOrder } from "@/types/market";
import { fmtPrice, fmtUsd } from "@/lib/format";

const MOCK_USDT_BALANCE = 10_000;

export default function BuySellPanel({
  coin,
  onOrder,
}: {
  coin: Coin;
  onOrder: (order: MockOrder) => void;
}) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("0.010");
  const [pct, setPct] = useState(25);
  const [priceTouched, setPriceTouched] = useState(false);

  // Keep the price field synced to the live price until the user edits it.
  useEffect(() => {
    if (!priceTouched) setPrice(coin.price.toFixed(coin.price >= 100 ? 2 : 4));
  }, [coin.price, priceTouched]);

  useEffect(() => {
    setPriceTouched(false);
  }, [coin.symbol]);

  const priceNum = parseFloat(price) || 0;
  const amountNum = parseFloat(amount) || 0;
  const total = priceNum * amountNum;
  const mockHolding = MOCK_USDT_BALANCE / coin.price; // pretend holding for sell % math

  const applyPct = (p: number) => {
    setPct(p);
    if (side === "buy" && priceNum > 0) {
      setAmount(((MOCK_USDT_BALANCE * p) / 100 / priceNum).toFixed(6));
    } else if (side === "sell") {
      setAmount(((mockHolding * p) / 100).toFixed(6));
    }
  };

  const submit = () => {
    if (priceNum <= 0 || amountNum <= 0) return;
    onOrder({
      id: Date.now(),
      symbol: coin.symbol,
      side,
      price: priceNum,
      amount: amountNum,
      total,
      time: new Date().toLocaleTimeString("en-GB"),
      status: "filled",
    });
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex gap-2" role="tablist" aria-label="Order side">
        {(["buy", "sell"] as const).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={side === s}
            onClick={() => setSide(s)}
            className={`flex-1 rounded-lg py-2.5 font-bold capitalize transition ${
              side === s
                ? s === "buy" ? "bg-up text-white" : "bg-down text-white"
                : "bg-surface2 text-muted hover:text-ink"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <label className="text-xs text-muted" htmlFor="order-price">Price (USDT)</label>
      <input
        id="order-price"
        inputMode="decimal"
        value={price}
        onChange={(e) => { setPrice(e.target.value); setPriceTouched(true); }}
        className="mb-3 mt-1 w-full rounded-lg border border-border bg-surface2 px-3 py-2.5 font-mono text-ink outline-none focus:border-accent"
      />

      <label className="text-xs text-muted" htmlFor="order-amount">Amount ({coin.symbol})</label>
      <input
        id="order-amount"
        inputMode="decimal"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="mb-2 mt-1 w-full rounded-lg border border-border bg-surface2 px-3 py-2.5 font-mono text-ink outline-none focus:border-accent"
      />

      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        onChange={(e) => applyPct(Number(e.target.value))}
        className="w-full"
        aria-label="Percent of balance"
      />
      <div className="mb-3 flex justify-between text-xs text-muted">
        {[25, 50, 75, 100].map((p) => (
          <button key={p} onClick={() => applyPct(p)} className={pct === p ? "font-bold text-accent" : "hover:text-ink"}>
            {p}%
          </button>
        ))}
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-muted">Total</span>
        <b className="font-mono">{fmtUsd(total)} USDT</b>
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted">
        <span>Available (mock)</span>
        <span className="font-mono">
          {side === "buy" ? `${fmtUsd(MOCK_USDT_BALANCE)} USDT` : `${mockHolding.toFixed(4)} ${coin.symbol}`}
        </span>
      </div>

      <button
        onClick={submit}
        disabled={priceNum <= 0 || amountNum <= 0}
        className={`mt-4 w-full rounded-lg py-3 font-extrabold text-white transition disabled:opacity-40 ${
          side === "buy" ? "bg-up hover:brightness-110" : "bg-down hover:brightness-110"
        }`}
      >
        {side === "buy" ? "Buy" : "Sell"} {coin.symbol} · {fmtPrice(priceNum)}
      </button>
      <p className="mt-2 text-center text-[11px] text-muted">Mock order — no real funds, no exchange connected.</p>
    </section>
  );
}
