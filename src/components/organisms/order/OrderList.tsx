// src/components/OrderList.tsx
import type { Grouped } from "@/hooks/useOrderBook";

function Row({
  item,
  pct,
}: {
  item: Grouped;
  pct: number; // 0..100
}) {
  const isBid = item.side === "bid";
  return (
    <div className="relative overflow-hidden rounded-md">
      {/* background bar */}
      <div
        className={`absolute top-0 left-0 bottom-0 pointer-events-none ${
          isBid ? "bg-green-700/20" : "bg-rose-600/16"
        }`}
        style={{
          width: `${Math.max(0, Math.min(100, pct))}%`,
        }}
        aria-hidden
      />
      {/* content */}
      <div
        className={`relative z-10 flex items-center justify-between px-3 py-1.5 text-sm font-medium ${
          isBid ? "text-green-200" : "text-rose-200"
        }`}
      >
        <div className="font-mono text-xs">{item.price.toFixed(2)}</div>
        <div className="font-mono text-xs text-slate-200">{item.amount}</div>
      </div>
    </div>
  );
}

export default function OrderList({
  bids,
  asks,
}: {
  bids: Grouped[];
  asks: Grouped[];
}) {
  // compute max volumes for percent bars
  const maxBid = bids.length ? Math.max(...bids.map((b) => b.amount)) : 1;
  const maxAsk = asks.length ? Math.max(...asks.map((a) => a.amount)) : 1;

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Bids */}
      <section className="bg-slate-800 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-slate-300 text-sm font-semibold">Bids</h3>
          <span className="text-xs text-slate-400">Top {bids.length}</span>
        </div>

        <div className="space-y-2 max-h-96 overflow-auto pr-2">
          {bids.length === 0 ? (
            <div className="text-slate-500 text-sm">No bids</div>
          ) : (
            bids.map((b) => {
              const pct = (b.amount / maxBid) * 100;
              return <Row key={b.price} item={b} pct={pct} />;
            })
          )}
        </div>
      </section>

      {/* Asks */}
      <section className="bg-slate-800 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-slate-300 text-sm font-semibold">Asks</h3>
          <span className="text-xs text-slate-400">Top {asks.length}</span>
        </div>

        <div className="space-y-2 max-h-96 overflow-auto pr-2">
          {asks.length === 0 ? (
            <div className="text-slate-500 text-sm">No asks</div>
          ) : (
            asks.map((a) => {
              const pct = (a.amount / maxAsk) * 100;
              return <Row key={a.price} item={a} pct={pct} />;
            })
          )}
        </div>
      </section>
    </div>
  );
}
