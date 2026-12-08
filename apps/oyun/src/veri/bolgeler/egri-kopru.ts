/* Kızılırmak kıyısı ve Eğri Köprü: Sivas merkezin yaklaşık 3 km güneydoğusu (gerçek arazi: 1,5×1,5 km, oyunda 480 m).
   Köprünün ekseni OpenStreetMap'ten; 18 sivri kemer. Şehrin yapıları çizilmez.
   Batı ucunda bekçinin kulübesi ve masası; köprünün ortasında onarım iskelesi; doğu ucunda usta. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

export const EGRI_KOPRU: Yerlesim = {
  ad: "egri-kopru",
  baslik: "Eğri Köprü · Sivas",
  veri: "egri-kopru",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -95, x1: 85, z0: -80, z1: 90 },
  acilis: { merkez: [-30, -18], bak: [2, 10], yukseklik: 5, yaricap: 14 },
  girisler: {
    varis: { konum: [-46, -30], bakis: 0.9 },
    "masa-onu": { konum: [-31.6, -13], bakis: 2.2 },
    "dogu-ucu": { konum: [28, 34], bakis: 0.6 }
  },
  yerler: {
    bekci: [-24.5, -11],
    masa: [-33, -15],
    iskele: [1.4, 10.6],
    usta: [27, 30.5],
    "usta-lamba": [25.5, 31.5],
    "oyuncu-lamba": [-22.5, -8.5],
    yol: [44, 50],
    seyir: [-34, 4]
  },
  etkilesimler: [
    { ad: "bekci", yer: "bekci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "yol", yer: "yol", yaricap: 4.5 },
    { ad: "seyir", yer: "seyir", yaricap: 3.5 }
  ],
  haritaYerleri: [
    { yer: "bekci", etiket: "Köprü bekçisi", renk: "#ff8a3a" },
    { yer: "iskele", etiket: "Eğri Köprü", renk: "#c9a77c" },
    { yer: "yol", etiket: "Kıyı yolu (batıya)", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: [-30, -14], r: 7, gecis: 5 }, { konum: [30, 34], r: 6 }],
  yollar: [
    { ad: "bati-yolu", yari: 1.5, noktalar: [[-60, -42], [-46, -30], [-30, -16], [-20.5, -7.4]] },
    { ad: "dogu-yolu", yari: 1.5, noktalar: [[23.2, 28.7], [32, 36], [44, 50], [60, 66]] }
  ],
  kopru: { osm: "Eğri Köprü", kemer: 18, genislik: 2.6 },
  nesneler: [
    { ad: "minibus", model: "sra/minibus", konum: [-68, -49], boy: 2.25, aci: 0.86, gizli: true },
    { model: "sra/bekci-kulubesi", konum: [-36, -19], boy: 3, aci: 0.6, engel: 2.2 },
    { model: "sra/masa", konum: [-33, -15], boy: 0.8, aci: 0.6, engel: 0.8 },
    { ad: "iskele", model: "sra/iskele", konum: [1.4, 10.6], boy: 3.4, aci: -0.9, engel: 1.6, yukari: 0 },
    { ad: "usta-lamba", model: "sra/fener-diregi", konum: [25.5, 31.5], boy: 3.2, aci: 2.4 },
    { ad: "oyuncu-lamba", model: "sra/fener-diregi", konum: [-22.5, -8.5], boy: 3.2, aci: -0.7 },
    { model: "sra/tabela", konum: [-48, -34], boy: 1.8, aci: 0.5, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "egri-sogut", modeller: ["sogut", "sogut", "kavak"], siniflar: [ORTU.agac, ORTU.sulak, ORTU.cayir], su: [1, 9], siklik: 1.6, boy: [7, 12], engel: 0.5 },
    { ad: "egri-kavak", modeller: ["kavak"], siniflar: [ORTU.agac], su: [6, Infinity], siklik: 3, boy: [11, 16], engel: 0.4 },
    { ad: "egri-kamis", modeller: ["kamis"], su: [0.3, 2.4], siklik: 7, boy: [1.2, 1.8], golge: false, yakin: 50 },
    { ad: "egri-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.yapi, ORTU.ciplak], siklik: 2.6, boy: [0.35, 0.6], golge: false, yakin: 25, su: [1.5, Infinity] },
    { ad: "egri-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali, ORTU.yapi], siklik: 0.4, boy: [0.6, 1.1], golge: false, yakin: 60, su: [2, Infinity] }
  ],
  bosYerler: { bekci: 5, masa: 4, usta: 4, yol: 4, seyir: 3 },
  kisiler: [{ ad: "bekci", model: "bekci", konum: [-24.5, -11], aci: 2.6 }, { ad: "usta", model: "usta", konum: [27, 30.5], aci: -2.3 }]
};
