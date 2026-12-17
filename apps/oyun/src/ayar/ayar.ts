/* Ayarlar: grafik kalitesi, ses, kontrol, yazı boyutu. Tarayıcıda saklanır. */
export type Kalite = "dusuk" | "orta" | "yuksek";
export interface Ayarlar {
  kalite: Kalite;
  /** kaliteyi oyun seçer (oyuncu menüden seçince kapanır): kare hızı düşerse kendiliğinden azaltır */
  kaliteOto: boolean;
  muzik: number;
  /** nehir, rüzgâr, kuşlar */
  ortam: number;
  efekt: number;
  /** düğme tıkları */
  arayuz: number;
  hassasiyet: number;
  tersY: boolean;
  yazi: "normal" | "buyuk";
}
/** kaliteye göre görüntü ayrıntıları */
export interface KaliteProfili { cozunurluk: number; golge: number; parlama: boolean; yogunluk: number; gorus: number; kenarYumusatma: boolean }
export const KALITE: Record<Kalite, KaliteProfili> = {
  dusuk: { cozunurluk: 0.75, golge: 0, parlama: false, yogunluk: 0.45, gorus: 0.65, kenarYumusatma: false },
  orta: { cozunurluk: 1, golge: 1024, parlama: true, yogunluk: 0.75, gorus: 0.85, kenarYumusatma: true },
  yuksek: { cozunurluk: 2, golge: 2048, parlama: true, yogunluk: 1, gorus: 1, kenarYumusatma: true }
};
export const KALITE_ADI: Record<Kalite, string> = { dusuk: "Düşük", orta: "Orta", yuksek: "Yüksek" };

/** Cihaza göre başlangıç önerisi: dokunmatik ya da az çekirdekli cihazda düşük/orta.
 *  Ekran kartı da hesaba katılır: okul bilgisayarlarının çoğunda işlemciyle birleşik (Intel vb.)
 *  kart vardır, işlemci güçlü görünse bile çizim yavaştır. */
export function kaliteOner(n: { cekirdek?: number; dokunmatik?: boolean; genislik?: number; bellek?: number; ekranKarti?: string }): Kalite {
  const c = n.cekirdek ?? 4, b = n.bellek ?? 8, kart = n.ekranKarti ?? "";
  if (c <= 2 || b <= 2) return "dusuk";
  /* ekran kartı yok, çizim işlemcide yapılıyor */
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(kart)) return "dusuk";
  /* eski Intel HD (4000, 520 gibi) ve birleşik kartlar */
  if (/intel.*(?<![u])hd graphics/i.test(kart) && !/iris/i.test(kart)) return "dusuk";
  if (/intel|mali|adreno|powervr|vivante|radeon\(tm\) (r\d|graphics)|vega \d+ graphics/i.test(kart)) return "orta";
  if (n.dokunmatik || c <= 4 || b <= 4 || (n.genislik ?? 1920) < 900) return "orta";
  return "yuksek";
}
/** bir alt kalite (en alttaysa null) */
export function altKalite(k: Kalite): Kalite | null { return k === "yuksek" ? "orta" : k === "orta" ? "dusuk" : null; }
/** ekran kartının adı (tarayıcı izin verirse) */
export function ekranKartiAdi(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return "";
    const uz = gl.getExtension("WEBGL_debug_renderer_info");
    const ad = String(gl.getParameter(uz ? uz.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return ad;
  } catch { return ""; }
}
export function varsayilan(): Ayarlar {
  const n = navigator as Navigator & { deviceMemory?: number };
  return {
    kalite: kaliteOner({ cekirdek: n.hardwareConcurrency, dokunmatik: matchMedia("(pointer: coarse)").matches, genislik: innerWidth, bellek: n.deviceMemory, ekranKarti: ekranKartiAdi() }),
    kaliteOto: true,
    muzik: 0.6, ortam: 0.8, efekt: 0.8, arayuz: 0.5, hassasiyet: 1, tersY: false, yazi: "normal"
  };
}
const ANAHTAR = "sra-oyun-ayarlar";
export function ayarOku(): Ayarlar {
  const v = varsayilan();
  try { const h = localStorage.getItem(ANAHTAR); if (h) return { ...v, ...JSON.parse(h) }; } catch { /* yok */ }
  return v;
}
export function ayarYaz(a: Ayarlar) { try { localStorage.setItem(ANAHTAR, JSON.stringify(a)); } catch { /* yok */ } }
