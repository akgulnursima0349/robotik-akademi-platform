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

  /** masadaki pisti değiştirir (birkaç tünelli görevler) */
  degistir(p: Pist) { this.pist = p; this.S = sinirlar(p); this.robot = null; this.iz = []; this.boyutla(); this.ciz(); }
  /** pistin üstündeki küçük etiket (ör. "Tünel 2/3") */
  baslik = "";
  constructor(public pist: Pist) {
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
      /* çizgisiz koridor: müze kat planı, kar labirenti ya da maden tüneli */
      const tema = P.tema ?? "muze";
      const RENK = { muze: ["#8d8172", "#d9c49c"], kar: ["#eef3f8", "#b9c9d8"], tunel: ["#3b3430", "#8a7563"] }[tema];
      c.fillStyle = RENK[0]; c.fillRect(mx0, my0, mx1 - mx0, my1 - my0);
      if (tema === "kar") { c.fillStyle = "rgba(160,180,200,.35)"; for (let i = 0; i < 60; i++) { const x = mx0 + ((i * 97) % 100) / 100 * (mx1 - mx0), y = my0 + ((i * 61) % 100) / 100 * (my1 - my0); c.beginPath(); c.arc(x, y, olcek * 1.2, 0, Math.PI * 2); c.fill(); } }
      c.strokeStyle = RENK[1]; c.lineWidth = P.koridor * olcek; c.lineCap = "butt"; c.lineJoin = "miter";
      c.beginPath(); P.yol.forEach((q, i) => { const [x, y] = px(q[0], q[1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
      if (tema === "muze") { c.strokeStyle = "rgba(120,90,50,.25)"; c.lineWidth = 1; for (let i = 2; i < P.yol.length; i += 3) { const [x, y] = px(P.yol[i][0], P.yol[i][1]); c.beginPath(); c.arc(x, y, olcek * 0.6, 0, Math.PI * 2); c.stroke(); } }
      if (tema === "tunel") {
        /* ahşap destekler (her 20 cm) ve raylar */
        let top = 0;
        for (let i = 1; i < P.yol.length; i++) {
          const [ax, ay] = P.yol[i - 1], [bx, by] = P.yol[i], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
          for (let d = (20 - (top % 20)) % 20; d < L; d += 20) {
            const qx = ax + ux * d, qy = ay + uy * d, k = P.koridor / 2;
            const [x1, y1] = px(qx - uy * k, qy + ux * k), [x2, y2] = px(qx + uy * k, qy - ux * k);
            c.strokeStyle = "#6b4a2b"; c.lineWidth = olcek * 1.6; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
          }
          top += L;
        }
      }
      const yon = (i: number, j: number) => { const [ax, ay] = P.yol[i], [bx, by] = P.yol[j], L = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / L, (by - ay) / L]; };
      /* başlangıç çizgisi ve sondaki varış ya da göçük, koridora dik */
      const dik = (q: [number, number], [ux, uy]: number[], kal: number, renk: string) => {
        const k = P.koridor! / 2;
        c.fillStyle = renk; c.beginPath();
        const kose = [[-k, 0], [k, 0], [k, kal], [-k, kal]].map(([yan, ileri]) => px(q[0] - uy * yan + ux * ileri, q[1] + ux * yan + uy * ileri));
        kose.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
      };
      const u0 = yon(0, 1), n = P.yol.length, u1 = yon(n - 2, n - 1), son = P.yol[n - 1] as [number, number];
      dik(P.yol[0] as [number, number], u0, -1.2, "#2fbf5b");
      if (P.hedefDur) {
        /* göçük: koridorun sonunu kapatan taşlar */
        dik(son, u1, 12, "#5a4c42");
        for (let i = 0; i < 9; i++) { const yan = -P.koridor / 2 + 2 + (i * (P.koridor - 4)) / 8, ileri = 1 + (i % 3) * 3; const [x, y] = px(son[0] - u1[1] * yan + u1[0] * ileri, son[1] + u1[0] * yan + u1[1] * ileri); c.fillStyle = i % 2 ? "#7b6a5c" : "#94806e"; c.beginPath(); c.arc(x, y, olcek * (2.2 + (i % 3) * 0.6), 0, Math.PI * 2); c.fill(); }
      } else dik(son, u1, -3, tema === "kar" ? "#2f80ed" : "#b5473a");
      const et = P.etiketler ?? { bas: "Giriş", son: "Varış" };
      c.fillStyle = tema === "kar" ? "#22313f" : "#fff"; c.font = `600 ${Math.max(10, olcek * 3)}px sans-serif`;
      const [sx, sy] = px(son[0] - u1[0] * 6, son[1] - u1[1] * 6); c.textAlign = "center"; c.fillText(et.son, sx, sy - (P.koridor / 2 + 2) * olcek);
      const [bx, by] = px(...P.yol[0]); c.textAlign = "left"; c.fillText(et.bas, bx, by + (P.koridor / 2 + 4) * olcek);
      if (this.baslik) { c.textAlign = "left"; c.fillStyle = tema === "kar" ? "#22313f" : "#fff"; c.fillText(this.baslik, mx0 + olcek * 3, my0 + olcek * 5); }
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
    if (P.hedefDur && r.uzaklik !== undefined) {
      const ox = r.x + Math.cos(r.a) * MBOT.gozOnde, oy = r.y + Math.sin(r.a) * MBOT.gozOnde;
      const [ax, ay] = px(ox, oy), [bx, by] = px(ox + Math.cos(r.a) * r.uzaklik, oy + Math.sin(r.a) * r.uzaklik);
      c.strokeStyle = "rgba(255,210,90,.8)"; c.lineWidth = Math.max(1.5, olcek * 0.5); c.setLineDash([olcek * 1.2, olcek * 1.2]); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#ffe08a"; c.font = `700 ${Math.max(10, olcek * 3)}px sans-serif`; c.textAlign = "center"; c.fillText(`${Math.round(r.uzaklik)} cm`, (ax + bx) / 2, (ay + by) / 2 - olcek * 3);
    }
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
