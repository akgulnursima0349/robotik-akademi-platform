/* Balıklı Kaplıca: Kangal'ın güneydoğusunda, 35 °C sıcak su ve içinde yaşayan küçük balıklar (gerçek arazi 1 × 1 km, oyunda 400 m).
   Havuzlar ve yapılar OpenStreetMap'ten. Açık havuzun kıyısında sıcaklık panosu ve görevli Mustafa Bey'in masası. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

/** açık havuzun ortası ve sıcaklık panosu */
export const ACIK_HAVUZ: [number, number] = [2.5, 14.5];
export const SICAKLIK_PANOSU: [number, number] = [7.6, 6.2];

export const KAPLICA: Yerlesim = {
  ad: "kaplica",
  baslik: "Balıklı Kaplıca · Kangal",
  veri: "kaplica",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.6, pozlama: 1.05 },
  sinir: { x0: -150, x1: 150, z0: -150, z1: 150 },
  acilis: { merkez: [12, 2], bak: ACIK_HAVUZ, yukseklik: 6, yaricap: 16 },
  girisler: {
    varis: { konum: [-17, -6], bakis: 1.06 },
    "masa-onu": { konum: [12.6, 7.2], bakis: 0.39 },
    "pano-onu": { konum: [9.8, 3.6], bakis: -0.9 }
  },
  yerler: {
    kaplici: [10.4, 9.4],
    masa: [13.6, 9.6],
    havuz: ACIK_HAVUZ,
    pano: SICAKLIK_PANOSU,
    donus: [-21, -10],
    giris: [-17, -6]
  },
  etkilesimler: [
    { ad: "kaplici", yer: "kaplici", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "pano", yer: "pano", yaricap: 3.5 },
    { ad: "donus", yer: "donus", yaricap: 4 }
  ],
  haritaYerleri: [
    { yer: "havuz", etiket: "Açık havuz", renk: "#2bb5b0" },
    { yer: "pano", etiket: "Sıcaklık panosu", renk: "#ff8a3a" },
    { yer: "donus", etiket: "Sivas minibüsü", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: [9, 8], r: 8, gecis: 4 }, { konum: [-19, -8], r: 6, gecis: 4 }],
  yollar: [{ ad: "kaplica-yolu", yari: 1.6, noktalar: [[-21, -10], [-16, -4], [-6, 2], [4, 5], [10, 6]] }],
  engeller: [{ konum: [-12, -26], r: 7 }, { konum: [-7, 7], r: 4 }, { konum: [7, -24], r: 8 }, { konum: [7, 18], r: 5 }, { konum: [23, -1], r: 5 }],
  binalar: { kat: [1, 2], katYuksekligi: 3, renkler: ["#f0e6d4", "#e3d6bf", "#e8dfcf"], bosluk: [{ konum: [9, 7], r: 13 }] },
  nesneler: [
    { model: "sra/masa", konum: [13.6, 9.6], boy: 0.8, aci: -0.6, engel: 0.8 },
    { ad: "minibus", model: "sra/minibus", konum: [-24, -13], boy: 2.25, aci: 0.6, engel: 2.2 },
    { model: "sra/tabela", konum: [-14, -3], boy: 1.8, aci: 0.6, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "kaplica-sogut", modeller: ["sogut", "kavak"], siniflar: [ORTU.agac, ORTU.sulak, ORTU.cayir, ORTU.yapi], su: [3, 20], siklik: 0.7, boy: [6, 10], engel: 0.5 },
    { ad: "kaplica-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 2.5, boy: [0.35, 0.6], golge: false, yakin: 25, su: [1.5, Infinity] },
    { ad: "kaplica-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali, ORTU.ciplak], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 70, su: [2, Infinity] }
  ],
  bosYerler: { kaplici: 5, masa: 4, havuz: 8, pano: 4, donus: 7, giris: 5 },
  kisiler: [{ ad: "kaplici", model: "kaplici", konum: [10.4, 9.4], aci: -2.2 }]
};
