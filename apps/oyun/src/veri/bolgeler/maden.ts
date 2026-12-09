/* Divriği demir madeni (A-Kafa açık ocağı): gerçek arazi 1,4 × 1,4 km, oyunda 420 m (Copernicus DEM; ocağın basamakları
   veride görünür). Ocağın doğusundaki düzlükte madencinin barakası; dar raylar göçüğe kadar iner. Eski galerinin ağzı
   ocağın kenarında. Kar yaylada kaldı: burası daha alçak, kuru bozkır. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

/** vagon hattı: baştan göçüğe (batıya doğru) */
export const VAGON_HATTI: [number, number][] = [[30, 2], [-24, 2]];
export const GOCUK: [number, number] = [-25.5, 2];
export const GALERI: [number, number] = [-10, -27];

export const MADEN: Yerlesim = {
  ad: "maden",
  baslik: "Divriği demir madeni",
  veri: "maden",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.5, pozlama: 1.05 },
  sinir: { x0: -60, x1: 70, z0: -50, z1: 70 },
  acilis: { merkez: [10, 20], bak: [-20, 10], yukseklik: 8, yaricap: 24 },
  girisler: {
    varis: { konum: [30, 32], bakis: -2.2 },
    "masa-onu": { konum: [-2, 15.5], bakis: -2.6 },
    "ray-onu": { konum: [16, 6], bakis: -1.57 },
    "galeri-onu": { konum: [-10, -15], bakis: Math.PI },
    kamyonet: { konum: [30, 24], bakis: 0 }
  },
  yerler: {
    madenci: [3, 10],
    masa: [-3, 13],
    ray: [18, 4],
    gocuk: GOCUK,
    galeri: [-10, -19],
    vagonlar: [13, -8],
    kamyonet: [32, 20],
    giris: [30, 34]
  },
  etkilesimler: [
    { ad: "madenci", yer: "madenci", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "ray", yer: "ray", yaricap: 4 },
    { ad: "galeri", yer: "galeri", yaricap: 5 },
    { ad: "vagonlar", yer: "vagonlar", yaricap: 4 },
    { ad: "kamyonet", yer: "kamyonet", yaricap: 4.5 }
  ],
  haritaYerleri: [
    { yer: "madenci", etiket: "Madencinin barakası", renk: "#b0701e" },
    { yer: "gocuk", etiket: "Göçük", renk: "#7b3a26" },
    { yer: "galeri", etiket: "Eski galeri", renk: "#4a4038" },
    { yer: "kamyonet", etiket: "Divriği yolu", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: [6, 8], r: 24, gecis: 10 }, { konum: [-10, -20], r: 8, gecis: 6 }, { konum: [30, 26], r: 9, gecis: 5 }, { konum: [13, -8], r: 12, gecis: 5 }],
  yollar: [
    { ad: "hat", yari: 1.6, noktalar: [[32, 2], [-26, 2]] },
    { ad: "yan-hat", yari: 1.4, noktalar: [[27, -8], [-1, -8]] },
    { ad: "galeri-yolu", yari: 1.6, noktalar: [[-10, -21], [-10, -4]] },
    { ad: "maden-yolu", yari: 2.2, noktalar: [[60, 40], [34, 28], [12, 18]] }
  ],
  raylar: [VAGON_HATTI, [[27, -8], [-1, -8]], [[-10, -22], [-10, -4]]],
  nesneler: [
    { model: "sra/koy-evi-1", konum: [8, 20], boy: 3.4, aci: -2.6, engel: 3.4 },
    { model: "sra/masa", konum: [-3, 13], boy: 0.8, aci: 0.5, engel: 0.8 },
    { ad: "maden-agzi", model: "sra/maden-agzi", konum: GALERI, boy: 11, aci: 0, engel: 0 },
    { ad: "vagon", model: "sra/vagon", konum: [26, 2], boy: 1.4, aci: Math.PI / 2, engel: 1 },
    ...[4, 7.4, 10.8, 14.2, 17.6, 21].map((x, i) => ({ model: "sra/vagon", konum: [x, -8] as [number, number], boy: 1.4, aci: Math.PI / 2 + (i % 2) * 0.04, engel: 1 })),
    { ad: "kamyonet", model: "sra/minibus", konum: [34, 20], boy: 2.4, aci: -0.4, engel: 2.4 },
    { model: "sra/tabela", konum: [26, 30], boy: 1.8, aci: -2.2, engel: 0.3 }
  ],
  engeller: [{ konum: GOCUK, r: 1.6 }, { konum: [-16, -27], r: 4.5 }, { konum: [-4, -27], r: 4.5 }, { konum: [-10, -31], r: 5 }, { konum: [-18, -22], r: 2.5 }, { konum: [-2, -22], r: 2.5 }],
  isiklar: [{ ad: "galeri-feneri", konum: [-10, -21], yukseklik: 5, renk: 0xffa24a, guc: 2, mesafe: 12, tur: "gece" }],
  bitkiler: [
    { ad: "maden-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali, ORTU.ciplak], siklik: 0.5, boy: [0.5, 1.0], golge: false, yakin: 70 },
    { ad: "maden-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 1.6, boy: [0.3, 0.5], golge: false, yakin: 30 },
    { ad: "maden-agac", modeller: ["kavak"], siniflar: [ORTU.agac], siklik: 0.3, boy: [8, 11], engel: 0.4 }
  ],
  bosYerler: { madenci: 6, masa: 4, ray: 4, gocuk: 6, galeri: 10, vagonlar: 9, kamyonet: 6, giris: 6 },
  kisiler: [
    { ad: "madenci", model: "madenci", konum: [3, 10], aci: -2.4 },
    { ad: "isci-1", model: "koylu-erkek-1", konum: [-20, 5], aci: 1.2 },
    { ad: "isci-2", model: "koylu-erkek-2", konum: [-18, -2], aci: 2.4 }
  ]
};
