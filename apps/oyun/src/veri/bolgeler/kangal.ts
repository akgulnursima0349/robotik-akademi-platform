/* Kangal, Dağönü köyü ve çoban kampı (gerçek arazi: 2,4×2,4 km, oyunda 480 m).
   Köy vadinin içinde; çoban kampı köyün kuzeybatısında, dağın eteğindeki merada. Köy minibüsü güneydeki duraktan kalkar.
   Arazi: public/bolgeler/kangal/ (araclar/arazi/hazirla.mjs). Koordinatlar metre; +x doğu, +z güney. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

const CADIR: [number, number] = [-70, -50];
const MEYDAN: [number, number] = [6, 12];

export const KANGAL: Yerlesim = {
  ad: "kangal",
  baslik: "Kangal · Dağönü köyü",
  veri: "kangal",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -130, x1: 70, z0: -115, z1: 75 },
  acilis: { merkez: [-58, -40], bak: [0, 5], yukseklik: 6, yaricap: 18 },
  girisler: {
    baslangic: { konum: [-55, -35], bakis: -2.5 },
    "cadir-onu": { konum: [-67.6, -47.2], bakis: -2.43 },
    durak: { konum: [20, 52], bakis: Math.PI }
  },
  yerler: {
    karabas: [-62, -44],
    sandik: [-80, -40],
    cadir: CADIR,
    fener: [-63, -56],
    halil: [-61, -51],
    meydan: MEYDAN,
    durak: [22, 58],
    kuzu: [-18, 40]
  },
  etkilesimler: [
    { ad: "sandik", yer: "sandik", yaricap: 2.8 },
    { ad: "cadir", yer: "cadir", yaricap: 4.4 },
    { ad: "durak", yer: "durak", yaricap: 4 },
    { ad: "halil", yer: "halil", yaricap: 3 },
    { ad: "kuzu", yer: "kuzu", yaricap: 2.6 }
  ],
  haritaYerleri: [
    { yer: "cadir", etiket: "Çoban kampı", renk: "#ff8a3a" },
    { yer: "sandik", etiket: "Sandık", renk: "#ffcf4a" },
    { yer: "meydan", etiket: "Köy meydanı", renk: "#c9a77c" },
    { yer: "durak", etiket: "Minibüs durağı", renk: "#6aa0d8" }
  ],
  duzlukler: [
    { konum: CADIR, r: 10, gecis: 6 },
    { konum: [-80, -40], r: 3 },
    { konum: MEYDAN, r: 8, gecis: 5 },
    { konum: [-12, -2], r: 5 }, { konum: [24, 4], r: 5 }, { konum: [-8, 30], r: 5 }, { konum: [30, 26], r: 5 }, { konum: [-28, 16], r: 6 },
    { konum: [22, 58], r: 4 }
  ],
  yollar: [
    { ad: "koy-yolu", yari: 1.6, noktalar: [[-68, -46], [-55, -34], [-36, -18], [-14, -6], [4, 8], [16, 30], [22, 58], [26, 80]] },
    { ad: "meydan-yolu", yari: 1.2, noktalar: [[-28, 16], [-8, 14], [6, 12], [30, 18]] }
  ],
  nesneler: [
    /* çoban kampı */
    { model: "survival_pack/Tent", konum: CADIR, boy: 2.6, aci: 0.8, engel: 1.9 },
    { model: "survival_pack/Bonfire_Fire", konum: [CADIR[0] + 5, CADIR[1] + 2], boy: 0.9, engel: 0.8 },
    { model: "nature_pack/WoodLog_Moss", konum: [CADIR[0] + 6.5, CADIR[1] + 0.5], boy: 0.5, aci: 1.2, engel: 0.6 },
    /* köy minibüsü: yalnız ara sahnede görünür */
    { ad: "minibus", model: "sra/minibus", konum: [27.5, 84], boy: 2.25, aci: Math.PI, gizli: true },
    { ad: "kuzu", model: "sra/koyun", konum: [-18, 40], boy: 0.36, aci: 2.2, engel: 0.3 },
    { ad: "fener-diregi", model: "sra/fener-diregi", konum: [-63, -56], boy: 3.2, aci: 0.4, engel: 0.3 },
    { ad: "sandik-kapali", model: "rpg_items_pack/Chest_Closed", konum: [-80, -40], boy: 0.75, aci: 0.6, engel: 0.6 },
    { ad: "sandik-acik", model: "rpg_items_pack/Chest_Open", konum: [-80, -40], boy: 0.95, aci: 0.6, gizli: true },
    /* köy: toprak damlı evler güneye bakar */
    { model: "sra/koy-evi-1", konum: [-12, -2], boy: 3.5, aci: 0.1, engel: 4 },
    { model: "sra/koy-evi-2", konum: [24, 4], boy: 3.3, aci: -0.15, engel: 3.5 },
    { model: "sra/koy-evi-1", konum: [-8, 30], boy: 3.4, aci: 0.25, engel: 4 },
    { model: "sra/koy-evi-2", konum: [30, 26], boy: 3.2, aci: -0.3, engel: 3.5 },
    { model: "sra/ahir", konum: [-28, 16], boy: 2.9, aci: 0.05, engel: 5 },
    { model: "sra/tandir", konum: [-3, 8], boy: 0.85, engel: 0.8 },
    { model: "sra/cesme", konum: MEYDAN, boy: 2.5, aci: 0, engel: 1.2 },
    { model: "medieval_village_pack/Fence", konum: [-36, 22], boy: 1, aci: 1.6 },
    { model: "medieval_village_pack/Fence", konum: [-36, 12], boy: 1, aci: 1.6 },
    { model: "sra/tabela", konum: [24, 58], boy: 1.8, aci: -0.4, engel: 0.3 }
  ],
  isiklar: [
    { ad: "ates", konum: [CADIR[0] + 5, CADIR[1] + 2], yukseklik: 1, renk: 0xff8a3a, guc: 3, mesafe: 12, tur: "ates" },
    { ad: "ev-1", konum: [-12, 1], yukseklik: 1.8, renk: 0xffb060, guc: 2.5, mesafe: 10, tur: "gece" },
    { ad: "ev-2", konum: [24, 7], yukseklik: 1.8, renk: 0xffb060, guc: 2.5, mesafe: 10, tur: "gece" }
  ],
  bitkiler: [
    /* köydeki bahçe ağaçları ve dere kenarı (uydu verisinde ağaç olan yerler) */
    { ad: "kangal-kavak", modeller: ["kavak", "kavak", "sogut"], siniflar: [ORTU.agac], siklik: 3, boy: [9, 15], engel: 0.4, su: [0, Infinity] },
    /* meranın seyrek ardıçları ve çalıları */
    { ad: "kangal-ardic", modeller: ["ardic"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 0.08, egim: 0.8, boy: [1.8, 3.2], engel: 0.35, su: [0, Infinity] },
    { ad: "kangal-cali", modeller: ["cali"], siniflar: [ORTU.cayir, ORTU.cali], siklik: 0.5, boy: [0.6, 1.1], golge: false, yakin: 80, su: [0, Infinity] },
    { ad: "kangal-kaya", modeller: ["nature_pack/Rock_1", "nature_pack/Rock_2"], enAzEgim: 0.3, siklik: 0.25, boy: [0.4, 1.4], engel: 0.4, yakin: 50, su: [0, Infinity] },
    { ad: "kangal-ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali], siklik: 3.2, boy: [0.35, 0.6], golge: false, yakin: 25, su: [0, Infinity] }
  ],
  bosYerler: { cadir: 11, sandik: 4, meydan: 9, durak: 5, fener: 3, kuzu: 2 },
  kisiler: [
    { ad: "halil", model: "coban", konum: [-61, -51], aci: -2.4 },
    /* köylüler: konuşmasız */
    { ad: "koylu-1", model: "koylu-kadin-1", konum: [3, 15.5], aci: 2.2 },
    { ad: "koylu-2", model: "koylu-kadin-2", konum: [4.4, 16.6], aci: -2.6 },
    { ad: "koylu-3", model: "koylu-erkek-1", konum: [-25, 19], aci: 0.4 },
    { ad: "koylu-4", model: "koylu-erkek-2", konum: [24.5, 56.5], aci: -2.2 }
  ],
  surular: [{ model: "koyun", merkez: [-40, -80], yaricap: 14, adet: 12 }],
  kopekler: [{ konum: [-48, -72], aci: 0.6, boy: 1.15 }, { konum: [-30, -86], aci: -0.8, boy: 1.1 }]
};
