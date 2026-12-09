/* Görev motoru: olayları alır, adımı ilerletir, ödülleri döndürür. Arayüzden ve üç boyuttan bağımsızdır (birim testli). */
import type { Adim, Gorev, GorevDurumu, Kosul, Odul } from "./tipler";

export type OyunOlayi =
  | { tur: "yaklasti"; hedef: string; uzaklik: number }
  | { tur: "etkilesti"; yer: string }
  | { tur: "lab-bitti"; lab: string }
  | { tur: "bolgeye-girdi"; bolge: string }
  | { tur: "surus-bitti" }
  | { tur: "uygulama-bitti"; id: string };

export interface Ilerleme {
  biten: Adim;
  oduller: Odul[];
  /** sıradaki adım (görev bittiyse bir sonraki görevin ilk adımı; hepsi bittiyse null) */
  yeni: Adim | null;
  /** adımla birlikte biten görev */
  bitenGorev: Gorev | null;
}

export function kosulSaglandi(k: Kosul, o: OyunOlayi): boolean {
  switch (k.tur) {
    case "yaklas": return o.tur === "yaklasti" && o.hedef === k.hedef && o.uzaklik <= k.uzaklik;
    case "etkilesim": return o.tur === "etkilesti" && o.yer === k.yer;
    case "lab": return o.tur === "lab-bitti" && o.lab === k.lab;
    case "bolge": return o.tur === "bolgeye-girdi" && o.bolge === k.bolge;
    case "surus": return o.tur === "surus-bitti";
    case "uygulama": return o.tur === "uygulama-bitti" && o.id === k.id;
  }
}

/** hikâyeden çıkarılan adımlar: eski kayıt bu adımdaysa yerine geçen adımdan devam eder */
export const TASINAN_ADIMLAR: Record<string, string> = { kapi: "sivas-yol" };

export class GorevMotoru {
  constructor(readonly gorevler: Gorev[], public durum: GorevDurumu) {
    /* eski kayıt: adım başka bir göreve taşındıysa (bölümler bölündü) adımın yeni görevi kullanılır */
    if (!durum.bitti && TASINAN_ADIMLAR[durum.adim] && !this.bul(durum.gorev, durum.adim)) durum.adim = TASINAN_ADIMLAR[durum.adim];
    if (!durum.bitti && !this.bul(durum.gorev, durum.adim)) { const g = gorevler.find((x) => x.adimlar.some((a) => a.id === durum.adim)); if (g) durum.gorev = g.id; }
    if (!this.bul(durum.gorev, durum.adim) && !durum.bitti) throw new Error(`Bilinmeyen görev adımı: ${durum.gorev}/${durum.adim}`);
    /* eski kayıt hikâyenin sonundaydı ama hikâye uzadı: bitirdiği bölümden sonraki bölümün başından sürer */
    if (durum.bitti) {
      /* kaydın son adımının bugünkü görevi (eski kayıtta görev adı değişmiş olabilir) */
      const adimGorevi = gorevler.findIndex((g) => g.adimlar.some((a) => a.id === durum.adim));
      const gi = adimGorevi >= 0 ? adimGorevi : gorevler.findIndex((g) => g.id === durum.gorev);
      const sonraki = gi >= 0 ? gorevler[gi + 1] : undefined;
      if (sonraki) { durum.bitti = false; durum.gorev = sonraki.id; durum.adim = sonraki.adimlar[0].id; }
    }
  }
  static baslangic(gorevler: Gorev[]): GorevDurumu {
    return { gorev: gorevler[0].id, adim: gorevler[0].adimlar[0].id, biten: [], bitti: false };
  }
  private bul(gorevId: string, adimId: string): { g: Gorev; a: Adim; gi: number; ai: number } | null {
    const gi = this.gorevler.findIndex((g) => g.id === gorevId); if (gi < 0) return null;
    const ai = this.gorevler[gi].adimlar.findIndex((a) => a.id === adimId); if (ai < 0) return null;
    return { g: this.gorevler[gi], a: this.gorevler[gi].adimlar[ai], gi, ai };
  }
  get gorev(): Gorev { return this.gorevler.find((g) => g.id === this.durum.gorev) ?? this.gorevler[this.gorevler.length - 1]; }
  get adim(): Adim | null { return this.durum.bitti ? null : this.bul(this.durum.gorev, this.durum.adim)?.a ?? null; }
  /** bir adımın sırası: biten, şimdiki ya da gelecek */
  adimDurumu(adimId: string): "bitti" | "simdi" | "gelecek" {
    if (this.durum.biten.includes(adimId)) return "bitti";
    return this.adim?.id === adimId ? "simdi" : "gelecek";
  }
  gorevBitti(g: Gorev) { return g.adimlar.every((a) => this.durum.biten.includes(a.id)); }

  /** Olayı işler; şimdiki adım tamamlandıysa ilerler. */
  olay(o: OyunOlayi): Ilerleme | null {
    const a = this.adim;
    if (!a || !kosulSaglandi(a.bitis, o)) return null;
    return this.ilerle();
  }
  /** şimdiki adımı bitmiş say ve sonrakine geç */
  ilerle(): Ilerleme | null {
    const yer = this.bul(this.durum.gorev, this.durum.adim);
    if (!yer || this.durum.bitti) return null;
    const { g, a, gi, ai } = yer;
    if (!this.durum.biten.includes(a.id)) this.durum.biten.push(a.id);
    let yeni: Adim | null = null, bitenGorev: Gorev | null = null;
    if (ai + 1 < g.adimlar.length) yeni = g.adimlar[ai + 1];
    else {
      bitenGorev = g;
      if (gi + 1 < this.gorevler.length) { yeni = this.gorevler[gi + 1].adimlar[0]; this.durum.gorev = this.gorevler[gi + 1].id; }
    }
    if (yeni) this.durum.adim = yeni.id; else this.durum.bitti = true;
    return { biten: a, oduller: a.oduller ?? [], yeni, bitenGorev };
  }
  /** Eski kayıt: hikâyeye sonradan eklenen ve oyuncunun geçtiği yerden önce kalan adımları bitmiş sayar.
   *  Dönüş: o adımların ödülleri (oyun çantaya ekler). */
  eksikleriTamamla(): Odul[] {
    const oduller: Odul[] = [];
    for (const g of this.gorevler) for (const a of g.adimlar) {
      if (!this.durum.bitti && g.id === this.durum.gorev && a.id === this.durum.adim) return oduller;
      if (!this.durum.biten.includes(a.id)) { this.durum.biten.push(a.id); oduller.push(...(a.oduller ?? [])); }
    }
    return oduller;
  }
  /** Bir adıma döner (ör. büyük mBot izden çıkınca istasyona). Aradaki adımlar bitmemiş sayılır. */
  adimaDon(adimId: string) {
    for (const g of this.gorevler) {
      const i = g.adimlar.findIndex((a) => a.id === adimId);
      if (i < 0) continue;
      const sonrakiler = new Set(this.gorevler.slice(this.gorevler.indexOf(g)).flatMap((x, gi) => (gi === 0 ? x.adimlar.slice(i) : x.adimlar)).map((a) => a.id));
      this.durum = { gorev: g.id, adim: adimId, biten: this.durum.biten.filter((b) => !sonrakiler.has(b)), bitti: false };
      return;
    }
    throw new Error(`Bilinmeyen adım: ${adimId}`);
  }
  /** Geliştirici kipi: bir adıma atlar; önceki adımların ödüllerini döndürür. */
  adimaAtla(adimId: string): Odul[] {
    const oduller: Odul[] = [], biten: string[] = [];
    for (const g of this.gorevler) for (const a of g.adimlar) {
      if (a.id === adimId) { this.durum = { gorev: g.id, adim: a.id, biten, bitti: false }; return oduller; }
      biten.push(a.id); oduller.push(...(a.oduller ?? []));
    }
    throw new Error(`Bilinmeyen adım: ${adimId}`);
  }
  /** bütün adımlar (sırayla) */
  get tumAdimlar(): Adim[] { return this.gorevler.flatMap((g) => g.adimlar); }
}
