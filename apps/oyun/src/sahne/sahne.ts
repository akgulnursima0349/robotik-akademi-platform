/* Sahne motoru: veriyle tanımlanan kısa ara sahneler. Üç boyuttan bağımsızdır; işi oyunun verdiği
   SahneOrtami yapar (birim testli). Her sahne "Geç" ile atlanır: kalan adımların son hâli hemen kurulur,
   konuşma ve beklemeler atlanır. Az hareket ayarında kamera kesme geçişle değişir. */

/** sahnedeki nokta: dünya koordinatı ya da bir nesnenin adlı düğümü */
export type SahneNoktasi = [number, number, number] | { nesne: string; dugum: string; yukari?: number };
export type SahneKisisi = "oyuncu" | "karabas" | "hoca";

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
  | { t: "birlikte"; adimlar: SahneAdimi[] };

export interface Sahne { id: string; adimlar: SahneAdimi[] }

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
}

export class SahneOynatici {
  private iptal = new AbortController();
  /** Geç'e basıldı: kalan adımlar hemen kurulur */
  get atlandi() { return this.iptal.signal.aborted; }
  constructor(private ortam: SahneOrtami, private azHareket = false) {}

  async oynat(s: Sahne) {
    for (const a of s.adimlar) await this.adim(a);
  }
  /** "Geç": sürmekte olan adımlar da hemen biter */
  gec() { this.iptal.abort(); }

  /** sahnenin toplam süresi (konuşmalar hariç), ms: ara sahneler kısa kalmalı */
  static sure(s: Sahne): number {
    const tek = (a: SahneAdimi): number => {
      switch (a.t) {
        case "kamera": case "kapi": case "isik": case "bekle": return a.sure;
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
      case "yuru": return o.yuru(a.kim, a.hedef, a.hiz ?? 1.4, a.bak, hemen, sinyal);
      case "koy": o.koy(a.kim, a.hedef, a.bak); return;
      case "anim": o.anim(a.kim, a.ad); return;
      case "kapi": return o.kapi(a.nesne, a.dugum, a.aci, a.sure, hemen, sinyal);
      case "isik": return o.isik(a.nesne, a.dugum, a.guc, a.sure, hemen, sinyal);
      case "diyalog": if (!hemen) await o.diyalog(a.id, sinyal); return;
      case "bekle": if (!hemen) await o.bekle(a.sure, sinyal); return;
      case "birlikte": await Promise.all(a.adimlar.map((x) => this.adim(x))); return;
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
