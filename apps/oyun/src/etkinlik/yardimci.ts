/* Etkinlik türlerinin ortak parçaları: olay arayüzü, sabit tohumlu karıştırma, sürükle-bırak ve görsel kataloğu simgeleri. */
import { EKSIK_GORSELLER } from "@sra/mufredat/duzey1";
import { el } from "../arayuz/el";

export interface Olay {
  /** yanlış hamle; mesaj öğrenciye gösterilir */
  hata(mesaj: string): void;
  /** doğru hamle; mesaj öğrenciye gösterilir (boşsa durum satırı temizlenir) */
  dogru(mesaj?: string): void;
  ilerleme(biten: number, toplam: number): void;
  bitti(): void;
}
export type Kurucu<V> = (alan: HTMLElement, veri: V, olay: Olay) => () => void;

/** sabit tohumlu karıştırma: her açılışta aynı düzen (testler ve öğretmen anlatımı için) */
export function karistir<T>(dizi: readonly T[], tohum = 7): T[] {
  const a = [...dizi];
  let s = tohum;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sallaKisa = (e: HTMLElement) => { e.classList.remove("etk-salla"); void e.offsetWidth; e.classList.add("etk-salla"); };

/* ---------- sürükleyip bırakma (ya da önce kartı, sonra kutuyu seçme) ---------- */
export interface Birakma { sec(kart: HTMLElement): void; birak(kart: HTMLElement, hedef: HTMLElement): void }
/** kartı işaretçiyle sürükletir; kısa dokunuş seçmek sayılır */
export function surukle(kart: HTMLElement, hedefSecici: string, b: Birakma) {
  let bas: { x: number; y: number; id: number } | null = null, suruyor = false;
  kart.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || kart.hasAttribute("disabled")) return;
    bas = { x: e.clientX, y: e.clientY, id: e.pointerId };
    suruyor = false;
    /* hızlı bir hareketle işaretçi kartın dışına çıksa da hareketler bu karta gelsin */
    try { kart.setPointerCapture(e.pointerId); } catch { /* desteklemeyen tarayıcı */ }
  });
  kart.addEventListener("pointermove", (e) => {
    if (!bas || e.pointerId !== bas.id) return;
    const dx = e.clientX - bas.x, dy = e.clientY - bas.y;
    if (!suruyor && Math.hypot(dx, dy) > 8) { suruyor = true; kart.classList.add("etk-suruklenen"); }
    if (suruyor) {
      kart.style.transform = `translate(${dx}px, ${dy}px)`;
      const h = hedefBul(e.clientX, e.clientY);
      document.querySelectorAll(".etk-hedef--uzerinde").forEach((x) => x !== h && x.classList.remove("etk-hedef--uzerinde"));
      h?.classList.add("etk-hedef--uzerinde");
    }
  });
  const hedefBul = (x: number, y: number) => {
    kart.style.pointerEvents = "none";
    const h = document.elementFromPoint(x, y)?.closest<HTMLElement>(hedefSecici) ?? null;
    kart.style.pointerEvents = "";
    return h;
  };
  const bitir = (e: PointerEvent, iptal = false) => {
    if (!bas || e.pointerId !== bas.id) return;
    bas = null;
    document.querySelectorAll(".etk-hedef--uzerinde").forEach((x) => x.classList.remove("etk-hedef--uzerinde"));
    if (!suruyor) return; // tıklama olarak işlenir
    const h = iptal ? null : hedefBul(e.clientX, e.clientY);
    kart.style.transform = ""; kart.classList.remove("etk-suruklenen");
    /* bu dokunuştan sonra gelen click seçme sayılmasın */
    kart.dataset.surukledi = "1"; setTimeout(() => delete kart.dataset.surukledi, 0);
    if (h) b.birak(kart, h);
  };
  kart.addEventListener("pointerup", (e) => bitir(e));
  kart.addEventListener("pointercancel", (e) => bitir(e, true));
  kart.addEventListener("click", () => { if (!kart.dataset.surukledi) b.sec(kart); });
}

/** Düzey I kartlarında simge görsel kataloğundaki bir addır ("kart-kamera"); eski etkinliklerde emoji.
    Görseli henüz gelmemişse yerine adın baş harfiyle düz renkli bir yer tutucu çizilir. */
export const gorselAdiMi = (simge: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(simge);
/** Kodla çizilmiş görseller (ad → SVG). Düzey I sayfası teknik çizimlerini buraya kaydeder; dosyalı görselden önce gelir. */
export const SVG_CIZIMLERI = new Map<string, string>();
function svgKutusu(svg: string, sinif: string, gizli: boolean): HTMLElement {
  const r = el("span", `${sinif} etk-svg`, gizli ? { "aria-hidden": "true" } : {});
  r.innerHTML = svg;
  return r;
}
/** Sorunun resmi: kodla çizilmişse o, dosyası varsa resim; ikisi de yoksa hiçbir şey çizilmez */
export function resimCiz(ad: string): HTMLElement | null {
  const svg = SVG_CIZIMLERI.get(ad);
  if (svg) return svgKutusu(svg, "etk-soru-resim", false);
  if (!gorselAdiMi(ad) || EKSIK_GORSELLER.includes(ad)) return null;
  return el("span", "etk-soru-resim", {}, el("img", "", { src: `gorsel/duzey1/${ad}.webp`, alt: "", loading: "lazy", draggable: "false" }));
}
export function simgeCiz(simge: string, ad: string, sinif: string): HTMLElement {
  if (!gorselAdiMi(simge)) return el("span", sinif, { "aria-hidden": "true" }, simge);
  const svg = SVG_CIZIMLERI.get(simge);
  if (svg) return svgKutusu(svg, sinif, true);
  if (!EKSIK_GORSELLER.includes(simge)) {
    const r = el("span", `${sinif} etk-gorsel`, { "aria-hidden": "true" });
    r.append(el("img", "", { src: `gorsel/duzey1/${simge}.webp`, alt: "", loading: "lazy", draggable: "false" }));
    return r;
  }
  return el("span", `${sinif} etk-yer-tutucu`, { "aria-hidden": "true", "data-gorsel": simge }, ad.trim().charAt(0).toLocaleUpperCase("tr-TR"));
}
