/* Örüntü (halı atölyesi): boş karelere renk ya da motif koyma; ve bozuk deseni düzeltme. */
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { el } from "../cizim";
import { surukle } from "../surukle";
import { bekle, parla, salla, type TurBaglam, type TurEkrani } from "./ortak";

const RENK: Record<string, string> = { kirmizi: "#E2474B", lacivert: "#2E3B8F", sari: "#F4BE2C" };
const AD: Record<string, string> = {
  kirmizi: "kırmızı", lacivert: "lacivert", sari: "sarı",
  "motif-baklava": "baklava motifi", "motif-yildiz": "yıldız motifi", "motif-kivrim": "kıvrım motifi"
};
const MOTIF: Record<string, string> = {
  "motif-baklava": `<path d="M32 8L54 32L32 56L10 32z" fill="#C2477B" stroke="#7A2049" stroke-width="4" stroke-linejoin="round"/><path d="M32 22L42 32L32 42L22 32z" fill="#FFE1EC"/>`,
  "motif-yildiz": `<path d="M32 8l6.5 15.5L55 25l-12.5 11L46 53 32 44.5 18 53l3.5-17L9 25l16.5-1.5z" fill="#F4BE2C" stroke="#9A6B00" stroke-width="4" stroke-linejoin="round"/>`,
  "motif-kivrim": `<path d="M14 40c0-14 10-24 20-24s16 8 16 16-6 12-12 12-8-4-8-8 3-6 6-6" fill="none" stroke="#1D8FA8" stroke-width="7" stroke-linecap="round"/>`
};

export function desenOgesi(deger: string): string {
  if (RENK[deger]) return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="12" fill="${RENK[deger]}"/><path d="M6 22h52M6 42h52" stroke="#fff" stroke-opacity=".22" stroke-width="3"/></svg>`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="12" fill="#FFF8EC" stroke="#E8DCC8" stroke-width="3"/>${MOTIF[deger] ?? ""}</svg>`;
}

function kareCiz(k: HTMLElement, deger: string | null) {
  k.innerHTML = deger ? desenOgesi(deger) : "";
  k.classList.toggle("ob-desen-kare--bos", !deger);
  k.setAttribute("aria-label", deger ? AD[deger] ?? deger : "boş kare");
}

export function oruntu(b: TurBaglam<Extract<OoBolum, { tur: "oruntu" | "oruntu-hata" }>>): TurEkrani {
  const bl = b.bolum;
  const hata = bl.tur === "oruntu-hata";
  const dizi: (string | null)[] = [...bl.dizi];
  const bosYerler = hata ? [] : dizi.map((d, i) => (d === null ? i : -1)).filter((i) => i >= 0);
  const dogrular = hata ? [] : bl.dogru;
  let secili: number | null = null;
  let bitti = false;

  const hali = el("div", "ob-hali", { role: "list", "aria-label": "Halı deseni" });
  const kareler = dizi.map((d, i) => {
    const k = el("button", "ob-desen-kare", { type: "button", role: "listitem", "data-birak": "kare", "data-kare": String(i) });
    kareCiz(k, d);
    k.addEventListener("click", () => kareyeDokun(i));
    hali.append(k);
    return k;
  });
  const secenekler = el("div", "ob-desen-secenek");
  const secEl = new Map<string, HTMLButtonElement>();
  for (const s of bl.secenekler) {
    const c = el("button", "ob-desen-tas", { type: "button", "aria-label": AD[s] ?? s });
    c.innerHTML = desenOgesi(s);
    c.addEventListener("click", () => koy(s, null));
    surukle(c, (h) => { if (h.dataset.kare) koy(s, Number(h.dataset.kare)); });
    secEl.set(s, c);
    secenekler.append(c);
  }
  b.alan.append(el("div", `ob-oruntu${hata ? " ob-oruntu--hata" : ""}`, {}, hali, secenekler));

  function kareyeDokun(i: number) {
    if (bitti) return;
    if (!hata) { if (dizi[i] === null) { secili = i; kareler.forEach((k, j) => k.classList.toggle("ob-secili", j === i)); } return; }
    if (i !== bl.yanlis) { kareler[i].classList.remove("ob-yanip-son"); void kareler[i].offsetWidth; kareler[i].classList.add("ob-yanip-son"); return; }
    secili = i;
    kareler[i].classList.add("ob-secili");
    kareCiz(kareler[i], null);
    kareler[i].classList.add("ob-secili");
  }

  async function koy(s: string, hedef: number | null) {
    if (bitti) return;
    let i = hedef;
    if (hata) {
      if (i !== null && i !== bl.yanlis) { kareyeDokun(i); return; }
      if (secili === null && i === null) { parla(hali, 900); return; }
      i = bl.yanlis;
      if (s !== bl.dogruDeger) { kareCiz(kareler[i], s); salla(kareler[i]); await bekle(500); kareCiz(kareler[i], null); b.yanlis(); return; }
      dizi[i] = s; kareCiz(kareler[i], s); kareler[i].classList.remove("ob-secili");
      return tamam();
    }
    if (i === null) i = secili !== null && dizi[secili] === null ? secili : dizi.indexOf(null);
    if (i < 0 || dizi[i] !== null) return;
    const sira = bosYerler.indexOf(i);
    dizi[i] = s;
    kareCiz(kareler[i], s);
    kareler[i].classList.remove("ob-secili");
    secili = null;
    if (s !== dogrular[sira]) {
      salla(kareler[i]);
      await bekle(500);
      dizi[i] = null; kareCiz(kareler[i], null);
      b.yanlis();
      return;
    }
    if (!dizi.includes(null)) await tamam();
  }

  async function tamam() {
    bitti = true;
    hali.classList.add("ob-hali--dokundu");
    await bekle(1100);
    b.dogru();
  }

  const siradaki = () => {
    if (hata) return { kare: bl.yanlis, deger: bl.dogruDeger };
    const i = dizi.indexOf(null);
    return { kare: i, deger: dogrular[bosYerler.indexOf(i)] };
  };
  return {
    hayalet() { const s = siradaki(); if (s.kare >= 0) { parla(kareler[s.kare]); parla(secEl.get(s.deger)!); } },
    robiKoyar() {
      const s = siradaki();
      if (s.kare < 0) return;
      if (hata) { secili = s.kare; }
      void koy(s.deger, s.kare);
    }
  };
}
