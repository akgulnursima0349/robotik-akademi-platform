/* Sumo masası: 77 cm'lik ringin üstten görünüşü, iki robot (mavi: oyuncunun mBot'u, kırmızı: rakip) ve skor.
   Sumo motorunun kareleri (mm, radyan) burada oynatılır. */
import { h } from "./dom";
import { KENSHIN, RING, type SumoKaresi } from "@sra/robot-motoru";

export class SumoMasasi {
  readonly kok: HTMLElement;
  readonly tuval = h("canvas", "cizgi-tuval", { role: "img", "aria-label": "Sumo ringi: üstten görünüş, iki robot" });
  private skor = h("div", "sumo-skor", { "aria-live": "polite" });
  kare: SumoKaresi | null = null;
  private gozlemci: ResizeObserver;
  constructor() {
    this.kok = h("div", "cizgi-tuval-kap", {}, this.tuval, this.skor);
    this.gozlemci = new ResizeObserver(() => { this.boyutla(); this.ciz(); });
    this.gozlemci.observe(this.kok);
  }
  yokEt() { this.gozlemci.disconnect(); }
  skorYaz(m: string) { this.skor.textContent = m; }
  private boyutla() {
    const r = this.kok.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), w = Math.max(220, r.width), hh = Math.min(w, 520);
    this.tuval.width = w * dpr; this.tuval.height = hh * dpr; this.tuval.style.height = `${hh}px`;
  }
  ciz() {
    const c = this.tuval.getContext("2d"); if (!c) return;
    const W = this.tuval.width, H = this.tuval.height, olcek = (Math.min(W, H) * 0.46) / RING.yaricap, cx = W / 2, cy = H / 2;
    const px = (x: number, y: number): [number, number] => [cx + x * olcek, cy - y * olcek];
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#a87444"; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.arc(cx + 6, cy + 8, RING.yaricap * olcek, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f4f4f2"; c.beginPath(); c.arc(cx, cy, RING.yaricap * olcek, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#141416"; c.beginPath(); c.arc(cx, cy, RING.kenarIc * olcek, 0, Math.PI * 2); c.fill();
    /* başlangıç çizgileri */
    c.strokeStyle = "#7a4a2a"; c.lineWidth = Math.max(2, 10 * olcek);
    for (const s of [-1, 1]) { const [x1, y1] = px(s * 100, -100), [x2, y2] = px(s * 100, 100); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    const k = this.kare; if (!k) return;
    k.robotlar.forEach((r, i) => {
      const [x, y] = px(r.x, r.y);
      c.save(); c.translate(x, y); c.rotate(-r.yon); c.scale(olcek, olcek);
      const a = KENSHIN.boy / 2, b = KENSHIN.en / 2;
      c.fillStyle = r.dustu ? "rgba(0,0,0,.3)" : "rgba(0,0,0,.25)"; c.fillRect(-a + 8, -b + 8, 2 * a, 2 * b);
      c.fillStyle = i === 0 ? "#2f80ed" : "#d63a3a"; c.fillRect(-a, -b, 2 * a, 2 * b);
      c.fillStyle = i === 0 ? "#1c5fc2" : "#9e2424"; c.fillRect(-a + 14, -b + 14, 2 * a - 28, 2 * b - 28);
      c.fillStyle = "#c9ced4"; c.fillRect(a - 6, -b, 12, 2 * b);
      c.fillStyle = "#1d1d22"; c.fillRect(-30, -b - 10, 60, 12); c.fillRect(-30, b - 2, 60, 12);
      /* gözler: rakibi gören sensörler yanar */
      r.rakip.forEach((g, j) => { const s = KENSHIN.sensorler[j]; c.fillStyle = g ? "#ffe08a" : "#3a3f48"; c.beginPath(); c.arc(s.x, s.y, 7, 0, Math.PI * 2); c.fill(); });
      c.restore();
    });
  }
}
