"use client";

import { useMemo } from "react";
import { makeOrderBook } from "@/lib/mockFeed";
import { fmtPrice, fmtUsd } from "@/lib/format";

export default function OrderBook({ mid, symbol }: { mid: number; symbol: string }) {
  // Regenerate levels as the mid price ticks.
  const book = useMemo(() => makeOrderBook(mid), [mid]);
  const maxTotal = Math.max(...book.asks.map((a) => a.total), ...book.bids.map((b) => b.total), 1);

  const Row = ({ price, amount, total, side }: { price: number; amount: number; total: number; side: "ask" | "bid" }) => (
    <div className="relative flex justify-between px-1 py-[3px] font-mono text-[13px]">
      <span
        className={`absolute inset-y-0 right-0 ${side === "ask" ? "bg-down/10" : "bg-up/10"}`}
        style={{ width: `${(total / maxTotal) * 100}%` }}
        aria-hidden="true"
      />
      <span className={`relative ${side === "ask" ? "text-down" : "text-up"}`}>{fmtPrice(price)}</span>
      <span className="relative">{amount.toFixed(4)}</span>
      <span className="relative text-muted">{fmtUsd(total)}</span>
    </div>
  );

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Order Book · {symbol}/USDT</h3>
      <div className="mb-1 flex justify-between px-1 text-[11px] uppercase text-muted">
        <span>Price</span><span>Amount</span><span>Total</span>
      </div>
      {book.asks.map((a, i) => <Row key={`a${i}`} {...a} side="ask" />)}
      <div className="my-1.5 flex justify-between border-y border-border px-1 py-1.5 font-mono text-sm">
        <b>{fmtPrice(mid)}</b>
        <span className="text-muted">Spread {fmtPrice(book.spread)}</span>
      </div>
      {book.bids.map((b, i) => <Row key={`b${i}`} {...b} side="bid" />)}
    </section>
  );
}
