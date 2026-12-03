/* Harita çizimi: bölgenin BolgeHaritasi tanımından küçük (köşe) ve büyük (M) harita. */
import type { Bolge } from "../bolge/bolge";

export interface HaritaDurumu {
  oyuncu: { x: number; z: number; aci: number } | null;
  /** görevin hedefi (varsa) */
  hedef: { x: number; z: number } | null;
}

/** Haritayı tuvale çizer. buyuk: etiketli tam harita; değilse köşe haritası. */
export function haritaCiz(tuval: HTMLCanvasElement, bolge: Bolge, d: HaritaDurumu, buyuk = false) {
  const c = tuval.getContext("2d"); if (!c) return;
  const W = tuval.width, H = tuval.height, h = bolge.harita, S = h.sinir;
  const pay = buyuk ? 24 : 10;
  const olc = Math.min((W - pay * 2) / (S.x1 - S.x0), (H - pay * 2) / (S.z1 - S.z0));
  const ox = W / 2 - ((S.x0 + S.x1) / 2) * olc, oz = H / 2 - ((S.z0 + S.z1) / 2) * olc;
  /* oyunda +z güney, +x doğu: kuzey yukarıda, doğu sağda */
  const X = (x: number) => ox + x * olc, Z = (z: number) => oz + z * olc;
  c.clearRect(0, 0, W, H);
  c.save();
  c.beginPath(); c.roundRect(0, 0, W, H, buyuk ? 22 : 18); c.clip();
  c.fillStyle = buyuk ? "#f6f1e4" : "rgba(20,26,40,.72)"; c.fillRect(0, 0, W, H);
  c.fillStyle = h.zemin; c.globalAlpha = buyuk ? 1 : 0.85;
  c.fillRect(X(S.x0), Z(S.z0), (S.x1 - S.x0) * olc, (S.z1 - S.z0) * olc);
  c.globalAlpha = 1;
  h.ciz(c, X, Z, olc);
  for (const y of h.yerler()) {
    const r = buyuk ? 7 : 4;
    c.fillStyle = y.renk; c.strokeStyle = "#17144a"; c.lineWidth = buyuk ? 2 : 1.2;
    c.beginPath(); c.arc(X(y.konum.x), Z(y.konum.z), r, 0, Math.PI * 2); c.fill(); c.stroke();
    if (buyuk) {
      c.font = "600 13px Lexend, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "top";
      c.lineWidth = 4; c.strokeStyle = "rgba(255,253,248,.92)"; c.strokeText(y.etiket, X(y.konum.x), Z(y.konum.z) + 10);
      c.fillStyle = "#17144a"; c.fillText(y.etiket, X(y.konum.x), Z(y.konum.z) + 10);
    }
  }
  if (d.hedef) {
    const x = X(d.hedef.x), z = Z(d.hedef.z), r = buyuk ? 13 : 8;
    c.strokeStyle = "#ffc531"; c.lineWidth = buyuk ? 4 : 3;
    c.beginPath(); c.arc(x, z, r, 0, Math.PI * 2); c.stroke();
  }
  if (d.oyuncu) {
    c.save(); c.translate(X(d.oyuncu.x), Z(d.oyuncu.z));
    /* aci: +z'den +x'e dönüş */
    c.rotate(-d.oyuncu.aci + Math.PI);
    const k = buyuk ? 1.6 : 1;
    c.fillStyle = buyuk ? "#e3262f" : "#fff"; c.strokeStyle = "#17144a"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, -8 * k); c.lineTo(6 * k, 6 * k); c.lineTo(0, 2.5 * k); c.lineTo(-6 * k, 6 * k); c.closePath(); c.fill(); if (buyuk) c.stroke();
    c.restore();
  }
  /* veri kaynağı notu (OpenStreetMap ve uydu verisi) büyük haritanın köşesinde */
  if (buyuk && h.kaynak) {
    c.font = "500 11px Lexend, system-ui, sans-serif"; c.textAlign = "right"; c.textBaseline = "bottom";
    c.lineWidth = 3; c.strokeStyle = "rgba(255,253,248,.9)"; c.strokeText(h.kaynak, W - 10, H - 8);
    c.fillStyle = "#3a3550"; c.fillText(h.kaynak, W - 10, H - 8);
  }
  c.restore();
}
