/* Ok seçme: Robi arkadan bir elini kaldırır ya da bir yönü gösterir; çocuk o yöndeki büyük oka dokunur. */
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { el, okSvg, robiArkaSvg, YON_ADI, type Yon } from "../cizim";
import { bekle, parla, salla, type TurBaglam, type TurEkrani } from "./ortak";

export function okSec(b: TurBaglam<Extract<OoBolum, { tur: "ok-sec" }>>): TurEkrani {
  const sorular = b.bolum.sorular as Yon[];
  let sira = 0, bekliyor = false;
  const robiEl = el("div", "ob-robi-arka", { role: "img", "aria-label": "Robi arkadan" });
  const oklar = {} as Record<Yon, HTMLButtonElement>;
  const sahne = el("div", "ob-oksec");
  for (const y of ["U", "L", "R", "D"] as Yon[]) {
    const o = el("button", `ob-buyuk-ok ob-buyuk-ok--${y}`, { type: "button", "aria-label": `${YON_ADI[y]} ok` });
    o.innerHTML = okSvg(y);
    o.addEventListener("click", () => sec(y));
    oklar[y] = o;
    sahne.append(o);
  }
  const ilerleme = el("div", "ob-soru-noktalari", { "aria-hidden": "true" }, ...sorular.map(() => el("i")));
  sahne.append(robiEl);
  b.alan.append(sahne, ilerleme);

  async function goster() {
    bekliyor = false;
    robiEl.innerHTML = robiArkaSvg(null);
    await bekle(500);
    robiEl.innerHTML = robiArkaSvg(sorular[sira]);
    robiEl.dataset.poz = sorular[sira];
    await bekle(800);
    bekliyor = true;
  }
  async function sec(y: Yon) {
    if (!bekliyor) return;
    if (y !== sorular[sira]) { salla(oklar[y]); b.yanlis(); return; }
    bekliyor = false;
    robiEl.classList.add(`ob-zipla-${y}`);
    ilerleme.children[sira].classList.add("ob-dolu");
    await bekle(600);
    robiEl.classList.remove(`ob-zipla-${y}`);
    sira++;
    if (sira >= sorular.length) b.dogru(); else void goster();
  }
  void goster();
  return {
    hayalet() { parla(oklar[sorular[sira]]); },
    robiKoyar() { bekliyor = true; void sec(sorular[sira]); }
  };
}
