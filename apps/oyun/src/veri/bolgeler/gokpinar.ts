/* Gökpınar Gölü: Gürün'ün güneyinde, dipten kaynayan karstik göl (gerçek arazi 1 × 1 km, oyunda 400 m).
   Göl OpenStreetMap'ten. Kuzey kıyısında alabalık havuzu, havuzun yanında seviye lambası ve Mehmet Amca'nın masası;
   batıda Sivas minibüsünün durağı. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

/** alabalık havuzu (dikdörtgen beton havuz) ve seviye lambasının direği */
export const HAVUZ: [number, number] = [-24, 27];
export const SEVIYE_DIREK: [number, number] = [-19.6, 24.6];

export const GOKPINAR: Yerlesim = {
  ad: "gokpinar",
  baslik: "Gökpınar Gölü · Gürün",
  veri: "gokpinar",
  mevsim: "sonbahar",
  soguk: false,
  suRengi: 0x1fb5c4,
  isik: { parlama: 0.6, pozlama: 1.05 },
  sinir: { x0: -150, x1: 150, z0: -150, z1: 150 },
  acilis: { merkez: [-20, 30], bak: [5, 0], yukseklik: 7, yaricap: 20 },
  girisler: {
    varis: { konum: [-42, 36], bakis: 2.03 },
    "masa-onu": { konum: [-15.6, 29.4], bakis: 0.72 },
    "havuz-onu": { konum: [-17.5, 22.5], bakis: -0.79 }
  },
  yerler: {
    alabalikci: [-16.2, 26.6],
    masa: [-14.2, 31],
    havuz: HAVUZ,
    seviye: SEVIYE_DIREK,
    kaynak: [8, 2],
    donus: [-46, 38],
    giris: [-42, 36]
  },
  etkilesimler: [
    { ad: "alabalikci", yer: "alabalikci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "seviye", yer: "seviye", yaricap: 3.5 },
    { ad: "donus", yer: "donus", yaricap: 4 }
  ],
  haritaYerleri: [
    { yer: "kaynak", etiket: "Gökpınar Gölü", renk: "#2bb5b0" },
    { yer: "havuz", etiket: "Alabalık havuzu", renk: "#ff8a3a" },
    { yer: "donus", etiket: "Sivas minibüsü", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: [-21, 28], r: 10, gecis: 5 }, { konum: [-44, 37], r: 6, gecis: 4 }],
  yollar: [{ ad: "kiyi-yolu", yari: 1.6, noktalar: [[-46, 38], [-36, 34], [-26, 32], [-16, 29], [-8, 24]] }],
  nesneler: [
    { model: "sra/masa", konum: [-14.2, 31], boy: 0.8, aci: 0.4, engel: 0.8 },
    { ad: "minibus", model: "sra/minibus", konum: [-49, 40], boy: 2.25, aci: 0.9, engel: 2.2 },
    { model: "sra/tabela", konum: [-40, 33], boy: 1.8, aci: 0.6, engel: 0.3 },
    { model: "sra/bekci-kulubesi", konum: [-30, 34], boy: 3, aci: 0.4, engel: 2.2 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "gokpinar-kamis", modeller: ["kamis"], su: [0.2, 2.4], siklik: 5, boy: [1.2, 1.9], golge: false, yakin: 60 },
    { ad: "gokpinar-sogut", modeller: ["sogut", "kavak"], siniflar: [ORTU.agac, ORTU.sulak, ORTU.cayir], su: [2.5, 14], siklik: 0.9, boy: [6, 10], engel: 0.5 },
    { ad: "gokpinar-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 2.5, boy: [0.35, 0.6], golge: false, yakin: 25, su: [1.5, Infinity] },
    { ad: "gokpinar-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali, ORTU.ciplak], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 70, su: [2, Infinity] },
    { ad: "gokpinar-kaya", modeller: ["nature_pack/Rock_1", "nature_pack/Rock_2"], enAzEgim: 0.3, siklik: 0.3, boy: [0.5, 1.4], engel: 0.4, yakin: 50, su: [2, Infinity] }
  ],
  bosYerler: { alabalikci: 5, masa: 4, havuz: 9, seviye: 4, donus: 7, giris: 5 },
  kisiler: [{ ad: "alabalikci", model: "balikci", konum: [-16.2, 26.6], aci: -2.4 }]
};
