/* Ünite 4 derslerinin ortak parçaları. Ünite 3'ün yardımcıları da buradan alınır. */
import { mbot, eger, hareket, hareketSure, cizgi, kars, uzaklik, degil, ata, dg, artir, dur, mbekle, kadarBekle, type B, type Prog } from "../dsl";
import type { SinifSahnesi, Rol } from "../tipler";
export * from "../unite3/ortak";

export const MEB4 = "RK1.4.1, BTY.6.6.3 (ünite aralığı)";
export const GUVENLIK_MBOT = [
  "mBot'u yerde ya da kenarlı bir pistte çalıştır; masada çalıştırırsan düşebilir.",
  "Tekerleklere parmak, saç ya da kablo kaptırma; mBot'u tutarken önce anahtarını kapat.",
  "Pil bitince öğretmene söyle; pilleri kendin çıkarıp takma."
];
export const sinif = (no: number, rol: Rol, ad: string, yonerge: string, liste: string[], ipucu?: string): SinifSahnesi =>
  ({ no, rol, tur: "sinif", ad, yonerge, liste, ...(ipucu ? { ipucu } : {}) });

/* ---------- mBot programları ---------- */
/** iki sensörle çizgi izleme: ikisi siyah ileri, sol siyah sola, sağ siyah sağa; beyaz: ikisi beyazken ileri */
export const izle = (g = 50, dn = 40, opt: { beyaz?: boolean; ters?: boolean; sagYok?: boolean } = {}): Prog => {
  const [sol, sag] = opt.ters ? ["sag", "sol"] as const : ["sol", "sag"] as const;
  const dallar: [B, B[]][] = [[cizgi("ikisi-siyah"), [hareket("ileri", g)]], [cizgi("sol-siyah"), [hareket(sol, dn)]]];
  if (!opt.sagYok) dallar.push([cizgi("sag-siyah"), [hareket(sag, dn)]]);
  if (opt.beyaz) dallar.push([cizgi("ikisi-beyaz"), [hareket("ileri", g)]]);
  return mbot([], [eger(dallar)]);
};
/** hafızalı izleme: çizgiyi kaybedince en son hangi yana dönüldüyse o yana dön */
export const hafizali = (g = 40, dn = 60): Prog => mbot([ata("son", 1)], [eger([
  [cizgi("ikisi-siyah"), [hareket("ileri", g)]],
  [cizgi("sol-siyah"), [hareket("sol", dn), ata("son", 1)]],
  [cizgi("sag-siyah"), [hareket("sag", dn), ata("son", 2)]]
], [eger([[kars(dg("son"), "==", 1), [hareket("sol", dn)]]], [hareket("sag", dn)])])]);
/** durak sayacı: kesik çizgide sayacı artır, n. durakta dur; gec: kesikten çıkış bloğu (yoksa sayaç bir kesikte defalarca artar) */
export const sayac = (n: number, gec: B | null): Prog => mbot([ata("durak", 0)], [eger([[kars(dg("durak"), "<", n),
  [eger([[cizgi("ikisi-beyaz"), [artir("durak", 1), ...(gec ? [gec] : [])]]], [hareket("ileri", 40)])]]], [dur()])]);
export const KESIKTEN_CIK = kadarBekle(degil(cizgi("ikisi-beyaz")));
/** labirent: öndeki duvar yakınsa sağa bak; orası da kapalıysa sola dön (sağdan iki kat) */
export const labirent = (esik = 8, donus = 0.36, opt: { durBak?: boolean } = {}): Prog => mbot([], [eger([[kars(uzaklik(), "<", esik), [
  ...(opt.durBak ? [dur(), mbekle(0.5)] : []), hareketSure("sag", 50, donus), eger([[kars(uzaklik(), "<", 30), [hareketSure("sol", 50, donus * 2)]]])]]], [hareket("ileri", 40)])]);
/* sumo */
export const KENAR: [B, B[]] = [degil(cizgi("ikisi-siyah")), [hareketSure("geri", 78, 0.25), hareketSure("sag", 67, 0.25)]];
export const RAKIP: [B, B[]] = [kars(uzaklik(), "<", 50), [hareket("ileri", 100)]];
export const SUMO_TAM = mbot([], [eger([KENAR, RAKIP], [hareket("sag", 67)])]);
export const SUMO_ARA = mbot([], [eger([RAKIP], [hareket("sag", 67)])]);
export const SUMO_KENAR = mbot([], [eger([KENAR], [hareket("ileri", 50)])]);
export const SUMO_KENARSIZ = mbot([], [eger([RAKIP], [hareket("ileri", 50)])]);
