import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseTrade — Crypto Trading Dashboard",
  description: "Production-ready Next.js trading UI: live prices, candlestick charts, order book, buy/sell panel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
