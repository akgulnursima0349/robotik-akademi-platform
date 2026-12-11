/* Çalışma zamanı değerleri ve Arduino Uno'daki sayı türlerinin davranışı (16 bit int, 32 bit long, taşma, tamsayı bölmesi). */
import type { TemelTur } from "./agac";

export interface KitaplikNesnesi {
  sinif: string;
  /** metot çağrısı; dönüş değeri sayı, metin ya da hiçbir şey */
  metot(ad: string, argumanlar: Deger[], satir: number): Deger | void;
  /** nokta ile okunan üye (sayı ya da iç içe nesne) */
  uye?(ad: string): Deger;
}
export type Deger =
  | { t: Exclude<TemelTur, "String" | "metin" | "void">; v: number }
  | { t: "String" | "metin"; v: string }
  | { t: "void"; v: undefined }
  | { t: "dizi"; eleman: TemelTur; v: Hucre[] }
  | { t: "nesne"; v: KitaplikNesnesi };

/** değişken hücresi: türü sabit, değeri değişir */
export interface Hucre { tur: TemelTur | "dizi" | "nesne"; v: Deger; sabit?: boolean }

export const SAYI_TURLERI = new Set<string>(["int", "uint", "long", "ulong", "byte", "char", "bool", "float"]);
export const sayiMi = (d: Deger): d is { t: Exclude<TemelTur, "String" | "metin" | "void">; v: number } => SAYI_TURLERI.has(d.t);
export const BOYUT: Record<string, number> = { int: 2, uint: 2, long: 4, ulong: 4, float: 4, byte: 1, char: 1, bool: 1, String: 6 };
export const BOS: Deger = { t: "void", v: undefined };

/** int'in bit genişliği: Arduino Uno'da 16, bilgisayardaki C++'ta (konsol kipi) 32. Yorumlayıcı çalışırken ayarlar. */
let intBit: 16 | 32 = 16;
export function intGenisligi(b: 16 | 32) { intBit = b; }
export const intGenisligiNe = () => intBit;

/** sayıyı türün sınırlarına sarar (Arduino Uno'daki gibi; konsol kipinde int ve unsigned int 32 bit) */
export function sar(t: string, v: number): number {
  switch (t) {
    case "float": return v;
    case "bool": return v ? 1 : 0;
    case "int": return intBit === 32 ? Math.trunc(v) | 0 : (Math.trunc(v) << 16) >> 16;
    case "uint": return intBit === 32 ? Math.trunc(v) >>> 0 : Math.trunc(v) & 0xffff;
    case "long": return Math.trunc(v) | 0;
    case "ulong": return Math.trunc(v) >>> 0;
    case "byte": return Math.trunc(v) & 0xff;
    case "char": return (Math.trunc(v) << 24) >> 24;
    default: return v;
  }
}
const SIRA: Record<string, number> = { bool: 0, char: 0, byte: 0, int: 1, uint: 2, long: 3, ulong: 4, float: 5 };
/** iki sayı türünün işlem sonucunda vardığı tür (C'nin alışılmış aritmetik dönüşümü, AVR'de) */
export function ortakTur(a: string, b: string): "int" | "uint" | "long" | "ulong" | "float" {
  const s = Math.max(SIRA[a] ?? 1, SIRA[b] ?? 1, 1);
  return (["int", "int", "uint", "long", "ulong", "float"] as const)[s];
}
export const sayi = (t: Exclude<TemelTur, "String" | "metin" | "void">, v: number): Deger => ({ t, v: sar(t, v) });

/** Serial.print ve String(...) biçimlendirmesi */
export function yaziya(d: Deger, bicim?: number): string {
  switch (d.t) {
    case "String": case "metin": return d.v;
    case "char": return bicim === undefined ? String.fromCharCode(d.v & 0xff) : tabanli(d.v, bicim);
    case "float": {
      if (Number.isNaN(d.v)) return "nan";
      if (!Number.isFinite(d.v)) return "inf";
      return d.v.toFixed(bicim ?? 2);
    }
    case "void": return "";
    case "dizi": return "[dizi]";
    case "nesne": return `[${d.v.sinif}]`;
    default: return bicim === undefined ? String(d.v) : tabanli(d.v, bicim);
  }
}
function tabanli(v: number, taban: number): string {
  if (![2, 8, 10, 16].includes(taban)) return String(v);
  return (v < 0 && taban !== 10 ? v >>> 0 : v).toString(taban).toUpperCase();
}
