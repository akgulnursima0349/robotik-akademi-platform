/* Hafik Gölü: Hafik'in kuzeybatısındaki karstik göl (gerçek arazi: 2×2 km, oyunda 480 m).
   Güney kıyıda balıkçının iskelesi ve masası; kuzeybatı kıyısında Pılır Höyük, karşısında manzara dürbünü;
   gölün güneybatısındaki tepede Divriği kapısı (2. perde gelene kadar). Göl ve höyük OpenStreetMap'ten. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

const ISKELE: [number, number] = [0, 63];
const KAPI: [number, number] = [-150, 128];

export const HAFIK: Yerlesim = {
  ad: "hafik",
  baslik: "Hafik Gölü · Hafik",
  veri: "hafik",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -200, x1: 170, z0: -190, z1: 175 },
  acilis: { merkez: [20, 100], bak: [-20, 20], yukseklik: 7, yaricap: 18 },
  girisler: {
    varis: { konum: [62, 112], bakis: -2.3 },
    "masa-onu": { konum: [13.6, 72.3], bakis: Math.PI },
    kapi: { konum: [-142, 120], bakis: 0.8 },
    durbun: { konum: [-60, -80.5], bakis: 1.5 }
  },
  yerler: {
    balikci: [6, 66.5],
    masa: [13, 70],
    iskele: ISKELE,
    fener: [2.6, 62.5],
    hoyuk: [-30, -77],
    durbun: [-58, -82],
    kapi: KAPI,
    geri: [70, 120]
  },
  etkilesimler: [
    { ad: "balikci", yer: "balikci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "durbun", yer: "durbun", yaricap: 3 },
    { ad: "kapi", yer: "kapi", yaricap: 7.5 }
  ],
  haritaYerleri: [
    { yer: "iskele", etiket: "İskele", renk: "#ff8a3a" },
    { yer: "hoyuk", etiket: "Pılır Höyük", renk: "#c9a77c" },
    { yer: "durbun", etiket: "Dürbün", renk: "#6aa0d8" },
    { yer: "kapi", etiket: "Divriği kapısı", renk: "#c9a77c" }
  ],
  duzlukler: [{ konum: [9, 69], r: 6, gecis: 4 }, { konum: KAPI, r: 9, gecis: 7 }, { konum: [-58, -82], r: 3 }],
  yollar: [
    { ad: "iskele-yolu", yari: 1.4, noktalar: [[80, 125], [62, 112], [40, 96], [22, 80], [9, 70]] },
    { ad: "kapi-yolu", yari: 1.2, noktalar: [[9, 70], [-20, 88], [-60, 100], [-100, 112], [-142, 124]] }
  ],
  nesneler: [
    { ad: "ahsap-iskele", model: "sra/ahsap-iskele", konum: ISKELE, boy: 3.25, aci: 0, yukari: -1.9 },
    { ad: "iskele-feneri", model: "sra/fener-diregi", konum: [2.6, 62.5], boy: 3.2, aci: -1.2, engel: 0.3 },
    { model: "sra/masa", konum: [13, 70], boy: 0.8, aci: 0.3, engel: 0.8 },
    { model: "sra/kayik", konum: [-7, 62.5], boy: 0.7, aci: 0.5, engel: 1.2 },
    { ad: "durbun", model: "sra/durbun", konum: [-58, -82], boy: 1.5, aci: 1.6, engel: 0.3 },
    { model: "sra/tabela", konum: [60, 108], boy: 1.8, aci: -0.7, engel: 0.3 },
    /* Pılır Höyük canlandırması (dürbün sahnesi) ve göldeki kayıklar (akşam): gizli başlar */
    { ad: "gol-evi-1", model: "sra/gol-evi", konum: [-34, -80], boy: 5, aci: 0.3, gizli: true },
    { ad: "gol-evi-2", model: "sra/gol-evi", konum: [-26.5, -74.5], boy: 4.6, aci: 1.2, gizli: true },
    { ad: "gol-evi-3", model: "sra/gol-evi", konum: [-31.5, -70], boy: 4.8, aci: 2.4, gizli: true },
    { ad: "kayik-1", model: "sra/kayik", konum: [-40, -20], boy: 0.7, aci: 0.6, gizli: true },
    { ad: "kayik-2", model: "sra/kayik", konum: [35, -25], boy: 0.7, aci: -0.7, gizli: true },
    { model: "kapi", konum: KAPI, boy: 16, aci: 0.6, yukari: -0.3, engel: 0 }
  ],
  isiklar: [],
  bitkiler: [
    /* gölün çevresi geniş sazlık; kıyıda söğüt, bozkırda çalı */
    { ad: "hafik-kamis", modeller: ["kamis"], su: [0.2, 3.2], siklik: 9, boy: [1.3, 2], golge: false, yakin: 70 },
    { ad: "hafik-sogut", modeller: ["sogut", "kavak"], siniflar: [ORTU.agac, ORTU.sulak, ORTU.yapi], su: [2, 10], siklik: 0.8, boy: [6, 10], engel: 0.5 },
    { ad: "hafik-kavak", modeller: ["kavak"], siniflar: [ORTU.agac, ORTU.yapi], su: [6, Infinity], siklik: 2, boy: [11, 15], engel: 0.4 },
    { ad: "hafik-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 3, boy: [0.35, 0.6], golge: false, yakin: 25, su: [1.5, Infinity] },
    { ad: "hafik-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 70, su: [2, Infinity] },
    { ad: "hafik-kaya", modeller: ["nature_pack/Rock_1", "nature_pack/Rock_2"], enAzEgim: 0.3, siklik: 0.2, boy: [0.4, 1.2], engel: 0.4, yakin: 40, su: [2, Infinity] }
  ],
  bosYerler: { balikci: 5, masa: 4, iskele: 6, durbun: 4, kapi: 10, geri: 4 },
  kisiler: [{ ad: "balikci", model: "balikci", konum: [6, 66.5], aci: -2.6 }],
  surular: [{ model: "koyun", merkez: [100, 40], yaricap: 10, adet: 7 }]
};
