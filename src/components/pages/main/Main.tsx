import { useState } from "react";
import { useOrderBook } from "@/hooks/useOrderBook";
import OrderList from "@/components/organisms/order/OrderList";

function Main() {
  const [useMock, setUseMock] = useState(true);
  const { bids, asks, tickSize, setTickSize, lastSequence } = useOrderBook({
    useMock,
  });

  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-100 p-6">
      <header className="max-w-5xl mx-auto mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-wide text-blue-300">
          AILINE
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-blue-500"
              checked={useMock}
              onChange={(e) => setUseMock(e.target.checked)}
            />
            <span>Use Mock</span>
          </label>

          <label className="flex items-center gap-2">
            <span>Tick size:</span>
            <select
              className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200"
              value={tickSize}
              onChange={(e) => setTickSize(Number(e.target.value))}
            >
              <option value={0.01}>0.01</option>
              <option value={0.1}>0.1</option>
              <option value={1}>1.0</option>
            </select>
          </label>

          <div className="text-slate-400">
            seq:{" "}
            <span className="text-slate-200 font-mono">
              {lastSequence ?? "-"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto ">
        <OrderList bids={bids} asks={asks} />
      </main>
    </div>
  );
}

export default Main;
