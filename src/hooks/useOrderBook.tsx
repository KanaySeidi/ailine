import { useEffect, useRef, useState } from "react";
import {
  BinaryDecoder,
  type DecodedMsg,
  type DecodedOrder,
} from "../utils/BinaryDecoder";
import { MockSocket } from "../utils/MockSocket";

type Side = "bid" | "ask";
export type Grouped = { price: number; amount: number; side: Side };

function formatPriceKey(price: number, tickSize: number) {
  const factor = Math.round(1 / tickSize);
  const key = Math.round(price * factor) / factor;
  const decimals = Math.max(0, Math.ceil(Math.log10(factor)));
  return Number(key.toFixed(decimals));
}

function groupOrders(
  orders: DecodedOrder[],
  tickSize: number
): Map<number, number> {
  const map = new Map<number, number>();
  for (const o of orders) {
    const key = formatPriceKey(o.price, tickSize);
    map.set(key, (map.get(key) || 0) + o.amount);
  }
  return map;
}

export function useOrderBook({ useMock = true }: { useMock?: boolean } = {}) {
  const decoderRef = useRef(new BinaryDecoder());
  const socketRef = useRef<WebSocket | MockSocket | null>(null);
  const bufferRef = useRef<DecodedMsg[]>([]);
  const flushTimerRef = useRef<number | null>(null);

  const bidsMapRef = useRef<Map<number, number>>(new Map());
  const asksMapRef = useRef<Map<number, number>>(new Map());

  const [bids, setBids] = useState<Grouped[]>([]);
  const [asks, setAsks] = useState<Grouped[]>([]);
  const [tickSize, setTickSize] = useState<number>(0.1);
  const lastSeqRef = useRef<number | null>(null);

  useEffect(() => {
    if (useMock) {
      const ms = new MockSocket();
      socketRef.current = ms;
      ms.connect((dataStr: string) => {
        try {
          const raw = JSON.parse(dataStr);
          const decoded = decoderRef.current.decode(raw);
          pushToBuffer(decoded);
        } catch (e) {
          console.error("Mock decode err", e);
        }
      });
    } else {
      const ws = new WebSocket(
        "wss://stream.binance.com:9443/ws/btcusdt@depth"
      );
      socketRef.current = ws;
      ws.onopen = () => console.log("WS open");
      ws.onmessage = (ev) => {
        try {
          const raw = JSON.parse(ev.data);
          const decoded = decoderRef.current.decode(raw);
          pushToBuffer(decoded);
        } catch (err) {
          console.error("decode err", err);
        }
      };
      ws.onerror = (e) => console.error("ws err", e);
      ws.onclose = () => console.log("ws close");
    }

    return () => {
      if (socketRef.current instanceof MockSocket) socketRef.current.close();
      else (socketRef.current as WebSocket | null)?.close();
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
    };
  }, [useMock]);

  useEffect(() => {
    rebuildLists();
  }, [tickSize]);

  function pushToBuffer(msg: DecodedMsg) {
    bufferRef.current.push(msg);
    if (flushTimerRef.current == null) {
      flushTimerRef.current = window.setTimeout(() => {
        flushTimerRef.current = null;
        flushBuffer();
      }, 100);
    }
  }

  function flushBuffer() {
    const batch = bufferRef.current.splice(0);
    if (!batch.length) return;
    for (const msg of batch) {
      if (lastSeqRef.current != null && msg.sequence - lastSeqRef.current > 1) {
        console.warn("Drift detected gap:", msg.sequence - lastSeqRef.current);
      }
      lastSeqRef.current = msg.sequence;

      const bmap = groupOrders(msg.bids, tickSize);
      const amap = groupOrders(msg.asks, tickSize);

      for (const [price, amount] of bmap.entries()) {
        if (amount === 0) bidsMapRef.current.delete(price);
        else
          bidsMapRef.current.set(
            price,
            (bidsMapRef.current.get(price) || 0) + amount
          );
      }
      for (const [price, amount] of amap.entries()) {
        if (amount === 0) asksMapRef.current.delete(price);
        else
          asksMapRef.current.set(
            price,
            (asksMapRef.current.get(price) || 0) + amount
          );
      }
    }

    rebuildLists();
  }

  function rebuildLists() {
    const bidsArr = Array.from(bidsMapRef.current.entries()).map(
      ([price, amount]) => ({ price, amount })
    );
    const asksArr = Array.from(asksMapRef.current.entries()).map(
      ([price, amount]) => ({ price, amount })
    );

    bidsArr.sort((a, b) => b.price - a.price);
    asksArr.sort((a, b) => a.price - b.price);

    const top = 20;
    setBids(
      bidsArr.slice(0, top).map((x) => ({
        price: x.price,
        amount: Number(x.amount.toFixed(6)),
        side: "bid",
      }))
    );
    setAsks(
      asksArr.slice(0, top).map((x) => ({
        price: x.price,
        amount: Number(x.amount.toFixed(6)),
        side: "ask",
      }))
    );
  }

  return {
    bids,
    asks,
    tickSize,
    setTickSize,
    lastSequence: lastSeqRef.current,
  };
}
