/* Blok programı: komut blokları ve içine blok alan kaplar (tekrarla, eğer, bitene kadar tekrarla).
   Çalıştırma doğrudan ızgara motorunda (Python'suz); aynı program Python'a da çevrilebilir ("Bunun Python'u"). */
import { KarKureme, RobotDurdu, type DurmaSebebi, type Kare, type BlokKosul as Kosul } from "@sra/robot-motoru";

export type KomutTuru = "ileri" | "sol" | "sag";
export type { BlokTuru, BlokKosul as Kosul } from "@sra/robot-motoru";
import type { BlokTuru } from "@sra/robot-motoru";
export interface KomutBlogu { id: string; tur: KomutTuru }
export interface TekrarBlogu { id: string; tur: "tekrar"; sayi: number; ic: Blok[] }
export interface EgerBlogu { id: string; tur: "eger"; kosul: Kosul; ic: Blok[] }
export interface KadarBlogu { id: string; tur: "kadar"; ic: Blok[] }
export type KapBlogu = TekrarBlogu | EgerBlogu | KadarBlogu;
export type Blok = KomutBlogu | KapBlogu;
export const kapMi = (b: Blok): b is KapBlogu => b.tur === "tekrar" || b.tur === "eger" || b.tur === "kadar";

let sayac = 0;
export const yeniBlok = (tur: BlokTuru): Blok => {
  const id = "b" + ++sayac;
  if (tur === "tekrar") return { id, tur, sayi: 2, ic: [] };
  if (tur === "eger") return { id, tur, kosul: "onu-kapali", ic: [] };
  if (tur === "kadar") return { id, tur, ic: [] };
  return { id, tur };
};

export const BLOK_AD: Record<BlokTuru, string> = { ileri: "ileri git", sol: "sola dön", sag: "sağa dön", tekrar: "tekrarla", eger: "eğer", kadar: "bitene kadar tekrarla" };
export const KOSULLAR: { kosul: Kosul; ad: string; py: string }[] = [
  { kosul: "onu-kapali", ad: "önüm kapalıysa", py: "not onu_acik()" },
  { kosul: "onu-acik", ad: "önüm açıksa", py: "onu_acik()" },
  { kosul: "sagi-acik", ad: "sağım açıksa", py: "sagi_acik()" },
  { kosul: "solu-acik", ad: "solum açıksa", py: "solu_acik()" }
];
const PY: Record<KomutTuru, string> = { ileri: "ileri()", sol: "sola_don()", sag: "saga_don()" };

/** Bütün blokların sayısı (kap blokları da bir sayılır) */
export function blokSay(p: Blok[]): number {
  return p.reduce((t, b) => t + 1 + (kapMi(b) ? blokSay(b.ic) : 0), 0);
}

export function pythona(p: Blok[], girinti = ""): string {
  if (!p.length) return girinti ? girinti + "pass\n" : "";
  const ic = girinti + "    ";
  return p.map((b) => {
    if (b.tur === "tekrar") return `${girinti}for i in range(${b.sayi}):\n${pythona(b.ic, ic)}`;
    if (b.tur === "eger") return `${girinti}if ${KOSULLAR.find((k) => k.kosul === b.kosul)!.py}:\n${pythona(b.ic, ic)}`;
    if (b.tur === "kadar") return `${girinti}while havuc_var():\n${pythona(b.ic, ic)}`;
    return `${girinti}${PY[b.tur]}\n`;
  }).join("");
}

/** Blok id'sini bul (program içinde, iç içe) */
export function bul(p: Blok[], id: string): { liste: Blok[]; i: number } | null {
  for (let i = 0; i < p.length; i++) {
    if (p[i].id === id) return { liste: p, i };
    const b = p[i];
    if (kapMi(b)) { const r = bul(b.ic, id); if (r) return r; }
  }
  return null;
}

/** Kısa yazımı programa çevirir: i ileri, l sol, r sağ, 3(...) tekrarla, ?k(...) eğer (a önü açık, k önü kapalı,
    s sağı açık, l solu açık), *(...) havuçlar bitene kadar. Hata Avcısı bölümlerinin hazır programları bununla yazılır. */
export function kisaYazim(s: string): Blok[] {
  let i = 0;
  const KOSUL: Record<string, Kosul> = { a: "onu-acik", k: "onu-kapali", s: "sagi-acik", l: "solu-acik" };
  const liste = (): Blok[] => {
    const r: Blok[] = [];
    while (i < s.length && s[i] !== ")") {
      const c = s[i];
      if (/\d/.test(c)) { i += 2; const b = yeniBlok("tekrar") as TekrarBlogu; b.sayi = Number(c); b.ic = liste(); i++; r.push(b); }
      else if (c === "?") { const b = yeniBlok("eger") as EgerBlogu; b.kosul = KOSUL[s[i + 1]]; i += 3; b.ic = liste(); i++; r.push(b); }
      else if (c === "*") { i += 2; const b = yeniBlok("kadar") as KadarBlogu; b.ic = liste(); i++; r.push(b); }
      else if (c === " ") i++;
      else { r.push(yeniBlok(c === "i" ? "ileri" : c === "l" ? "sol" : "sag")); i++; }
    }
    return r;
  };
  return liste();
}

export interface CalismaSonucu { sim: KarKureme; bloklar: (string | null)[]; durdu: DurmaSebebi | null }

/** "Bitene kadar" döngüsünün en çok dönüşü; aşılırsa (ör. hiç ilerlemeyen döngü) program durur */
export const DONGU_SINIRI = 200;

/** Programı motorda çalıştırır. İzdeki her kare için o kareyi üreten bloğun id'si (bloklar[i]) tutulur. */
export function calistir(p: Blok[], harita: readonly string[], yon: 0 | 1 | 2 | 3): CalismaSonucu {
  const sim = new KarKureme(harita, yon, 9999);
  const bloklar: (string | null)[] = [null];
  const sart = (k: Kosul) => k === "onu-acik" ? sim.onuAcik() : k === "onu-kapali" ? !sim.onuAcik() : k === "sagi-acik" ? sim.sagiAcik() : sim.soluAcik();
  const yur = (liste: Blok[]) => {
    for (const b of liste) {
      if (b.tur === "tekrar") { for (let k = 0; k < b.sayi; k++) yur(b.ic); continue; }
      if (b.tur === "eger") { if (sart(b.kosul)) yur(b.ic); continue; }
      if (b.tur === "kadar") {
        let n = 0;
        while (sim.izgara.kalanKar() > 0) { if (++n > DONGU_SINIRI) sim.sonsuzDongu(); yur(b.ic); }
        continue;
      }
      if (b.tur === "ileri") sim.ileri(); else if (b.tur === "sol") sim.solaDon(); else sim.sagaDon();
      while (bloklar.length < sim.iz.length) bloklar.push(b.id);
    }
  };
  try { yur(p); } catch (e) { if (!(e instanceof RobotDurdu)) throw e; while (bloklar.length < sim.iz.length) bloklar.push(bloklar.at(-1) ?? null); }
  return { sim, bloklar, durdu: sim.durdu };
}

export const yildizHesapla = (basarili: boolean, bloklar: number, enAz: number): 0 | 1 | 2 | 3 =>
  !basarili ? 0 : bloklar <= enAz ? 3 : bloklar <= enAz + 2 ? 2 : 1;

export type { Kare };
