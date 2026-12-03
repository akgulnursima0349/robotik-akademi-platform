/* Bitki örtüsü: ağaç, çalı, kaya ve otlar arazi örtüsü verisine göre tohumla dağıtılır. Aynı tohum her zaman aynı ormanı üretir. */
import { rastgele, type AraziVerisi } from "./arazi";

export interface BitkiKurali {
  /** kuralın adı (tohum buna bağlı) */
  ad: string;
  /** yerleşecek modeller: "nature_pack/Bush_1" gibi dosya ya da "kavak", "sogut" gibi kodla üretilen ağaç */
  modeller: string[];
  /** hangi örtü sınıflarında (boşsa hepsinde) */
  siniflar?: number[];
  /** 100 m² başına adet (yoğunluk 1'de) */
  siklik: number;
  /** boy aralığı (metre) */
  boy: [number, number];
  /** suya uzaklık aralığı (metre; üst sınır Infinity olabilir); kıyı bitkileri için */
  su?: [number, number];
  /** en fazla eğim */
  egim?: number;
  /** en az eğim (kayalar dik yamaçta) */
  enAzEgim?: number;
  /** çarpışma yarıçapı (0: üstünden geçilir) */
  engel?: number;
  golge?: boolean;
  /** yalnız dolaşılan alanın bu kadar yakınında (küçük bitkiler uzakta görünmez, boşuna çizilmez) */
  yakin?: number;
  /** yalnız adlı yolun kenarında, verilen uzaklık aralığında (köy yollarındaki kavak sıraları) */
  yol?: { ad: string; uzaklik: [number, number] };
}
export interface BitkiYeri { model: string; x: number; y: number; z: number; aci: number; boy: number; ton: number }
export interface BosAlan { x: number; z: number; r: number }

/** kuralı uygular; `yolUzakligi` yollarda ağaç bitmesin diye */
export function bitkiDagit(a: AraziVerisi, k: BitkiKurali, yogunluk: number, bos: BosAlan[], yolUzakligi: (x: number, z: number) => number, alan: { x0: number; x1: number; z0: number; z1: number }, adliYol?: (ad: string, x: number, z: number) => number): BitkiYeri[] {
  const sonuc: BitkiYeri[] = [];
  let tohum = 0; for (const c of k.ad) tohum = (tohum * 31 + c.charCodeAt(0)) >>> 0;
  const r = rastgele(tohum + 1);
  /* titreşimli ızgara: her hücreye bir aday; hücre boyu sıklıktan */
  const s = k.siklik * yogunluk;
  if (s <= 0) return sonuc;
  const hucre = Math.sqrt(100 / s);
  for (let z = alan.z0; z < alan.z1; z += hucre) for (let x = alan.x0; x < alan.x1; x += hucre) {
    const px = x + r() * hucre, pz = z + r() * hucre, aci = r() * Math.PI * 2, b = r(), mi = r(), ton = r();
    if (!a.icinde(px, pz, 1)) continue;
    if (k.siniflar && !k.siniflar.includes(a.ortuSinifi(px, pz))) continue;
    const su = a.suUzakligi(px, pz);
    if (k.su ? su < k.su[0] || su > k.su[1] : su < 1.5) continue;
    const e = a.egim(px, pz);
    if (k.egim !== undefined && e > k.egim) continue;
    if (k.enAzEgim !== undefined && e < k.enAzEgim) continue;
    if (yolUzakligi(px, pz) < (k.engel ? 3 : 1.6)) continue;
    if (k.yol && adliYol) { const d = adliYol(k.yol.ad, px, pz); if (d < k.yol.uzaklik[0] || d > k.yol.uzaklik[1]) continue; }
    if (bos.some((o) => (o.x - px) ** 2 + (o.z - pz) ** 2 < o.r * o.r)) continue;
    sonuc.push({ model: k.modeller[Math.floor(mi * k.modeller.length)], x: px, y: a.yukseklik(px, pz), z: pz, aci, boy: k.boy[0] + b * (k.boy[1] - k.boy[0]), ton });
  }
  return sonuc;
}
