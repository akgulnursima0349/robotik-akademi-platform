/* Geliştirici paneli (adreste ?gelistirici varsa): kare hızı, çizim sayısı, görev adımına atlama.
   Öğretmen ve geliştirici içindir; oyuncu arayüzünde görünmez. */
import { el } from "../arayuz/el";
import type { Adim } from "../gorev/tipler";

export interface GelistiriciBaglami {
  adimlar: Adim[];
  simdikiAdim(): string | null;
  bolge(): string;
  atla(adimId: string): void;
  bitir(): void;
}

export class GelistiriciPaneli {
  readonly kok = el("div", "gelistirici", { "aria-label": "Geliştirici paneli" });
  private olcum = el("pre", "gel-olcum");
  private secim = el("select", "", { "aria-label": "Görev adımı" }) as HTMLSelectElement;
  private kareler: number[] = [];
  private sonYazim = 0;
  constructor(private b: GelistiriciBaglami) {
    for (const a of b.adimlar) this.secim.append(el("option", "", { value: a.id }, `${a.id} · ${a.hedef}`));
    const atla = el("button", "", { type: "button" }, "Atla");
    atla.addEventListener("click", () => b.atla(this.secim.value));
    const bitir = el("button", "", { type: "button" }, "Adımı bitir");
    bitir.addEventListener("click", () => b.bitir());
    const daralt = el("button", "gel-daralt", { type: "button", "aria-expanded": "true" }, "Geliştirici");
    const govde = el("div", "gel-govde", {}, this.olcum, el("div", "gel-satir", {}, this.secim, atla), bitir);
    daralt.addEventListener("click", () => { govde.hidden = !govde.hidden; daralt.setAttribute("aria-expanded", String(!govde.hidden)); });
    this.kok.append(daralt, govde);
  }
  /** her kare: süre (sn) ve çizim bilgisi */
  kare(dt: number, bilgi: { cizim: number; ucgen: number; geometri: number; doku: number }) {
    this.kareler.push(dt); if (this.kareler.length > 120) this.kareler.shift();
    const simdi = performance.now(); if (simdi - this.sonYazim < 500) return; this.sonYazim = simdi;
    const ort = this.kareler.reduce((a, b) => a + b, 0) / this.kareler.length;
    const enKotu = Math.max(...this.kareler);
    const adim = this.b.simdikiAdim();
    if (adim && this.secim.value !== adim && document.activeElement !== this.secim) this.secim.value = adim;
    this.olcum.textContent = `FPS ${(1 / ort).toFixed(0)} (en yavaş kare ${(enKotu * 1000).toFixed(0)} ms)\nçizim ${bilgi.cizim} · üçgen ${(bilgi.ucgen / 1000).toFixed(0)} bin\ngeometri ${bilgi.geometri} · doku ${bilgi.doku}\nbölge ${this.b.bolge()} · adım ${adim ?? "bitti"}`;
  }
}
