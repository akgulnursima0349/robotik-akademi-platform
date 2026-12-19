/* Sıralama: üç vagonlu tren, karışık üç resim kartı. Kart sıradaki vagona dokunarak ya da sürükleyerek konur. */
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { el, gorsel, ikonSvg } from "../cizim";
import { surukle } from "../surukle";
import { bekle, parla, salla, type TurBaglam, type TurEkrani } from "./ortak";

export function sirala(b: TurBaglam<Extract<OoBolum, { tur: "sirala" }>>): TurEkrani {
  const { kartlar, karisik } = b.bolum;
  const yerlesen: (number | null)[] = kartlar.map(() => null);
  const tren = el("div", "ob-tren", { role: "list", "aria-label": "Tren" });
  const lokomotif = el("div", "ob-lokomotif", { "aria-hidden": "true" });
  lokomotif.innerHTML = ikonSvg("train", 72);
  const vagonlar = kartlar.map((_, i) => el("div", "ob-vagon", { role: "listitem", "data-birak": "vagon", "data-vagon": String(i), "aria-label": `${i + 1}. vagon` }));
  tren.append(lokomotif, ...vagonlar);
  const deste = el("div", "ob-deste");
  const kartEl = new Map<number, HTMLButtonElement>();
  for (const k of karisik) {
    const c = el("button", "ob-kart", { type: "button", "aria-label": kartlar[k].cumle }, gorsel(b.bolge.no, kartlar[k].gorsel));
    c.addEventListener("click", () => koy(k, yerlesen.indexOf(null)));
    surukle(c, (h) => { if (h.dataset.vagon) koy(k, Number(h.dataset.vagon)); });
    kartEl.set(k, c);
    deste.append(c);
  }
  b.alan.append(el("div", "ob-sirala", {}, tren, deste));

  async function koy(k: number, vagon: number) {
    if (vagon < 0 || yerlesen[vagon] !== null) return;
    const c = kartEl.get(k)!;
    if (k !== vagon || yerlesen.slice(0, vagon).some((x) => x === null)) {
      salla(c); salla(vagonlar[vagon]);
      b.yanlis();
      return;
    }
    yerlesen[vagon] = k;
    c.disabled = true;
    vagonlar[vagon].append(c);
    b.soyle(`b${b.bolge.no}-${b.bolum.no}-kart-${k}`, kartlar[k].cumle);
    if (yerlesen.every((x) => x !== null)) {
      await bekle(900);
      tren.classList.add("ob-tren--gidiyor");
      await bekle(1300);
      b.dogru();
    }
  }
  const siradaki = () => yerlesen.indexOf(null);
  return {
    hayalet() { const s = siradaki(); if (s >= 0) { parla(kartEl.get(s)!); parla(vagonlar[s]); } },
    robiKoyar() { const s = siradaki(); if (s >= 0) void koy(s, s); }
  };
}
