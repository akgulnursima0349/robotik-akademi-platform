/* Sivas Garı (1930'da açıldı, bina 1934): gerçek arazi 1×1 km, oyunda 400 m. Raylar ve şehrin bina izleri OpenStreetMap'ten.
   Gar binası OSM'deki yerinde, peronu raylara dönük; doğudaki şehir içi yaklaşım hattında hemzemin geçit, makasçının kulübesi ve masası. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

const GAR: [number, number] = [27.9, 5.7];
/** geçidin ortası: yaklaşım hattının üstünde; yol hatta dik geçer */
export const GECIT: [number, number] = [67, -5.6];
const YON: [number, number] = [0.492, 0.87];
const yolda = (t: number): [number, number] => [GECIT[0] + YON[0] * t, GECIT[1] + YON[1] * t];

export const SIVAS_GAR: Yerlesim = {
  ad: "sivas-gar",
  baslik: "Sivas Garı · Sivas",
  veri: "sivas-gar",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -60, x1: 120, z0: -90, z1: 60 },
  acilis: { merkez: [40, -20], bak: [30, 5], yukseklik: 8, yaricap: 22 },
  girisler: {
    varis: { konum: [14, -16], bakis: 2.6 },
    "masa-onu": { konum: [55.8, -18.6], bakis: 2.2 },
    gecit: { konum: [60, -16], bakis: 2.6 },
    "sehir-yolu": { konum: [-30, -58], bakis: 0.6 }
  },
  yerler: {
    gar: GAR,
    makasci: [60.5, -14.5],
    masa: [57, -17],
    gecit: GECIT,
    "gecit-bekle": yolda(-9),
    kulube: [53.5, -21.5],
    durak: [12, -20],
    "sehir-yolu": [-36, -64],
    tabela: [10, -24]
  },
  etkilesimler: [
    { ad: "makasci", yer: "makasci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "gecit", yer: "gecit-bekle", yaricap: 6 },
    { ad: "sehir-yolu", yer: "sehir-yolu", yaricap: 5 },
    { ad: "tabela", yer: "tabela", yaricap: 3 }
  ],
  haritaYerleri: [
    { yer: "gar", etiket: "Sivas Garı", renk: "#c9a77c" },
    { yer: "gecit", etiket: "Hemzemin geçit", renk: "#ff8a3a" },
    { yer: "sehir-yolu", etiket: "Değirmen yolu", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: GAR, r: 16, gecis: 8 }, { konum: [56, -18], r: 6, gecis: 4 }, { konum: GECIT, r: 10, gecis: 6 }],
  yollar: [
    { ad: "gar-onu", yari: 3, noktalar: [[-36, -64], [-10, -40], [8, -22], [18, -12], [24, -6]] },
    { ad: "gecit-yolu", yari: 2.4, noktalar: [yolda(-40), yolda(-10), yolda(0), yolda(12), yolda(40)] },
    { ad: "makas-yolu", yari: 1.2, noktalar: [[18, -12], [40, -20], [54, -19]] }
  ],
  demiryolu: true,
  binalar: { kat: [2, 5], katYuksekligi: 2.6, renkler: ["#e3d6bf", "#d8c4a4", "#cfc1ab", "#e8dfcf", "#c9b18f", "#b9a58a"], bosluk: [{ konum: GAR, r: 26 }, { konum: GECIT, r: 22 }, { konum: [56, -18], r: 12 }, { konum: [-36, -64], r: 10 }, { konum: [12, -20], r: 10 }] },
  nesneler: [
    { ad: "gar-binasi", model: "sra/gar-binasi", konum: GAR, boy: 10, aci: 3.67, engel: 9 },
    { ad: "bariyer-1", model: "sra/bariyer", konum: yolda(-6), boy: 1.5, aci: 0.51, engel: 0.4 },
    { ad: "bariyer-2", model: "sra/bariyer", konum: yolda(6), boy: 1.5, aci: 0.51 + Math.PI, engel: 0.4 },
    { ad: "gecit-lambasi-1", model: "sra/gecit-lambasi", konum: [yolda(-7)[0] - 3.2, yolda(-7)[1] + 1.8], boy: 3.4, aci: 2.62 + Math.PI, engel: 0.3 },
    { ad: "gecit-lambasi-2", model: "sra/gecit-lambasi", konum: [yolda(7)[0] + 3.2, yolda(7)[1] - 1.8], boy: 3.4, aci: 2.62, engel: 0.3 },
    { ad: "tren", model: "sra/tren", konum: [104, -23], boy: 3.8, aci: 0, gizli: true },
    { model: "sra/bekci-kulubesi", konum: [53.5, -21.5], boy: 2.8, aci: 2.6, engel: 2 },
    { model: "sra/masa", konum: [57, -17], boy: 0.8, aci: 2.6, engel: 0.8 },
    { ad: "minibus", model: "sra/minibus", konum: [10, -26], boy: 2.25, aci: 2.4, gizli: true },
    { model: "sra/tabela", konum: [10, -24], boy: 1.8, aci: 2.4, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "gar-kavak", modeller: ["kavak"], siniflar: [ORTU.agac, ORTU.cayir, ORTU.yapi], siklik: 0.5, boy: [10, 14], engel: 0.4 },
    { ad: "gar-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.ciplak], siklik: 2, boy: [0.3, 0.5], golge: false, yakin: 20 },
    { ad: "gar-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 0.3, boy: [0.6, 1.0], golge: false, yakin: 50 }
  ],
  bosYerler: { gar: 18, makasci: 5, masa: 4, gecit: 12, kulube: 5, durak: 6, "sehir-yolu": 6 },
  kisiler: [
    { ad: "makasci", model: "makasci", konum: [60.5, -14.5], aci: 2.4 },
    { ad: "koylu-1", model: "koylu-kadin-1", konum: [yolda(-11)[0] - 1.2, yolda(-11)[1] + 0.6], aci: 0.5 },
    { ad: "koylu-2", model: "koylu-erkek-2", konum: [yolda(-11)[0] + 0.8, yolda(-11)[1] - 0.8], aci: 0.5 }
  ]
};
