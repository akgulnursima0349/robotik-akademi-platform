/* Sivas merkezi: Gök Medrese (1271) ve Kongre Binası (1892) gerçek yerlerinde (gerçek arazi 1×1 km, oyunda 400 m).
   Sokaklar ve bina izleri OpenStreetMap'ten. Medresenin cephesi batı-güneybatıya bakar; önünde çini ustasının atölye panosu.
   Kongre Binası'nın önündeki meydanda rehber robotun rotası. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

export const MEDRESE: [number, number] = [50, 118];
export const KONGRE: [number, number] = [-48, -120];
/** rehber robotun meydandaki rotasının başlangıcı ve yönü (müze katının ölçekli kopyası) */
export const ROTA = { bas: [-62, -96] as [number, number], aci: 0, olcek: 0.12 };
/** Robot Sumo Turnuvası'nın açık hava sahnesi (ringin ortası) ve sahnenin girişinin baktığı yön (+X: caddeye) */
export const ARENA: [number, number] = [-6, 58];
export const ARENA_ACI = Math.PI / 2;
/** sahnenin yerel konumu (x: yanlar, z: önü +) dünyada */
export const arenada = (x: number, z: number): [number, number] => [ARENA[0] + z, ARENA[1] - x];

export const SIVAS_MERKEZ: Yerlesim = {
  ad: "sivas-merkez",
  baslik: "Sivas merkez · Gök Medrese ve Kongre Binası",
  veri: "sivas-merkez",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -95, x1: 95, z0: -150, z1: 150 },
  acilis: { merkez: [30, 105], bak: [50, 118], yukseklik: 9, yaricap: 26 },
  girisler: {
    medrese: { konum: [30, 128], bakis: 2.0 },
    "masa-onu": { konum: [32.6, 104.2], bakis: 0.6 },
    kongre: { konum: [-48, -92], bakis: Math.PI },
    "kongre-masa": { konum: [-38, -97], bakis: -2.4 },
    "pano-onu": { konum: [35.4, 108.8], bakis: 0.9 },
    "rota-onu": { konum: [-60, -93.5], bakis: 2.6 },
    gar: { konum: [-20, -40], bakis: Math.PI },
    turnuva: { konum: arenada(1.5, 14), bakis: -Math.PI / 2 },
    "arena-masa": { konum: arenada(5.2, 7.6), bakis: 1.82 },
    otogar: { konum: [16, 30], bakis: 2.5 }
  },
  yerler: {
    medrese: MEDRESE,
    "cini-ustasi": [34.5, 108],
    masa: [31.5, 106],
    pano: [36.5, 111],
    kongre: KONGRE,
    gorevli: [-44, -99],
    "kongre-masa": [-38.5, -99.5],
    rota: ROTA.bas,
    "gar-yolu": [-24, -44],
    simetri: [44, 104],
    arena: ARENA,
    ring: arenada(0, 5.4),
    hakem: arenada(-2.2, 5.6),
    "turnuva-hoca": arenada(4.6, 5.4),
    "arena-masa": arenada(5.6, 9.2),
    "dostluk-masa": arenada(-5.6, 9.2),
    otogar: [19, 26]
  },
  etkilesimler: [
    { ad: "cini-ustasi", yer: "cini-ustasi", yaricap: 3.2 },
    { ad: "masa", yer: "masa", yaricap: 3 },
    { ad: "pano", yer: "pano", yaricap: 3.5 },
    { ad: "gorevli", yer: "gorevli", yaricap: 3.2 },
    { ad: "kongre-masa", yer: "kongre-masa", yaricap: 3 },
    { ad: "rota", yer: "rota", yaricap: 6 },
    { ad: "gar-yolu", yer: "gar-yolu", yaricap: 5 },
    { ad: "simetri", yer: "simetri", yaricap: 3 },
    { ad: "ring", yer: "ring", yaricap: 2.6 },
    { ad: "hakem", yer: "hakem", yaricap: 2.6 },
    { ad: "turnuva-hoca", yer: "turnuva-hoca", yaricap: 2.8 },
    { ad: "arena-masa", yer: "arena-masa", yaricap: 2.6 },
    { ad: "dostluk-masa", yer: "dostluk-masa", yaricap: 2.6 },
    { ad: "otogar", yer: "otogar", yaricap: 4 }
  ],
  haritaYerleri: [
    { yer: "medrese", etiket: "Gök Medrese", renk: "#2bb5b0" },
    { yer: "kongre", etiket: "Kongre Binası", renk: "#c9a77c" },
    { yer: "gar-yolu", etiket: "Gara giden yol", renk: "#6aa0d8" },
    { yer: "arena", etiket: "Robot Sumo Turnuvası", renk: "#ff8a3a" },
    { yer: "otogar", etiket: "Minibüs durağı", renk: "#6aa0d8" }
  ],
  duzlukler: [{ konum: MEDRESE, r: 22, gecis: 8 }, { konum: [34, 108], r: 8, gecis: 4 }, { konum: KONGRE, r: 26, gecis: 8 }, { konum: [-55, -88], r: 16, gecis: 6 }, { konum: [-4, 58], r: 15, gecis: 6 }, { konum: [18, 27], r: 6, gecis: 4 }],
  yollar: [
    { ad: "cadde", yari: 4, noktalar: [[30, 135], [24, 100], [8, 40], [-6, -10], [-24, -44], [-40, -80], [-48, -92]] },
    { ad: "medrese-onu", yari: 3, noktalar: [[24, 100], [30, 105], [36, 110]] },
    { ad: "arena-onu", yari: 3, noktalar: [[12.5, 58], [4, 58]] }
  ],
  engeller: [{ konum: ARENA, r: 3.4 }, { konum: arenada(-3.4, 0), r: 0.1 }, ...[-6.9, 6.9].flatMap((x) => [-3, 0, 3].map((z) => ({ konum: arenada(x, z), r: 1.6 }))), ...[-1.9, 1.9].map((x) => ({ konum: arenada(x, -6.2), r: 0.3 })), { konum: [50.7, 109.1], r: 5 }, { konum: [53.7, 116.5], r: 5 }, { konum: [56.7, 123.9], r: 5 }, { konum: [57.1, 106.4], r: 5 }, { konum: [60.2, 113.8], r: 5 }, { konum: [63.2, 121.2], r: 5 }, { konum: [63.6, 103.7], r: 5 }, { konum: [66.7, 111.1], r: 5 }, { konum: [69.7, 118.5], r: 5 }, { konum: [-60, -125.5], r: 5.5 }, { konum: [-54, -125.5], r: 5.5 }, { konum: [-48, -125.5], r: 5.5 }, { konum: [-42, -125.5], r: 5.5 }, { konum: [-36, -125.5], r: 5.5 }],
  binalar: { kat: [2, 5], katYuksekligi: 2.6, renkler: ["#e3d6bf", "#d8c4a4", "#cfc1ab", "#e8dfcf", "#c9b18f", "#b9a58a", "#dcd0bd"], bosluk: [{ konum: MEDRESE, r: 30 }, { konum: [34, 108], r: 12 }, { konum: KONGRE, r: 36 }, { konum: [-55, -88], r: 20 }, { konum: [-24, -44], r: 10 }, { konum: [-4, 58], r: 19 }, { konum: [18, 27], r: 8 }] },
  nesneler: [
    { ad: "gok-medrese", model: "sra/gok-medrese", konum: MEDRESE, boy: 22, aci: -1.18, engel: 0 },
    { ad: "cini-panosu", model: "sra/cini-panosu", konum: [36.5, 111], boy: 2.2, aci: -2.2, engel: 0.8 },
    { model: "sra/masa", konum: [31.5, 106], boy: 0.8, aci: -2.2, engel: 0.8 },
    { ad: "kongre-binasi", model: "sra/kongre-binasi", konum: KONGRE, boy: 12, aci: 0, engel: 0 },
    { model: "sra/masa", konum: [-38.5, -99.5], boy: 0.8, aci: 0.4, engel: 0.8 },
    /* turnuva sahnesi: kürsü ve ring ortada, tribünler iki yanda */
    { ad: "sumo-sahnesi", model: "sra/sumo-sahnesi", konum: ARENA, boy: 4.4, aci: ARENA_ACI, engel: 0 },
    { model: "sra/masa", konum: arenada(5.6, 9.2), boy: 0.8, aci: ARENA_ACI, engel: 0.8 },
    { model: "sra/masa", konum: arenada(-5.6, 9.2), boy: 0.8, aci: ARENA_ACI, engel: 0.8 },
    { ad: "otogar-minibus", model: "sra/minibus", konum: [22, 24], boy: 2.25, aci: Math.PI, engel: 2.2 },
    { model: "sra/tabela", konum: [17, 24], boy: 1.8, aci: Math.PI / 2, engel: 0.3 }
  ],
  isiklar: [],
  bitkiler: [
    { ad: "merkez-agac", modeller: ["kavak", "sogut"], siniflar: [ORTU.agac], siklik: 0.6, boy: [7, 11], engel: 0.4 },
    { ad: "merkez-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 1.2, boy: [0.3, 0.5], golge: false, yakin: 15 }
  ],
  bosYerler: { arena: 15, otogar: 6, medrese: 26, "cini-ustasi": 5, masa: 4, pano: 4, kongre: 30, gorevli: 4, "kongre-masa": 4, rota: 14, "gar-yolu": 6, simetri: 3 },
  kisiler: [
    { ad: "cini-ustasi", model: "cini-ustasi", konum: [34.5, 108], aci: -2.4 },
    { ad: "gorevli", model: "muze-gorevlisi", konum: [-44, -99], aci: 0.3 },
    { ad: "hakem", model: "hakem", konum: arenada(-2.2, 5.6), aci: ARENA_ACI },
    /* seyirciler tribünlerin önünde, ringe bakar */
    ...([["koylu-erkek-1", -5.1, -1.6], ["koylu-kadin-1", -5.1, 1.4], ["koylu-kadin-2", 5.1, -0.9], ["koylu-erkek-2", 5.1, 2.0]] as const).map(([model, x, z], i) => {
      const [px, pz] = arenada(x, z);
      return { ad: `seyirci-${i + 1}`, model, konum: [px, pz] as [number, number], aci: Math.atan2(ARENA[0] - px, ARENA[1] - pz) };
    })
  ]
};
