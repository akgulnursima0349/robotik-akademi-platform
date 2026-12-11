/* C++ konsol kipi: Arduino yorumlayıcısının bilgisayardaki C++ gibi çalışan hâli (C++ Atölyesi).
   int main() ile başlar; cout ile ekrana yazar, cin ile girdi okur. int 32 bittir, ondalıklı sayılar
   gerçek C++'taki gibi 6 anlamlı basamakla yazılır (fixed ve setprecision ile değiştirilebilir). */
import type { Deger, KitaplikNesnesi } from "./deger";

/** konsol kipinde kullanılabilen başlık dosyaları */
export const KONSOL_BASLIKLARI = new Set(["iostream", "string", "cmath", "iomanip", "cstdlib"]);

/** cout, cin ve biçim ayarları: yorumlayıcı bu sınıf adlarına bakarak << ve >> işlemlerini yönetir */
export const AKIS = { cikis: "ostream", giris: "istream", sabit: "fixed", basamak: "setprecision" } as const;

const akisNesnesi = (sinif: string, ad: string): KitaplikNesnesi => ({
  sinif,
  metot() { throw new Error(`${ad} ile metot çağrılmaz: ${ad === "cin" ? "cin >> x;" : "cout << x;"} gibi yaz.`); }
});
export const COUT = (): KitaplikNesnesi => akisNesnesi(AKIS.cikis, "cout");
export const CIN = (): KitaplikNesnesi => akisNesnesi(AKIS.giris, "cin");
export const FIXED = (): KitaplikNesnesi => akisNesnesi(AKIS.sabit, "fixed");
export function setprecision(n: number): KitaplikNesnesi & { basamak: number } {
  return { ...akisNesnesi(AKIS.basamak, "setprecision"), basamak: n };
}

/** konsol kipinin sabitleri (Arduino'nun HIGH, LOW, A0… sabitleri burada yok) */
export const KONSOL_SABITLERI: Record<string, Deger> = {
  endl: { t: "metin", v: "\n" },
  M_PI: { t: "float", v: Math.PI }
};
/** cout, cin ve fixed: genel kapsamda hazır duran nesneler */
export const KONSOL_NESNELERI = ["cout", "cin", "fixed"] as const;

/** konsol kipinin yerleşik fonksiyonları: [en az, en çok] argüman */
export const KONSOL_YERLESIKLERI: Record<string, [number, number]> = {
  abs: [1, 1], min: [2, 2], max: [2, 2], pow: [2, 2], sqrt: [1, 1], sin: [1, 1], cos: [1, 1], tan: [1, 1],
  floor: [1, 1], ceil: [1, 1], round: [1, 1], getline: [2, 2], setprecision: [1, 1], to_string: [1, 1]
};

/** cout'un sayı biçimi: fixed açıksa virgülden sonra basamak sayısı, değilse anlamlı basamak sayısı */
export interface CoutBicimi { sabit: boolean; basamak: number }

/** cout << değer: C++'taki varsayılan biçim (%g, 6 anlamlı basamak) ya da fixed */
export function coutYazisi(d: Deger, b: CoutBicimi = { sabit: false, basamak: 6 }): string {
  switch (d.t) {
    case "String": case "metin": return d.v;
    case "char": return String.fromCharCode(d.v & 0xff);
    case "float": return ondalikYazisi(d.v, b);
    case "void": return "";
    default: return String(d.v);
  }
}

function ondalikYazisi(v: number, b: CoutBicimi): string {
  if (Number.isNaN(v)) return "nan";
  if (!Number.isFinite(v)) return v < 0 ? "-inf" : "inf";
  if (b.sabit) return v.toFixed(Math.min(Math.max(b.basamak, 0), 20));
  const p = Math.min(Math.max(b.basamak, 1), 17);
  if (v === 0) return "0";
  const yuvarlak = Number(v.toPrecision(p));
  const us = Math.floor(Math.log10(Math.abs(yuvarlak)));
  if (us < -4 || us >= p) {
    /* bilimsel yazım: 1.5e+07 */
    const [taban, ust] = yuvarlak.toExponential(p - 1).split("e");
    const t = taban.includes(".") ? taban.replace(/0+$/, "").replace(/\.$/, "") : taban;
    const n = Number(ust);
    return `${t}e${n < 0 ? "-" : "+"}${String(Math.abs(n)).padStart(2, "0")}`;
  }
  const s = yuvarlak.toFixed(Math.max(0, p - 1 - us));
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
}

/** to_string(): tamsayı olduğu gibi, ondalıklı sayı 6 basamakla (3.140000) */
export function toStringYazisi(d: Deger): string {
  if (d.t === "float") return Number.isFinite(d.v) ? d.v.toFixed(6) : coutYazisi(d);
  return coutYazisi(d);
}

/** cin'in okuduğu girdi: boşlukla ayrılmış sözcükler ve getline için satırlar */
export class Girdi {
  private i = 0;
  constructor(private readonly metin: string) {}
  /** boşlukları atlar, bir sonraki sözcüğü verir; girdi bittiyse null */
  sozcuk(): string | null {
    const m = this.metin;
    while (this.i < m.length && /\s/.test(m[this.i])) this.i++;
    if (this.i >= m.length) return null;
    const bas = this.i;
    while (this.i < m.length && !/\s/.test(m[this.i])) this.i++;
    return m.slice(bas, this.i);
  }
  /** satırın kalanını verir ve satır sonunu tüketir; girdi bittiyse null */
  satir(): string | null {
    const m = this.metin;
    if (this.i >= m.length) return null;
    const son = m.indexOf("\n", this.i);
    const s = m.slice(this.i, son < 0 ? m.length : son).replace(/\r$/, "");
    this.i = son < 0 ? m.length : son + 1;
    return s;
  }
}
