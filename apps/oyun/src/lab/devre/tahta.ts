/* Breadboard ve Arduino Uno pinleri: delikler, pinler ve hangi deliklerin içeriden bağlı olduğu. */

/** Breadboard: 20 sütun; üstte + ve − rayları, a–e ve f–j yarıları. Her sütunun her yarısı kendi içinde bağlıdır. */
export const SUTUN = 20;
export const SATIRLAR = ["+", "-", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as const;
export type Satir = (typeof SATIRLAR)[number];
export interface Delik { sutun: number; satir: Satir }

/** Arduino Uno'nun bağlanabilir pinleri */
export const DIJITAL_PINLER = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"] as const;
export const ANALOG_PINLER = ["A0", "A1", "A2", "A3", "A4", "A5"] as const;
export const GUC_PINLERI = ["5V", "3.3V", "GND"] as const;
export type PinAdi = (typeof DIJITAL_PINLER)[number] | (typeof ANALOG_PINLER)[number] | (typeof GUC_PINLERI)[number];
export const PWM_PINLERI = new Set(["3", "5", "6", "9", "10", "11"]);

/** yorumlayıcıdaki pin numarası (A0 = 14) ↔ pin adı */
export function pinNumarasi(p: PinAdi): number | null {
  if (/^\d+$/.test(p)) return Number(p);
  if (/^A\d$/.test(p)) return 14 + Number(p.slice(1));
  return null;
}
export function pinAdi(n: number): PinAdi { return (n >= 14 ? `A${n - 14}` : String(n)) as PinAdi; }

export type Uc = { tur: "delik"; delik: Delik } | { tur: "pin"; pin: PinAdi };

/** deliğin içeriden bağlı olduğu iletken şeridin adı */
export function serit(d: Delik): string {
  if (d.satir === "+" || d.satir === "-") return `ray${d.satir}`;
  return `${"abcde".includes(d.satir) ? "ust" : "alt"}${d.sutun}`;
}
export function ucAnahtari(u: Uc): string { return u.tur === "pin" ? `pin:${u.pin}` : serit(u.delik); }
export const delikAnahtari = (d: Delik) => `${d.satir}${d.sutun}`;
export function delikGecerli(d: Delik): boolean { return d.sutun >= 0 && d.sutun < SUTUN && (SATIRLAR as readonly string[]).includes(d.satir); }
/** bir satırı aşağı/yukarı kaydırır (a → b); tahtanın dışına çıkarsa null */
export function satirKaydir(s: Satir, n: number): Satir | null { const i = SATIRLAR.indexOf(s) + n; return i >= 2 && i < SATIRLAR.length ? SATIRLAR[i] : null; }
