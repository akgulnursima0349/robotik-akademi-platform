/* mBot masası: üstten görünen beyaz mat, siyah çizgi ve mBot. Benzetimin kaydı burada oynatılır. */
import { h } from "./dom";
import { calistir, MBOT, type Durum, type Pist } from "../cizgi";

function sinirlar(p: Pist) {
  const xs = p.yol.map((q) => q[0]), ys = p.yol.map((q) => q[1]), k = p.koridor ? p.koridor / 2 + 8 : 14;
  return { x0: Math.min(...xs) - k, x1: Math.max(...xs) + k, y0: Math.min(...ys) - k, y1: Math.max(...ys) + k };
}
function yuvarlakDikdortgen(c: CanvasRenderingContext2D, x: number, y: number, w: number, hh: number, r: number) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

export class PistMasasi {
  readonly kok: HTMLElement;
  readonly tuval = h("canvas", "cizgi-tuval", { role: "img", "aria-label": "Masa pisti: beyaz zeminde siyah çizgi ve mBot" });
  private gozGostergesi = h("div", "cizgi-gozler", { "aria-hidden": "true" });
  private sureYazi = h("div", "cizgi-durum", { "aria-live": "off" });
  private S;
  private olcek = 4; private ofsX = 0; private ofsY = 0;
  robot: Durum | null = null;
  iz: Durum[] = [];
  private gozlemci: ResizeObserver;

  constructor(readonly pist: Pist) {
    this.S = sinirlar(pist);
    this.kok = h("div", "cizgi-tuval-kap", {}, this.tuval, this.gozGostergesi, this.sureYazi);
    this.gozlemci = new ResizeObserver(() => { this.boyutla(); this.ciz(); });
    this.gozlemci.observe(this.kok);
  }
  yokEt() { this.gozlemci.disconnect(); }
  sure(t: number | null) { this.sureYazi.textContent = t === null ? "" : `${t.toFixed(1)} sn`; }
  private boyutla() {
    const S = this.S, r = this.kok.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(200, r.width), hgt = Math.max(160, w * ((S.y1 - S.y0) / (S.x1 - S.x0)));
    this.tuval.width = w * dpr; this.tuval.height = hgt * dpr; this.tuval.style.height = `${hgt}px`;
    this.olcek = Math.min(this.tuval.width / (S.x1 - S.x0), this.tuval.height / (S.y1 - S.y0));
    this.ofsX = (this.tuval.width - (S.x1 - S.x0) * this.olcek) / 2; this.ofsY = (this.tuval.height - (S.y1 - S.y0) * this.olcek) / 2;
  }
  private px(x: number, y: number): [number, number] { return [this.ofsX + (x - this.S.x0) * this.olcek, this.tuval.height - this.ofsY - (y - this.S.y0) * this.olcek]; }
  baslangic(): Durum { return calistir(this.pist, [], 0.001).iz[0]; }
  ciz() {
    const c = this.tuval.getContext("2d"); if (!c) return;
    const S = this.S, P = this.pist, olcek = this.olcek, px = this.px.bind(this);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#a87444"; c.fillRect(0, 0, this.tuval.width, this.tuval.height);
    const [mx0, my1] = px(S.x0 + 2, S.y0 + 2), [mx1, my0] = px(S.x1 - 2, S.y1 - 2);
    c.fillStyle = "#f7f5ef"; c.shadowColor = "rgba(0,0,0,.3)"; c.shadowBlur = 14 * (olcek / 4); c.fillRect(mx0, my0, mx1 - mx0, my1 - my0); c.shadowBlur = 0;
    c.strokeStyle = "rgba(0,0,0,.05)"; c.lineWidth = 1;
    for (let x = Math.ceil(S.x0 / 10) * 10; x < S.x1; x += 10) { const [a, b] = px(x, S.y0 + 2), [, d] = px(x, S.y1 - 2); c.beginPath(); c.moveTo(a, b); c.lineTo(a, d); c.stroke(); }
    if (P.koridor) {
      /* müze kat planı: taş duvarlar, ahşap döşemeli koridor, sergi vitrinleri; yerde çizgi yok */
      c.fillStyle = "#8d8172"; c.fillRect(mx0, my0, mx1 - mx0, my1 - my0);
      c.strokeStyle = "#d9c49c"; c.lineWidth = P.koridor * olcek; c.lineCap = "square"; c.lineJoin = "miter";
      c.beginPath(); P.yol.forEach((q, i) => { const [x, y] = px(q[0], q[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
      c.strokeStyle = "rgba(120,90,50,.25)"; c.lineWidth = 1;
      for (let i = 2; i < P.yol.length; i += 3) { const [x, y] = px(P.yol[i][0], P.yol[i][1]); c.beginPath(); c.arc(x, y, olcek * 0.6, 0, Math.PI * 2); c.stroke(); }
      const [bx, by] = px(...P.yol[0]); c.fillStyle = "#2fbf5b"; c.fillRect(bx - 2 * olcek, by - P.koridor * olcek / 2, 1.2 * olcek, P.koridor * olcek);
      const [fx, fy] = px(...P.yol[P.yol.length - 1]);
      c.fillStyle = "#b5473a"; c.fillRect(fx - 3 * olcek, fy - P.koridor * olcek / 2, 3 * olcek, P.koridor * olcek);
      c.fillStyle = "#fff"; c.font = `600 ${Math.max(10, olcek * 3)}px sans-serif`; c.textAlign = "right"; c.fillText("Kongre Salonu", fx - 4 * olcek, fy - P.koridor * olcek / 2 - olcek);
      c.textAlign = "left"; c.fillText("Giriş", bx, by + P.koridor * olcek / 2 + olcek * 4);
    }
    c.strokeStyle = "#141414"; c.lineWidth = P.genislik * olcek; c.lineCap = "butt"; c.lineJoin = "round";
    let top = 0, ciziyor = false; c.beginPath();
    for (let i = 0; i < P.yol.length && !P.koridor; i++) {
      const q = P.yol[i];
      if (i) top += Math.hypot(q[0] - P.yol[i - 1][0], q[1] - P.yol[i - 1][1]);
      const bosta = P.kesikler.some(([a, b]) => top > a && top < b);
      const [x, y] = px(q[0], q[1]);
      if (bosta) { ciziyor = false; continue; }
      if (!ciziyor) { c.moveTo(x, y); ciziyor = true; } else c.lineTo(x, y);
    }
    c.stroke();
    if (!P.koridor) {
    const [bx, by] = px(...P.yol[0]); c.fillStyle = "#2fbf5b"; c.fillRect(bx - 2 * olcek, by - 4 * olcek, 1.2 * olcek, 8 * olcek);
    const [fx, fy] = px(...P.yol[P.yol.length - 1]);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#141414" : "#fff"; c.fillRect(fx - 4 * olcek + i * 2 * olcek, fy - 2 * olcek + j * 2 * olcek, 2 * olcek, 2 * olcek); }
    c.strokeStyle = "#141414"; c.lineWidth = 1; c.strokeRect(fx - 4 * olcek, fy - 2 * olcek, 8 * olcek, 4 * olcek);
    }
    if (this.iz.length > 1) { c.strokeStyle = "rgba(47,128,237,.55)"; c.lineWidth = Math.max(1.5, olcek * 0.5); c.setLineDash([olcek * 1.5, olcek]); c.beginPath(); this.iz.forEach((d, i) => { const [x, y] = px(d.x, d.y); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); c.setLineDash([]); }
    const r = this.robot ?? this.baslangic();
    const [rx, ry] = px(r.x, r.y);
    c.save(); c.translate(rx, ry); c.rotate(-r.a); c.scale(olcek, olcek);
    c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(-7.5, -6.8, 17, 13.6);
    c.fillStyle = "#1d1d22"; c.fillRect(-4.5, -7.6, 7, 2.2); c.fillRect(-4.5, 5.4, 7, 2.2);
    c.fillStyle = "#2f80ed"; yuvarlakDikdortgen(c, -8, -6, 15.5, 12, 2.2); c.fill();
    c.fillStyle = "#1c5fc2"; yuvarlakDikdortgen(c, -6.5, -4.5, 9, 9, 1.4); c.fill();
    c.fillStyle = "#e9eef5"; c.beginPath(); c.arc(-2, 0, 2.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#14532d"; c.fillRect(MBOT.gozOnde - 1.2, -2.4, 2.4, 4.8);
    if (!P.koridor) ([[1, r.gozler[0]], [-1, r.gozler[1]]] as const).forEach(([yan, g]) => {
      c.beginPath(); c.arc(MBOT.gozOnde, (-yan * MBOT.gozAraligi) / 2, 0.75, 0, Math.PI * 2);
      c.fillStyle = g === "siyah" ? "#4cc3ff" : "#25313c"; c.fill(); c.lineWidth = 0.25; c.strokeStyle = "#fff"; c.stroke();
    });
    c.restore();
    if (P.koridor) { this.gozGostergesi.replaceChildren(); return; }
    this.gozGostergesi.replaceChildren(h("span", `goz-nokta goz-nokta--${r.gozler[0]}`), h("span", "", {}, `sol: ${r.gozler[0]}`), h("span", `goz-nokta goz-nokta--${r.gozler[1]}`), h("span", "", {}, `sağ: ${r.gozler[1]}`));
  }
}
