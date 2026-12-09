/* Sivrialan: Şarkışla'ya bağlı köy, Âşık Veysel'in doğduğu yer (gerçek arazi 1 × 1 km, oyunda 400 m).
   Köy yolları OpenStreetMap'ten. Ortada müze olan ev, avlusunda ezgi kutusu ve görevli Fatma Hanım'ın masası. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

export const MUZE_EVI: [number, number] = [-4, 6];
export const EZGI_KUTUSU: [number, number] = [2.2, -0.6];

export const SARKISLA: Yerlesim = {
  ad: "sarkisla",
  baslik: "Sivrialan · Âşık Veysel'in köyü",
  veri: "sarkisla",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.6, pozlama: 1.05 },
  sinir: { x0: -150, x1: 150, z0: -150, z1: 150 },
  acilis: { merkez: [10, -6], bak: MUZE_EVI, yukseklik: 6, yaricap: 16 },
  girisler: {
    varis: { konum: [18, -6], bakis: -1.1 },
    "masa-onu": { konum: [6.4, 1.4], bakis: 0.46 },
    "kutu-onu": { konum: [4.6, -2.6], bakis: -0.88 }
  },
  yerler: {
    muzeci: [5.2, 3.4],
    masa: [7.8, 4.2],
    kutu: EZGI_KUTUSU,
    muze: MUZE_EVI,
    donus: [22, -8],
    giris: [18, -6]
  },
  etkilesimler: [
    { ad: "muzeci", yer: "muzeci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "kutu", yer: "kutu", yaricap: 3.2 },
    { ad: "donus", yer: "donus", yaricap: 4 }
  ],
  haritaYerleri: [
    { yer: "muze", etiket: "Âşık Veysel Müzesi", renk: "#c9a77c" },
    { yer: "kutu", etiket: "Ezgi kutusu", renk: "#ff8a3a" },
    { yer: "donus", etiket: "Sivas minibüsü", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: [1, 2], r: 12, gecis: 5 }, { konum: [20, -7], r: 6, gecis: 4 }],
  yollar: [{ ad: "koy-yolu", yari: 1.8, noktalar: [[24, -9], [14, -5], [6, -2], [0, 0]] }],
  nesneler: [
    { ad: "muze-evi", model: "sra/koy-evi-1", konum: MUZE_EVI, boy: 3.2, aci: 0.3, engel: 4.2 },
    { model: "sra/koy-evi-2", konum: [-14, -10], boy: 3, aci: 1.2, engel: 3.6 },
    { model: "sra/koy-evi-1", konum: [14, 14], boy: 3, aci: -0.4, engel: 4 },
    { model: "sra/koy-evi-2", konum: [-18, 16], boy: 3, aci: 2.2, engel: 3.6 },
    { model: "sra/cesme", konum: [-2, -6], boy: 1.2, aci: 0.3, engel: 0.6 },
    { model: "sra/masa", konum: [7.8, 4.2], boy: 0.8, aci: -2.2, engel: 0.8 },
    { ad: "minibus", model: "sra/minibus", konum: [25, -10], boy: 2.25, aci: -1.3, engel: 2.2 },
    { model: "sra/tabela", konum: [12, -2], boy: 1.8, aci: -1.6, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "sivrialan-kavak", modeller: ["kavak"], siniflar: [ORTU.agac, ORTU.yapi, ORTU.tarla], siklik: 0.8, boy: [9, 13], engel: 0.4 },
    { ad: "sivrialan-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 2.5, boy: [0.35, 0.6], golge: false, yakin: 25 },
    { ad: "sivrialan-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali, ORTU.ciplak], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 70 }
  ],
  bosYerler: { muzeci: 5, masa: 4, kutu: 4, muze: 8, donus: 7, giris: 5 },
  kisiler: [{ ad: "muzeci", model: "muzeci", konum: [5.2, 3.4], aci: 2.4 }],
  surular: [{ model: "koyun", merkez: [60, 40], yaricap: 10, adet: 6 }]
};
