/* Divriği: Ulu Camii ve Darüşşifası (1228–1229) gerçek yerinde, kalenin batı eteğinde (gerçek arazi 1 × 1 km, oyunda 400 m).
   Sokaklar ve bina izleri OpenStreetMap'ten. Yapının uzun ekseni kuzey-kuzeydoğuya bakar; kuzey taç kapısı kuzeyde,
   batı taç kapısı (ikindi gölgesi) batı cephesinde. Pano batı kapısının önünde. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

/** caminin kuzey cephesinin ortası (modelin kökü) ve ön yüzünün açısı */
export const CAMI: [number, number] = [19.8, -21.2];
export const CAMI_ACI = 2.653;
/** batı taç kapısı ve batıya doğru birim yön */
export const BATI_KAPI: [number, number] = [8.3, -19.0];
export const BATI: [number, number] = [-0.883, -0.469];
const onunde = (d: number, yan = 0): [number, number] => [BATI_KAPI[0] + BATI[0] * d + 0.469 * yan, BATI_KAPI[1] + BATI[1] * d - 0.883 * yan];

export const DIVRIGI_BOLGESI: Yerlesim = {
  ad: "divrigi",
  baslik: "Divriği · Ulu Camii ve Darüşşifası",
  veri: "divrigi",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -110, x1: 110, z0: -120, z1: 110 },
  acilis: { merkez: onunde(14, 4), bak: BATI_KAPI, yukseklik: 6, yaricap: 18 },
  girisler: {
    varis: { konum: onunde(18, 8), bakis: 1.0 },
    "masa-onu": { konum: onunde(8.5, 6.5), bakis: 0.6 },
    "pano-onu": { konum: onunde(6, 1), bakis: 1.1 },
    durak: { konum: onunde(20, 13), bakis: 2.98 }
  },
  yerler: {
    mihmandar: onunde(5.5, 4),
    masa: onunde(6.5, 7),
    pano: onunde(4, 0),
    golge: onunde(2.6, -3),
    cami: CAMI,
    giris: onunde(18, 8),
    durak: onunde(21, 16)
  },
  etkilesimler: [
    { ad: "mihmandar", yer: "mihmandar", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "pano", yer: "pano", yaricap: 3.5 },
    { ad: "golge", yer: "golge", yaricap: 3 },
    { ad: "durak", yer: "durak", yaricap: 4 }
  ],
  haritaYerleri: [
    { yer: "cami", etiket: "Ulu Camii ve Darüşşifası", renk: "#c9a77c" },
    { yer: "pano", etiket: "Batı kapısı", renk: "#ff8a3a" }
  ],
  duzlukler: [{ konum: [12, -8], r: 30, gecis: 10 }, { konum: onunde(8, 3), r: 10, gecis: 5 }],
  yollar: [
    { ad: "cami-onu", yari: 3, noktalar: [onunde(22, 10), onunde(10, 4), onunde(5, 0), onunde(5, -14)] }
  ],
  engeller: [0, 6, 12, 18, 24, 30, 36].flatMap((d) => [-5, 0, 5].map((y) => ({ konum: [CAMI[0] + Math.sin(CAMI_ACI) * -d + 0.883 * y, CAMI[1] + Math.cos(CAMI_ACI) * -d + 0.469 * y] as [number, number], r: 4.2 }))),
  binalar: { kat: [1, 3], katYuksekligi: 2.7, renkler: ["#e3d6bf", "#d8c4a4", "#cfc1ab", "#e8dfcf", "#c9b18f", "#b9a58a", "#f0e6d4"], bosluk: [{ konum: [12, -8], r: 34 }, { konum: onunde(10, 4), r: 14 }] },
  nesneler: [
    { ad: "ulu-camii", model: "sra/ulu-camii", konum: CAMI, boy: 14.5, aci: CAMI_ACI, engel: 0 },
    { model: "sra/masa", konum: onunde(6.5, 7), boy: 0.8, aci: 1.6, engel: 0.8 },
    { ad: "sivas-minibus", model: "sra/minibus", konum: onunde(23, 18), boy: 2.25, aci: 0.4, engel: 2.2 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "divrigi-agac", modeller: ["kavak", "sogut"], siniflar: [ORTU.agac, ORTU.tarla], siklik: 0.8, boy: [7, 11], engel: 0.4 },
    { ad: "divrigi-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 1.4, boy: [0.3, 0.5], golge: false, yakin: 20 }
  ],
  bosYerler: { durak: 7, mihmandar: 5, masa: 4, pano: 5, golge: 4, cami: 26, giris: 6 },
  kisiler: [
    { ad: "mihmandar", model: "mihmandar", konum: onunde(5.5, 4), aci: -2.0 }
  ]
};
