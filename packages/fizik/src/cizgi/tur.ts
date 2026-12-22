/* Çizgi izleyen turunun gerçek fizikteki (Rapier) karşılığı.
   robot-motoru'daki turKos ile aynı girdiler (pist, beyin, süre sınırı, tohum, bekleme) ve aynı sonuç biçimi (CizgiSonucu):
   öğrencinin kodu ve görevlerin ölçütleri değişmez. Farklar fizikten gelir: kalkışta ve virajda lastik kayar, gövde savrulur,
   motorlar yükte yavaşlar. Sensörler pistin çizgisine robotun gerçek duruşundan bakar.
   Koordinatlar: pist mm (x, y sola); fizikte x, -z. Fizik adımı 2,5 ms, dongu() her 10 ms. */
import {
  CIKMA_SURESI, DONGU_ARALIGI, FIZIK_ADIMI, SIROLINE, sensorOkumasi, sensorYani, YOLDAN_UZAK, rastgele,
  type CizgiBeyni, type CizgiDurum, type CizgiKaresi, type CizgiSonucu, type Pist
} from "@sra/robot-motoru";
import { Dunya, MALZEME, type Rapier } from "../fizik";
import { dondur } from "../robotlar/kenshin";
import { SiroLineFizik, SIROLINE_FIZIK } from "./siroline";

const KONTROL_ORANI = Math.round(DONGU_ARALIGI / FIZIK_ADIMI);

/** Pist zemini ve başlangıçtaki SiroLine ile dünya */
export function cizgiDunyasi(R: Rapier, pist: Pist) {
  const d = new Dunya(R, { adim: FIZIK_ADIMI, cozucuYinelemesi: 8 });
  const z = d.sabit();
  const { x0, y0, x1, y1 } = pist.sinir;
  const cx = (x0 + x1) / 2000, cz = -(y0 + y1) / 2000, yx = (x1 - x0) / 2000 + 1, yz = (y1 - y0) / 2000 + 1;
  d.kutu(z, { x: yx, y: 0.01, z: yz }, { ...MALZEME.zemin, surtunme: 1.0 }, undefined, { x: cx, y: -0.01, z: cz });
  const b = pist.baslangic();
  const robot = new SiroLineFizik(d, { x: b.x / 1000, z: -b.y / 1000 }, b.yon);
  /* oturma: robot zemine yerleşsin */
  for (let i = 0; i < 40; i++) d.ilerle();
  d.adimNo = 0; d.kayit.length = 0;
  return { d, robot };
}

/** Senkron tur (Rapier önceden başlatılmış olmalı) */
export function fizikliTurKos(R: Rapier, pist: Pist, beyin: CizgiBeyni, sureSiniri: number, tohum = 7, bekleme = 0): CizgiSonucu {
  const { d, robot: r } = cizgiDunyasi(R, pist);
  try { return tur(d, r, pist, beyin, sureSiniri, tohum, bekleme); }
  finally { d.yokEt(); }
}

function tur(d: Dunya, r: SiroLineFizik, pist: Pist, beyin: CizgiBeyni, sureSiniri: number, tohum: number, bekleme: number): CizgiSonucu {
  const gurultu = rastgele(tohum);
  const n = pist.yol.length;
  let iz = 0, gidilen = 0, cizgisiz = 0, pwm: [number, number] = [0, 0], sonKonum = 0;
  const kareler: CizgiKaresi[] = [];
  const dunyadan = (x: number, z: number): [number, number] => [x * 1000, -z * 1000];
  const sensorNoktasi = (i: number): [number, number] => {
    const p = r.konum, v = dondur(r.donme, { x: SIROLINE.sensorOnde / 1000, y: 0, z: -sensorYani(i) / 1000 });
    return dunyadan(p.x + v.x, p.z + v.z);
  };
  const sensorler = () => Array.from({ length: SIROLINE.sensorSayisi }, (_, i) => { const [x, y] = sensorNoktasi(i); return sensorOkumasi(pist.uzaklik(x, y), pist.zemin, (gurultu() - 0.5) * 30); });
  const pay = (s: number[]) => (pist.zemin === "beyaz" ? s : s.map((v) => 1000 - v));
  const konum = (ham: number[]) => {
    const s = pay(ham); let top = 0, agir = 0;
    s.forEach((v, i) => { if (v > 200) { top += v; agir += v * i; } });
    if (top < 300) return sonKonum < 0 ? -100 : 100;
    sonKonum = Math.round(((agir / top) - 3.5) / 3.5 * 100);
    return sonKonum;
  };
  const R0 = SIROLINE_FIZIK.tekerYaricap * 1000;
  /* yön kesintisiz tutulur (düzlem motorundaki gibi ±π'de sıçramaz): oynatmada ara değer düzgün kalır */
  let yon = r.yon;
  const yonGuncelle = () => { const y = r.yon; yon += Math.atan2(Math.sin(y - yon), Math.cos(y - yon)); return yon; };
  const kare = (t: number, s: number[]) => {
    const p = r.konum, q = r.donme, [x, y] = dunyadan(p.x, p.z), [sx, sy] = (() => { const a = sensorNoktasi(3), b = sensorNoktasi(4); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; })();
    kareler.push({
      t: +t.toFixed(3), x, y, yon: yonGuncelle(), sol: pwm[0], sag: pwm[1], sensor: s,
      solTeker: r.tekerAcisi[0] * R0, sagTeker: r.tekerAcisi[1] * R0,
      ilerleme: Math.max(0, Math.min(1, gidilen / n)), sapma: +Math.max(-250, Math.min(250, pist.isaretliUzaklik(sx, sy))).toFixed(1),
      poz: { y: p.y, q: [q.x, q.y, q.z, q.w] }, kayma: [+r.kayma(0).toFixed(2), +r.kayma(1).toFixed(2)]
    });
  };
  const bitir = (durum: CizgiDurum, t: number, hata?: string): CizgiSonucu => ({
    durum, sure: +Math.max(0, t - bekleme).toFixed(2), ilerleme: Math.max(0, Math.min(1, gidilen / n)), kareler, hata, baslangic: bekleme,
    ortSapma: +(kareler.reduce((a, k) => a + Math.abs(k.sapma), 0) / kareler.length).toFixed(1)
  });
  for (let tik = 0; ; tik++) {
    const t = tik * DONGU_ARALIGI;
    const s = sensorler();
    kare(t, s);
    if (gidilen >= n) return bitir("bitti", t);
    if (t >= sureSiniri + bekleme) return bitir("sure", t);
    if (t < bekleme) { pwm = [0, 0]; r.surus(0, 0); for (let k = 0; k < KONTROL_ORANI; k++) d.ilerle(); continue; }
    cizgisiz = pay(s).every((v) => v < 300) ? cizgisiz + DONGU_ARALIGI : 0;
    const p = r.konum, [x, y] = dunyadan(p.x, p.z), { x0, y0, x1, y1 } = pist.sinir;
    if (cizgisiz > CIKMA_SURESI || pist.uzaklik(x, y) > YOLDAN_UZAK || x < x0 || x > x1 || y < y0 || y > y1) return bitir("cikti", t);
    try {
      const c = beyin({ sensorler: s, konum: konum(s), sure: Math.round(t * 1000) });
      pwm = [Number(c[0]) || 0, Number(c[1]) || 0];
    } catch (e) { return bitir("hata", t, e instanceof Error ? e.message : String(e)); }
    r.surus(Math.max(-255, Math.min(255, pwm[0])) / 255, Math.max(-255, Math.min(255, pwm[1])) / 255);
    for (let k = 0; k < KONTROL_ORANI; k++) d.ilerle();
    const q = r.konum, [qx, qy] = dunyadan(q.x, q.z);
    const yeni = pist.izdusum(qx, qy, iz);
    let fark = yeni - iz; if (fark > n / 2) fark -= n; if (fark < -n / 2) fark += n;
    gidilen += fark; iz = yeni;
  }
}
