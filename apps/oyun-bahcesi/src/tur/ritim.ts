/* Ritim: Robi alkışlar ya da zıplar, çocuk o kadar noktalı karta dokunur. Ters yönde kartı görür, Robi'nin elmasına o kadar dokunur. */
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { el, gorsel, noktalar, robi } from "../cizim";
import { bekle, parla, salla, type TurBaglam, type TurEkrani } from "./ortak";
import { tik } from "../efekt";

export function ritim(b: TurBaglam<Extract<OoBolum, { tur: "ritim" }>>): TurEkrani {
  const { sorular, secenekler, hareket, tersYon } = b.bolum;
  let sira = 0, bekliyor = false, dokunus = 0, sayac = 0;
  const robiKutu = el("button", "ob-ritim-robi", { type: "button", "aria-label": tersYon ? "Robi'nin elması" : "Robi'yi yeniden izle" }, robi(hareket === "ziplama" ? "seviniyor" : "mutlu"));
  if (tersYon) robiKutu.append(gorsel(3, "nesne-elma", "ob-ritim-elma"));
  const kartlar = new Map<number, HTMLButtonElement>();
  const hedefKart = el("div", "ob-ritim-hedef", { "aria-hidden": "true" });
  const isaret = el("div", "ob-ritim-sayac", { "aria-hidden": "true" });
  const secim = el("div", "ob-ritim-kartlar");
  if (!tersYon) for (const n of secenekler) {
    const k = el("button", "ob-nokta-kart", { type: "button", "aria-label": `${n} nokta` });
    k.innerHTML = noktalar(n);
    k.addEventListener("click", () => sec(n));
    kartlar.set(n, k);
    secim.append(k);
  }
  const ilerleme = el("div", "ob-soru-noktalari", { "aria-hidden": "true" }, ...sorular.map(() => el("i")));
  b.alan.append(el("div", `ob-ritim${tersYon ? " ob-ritim--ters" : ""}`, {}, tersYon ? hedefKart : el("span"), robiKutu, tersYon ? isaret : secim), ilerleme);

  async function oynat() {
    bekliyor = false;
    await bekle(600);
    for (let i = 0; i < sorular[sira]; i++) {
      robiKutu.classList.add(hareket === "ziplama" ? "ob-zipla" : "ob-alkis");
      tik();
      await bekle(450);
      robiKutu.classList.remove("ob-zipla", "ob-alkis");
      await bekle(250);
    }
    bekliyor = true;
  }
  function tersGoster() {
    dokunus = 0;
    hedefKart.innerHTML = noktalar(sorular[sira]);
    isaret.replaceChildren(...Array.from({ length: sorular[sira] }, () => el("i")));
    bekliyor = true;
  }
  async function sec(n: number) {
    if (!bekliyor) return;
    if (n !== sorular[sira]) { salla(kartlar.get(n)!); b.yanlis(); return; }
    await ilerle();
  }
  async function ilerle() {
    bekliyor = false;
    ilerleme.children[sira].classList.add("ob-dolu");
    robiKutu.classList.add("ob-sevinc");
    await bekle(700);
    robiKutu.classList.remove("ob-sevinc");
    sira++;
    if (sira >= sorular.length) return b.dogru();
    if (tersYon) tersGoster(); else void oynat();
  }
  robiKutu.addEventListener("click", () => {
    if (!tersYon) { if (bekliyor) void oynat(); return; }
    if (!bekliyor) return;
    dokunus++;
    tik();
    robiKutu.classList.remove("ob-alkis"); void robiKutu.offsetWidth; robiKutu.classList.add("ob-alkis");
    isaret.children[dokunus - 1]?.classList.add("ob-dolu");
    const no = ++sayac;
    /* dokunmalar bitince (1,2 sn ara) değerlendir */
    setTimeout(() => {
      if (no !== sayac || !bekliyor) return;
      if (dokunus === sorular[sira]) void ilerle();
      else { salla(hedefKart); dokunus = 0; for (const i of isaret.children) i.classList.remove("ob-dolu"); b.yanlis(); }
    }, 1200);
  });
  if (tersYon) tersGoster(); else void oynat();
  return {
    hayalet() {
      if (!tersYon) { parla(kartlar.get(sorular[sira])!); return; }
      [...isaret.children].forEach((i, k) => setTimeout(() => parla(i, 500), k * 500));
    },
    robiKoyar() { if (tersYon) { bekliyor = true; dokunus = sorular[sira]; void ilerle(); } else { bekliyor = true; void sec(sorular[sira]); } }
  };
}
