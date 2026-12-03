/* Kızılırmak kıyısı: Sivas merkezin batısında gerçek bir vadi parçası (3×3 km, oyunda 480 m).
   Kamp nehrin iç kıvrımındaki düzlükte; taş köprü kuzey kıyıya geçer, kıyı ağaçlığı ve yamaçtaki korunun içinde kulübe, vadinin yukarısında Divriği kapısı.
   Arazi: public/bolgeler/kizilirmak/ (araclar/arazi/hazirla.mjs). Koordinatlar metre; +x doğu, +z güney. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { ORTU } from "../../dunya/arazi";

const CADIR: [number, number] = [-114, 30];
const KULUBE: [number, number] = [-95, -62];
const KAPI: [number, number] = [-108, -112];

export const KIZILIRMAK: Yerlesim = {
  ad: "kizilirmak",
  baslik: "Kızılırmak kıyısı",
  veri: "kizilirmak",
  mevsim: "sonbahar",
  soguk: false,
  isik: { parlama: 0.55, pozlama: 1.05 },
  sinir: { x0: -165, x1: -22, z0: -126, z1: 66 },
  acilis: { merkez: [-100, 32], bak: [-84, 4], yukseklik: 6.5, yaricap: 16 },
  girisler: {
    baslangic: { konum: [-100, 40], bakis: Math.PI },
    "cadir-onu": { konum: [-111, 27.4], bakis: -0.8 },
    "kulube-onu": { konum: [-95, -50], bakis: Math.PI },
    kulube: { konum: [-94, -53], bakis: 0 },
    kapi: { konum: [-108, -103], bakis: 0 }
  },
  yerler: {
    sandik: [-96, 22],
    cadir: CADIR,
    kopru: [-83, 2],
    "kopru-basi": [-84.5, 13],
    kulube: [KULUBE[0], KULUBE[1] + 4.5],
    kapi: KAPI
  },
  etkilesimler: [
    { ad: "sandik", yer: "sandik", yaricap: 2.8 },
    /* çadırın her yanından oturulabilsin */
    { ad: "cadir", yer: "cadir", yaricap: 4.4 },
    { ad: "kulube", yer: "kulube", yaricap: 3.5 },
    { ad: "kapi", yer: "kapi", yaricap: 7.5 }
  ],
  haritaYerleri: [
    { yer: "sandik", etiket: "Sandık", renk: "#ffcf4a" },
    { yer: "cadir", etiket: "Kamp ve çadır", renk: "#ff8a3a" },
    { yer: "kopru", etiket: "Taş köprü", renk: "#c9a77c" },
    { yer: "kulube", etiket: "Kulübe", renk: "#ffd27a" },
    { yer: "kapi", etiket: "Divriği kapısı", renk: "#c9a77c" }
  ],
  duzlukler: [
    { konum: CADIR, r: 9, gecis: 6 },
    { konum: [-96, 22], r: 3 },
    { konum: KULUBE, r: 8, gecis: 6 },
    { konum: KAPI, r: 9, gecis: 7 }
  ],
  yollar: [
    { ad: "kamp", yari: 1.2, noktalar: [[-112, 31], [-104, 26], [-93, 19], [-85, 13.5]] },
    { ad: "orman", yari: 1.1, noktalar: [[-82, -9], [-85, -22], [-90, -38], [-93, -50], [-95, -56]] },
    { ad: "kapi", yari: 1.1, noktalar: [[-95, -56], [-102, -58], [-104, -74], [-106, -92], [-108, -106]] }
  ],
  kopru: { bas: [-84.5, 13], son: [-81.8, -9], genislik: 3.4 },
  demiryolu: true,
  nesneler: [
    { model: "survival_pack/Tent", konum: CADIR, boy: 2.6, aci: 0.5, engel: 1.9 },
    { model: "survival_pack/Bonfire_Fire", konum: [CADIR[0] + 4.5, CADIR[1] + 3.5], boy: 0.9, engel: 0.8 },
    { model: "nature_pack/WoodLog_Moss", konum: [CADIR[0] + 6.2, CADIR[1] + 2], boy: 0.5, aci: 1.2, engel: 0.6 },
    { ad: "sandik-kapali", model: "rpg_items_pack/Chest_Closed", konum: [-96, 22], boy: 0.75, aci: -0.6, engel: 0.6 },
    { ad: "sandik-acik", model: "rpg_items_pack/Chest_Open", konum: [-96, 22], boy: 0.95, aci: -0.6, gizli: true },
    { model: "medieval_village_pack/House_1", konum: KULUBE, boy: 6.5, aci: 0, engel: 3.8 },
    { model: "medieval_village_pack/Fence", konum: [KULUBE[0] - 5, KULUBE[1] + 3], boy: 1, aci: -0.2 },
    { model: "medieval_village_pack/Well", konum: [KULUBE[0] + 6, KULUBE[1] + 5], boy: 2.2, engel: 1.2 },
    { model: "kapi", konum: KAPI, boy: 16, aci: 0, yukari: -0.3, engel: 0 }
  ],
  isiklar: [
    { ad: "ates", konum: [CADIR[0] + 4.5, CADIR[1] + 3.5], yukseklik: 1, renk: 0xff8a3a, guc: 3, mesafe: 12, tur: "ates" },
    { ad: "kulube", konum: [KULUBE[0] + 1.5, KULUBE[1] + 3.2], yukseklik: 2, renk: 0xffb060, guc: 3.5, mesafe: 12, tur: "gece" }
  ],
  bitkiler: [
    /* kıyı ağaçlığı ve koru: söğüt ve kavak (uydu verisinde ağaç görünen yerler) */
    { ad: "kiyi-sogut", modeller: ["sogut"], siniflar: [ORTU.agac, ORTU.sulak], su: [1.2, 14], siklik: 4, boy: [7, 10], engel: 0.5 },
    { ad: "koru-kavak", modeller: ["kavak", "kavak", "sogut"], siniflar: [ORTU.agac], su: [14, Infinity], siklik: 4, boy: [12, 17], engel: 0.4 },
    /* nehir boyunca ve köy yollarında kavak sıraları */
    { ad: "kiyi-kavak", modeller: ["kavak"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.cali], su: [2.5, 7], siklik: 0.9, boy: [12, 16], engel: 0.4 },
    { ad: "yol-kavagi", modeller: ["kavak", "kavak", "sogut"], yol: { ad: "orman", uzaklik: [3.5, 14] }, su: [3, Infinity], siklik: 5, boy: [10, 16], engel: 0.4 },
    { ad: "kamis", modeller: ["kamis"], su: [0.4, 2.6], siklik: 7, boy: [1.2, 1.8], golge: false, yakin: 60 },
    /* bozkır yamaçlarında seyrek ardıç ve çalı */
    { ad: "ardic", modeller: ["ardic"], siniflar: [ORTU.cayir, ORTU.cali], su: [16, Infinity], siklik: 0.14, egim: 0.75, boy: [2, 3.6], engel: 0.35 },
    { ad: "cali", modeller: ["cali"], siniflar: [ORTU.cali, ORTU.cayir, ORTU.agac], siklik: 0.5, boy: [0.6, 1.1], golge: false, yakin: 80 },
    { ad: "kaya", modeller: ["nature_pack/Rock_1", "nature_pack/Rock_2", "nature_pack/Rock_Moss_1"], enAzEgim: 0.34, siklik: 0.2, boy: [0.4, 1.3], engel: 0.4, yakin: 40 },
    { ad: "ot", modeller: ["ot"], siniflar: [ORTU.cayir, ORTU.tarla, ORTU.agac, ORTU.cali], siklik: 3, boy: [0.35, 0.6], golge: false, yakin: 25 }
  ],
  bosYerler: { cadir: 10, sandik: 4, kulube: 10, kapi: 10 },
  /* çoban ve Akkaraman sürüsü kampın doğusundaki çayırda */
  kisiler: [{ ad: "coban", model: "coban", konum: [-74, 40], aci: -2.2 }],
  surular: [{ model: "koyun", merkez: [-66, 50], yaricap: 11, adet: 9 }],
  atesBocekleri: { yol: "orman", genislik: 30, adet: 260 },
  karanlikGecit: { aksesuar: "el-feneri", mesaj: "Köprünün ötesindeki orman çok karanlık. Önce bir ışık lazım: kamptaki çadıra git." },
  pusula: { yol: "orman", sapma: 16 }
};
