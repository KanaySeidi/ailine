// src/utils/BinaryDecoder.ts
export type RawDepthMsg = {
  u: number;
  b?: Array<[string, string]>;
  a?: Array<[string, string]>;
};

export type DecodedOrder = {
  price: number;
  amount: number;
  raw: [string, string];
};

export type DecodedMsg = {
  type: "DEPTH_UPDATE";
  timestamp: number;
  sequence: number;
  bids: DecodedOrder[];
  asks: DecodedOrder[];
  meta: { packetId: number };
};

export class BinaryDecoder {
  processedCount: number;

  constructor() {
    this.processedCount = 0;
  }

  decode(rawData: RawDepthMsg): DecodedMsg {
    this.processedCount++;

    if (!rawData) throw new Error("Empty buffer");

    return {
      type: "DEPTH_UPDATE",
      timestamp: Date.now(),
      sequence: (rawData.u as number) ?? 0,
      bids: this._normalizeList(rawData.b || []),
      asks: this._normalizeList(rawData.a || []),
      meta: { packetId: this.processedCount },
    };
  }

  _normalizeList(list: Array<[string, string]>): DecodedOrder[] {
    return list.map((item) => ({
      price: parseFloat(item[0]),
      amount: parseFloat(item[1]),
      raw: item,
    }));
  }
}
