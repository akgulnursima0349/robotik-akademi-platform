/* Mısmılırmak çayı ve su değirmeni: Sivas merkezinin güneydoğusu, çay Eğri Köprü'nün yanında Kızılırmak'a dökülür
   (gerçek arazi 1×1 km, oyunda 400 m). Çayın yatağı OpenStreetMap'ten. Değirmen temsilîdir: Sivas'ın köylerinde hâlâ
   böyle çalışan su değirmenleri var. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

const DEGIRMEN: [number, number] = [-38.5, 9];

export const DEGIRMEN_BOLGESI: Yerlesim = {
  ad: "degirmen",
  baslik: "Değirmen · Mısmılırmak",
  veri: "degirmen",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -110, x1: 70, z0: -80, z1: 90 },
  acilis: { merkez: [-30, 20], bak: [-38, 8], yukseklik: 6, yaricap: 16 },
  girisler: {
    varis: { konum: [-10, 52], bakis: -2.6 },
    "masa-onu": { konum: [-47, 12], bakis: -1.2 },
    kanal: { konum: [-36.5, 1.5], bakis: 0.8 },
    "sehir-yolu": { konum: [30, 70], bakis: 2.4 }
  },
  yerler: {
    degirmen: DEGIRMEN,
    degirmenci: [-43.5, 5],
    masa: [-46, 9.5],
    kanal: [-35, 2],
    cuval: [-44, 15],
    "sehir-yolu": [34, 76],
    giris: [-10, 55],
    manzara: [-20, 30]
  },
  etkilesimler: [
    { ad: "degirmenci", yer: "degirmenci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "kanal", yer: "kanal", yaricap: 4 },
    { ad: "cuval", yer: "cuval", yaricap: 3 },
    { ad: "sehir-yolu", yer: "sehir-yolu", yaricap: 5 }
  ],
  haritaYerleri: [
    { yer: "degirmen", etiket: "Su değirmeni", renk: "#c9a77c" },
    { yer: "kanal", etiket: "Kanal kapağı", renk: "#ff8a3a" },
    { yer: "sehir-yolu", etiket: "Şehir merkezi", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: DEGIRMEN, r: 9, gecis: 5 }, { konum: [-46, 9.5], r: 4 }],
  yollar: [
    { ad: "degirmen-yolu", yari: 1.4, noktalar: [[34, 76], [10, 62], [-10, 52], [-28, 34], [-40, 18]] }
  ],
  nesneler: [
    { ad: "degirmen", model: "sra/degirmen", konum: DEGIRMEN, boy: 5.4, aci: 0.84, engel: 4 },
    { model: "sra/masa", konum: [-46, 9.5], boy: 0.8, aci: -1.2, engel: 0.8 },
    { model: "sra/tabela", konum: [-12, 50], boy: 1.8, aci: -2.6, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "degirmen-sogut", modeller: ["sogut", "kavak"], su: [2, 12], siklik: 1.2, boy: [6, 10], engel: 0.5 },
    { ad: "degirmen-kavak", modeller: ["kavak"], siniflar: [ORTU.agac, ORTU.tarla, ORTU.cayir], su: [8, Infinity], siklik: 1.2, boy: [11, 15], engel: 0.4 },
    { ad: "degirmen-kamis", modeller: ["kamis"], su: [0.5, 2.5], siklik: 5, boy: [1.2, 1.8], golge: false, yakin: 50 },
    { ad: "degirmen-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 3, boy: [0.35, 0.6], golge: false, yakin: 25, su: [1.5, Infinity] },
    { ad: "degirmen-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 60, su: [2, Infinity] }
  ],
  bosYerler: { degirmen: 10, degirmenci: 4, masa: 4, kanal: 4, cuval: 3, "sehir-yolu": 6, giris: 5, manzara: 9 },
  kisiler: [{ ad: "degirmenci", model: "degirmenci", konum: [-43.5, 5], aci: 1.0 }],
  surular: [{ model: "koyun", merkez: [30, -30], yaricap: 10, adet: 6 }]
};
