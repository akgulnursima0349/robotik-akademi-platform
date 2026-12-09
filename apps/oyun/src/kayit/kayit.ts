/* Kayıt: üç kayıt yeri, sürümlü şema, eski kaydın çevrilmesi. Depolama dışarıdan verilir (testte bellek, oyunda localStorage). */
import type { BolgeAdi } from "../bolge/bolge";
import type { GorevDurumu } from "../gorev/tipler";
import type { SinavSonucu } from "../gorev/sinav";
import { bosEnvanter, type EnvanterDurumu } from "../envanter/envanter";

export const KAYIT_SURUMU = 1;
export const KAYIT_YERI_SAYISI = 3;
export type Cinsiyet = "kiz" | "erkek";

export interface Kayit {
  surum: number;
  kahraman: Cinsiyet;
  gorev: GorevDurumu;
  bolge: BolgeAdi;
  konum: [number, number];
  /** konumun ait olduğu harita sürümü (yoksa 1: gerçek arazi verisinden önceki harita) */
  harita?: number;
  bakis: number;
  envanter: EnvanterDurumu;
  /** laboratuvarlarda yazılan programlar (lab adına göre) */
  programlar: Record<string, unknown>;
  /** küçük sınavların sonuçları (sınav adına göre): her soruda kaç denemede bilindiği */
  sinavlar?: Record<string, SinavSonucu>;
  /** yan görevlerde geçilen aşama sayısı (yan görev adına göre) */
  yanGorevler?: Record<string, number>;
  /** saniye */
  sure: number;
  /** Date.now() */
  zaman: number;
}

export interface Depo { oku(anahtar: string): string | null; yaz(anahtar: string, deger: string): void; sil(anahtar: string): void }
export const tarayiciDeposu: Depo = {
  oku: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  yaz: (k, d) => { localStorage.setItem(k, d); },
  sil: (k) => { try { localStorage.removeItem(k); } catch { /* yok */ } }
};
const anahtar = (yer: number) => `sra-oyun-kayit-${yer}`;
const SON = "sra-oyun-son-kayit";
const ESKI = "sra-oyun-1";

/** Kayıt geçerli mi? Bozuk ya da eksik kayıt oyunu çökertmesin. */
export function kayitGecerli(k: unknown): k is Kayit {
  const x = k as Kayit;
  return !!x && typeof x === "object" && x.surum === KAYIT_SURUMU && (x.kahraman === "kiz" || x.kahraman === "erkek")
    && !!x.gorev && typeof x.gorev.gorev === "string" && typeof x.gorev.adim === "string" && Array.isArray(x.gorev.biten)
    && ["kangal", "egri-kopru", "kizilirmak", "hafik", "sivas-gar", "degirmen", "sivas-merkez", "yayla", "maden", "divrigi", "gokpinar", "kaplica", "sarkisla", "turnuva"].includes(x.bolge) && Array.isArray(x.konum) && !!x.envanter && Array.isArray(x.envanter.takili);
}

export class KayitDefteri {
  /** kaydetme engellendiyse (gizli sekme, dolu depo) bir kez true olur */
  engellendi = false;
  constructor(private depo: Depo = tarayiciDeposu) { this.eskiyiCevir(); }
  oku(yer: number): Kayit | null {
    const ham = this.depo.oku(anahtar(yer)); if (!ham) return null;
    try { const k = JSON.parse(ham); return kayitGecerli(k) ? k : null; } catch { return null; }
  }
  yaz(yer: number, k: Kayit): boolean {
    try { this.depo.yaz(anahtar(yer), JSON.stringify(k)); this.depo.yaz(SON, String(yer)); return true; }
    catch { this.engellendi = true; return false; }
  }
  sil(yer: number) { this.depo.sil(anahtar(yer)); if (this.sonYer() === yer) this.depo.sil(SON); }
  hepsi(): (Kayit | null)[] { return Array.from({ length: KAYIT_YERI_SAYISI }, (_, i) => this.oku(i)); }
  /** en son kullanılan dolu kayıt yeri */
  sonYer(): number | null {
    const h = this.depo.oku(SON), s = h === null ? NaN : Number(h);
    if (Number.isInteger(s) && this.oku(s)) return s;
    const dolu = this.hepsi().map((k, i) => [k, i] as const).filter(([k]) => k).sort((a, b) => b[0]!.zaman - a[0]!.zaman);
    return dolu.length ? dolu[0][1] : null;
  }
  bosYer(): number | null { const i = this.hepsi().findIndex((k) => !k); return i < 0 ? null : i; }

  /** Deneme sürümünün tek kaydını (sra-oyun-1) 1. kayıt yerine bir kez çevirir. */
  private eskiyiCevir() {
    const ham = this.depo.oku(ESKI); if (!ham) return;
    try {
      if (!this.oku(0)) { const k = eskiKaydiCevir(JSON.parse(ham)); if (k) this.yaz(0, k); }
    } catch { /* bozuk eski kayıt: yok say */ }
    this.depo.sil(ESKI);
  }
}

/** Deneme sürümündeki "asama" alanını görev adımına çevirir. */
export function eskiKaydiCevir(e: Record<string, unknown>): Kayit | null {
  const asama = String(e.asama ?? "");
  const harita: Record<string, [string, string, BolgeAdi]> = {
    baslangic: ["kizilirmak", "karabas", "kizilirmak"], kangal: ["kizilirmak", "karabas", "kizilirmak"],
    sandik: ["kizilirmak", "sandik", "kizilirmak"], cadir: ["kizilirmak", "cadir", "kizilirmak"], lab: ["kizilirmak", "cadir", "kizilirmak"],
    orman: ["kizilirmak", "orman", "kizilirmak"], son: ["kar-yolu", "kulube", "kizilirmak"],
    yayla: ["kar-yolu", "kapi", "kizilirmak"], maden: ["kar-yolu", "istasyon", "yayla"], surus: ["kar-yolu", "istasyon", "yayla"], son2: ["kar-yolu", "surus", "yayla"]
  };
  const h = harita[asama]; if (!h) return null;
  const sira = ["karabas", "sandik", "cadir", "orman", "kulube", "kapi", "istasyon", "surus"];
  const biten = sira.slice(0, sira.indexOf(h[1]));
  const env = bosEnvanter();
  const aksesuar = (id: string, var_: unknown, takili: unknown) => { if (var_) { env.aksesuarlar.push(id); if (takili) env.takili.push(id); } };
  aksesuar("gozluk", e.gozluk, e.gozlukTakili);
  aksesuar("el-feneri", e.fener, e.fener);
  aksesuar("bere", e.bere, e.bereTakili);
  aksesuar("atki", e.atki, e.atkiTakili);
  if (e.fener) Object.assign(env.parcalar, { "arduino-uno": 1, "breadboard": 1, "led-kirmizi": 1, "direnc-220": 1 });
  if (e.bere) env.parcalar["dht11"] = 1;
  const bitti = asama === "son2";
  return {
    surum: KAYIT_SURUMU, kahraman: e.cinsiyet === "erkek" ? "erkek" : "kiz",
    gorev: { gorev: h[0], adim: h[1], biten: bitti ? sira : biten, bitti },
    bolge: h[2], konum: [NaN, NaN], bakis: 0, envanter: env,
    programlar: e.program ? { cizgi: e.program } : {}, sure: 0, zaman: Date.now()
  };
}
