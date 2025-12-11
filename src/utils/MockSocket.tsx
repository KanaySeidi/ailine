import type { RawDepthMsg } from "./BinaryDecoder";

type OnMessageFn = (dataStr: string) => void;

export class MockSocket {
  private intervalId: number | null = null;
  private onMessage: OnMessageFn | null = null;
  private seq = 1;

  connect(onMessage: OnMessageFn) {
    this.onMessage = onMessage;
    this.intervalId = window.setInterval(() => this.push(), 5);
  }

  private push() {
    if (!this.onMessage) return;
    const bids: Array<[string, string]> = [];
    const asks: Array<[string, string]> = [];

    const updates = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < updates; i++) {
      const side = Math.random() > 0.5 ? "b" : "a";
      const price = (50000 + (Math.random() - 0.5) * 600).toFixed(2);
      const amount = (Math.random() * 2).toFixed(6);
      if (side === "b") bids.push([price, amount]);
      else asks.push([price, amount]);
    }

    const raw: RawDepthMsg = { u: this.seq++, b: bids, a: asks };
    this.onMessage(JSON.stringify(raw));
  }

  close() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
