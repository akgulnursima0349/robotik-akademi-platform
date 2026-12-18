/* Robi ile Yol Bul ilerlemesi (bu cihazda; giriş yapmış öğrencide buluta eşitlenir).
   Çocuğa gösterilmez: deneme, yardım basamağı ve süre yalnız öğretmen raporu içindir. */
import { OYUN_BAHCESI_KAYIT_ANAHTARI } from "@sra/mufredat/okul-oncesi";

export interface BolumKaydi { bitti: boolean; deneme: number; yardim: number; sure: number }
export interface OyunBahcesiVerisi { bolumler: Record<string, BolumKaydi>; acikBolgeler: number[]; ad: string }

const bos = (): OyunBahcesiVerisi => ({ bolumler: {}, acikBolgeler: [], ad: "" });
let v = bos();
try { const h = localStorage.getItem(OYUN_BAHCESI_KAYIT_ANAHTARI); if (h) v = { ...v, ...JSON.parse(h) }; } catch { /* depolama kapalı */ }
let dinleyici: (() => void) | null = null;
const sakla = () => { try { localStorage.setItem(OYUN_BAHCESI_KAYIT_ANAHTARI, JSON.stringify(v)); } catch { /* yok */ } };
const yaz = () => { sakla(); dinleyici?.(); };
const kayit = (k: string): BolumKaydi => (v.bolumler[k] ??= { bitti: false, deneme: 0, yardim: 0, sure: 0 });

export const ilerleme = {
  bitti: (k: string) => !!v.bolumler[k]?.bitti,
  kayit: (k: string): BolumKaydi | undefined => v.bolumler[k],
  bolgeBitenSayisi: (b: number) => Object.entries(v.bolumler).filter(([k, r]) => r.bitti && k.startsWith(`${b}.`) && k.split(".").length === 2).length,
  /** Bir bölge, önceki bölge bittiyse ya da öğretmen açtıysa açıktır. */
  bolgeAcik: (b: number) => b === 1 || v.acikBolgeler.includes(b) || ilerleme.bolgeBitenSayisi(b - 1) >= 13,
  denemeEkle(k: string) { kayit(k).deneme++; yaz(); },
  yardimKaydet(k: string, basamak: number) { const r = kayit(k); r.yardim = Math.max(r.yardim, basamak); yaz(); },
  bitir(k: string, sureMs: number) { const r = kayit(k); r.sure = r.bitti ? Math.min(r.sure, sureMs) : sureMs; r.bitti = true; yaz(); },
  get ad() { return v.ad; },
  set ad(a: string) { v.ad = a.trim().slice(0, 40); yaz(); },
  bolgeAc(b: number, acik: boolean) { v.acikBolgeler = acik ? [...new Set([...v.acikBolgeler, b])] : v.acikBolgeler.filter((x) => x !== b); yaz(); },
  acikBolgeler: () => [...v.acikBolgeler],
  sifirla() { v = bos(); yaz(); },
  veri: (): OyunBahcesiVerisi => JSON.parse(JSON.stringify(v)),
  birlestir(u: Partial<OyunBahcesiVerisi>) {
    for (const [k, r] of Object.entries(u.bolumler ?? {})) {
      const y = kayit(k);
      y.deneme = Math.max(y.deneme, r.deneme ?? 0);
      y.yardim = Math.max(y.yardim, r.yardim ?? 0);
      if (r.bitti) y.sure = y.bitti ? Math.min(y.sure, r.sure ?? y.sure) : r.sure ?? 0;
      y.bitti ||= !!r.bitti;
    }
    v.acikBolgeler = [...new Set([...v.acikBolgeler, ...(u.acikBolgeler ?? [])])];
    if (!v.ad && u.ad) v.ad = u.ad;
    sakla();
  },
  dinle(f: () => void) { dinleyici = f; }
};
