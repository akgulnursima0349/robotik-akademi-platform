/* Devre: tahtadaki parçalar ve kablolar → düğümler → çözüm. Sonuç oyuncuya görünen şeylerdir:
   LED parlaklığı, yanan LED, kısa devre, havada kalan giriş, analog gerilim. */
import { coz, type Cozum, type Kaynak } from "./cozucu";
import { bacakDelikleri, ledMi, PARCA_TANIMLARI, RGB_KANALLARI, type Eleman, type Ortam, type ParcaOrnegi } from "./parcalar";
import { serit, ucAnahtari, type Delik, type PinAdi, type Uc } from "./tahta";

export interface Kablo { id: string; a: Uc; b: Uc; renk?: string }
export interface Devre { parcalar: ParcaOrnegi[]; kablolar: Kablo[] }

/** pinin kartın sürdüğü durumu: çıkış (0/5 V ya da PWM ortalaması), giriş, iç pull-up */
export type PinSurusu = { mod: "giris" } | { mod: "pullup" } | { mod: "cikis"; v: number; /** analogWrite: PWM görev oranı (0–1); pin bu oranda 5 V ile 0 V arasında gidip gelir */ pwm?: number };

/** Arduino çıkış pininin iç direnci ve sınırları */
export const PIN_DIRENCI = 25;
export const PULLUP_DIRENCI = 35000;
/** pin başına güvenli akım (A); üstü kısa devre sayılır */
export const PIN_SINIRI = 0.04;
/** LED'in dayanabileceği en yüksek akım (A) */
export const LED_SINIRI = 0.03;

export interface Baglantilar {
  /** uç anahtarı (şerit ya da pin) → düğüm */
  dugum(anahtar: string): string;
  /** parçanın bacak düğümleri (takılı değilse null) */
  bacaklar: Map<string, (string | null)[]>;
  dugumler: string[];
}

/** Birleşim-bul ile düğümler: kablolar ve parçaların iç bağlantıları şeritleri birleştirir */
export function baglantilar(d: Devre): Baglantilar {
  const ata = new Map<string, string>();
  const bul = (x: string): string => { let k = x; while (ata.has(k)) k = ata.get(k)!; return k; };
  const birles = (a: string, b: string) => { const x = bul(a), y = bul(b); if (x !== y) ata.set(x, y); };
  for (const k of d.kablolar) birles(ucAnahtari(k.a), ucAnahtari(k.b));
  const bacaklar = new Map<string, (string | null)[]>();
  for (const p of d.parcalar) bacaklar.set(p.id, bacakDelikleri(p).map((h) => (h ? ucAnahtari({ tur: "delik", delik: h }) : null)));
  const tum = new Set<string>(["pin:GND", "pin:5V", "pin:3.3V"]);
  for (const k of d.kablolar) { tum.add(ucAnahtari(k.a)); tum.add(ucAnahtari(k.b)); }
  for (const b of bacaklar.values()) b.forEach((x) => x && tum.add(x));
  /* GND kökü her zaman "pin:GND" kalsın */
  const dugum = (a: string) => { const k = bul(a); return bul("pin:GND") === k ? "pin:GND" : k; };
  for (const [id, b] of bacaklar) bacaklar.set(id, b.map((x) => (x ? dugum(x) : null)));
  return { dugum, bacaklar, dugumler: [...new Set([...tum].map(dugum))] };
}

export interface LedDurumu { akim: number; parlaklik: number; yandi: boolean; ters: boolean }
export interface DevreSonucu {
  cozum: Cozum;
  ledler: Map<string, LedDurumu>;
  /** aşırı akım çeken pinler (kısa devre) */
  kisaDevre: PinAdi[];
  /** kısa devreyi yapan kablolar: biri çıkarılınca kısa devre kalkar (kart doldurur; masada kırmızı yanıp söner) */
  kisaKablolar?: string[];
  /** pinin bağlı olduğu düğümün gerilimi */
  gerilim(pin: PinAdi): number;
  /** pinin düğümü bir kaynağa ya da toprağa bağlı değil */
  havada(pin: PinAdi): boolean;
  baglantilar: Baglantilar;
}

/** Devreyi verilen pin sürüşleriyle çözer. yananLedler: daha önce yanmış LED'ler (yanık LED akım geçirmez). */
export function devreCoz(d: Devre, surus: Map<PinAdi, PinSurusu>, ortam: Ortam, yananLedler: Set<string> = new Set()): DevreSonucu {
  const b = baglantilar(d);
  const elemanlar: Eleman[] = [];
  for (const p of d.parcalar) {
    const n = b.bacaklar.get(p.id)!;
    if (n.some((x) => x === null)) continue;
    if (ledMi(p.tur) && yananLedler.has(p.id)) continue;
    elemanlar.push(...PARCA_TANIMLARI[p.tur].elektrik(n as string[], p, ortam).filter((e) => !(e.t === "LED" && p.tur === "rgb" && yananLedler.has(e.parca))));
  }
  const kaynaklar: Kaynak[] = [
    { dugum: b.dugum("pin:5V"), v: 5, r: 0.2, ad: "5V" },
    { dugum: b.dugum("pin:3.3V"), v: 3.3, r: 1, ad: "3.3V" }
  ];
  for (const [pin, s] of surus) {
    const dugum = b.dugum(`pin:${pin}`);
    /* PWM pini açıkken 5 V verir; LED'in ortalama parlaklığı aşağıda görev oranıyla ölçeklenir */
    if (s.mod === "cikis") kaynaklar.push({ dugum, v: s.pwm !== undefined ? (s.pwm > 0 ? 5 : 0) : s.v, r: PIN_DIRENCI, ad: pin });
    else if (s.mod === "pullup") kaynaklar.push({ dugum, v: 5, r: PULLUP_DIRENCI, ad: pin });
  }
  /* GND'ye doğrudan bağlı bir kaynak çözücüye girmez; akımı iç direncinden hesaplanır ve kısa devre sayılır */
  /* hiçbir yere bağlı olmayan sürülen pin de kendi düğümüdür: yoksa akımı yanlışlıkla toprağa akıyor sayılırdı */
  const cozum = coz([...new Set([...b.dugumler, ...kaynaklar.map((k) => k.dugum)])], elemanlar, kaynaklar);
  /* PWM: LED'i doğrudan ya da bir dirençle süren pinin görev oranı, LED'in ortalama parlaklığıdır */
  const gorev = new Map<string, number>();
  for (const [pin, s] of surus) if (s.mod === "cikis" && s.pwm !== undefined) gorev.set(b.dugum(`pin:${pin}`), s.pwm);
  const oran = (anot: string | null): number => {
    if (!anot || !gorev.size) return 1;
    if (gorev.has(anot)) return gorev.get(anot)!;
    for (const e of elemanlar) if (e.t === "R" && (e.a === anot || e.b === anot)) { const ote = e.a === anot ? e.b : e.a; if (gorev.has(ote)) return gorev.get(ote)!; }
    return 1;
  };
  const ledler = new Map<string, LedDurumu>();
  for (const p of d.parcalar) {
    if (p.tur === "rgb") {
      const n = b.bacaklar.get(p.id)!;
      for (const [k, bacak, , tam] of RGB_KANALLARI) {
        const id = `${p.id}#${k}`;
        if (yananLedler.has(id)) { ledler.set(id, { akim: 0, parlaklik: 0, yandi: true, ters: false }); continue; }
        const akim = cozum.ledAkimi.get(id) ?? 0, anot = n[bacak], katot = n[1];
        const ters = !!anot && !!katot && akim === 0 && (cozum.v.get(katot) ?? 0) - (cozum.v.get(anot) ?? 0) > 1.5;
        ledler.set(id, { akim, parlaklik: Math.min(1.5, (akim / tam) * oran(anot)), yandi: akim > LED_SINIRI, ters });
      }
      continue;
    }
    if (!ledMi(p.tur)) continue;
    if (yananLedler.has(p.id)) { ledler.set(p.id, { akim: 0, parlaklik: 0, yandi: true, ters: false }); continue; }
    const akim = cozum.ledAkimi.get(p.id) ?? 0;
    const n = b.bacaklar.get(p.id)!;
    const [anot, katot] = p.yon === 1 ? [n[0], n[1]] : [n[1], n[0]];
    const ters = !!anot && !!katot && akim === 0 && (cozum.v.get(katot) ?? 0) - (cozum.v.get(anot) ?? 0) > 1.5;
    ledler.set(p.id, { akim, parlaklik: Math.min(1.5, (akim / 0.012) * oran(anot)), yandi: akim > LED_SINIRI, ters });
  }
  const kisaDevre: PinAdi[] = [];
  for (const k of kaynaklar) {
    const i = Math.abs(cozum.kaynakAkimi.get(k.ad) ?? 0);
    if (k.ad === "5V" ? i > 0.5 : k.ad === "3.3V" ? i > 0.15 : i > PIN_SINIRI) kisaDevre.push(k.ad as PinAdi);
  }
  return {
    cozum, ledler, kisaDevre, baglantilar: b,
    gerilim: (pin) => cozum.v.get(b.dugum(`pin:${pin}`)) ?? 0,
    havada: (pin) => cozum.havada.has(b.dugum(`pin:${pin}`))
  };
}

/** Kısa devreyi yapan kablolar: tek başına çıkarılınca o pinin kısa devresi kalkan kablolar.
    Buton basılıyken oluşan kısa devrede butona giden iki kablo da sayılır; ikisinden biri çıkarılınca kısa devre kalkar. */
export function kisaDevreKablolari(d: Devre, surus: Map<PinAdi, PinSurusu>, ortam: Ortam, yananLedler: Set<string>, pin: PinAdi): string[] {
  return d.kablolar
    .filter((k) => !devreCoz({ parcalar: d.parcalar, kablolar: d.kablolar.filter((x) => x !== k) }, surus, ortam, yananLedler).kisaDevre.includes(pin))
    .map((k) => k.id);
}

/** boşta kalan uç: kablonun ya da iki bacaklı parçanın bacağının takılı olduğu şeritte (sütun yarısı ya da ray) başka hiçbir şey yok */
export type BostaUc = { tur: "kablo"; kablo: string; uc: "a" | "b"; delik: Delik } | { tur: "bacak"; parca: string; bacak: number; delik: Delik };

/** Hiçbir yere değmeyen kablo uçları ve parça bacakları. Çok bacaklı modüllerde (sensör, servo) kullanılmayan bacak olağandır; onlar sayılmaz. */
export function bostaUclar(d: Devre): BostaUc[] {
  const sayi = new Map<string, number>();
  const say = (dl: Delik) => { const k = serit(dl); sayi.set(k, (sayi.get(k) ?? 0) + 1); };
  for (const k of d.kablolar) for (const u of [k.a, k.b]) if (u.tur === "delik") say(u.delik);
  const delikler = new Map<string, (Delik | null)[]>();
  for (const p of d.parcalar) { const b = bacakDelikleri(p); delikler.set(p.id, b); b.forEach((x) => x && say(x)); }
  const yalniz = (dl: Delik) => (sayi.get(serit(dl)) ?? 0) === 1;
  const sonuc: BostaUc[] = [];
  for (const k of d.kablolar) for (const uc of ["a", "b"] as const) { const u = k[uc]; if (u.tur === "delik" && yalniz(u.delik)) sonuc.push({ tur: "kablo", kablo: k.id, uc, delik: u.delik }); }
  for (const p of d.parcalar) {
    if (PARCA_TANIMLARI[p.tur].bacaklar.length !== 2) continue;
    delikler.get(p.id)!.forEach((x, i) => { if (x && yalniz(x)) sonuc.push({ tur: "bacak", parca: p.id, bacak: i, delik: x }); });
  }
  return sonuc;
}
