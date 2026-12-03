/* Eski kayıtlardaki çizgi izleme "kural tablosu" programlarını yeni blok programına çevirir:
   her kural bir "eğer" bloğu olur, sıra korunur. */
import type { Kural } from "./cizgi";
import type { LabKaydi } from "./kabuk/lab";

const DURUM: Record<string, string> = { "siyah,siyah": "0", "siyah,beyaz": "1", "beyaz,siyah": "2", "beyaz,beyaz": "3" };
const YON: Record<Kural["hareket"], string | null> = { ileri: "1", geri: "2", sola: "3", saga: "4", dur: null };

export function kurallardanKayit(kurallar: Kural[]): LabKaydi {
  type B = Record<string, unknown>;
  let sonraki: B | undefined;
  for (let i = kurallar.length - 1; i >= 0; i--) {
    const k = kurallar[i], yon = YON[k.hareket];
    const eylem: B = yon ? { type: "mbot_hareket", fields: { YON: yon }, inputs: { GUC: { shadow: { type: "math_number", fields: { NUM: k.hiz } } } } } : { type: "mbot_dur" };
    const b: B = { type: "controls_if", inputs: { IF0: { block: { type: "mbot_cizgi", fields: { PORT: "2", DURUM: DURUM[`${k.sol},${k.sag}`] } } }, DO0: { block: eylem } } };
    if (sonraki) b.next = { block: sonraki };
    sonraki = b;
  }
  const bloklar = { blocks: { languageVersion: 0, blocks: [{ type: "mbot_baslangic", x: 24, y: 24, next: { block: { type: "kontrol_surekli", inputs: sonraki ? { GOVDE: { block: sonraki } } : {} } } }] } };
  return { kod: { kip: "blok", bloklar, kod: "" } };
}

/** kayıttaki laboratuvar verisini yeni biçime getirir (tanınmıyorsa undefined) */
export function labKaydiOku(v: unknown): LabKaydi | undefined {
  if (Array.isArray(v) && v.every((k) => k && typeof k === "object" && "sol" in k && "hareket" in k)) return kurallardanKayit(v as Kural[]);
  if (v && typeof v === "object" && "kod" in v) return v as LabKaydi;
  return undefined;
}
