/* Sahne motoru: veriyle tanımlanan kısa ara sahneler. Üç boyuttan bağımsızdır; işi oyunun verdiği
   SahneOrtami yapar (birim testli). Her sahne "Geç" ile atlanır: kalan adımların son hâli hemen kurulur,
   konuşma ve beklemeler atlanır. Az hareket ayarında kamera kesme geçişle değişir. */

/** sahnedeki nokta: dünya koordinatı ya da bir nesnenin adlı düğümü */
export type SahneNoktasi =
  | [number, number, number]
  /** nesnenin düğümü; ofset dünyada (metre) */
  | { nesne: string; dugum: string; yukari?: number; ofset?: [number, number, number] }
  /** arazinin üstünde: x, z ve yerden yükseklik h */
  | { x: number; z: number; h: number };
/** "oyuncu", "karabas", "hoca" ya da bölgedeki kişinin adı (halil, bekci, usta, balikci) */
export type SahneKisisi = string;

export type SahneAdimi =
  /** kamerayı bu noktaya, şu noktaya bakarak götür */
  | { t: "kamera"; konum: SahneNoktasi; bak: SahneNoktasi; sure: number }
  /** kişiyi yürüt (koşarak: hız m/sn) */
  | { t: "yuru"; kim: SahneKisisi; hedef: SahneNoktasi; hiz?: number; bak?: SahneNoktasi }
  /** kişiyi hemen bir yere koy */
  | { t: "koy"; kim: SahneKisisi; hedef: SahneNoktasi; bak?: SahneNoktasi }
  /** animasyon oynat */
  | { t: "anim"; kim: SahneKisisi; ad: string }
  /** nesnenin kapı düğümünü menteşesinden döndür (radyan) */
  | { t: "kapi"; nesne: string; dugum: string; aci: number; sure: number }
  /** nesnenin ışık düğümündeki ışığı aç */
  | { t: "isik"; nesne: string; dugum: string; guc: number; sure: number }
  /** konuşma (veri/konusmalar.ts) */
  | { t: "diyalog"; id: string }
  | { t: "bekle"; sure: number }
  /** içindeki adımlar aynı anda başlar, hepsi bitince devam edilir */
  | { t: "birlikte"; adimlar: SahneAdimi[] }
  /** el kol hareketi (null: bırak) */
  | { t: "hareket"; kim: SahneKisisi; ad: string | null }
  /** nesneyi bir yol boyunca sür (minibüs: tekerler döner, burnu gidiş yönüne) */
  | { t: "sur"; nesne: string; yol: SahneNoktasi[]; hiz: number; yavasla?: boolean }
  /** nesnenin düğümlerini dinlenme yerinden kaydır (sürgülü kapı) */
  | { t: "kaydir"; nesne: string; dugumler: string[]; ofset: [number, number, number]; sure: number }
  /** kişiyi ya da nesneyi göster, gizle */
  | { t: "gorunur"; ad: string; acik: boolean }
  /** nesneyi kişinin kucağına al (kim null: yere bırak) */
  | { t: "tasi"; nesne: string; kim: SahneKisisi | null }
  /** bilgi veren alt yazı */
  | { t: "altyazi"; metin: string; sure: number }
  /** ekranı karart (acik: false) ya da aç */
  | { t: "karart"; acik: boolean; sure: number }
  /** günün saatini değiştir (0 gündüz, 1 gece) */
  | { t: "gece"; deger: number; sure: number }
  /** dünyadaki lambanın parlaklığını sahne boyunca zorla (null: oyuna bırak) */
  | { t: "lamba"; ad: string; deger: number | null; sure: number }
  /** kamera bir kişiyi ya da nesneyi izler: hedefin arkasında/yanında (yerel ofset), süre boyunca */
  | { t: "izle"; ad: string; ofset: [number, number, number]; sure: number; bakYukari?: number }
  /** oyunun eylemi (ör. sandığı aç) */
  | { t: "eylem"; ad: string };

/** `yedek`: sahne oynatılamazsa (ör. bir model inmediyse) olanı anlatan alt yazı */
export interface Sahne { id: string; adimlar: SahneAdimi[]; yedek?: string }

/** Oyunun sahne için yaptıkları. `hemen` true ise adım beklemeden son hâline geçer (Geç düğmesi ya da az hareket);
 *  süren bir adım `iptal` sinyali gelince son hâline geçip hemen bitmeli. */
export interface SahneOrtami {
  kamera(konum: SahneNoktasi, bak: SahneNoktasi, sure: number, hemen: boolean, iptal: AbortSignal): Promise<void>;
  yuru(kim: SahneKisisi, hedef: SahneNoktasi, hiz: number, bak: SahneNoktasi | undefined, hemen: boolean, iptal: AbortSignal): Promise<void>;
  koy(kim: SahneKisisi, hedef: SahneNoktasi, bak: SahneNoktasi | undefined): void;
  anim(kim: SahneKisisi, ad: string): void;
  kapi(nesne: string, dugum: string, aci: number, sure: number, hemen: boolean, iptal: AbortSignal): Promise<void>;
  isik(nesne: string, dugum: string, guc: number, sure: number, hemen: boolean, iptal: AbortSignal): Promise<void>;
  diyalog(id: string, iptal: AbortSignal): Promise<void>;
  bekle(ms: number, iptal: AbortSignal): Promise<void>;
  /** öteki adımlar (hareket, sür, kaydır, göster, taşı, alt yazı, karart, gece, lamba, izle, eylem) */
  diger(a: Exclude<SahneAdimi, { t: "kamera" | "yuru" | "koy" | "anim" | "kapi" | "isik" | "diyalog" | "bekle" | "birlikte" }>, hemen: boolean, iptal: AbortSignal): Promise<void>;
}

export class SahneOynatici {
  private iptal = new AbortController();
  /** Geç'e basıldı: kalan adımlar hemen kurulur */
  get atlandi() { return this.iptal.signal.aborted; }
  constructor(private ortam: SahneOrtami, private azHareket = false) {}

  /** bir adım hata verirse sahne takılmaz: kalan adımlar hemen kurulur (dünya doğru son hâlde kalır), olan alt yazıyla anlatılır */
  async oynat(s: Sahne) {
    let hata = false;
    for (const a of s.adimlar) {
      try { await this.adim(a); }
      catch (e) { if (!hata) console.warn(`ara sahne "${s.id}" oynatılamadı`, e); hata = true; this.gec(); }
    }
    if (hata && s.yedek) {
      this.iptal = new AbortController(); // alt yazı da "Geç" ile kapanır
      await this.ortam.diger({ t: "altyazi", metin: s.yedek, sure: 4000 }, false, this.iptal.signal).catch(() => {});
    }
  }
  /** "Geç": sürmekte olan adımlar da hemen biter */
  gec() { this.iptal.abort(); }

  /** sahnenin toplam süresi (konuşmalar hariç), ms: ara sahneler kısa kalmalı */
  static sure(s: Sahne): number {
    const tek = (a: SahneAdimi): number => {
      switch (a.t) {
        case "kamera": case "kapi": case "isik": case "bekle": case "kaydir": case "altyazi": case "karart": case "gece": case "izle": return a.sure;
        case "yuru": return 0;
        case "birlikte": return Math.max(0, ...a.adimlar.map(tek));
        default: return 0;
      }
    };
    return s.adimlar.reduce((t, a) => t + tek(a), 0);
  }

  private async adim(a: SahneAdimi): Promise<void> {
    const o = this.ortam, hemen = this.atlandi, sinyal = this.iptal.signal;
    switch (a.t) {
      case "kamera": return o.kamera(a.konum, a.bak, a.sure, hemen || this.azHareket, sinyal);
      case "yuru": return o.yuru(a.kim, a.hedef, (a.hiz ?? 1.4) * (this.azHareket ? 2 : 1), a.bak, hemen, sinyal);
      case "koy": o.koy(a.kim, a.hedef, a.bak); return;
      case "anim": o.anim(a.kim, a.ad); return;
      case "kapi": return o.kapi(a.nesne, a.dugum, a.aci, a.sure, hemen, sinyal);
      case "isik": return o.isik(a.nesne, a.dugum, a.guc, a.sure, hemen, sinyal);
      case "diyalog": if (!hemen) await o.diyalog(a.id, sinyal); return;
      case "bekle": if (!hemen) await o.bekle(a.sure, sinyal); return;
      case "birlikte": await Promise.all(a.adimlar.map((x) => this.adim(x))); return;
      case "altyazi": case "izle": if (hemen) return; return o.diger(a, hemen, sinyal);
      default: return o.diger(a, hemen, sinyal);
    }
  }
}

/** Geç'e basılınca süren tween'i kısa kesmek için: sinyal gelince ya da süre dolunca biter */
export function sinyalliBekle(ms: number, iptal: AbortSignal): Promise<void> {
  return new Promise((coz) => {
    if (iptal.aborted || ms <= 0) { coz(); return; }
    const z = setTimeout(bitir, ms);
    function bitir() { clearTimeout(z); iptal.removeEventListener("abort", bitir); coz(); }
    iptal.addEventListener("abort", bitir, { once: true });
  });
}
