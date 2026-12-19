/* Düzey I (5-6. sınıf) ders tipleri ve doğrulayıcı. Bir ders: hikâye → kavram kartı → sahneler → (Ünite 2'de) kod sahnesi → ders sonu.
   Ünite 1 kart sahneleri etkinlik verisi taşır; Ünite 2 blok sahneleri robot-motoru'nun Düzey I blok dilini kullanır. Saf veri. */
import {
  d1Ayristir, d1BlokSay, d1Calistir, d1Cpp, d1Turler, KisaYazimHatasi,
  type D1Blok, type D1BlokTuru, type D1Dunya, type D1Hedef, type D1Olay, type D1Toplama, type D1Yon
} from "@sra/robot-motoru";
import type { AkisVerisi, AyirVerisi, DoldurKutusu, DoldurVerisi, EtkinlikVerisi } from "../etkinlik";
import { duzeyBirGorseliVarMi } from "./gorseller";

export type SahneRolu = "gosteri" | "rehberli" | "serbest" | "hata" | "meydan" | "kod";
export type PaletOgesi =
  | "ileri" | "ileriN" | "sol" | "sag" | "tekrar" | "eger" | "kadar" | "bekle" | "eylem" | "bak" | "iken" | "girdi"
  | "degisken-ata" | "degisken-artir" | "olay-bayrak" | "olay-bosluk" | "olay-oklar" | "olay-su" | "kendi-blok";

interface SahneOrtak { no: number; ad: string; yonerge: string; ipucu?: string }
export interface KartSahnesi extends SahneOrtak { tur: "kart"; rol: Exclude<SahneRolu, "kod">; veri: EtkinlikVerisi }
export interface BlokSahnesi extends SahneOrtak {
  tur: "blok";
  rol: Exclude<SahneRolu, "kod">;
  haritalar: string[][];
  yon: D1Yon;
  palet: PaletOgesi[];
  hedef: D1Hedef;
  toplama?: D1Toplama;
  /** başvuru çözümü (kısa yazım) */
  cozum: string;
  /** 3 yıldız sınırı: çözümün blok sayısı */
  enAz: number;
  /** rehberli ve hata sahnelerinde açılıştaki program; rehberlide bloklar kilitlidir */
  baslangic?: string;
  yeniBlok?: PaletOgesi[];
  kopruAcilma?: number;
  degiskenler?: string[];
  baslangicDegerleri?: Record<string, number>;
  olaySirasi?: D1Olay[];
  /** kendi blok adları: A → "basamakIn" */
  fonk?: Record<string, string>;
  /** programdan önce açılan soru; yanlış cevap hata sayılmaz */
  onSoru?: { soru: string; secenekler: string[]; dogru: number; aciklama: string };
  not?: string;
}
export interface KodSahnesi extends SahneOrtak { tur: "kod"; rol: "kod"; kaynak: number }
export type DuzeyBirSahnesi = KartSahnesi | BlokSahnesi | KodSahnesi;

export interface DuzeyBirDersi {
  kimlik: string;
  no: string;
  ad: string;
  hedef: string;
  mebKod: string;
  hikaye: string[];
  kavram: string[];
  biliyor: string;
  etkinlik: string[];
  ogretmen: string[];
  gorseller: string[];
  /** Ünite 2: eylem bloğunun dersteki adı ("fide dik") */
  eylemAdi?: string;
  /** 2.7: programlar olay şapkalarıyla çalışır */
  olayKipi?: boolean;
  /** Ünite 2 kod sahnesi: C++ adları ve soru */
  kod?: { eylem: string; fonk: Record<string, string>; soru: string; secenekler: string[]; dogru: number; aciklama?: string };
  sahneler: DuzeyBirSahnesi[];
}

/** sahnenin motor ayarları */
export function sahneDunyasi(d: DuzeyBirDersi, s: BlokSahnesi): D1Dunya {
  return {
    haritalar: s.haritalar, yon: s.yon, toplama: s.toplama, hedef: s.hedef, kopruAcilma: s.kopruAcilma,
    baslangicDegerleri: s.baslangicDegerleri, olayKipi: d.olayKipi, olaySirasi: s.olaySirasi
  };
}

const PALET_ESLE: Partial<Record<D1BlokTuru, PaletOgesi>> = {
  ileri: "ileri", ileriN: "ileriN", sol: "sol", sag: "sag", tekrar: "tekrar", tekrarP: "girdi", eger: "eger", kadar: "kadar",
  iken: "iken", ata: "degisken-ata", artir: "degisken-artir", bekle: "bekle", eylem: "eylem", bak: "bak", tanim: "kendi-blok", cagri: "kendi-blok"
};
const OLAY_PALET: Record<D1Olay, PaletOgesi> = { bayrak: "olay-bayrak", bosluk: "olay-bosluk", su: "olay-su", ">": "olay-oklar", "<": "olay-oklar", "^": "olay-oklar", v: "olay-oklar" };

/** programın kullandığı palet öğeleri */
export function paletIhtiyaci(p: readonly D1Blok[], acc = new Set<PaletOgesi>()): Set<PaletOgesi> {
  for (const b of p) {
    const e = PALET_ESLE[b.t];
    if (e) acc.add(e);
    if (b.t === "olay") acc.add(OLAY_PALET[b.ad]);
    if ("ic" in b) paletIhtiyaci(b.ic, acc);
  }
  return acc;
}

export const cumleSay = (s: string) => s.split(/[.!?]/).filter((x) => x.trim()).length;

const kartSorunlari = (v: EtkinlikVerisi): string[] => {
  const r: string[] = [];
  if (v.tur === "ayir") {
    const kut = new Set(v.kutular.map((k) => k.kimlik));
    const adlar = new Set(v.kartlar.map((k) => k.ad));
    for (const k of v.kartlar) if (!kut.has(k.kutu)) r.push(`“${k.ad}” kartının kutusu yok: ${k.kutu}`);
    for (const y of (v as AyirVerisi).yerlesik ?? []) {
      if (!adlar.has(y.kart)) r.push(`yerleşik kart listede yok: ${y.kart}`);
      if (!kut.has(y.kutu)) r.push(`yerleşik kutu yok: ${y.kutu}`);
    }
  } else if (v.tur === "sec") {
    v.sorular.forEach((q, i) => { if (q.dogru < 0 || q.dogru >= q.secenekler.length) r.push(`${i + 1}. sorunun doğrusu aralık dışında`); });
  } else if (v.tur === "bul") {
    if (new Set(v.sorular.map((q) => q.parca)).size !== v.sorular.length) r.push("bul: aynı parça iki kez soruluyor");
  } else if (v.tur === "coklu-sec") {
    if (!v.dogrular.every((d) => d >= 0 && d < v.secenekler.length)) r.push("çoklu seçimde doğru aralık dışında");
  } else if (v.tur === "doldur") {
    for (const s of (v as DoldurVerisi).satirlar) {
      const bos = (["girdi", "islem", "cikti"] as DoldurKutusu[]).filter((k) => s[k] === null);
      if (bos.length === 1) {
        if (typeof s.dogru !== "string" || !Array.isArray(s.secenekler) || !s.secenekler.includes(s.dogru)) r.push(`“${s.ad}”: doğru cevap seçeneklerde yok`);
      } else for (const k of bos) {
        const d = typeof s.dogru === "string" ? undefined : s.dogru[k];
        const sec = Array.isArray(s.secenekler) ? undefined : s.secenekler[k];
        if (!d || !sec?.includes(d)) r.push(`“${s.ad}”: ${k} kutusunun doğrusu seçeneklerde yok`);
      }
    }
  } else if (v.tur === "akis") r.push(...akisSorunlari(v));
  return r;
};

/** akış şemasının iç tutarlılığı (oklar, boş düğümler, senaryo yolları) */
export function akisSorunlari(v: AkisVerisi): string[] {
  const r: string[] = [];
  const dug = new Map(v.dugumler.map((d) => [d.kimlik, d]));
  for (const o of [...v.oklar, ...(v.dogruOklar ?? [])]) {
    if (!dug.has(o[0]) || !dug.has(o[1])) { r.push(`ok düğümsüz: ${o[0]}→${o[1]}`); continue; }
    if (dug.get(o[0])!.tur === "karar" && o.length < 3) r.push(`karar oku etiketsiz: ${o[0]}→${o[1]}`);
  }
  if (v.kip === "yerlestir") {
    const bos = v.dugumler.filter((d) => d.yazi === null).map((d) => d.kimlik).sort();
    const anahtar = Object.keys(v.dogru ?? {}).sort();
    if (bos.join() !== anahtar.join()) r.push("doğru yerleşimin anahtarları boş düğümlerle aynı değil");
    for (const y of Object.values(v.dogru ?? {})) if (!(v.kartlar ?? []).includes(y)) r.push(`doğru yazı kartlarda yok: ${y}`);
  }
  if (v.kip === "duzelt" && !v.dogruOklar) r.push("düzelt kipinde doğru oklar yok");
  if (v.kip === "calistir") for (const sen of v.senaryolar ?? []) {
    const cev = [...sen.cevaplar];
    for (let i = 0; i + 1 < sen.yol.length; i++) {
      const a = sen.yol[i], b = sen.yol[i + 1];
      const cik = v.oklar.filter((o) => o[0] === a);
      if (dug.get(a)?.tur === "karar") {
        const c = cev.shift();
        if (!cik.some((o) => o[1] === b && o[2] === c)) r.push(`senaryo ${sen.ad}: ${a}→${b} cevapla uyuşmuyor`);
      } else if (!cik.some((o) => o[1] === b)) r.push(`senaryo ${sen.ad}: ${a}→${b} oku yok`);
    }
    if (cev.length) r.push(`senaryo ${sen.ad}: artan cevap var`);
    if (dug.get(sen.yol[sen.yol.length - 1])?.tur !== "uc") r.push(`senaryo ${sen.ad}: bitişte bitmiyor`);
  }
  return r;
}

/** dersin bütün sahnelerini sınar; boş dizi = sorunsuz */
export function duzeyBirDersiDogrula(d: DuzeyBirDersi): string[] {
  const r: string[] = [];
  const yaz = (s: DuzeyBirSahnesi, m: string) => r.push(`${d.no} sahne ${s.no}: ${m}`);
  if (d.hikaye.length !== 2) r.push(`${d.no}: hikâye iki balon olmalı`);
  for (const g of d.gorseller) if (!duzeyBirGorseliVarMi(g)) r.push(`${d.no}: görsel katalogda yok: ${g}`);
  d.sahneler.forEach((s, i) => {
    if (s.no !== i + 1) yaz(s, "sahne numarası sırasız");
    if (cumleSay(s.yonerge) > 2) yaz(s, "yönerge iki cümleden uzun");
    if (s.tur === "kart") { for (const m of kartSorunlari(s.veri)) yaz(s, m); return; }
    if (s.tur === "kod") {
      const k = d.sahneler[s.kaynak - 1];
      if (!k || k.tur !== "blok") yaz(s, "kod sahnesinin kaynağı blok sahnesi değil");
      if (!d.kod) yaz(s, "dersin kod verisi yok");
      else if (d.kod.dogru < 0 || d.kod.dogru >= d.kod.secenekler.length) yaz(s, "kod sorusunun doğrusu aralık dışında");
      return;
    }
    let p: D1Blok[];
    try { p = d1Ayristir(s.cozum); } catch (e) { yaz(s, e instanceof KisaYazimHatasi ? e.message : String(e)); return; }
    const dunya = sahneDunyasi(d, s);
    const sonuc = d1Calistir(dunya, p);
    if (!sonuc.basarili) yaz(s, `başvuru çözümü geçmiyor (${sonuc.haritalar.map((h) => h.sebep).join(", ")})`);
    if (d1BlokSay(p) !== s.enAz) yaz(s, `enAz ${s.enAz}, çözüm ${d1BlokSay(p)} blok`);
    const eksik = [...paletIhtiyaci(p)].filter((x) => !s.palet.includes(x));
    if (eksik.length) yaz(s, `çözümdeki blok palette yok: ${eksik.join(", ")}`);
    if (s.hedef.gerekenBloklar?.some((t) => !d1Turler(p).has(t))) yaz(s, "çözüm gereken bloğu kullanmıyor");
    if (s.baslangic !== undefined) {
      try { if (d1Calistir(dunya, s.baslangic).basarili) yaz(s, "başlangıç programı zaten geçiyor"); }
      catch (e) { yaz(s, `başlangıç programı okunamadı: ${String(e)}`); }
    }
    if (d.olayKipi && !s.olaySirasi?.length) yaz(s, "olay kipinde olay sırası yok");
  });
  return r;
}

/** blok sahnesi yıldızı (Blok Atölyesi'nin kuralı): ≤ enAz 3, ≤ enAz + 2 iki, fazlası bir */
export const blokSahnesiYildizi = (blok: number, enAz: number) => (blok <= enAz ? 3 : blok <= enAz + 2 ? 2 : 1);
/** kod sahnesi yıldızı: ilk denemede 3, ikincide 2, sonra 1 */
export const kodSahnesiYildizi = (deneme: number) => (deneme <= 1 ? 3 : deneme === 2 ? 2 : 1);
/** gösteri dışındaki sahne sayısı × 3 */
export const dersEnCokYildiz = (d: DuzeyBirDersi) => d.sahneler.filter((s) => s.rol !== "gosteri").length * 3;

/** kod sahnesinde gösterilen C++ metni: kaynak sahnenin başvuru çözümü */
export function kodMetni(d: DuzeyBirDersi, s: KodSahnesi): string {
  const k = d.sahneler[s.kaynak - 1];
  if (!k || k.tur !== "blok" || !d.kod) throw new Error(`${d.no}: kod sahnesinin kaynağı yok`);
  return d1Cpp(k.cozum, d.kod.eylem, d.kod.fonk);
}
