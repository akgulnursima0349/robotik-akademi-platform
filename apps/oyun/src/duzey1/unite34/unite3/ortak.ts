/* Ünite 3 derslerinin ortak parçaları: ortamlar, ölçüt kalıpları, tepsi ve kit sahnesi yardımcıları. */
import type { Devre } from "../../../lab/devre/devre";
import type { OrtamDurumu, HerOlcut } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import type { KitSahnesi } from "../tipler";

export const BOS: Devre = { parcalar: [], kablolar: [] };
export const GUNDUZ_GECE: OrtamDurumu[] = [
  { id: "gunduz", etiket: "Gündüz", ortam: { isik: 800 } },
  { id: "gece", etiket: "Gece", ortam: { isik: 5 } }
];
/** gündüz → gece → gündüz, her biri 2,5–3 s */
export const GUN_GECE_SENARYO = { sure: 9000, olaylar: [{ bas: 0, bit: 3000, ortam: "gunduz" }, { bas: 3000, bit: 6000, ortam: "gece" }, { bas: 6000, bit: 9000, ortam: "gunduz" }] };

export const yanik = (led: string = "herhangi"): Beklenen => ({ led, yanik: true });
export const sonuk = (led: string = "herhangi"): Beklenen => ({ led, yanik: false });
/** LED (ya da L ışığı) en az 1 sn kesintisiz yanık */
export const LED_YANIK: HerOlcut[] = [{ t: "durum", beklenen: [yanik()], sure: 1000 }];
/** yanık ms, sönük ms; iki tur, ±%20 */
export const kirp = (yan: number, son: number, b: (y: boolean) => Beklenen = (y) => (y ? yanik() : sonuk()), tur = 2): HerOlcut =>
  ({ t: "sira", adimlar: [{ beklenen: [b(true)], enAz: yan * 0.8, enCok: yan * 1.2 }, { beklenen: [b(false)], enAz: son * 0.8, enCok: son * 1.2 }], tur });

/** iki basış: 0,2–1,7 s ve 3,5–4,7 s (ilk basış erken: "bırakıkken sönük" ölçütü basıştan önce dolmasın) */
export const BASIS_SENARYO = { sure: 6500, olaylar: [{ bas: 200, bit: 1700, buton: true as const }, { bas: 3500, bit: 4700, buton: true as const }] };
/** beş kısa basış (anahtar ölçütü için) */
export const BES_BASIS = { sure: 9000, olaylar: [1000, 2500, 4000, 5500, 7000].map((b) => ({ bas: b, bit: b + 600, buton: true as const })) };
/** engel uzakta → yakında → uzakta (cm) */
export const yaklas = (uzak = 60, yakin = 10) => ({ sure: 9000, olaylar: [{ bas: 0, bit: 3000, mesafe: uzak }, { bas: 3000, bit: 6000, mesafe: yakin }, { bas: 6000, bit: 9000, mesafe: uzak }] });
/** engel yakında → uzakta → yakında: "uzakta sus" ölçütü ancak bir uyarıdan sonra dolabilir */
export const uzaklas = (uzak = 60, yakin = 10) => ({ sure: 9000, olaylar: [{ bas: 0, bit: 3000, mesafe: yakin }, { bas: 3000, bit: 6000, mesafe: uzak }, { bas: 6000, bit: 9000, mesafe: yakin }] });

/** devredeki parçaları ve kabloları (2 yedek kabloyla) tepsiye koyar; hazır devredekiler düşülür */
export function tepsi(dv: Devre, hazir: Devre = BOS, ekstra: [string, number][] = []): [string, number][] {
  const say = new Map<string, number>();
  for (const p of dv.parcalar) say.set(p.tur, (say.get(p.tur) ?? 0) + 1);
  for (const p of hazir.parcalar) say.set(p.tur, (say.get(p.tur) ?? 0) - 1);
  const kablo = dv.kablolar.length - hazir.kablolar.length;
  const t = [...say].filter(([, n]) => n > 0) as [string, number][];
  for (const [ad, n] of ekstra) t.push([ad, n]);
  t.push(["kablo", Math.max(2, kablo + 2)]);
  return t;
}
/** devreden kablo (sıra numarasıyla) ya da parça (kimliğiyle) çıkarır */
export function cikar(dv: Devre, n: { kablo?: number[]; parca?: string[] }): Devre {
  const c: Devre = JSON.parse(JSON.stringify(dv));
  c.kablolar = c.kablolar.filter((_, i) => !n.kablo?.includes(i));
  c.parcalar = c.parcalar.filter((p) => !n.parca?.includes(p.id));
  return c;
}
export const kit = (no: number, ad: string, yonerge: string, benzetim: number, malzeme: [string, number][], adimlar: string[], guvenlik: string[], kanit: KitSahnesi["kanit"] = "ogretmen"): KitSahnesi =>
  ({ no, rol: "kit", tur: "kit", ad, yonerge, benzetim, malzeme, adimlar, guvenlik, kanit });
export const KIT_TEMEL: [string, number][] = [["uno", 1], ["usb", 1], ["breadboard", 1]];
export const GUVENLIK_TEMEL = ["Devreyi kurarken USB kablosu takılı olmasın; kurduktan sonra öğretmen bakınca tak.", "Bir parça ısınırsa ya da koku gelirse USB'yi hemen çek ve öğretmene söyle."];
