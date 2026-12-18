/* Ekransız derslerin basılacak kartları ve ders kartı: A4 sayfalara dizilir (A6 = sayfada 4, A5 = 2). */
import { OO_BOLGELER, type BasilacakKimlik, type EkransizDers } from "@sra/mufredat/okul-oncesi";
import { DOST, el, gorsel, noktalar, okSvg, durSvg, tasSvg, type Yon } from "./cizim";
import { desenOgesi } from "./tur/oruntu";
import { dostGorseli } from "./bolum";

type Boy = "A4" | "A5" | "A6";
interface Kart { boy: Boy; kimlik: string; icerik: Node }

const svgDugum = (s: string) => { const d = el("div", "ob-baski-svg"); d.innerHTML = s; return d; };
const YONLER: Yon[] = ["R", "L", "U", "D"];
const YON_KISA: Record<Yon, string> = { R: "sağ", L: "sol", U: "yukarı", D: "aşağı" };

function kartlar(k: BasilacakKimlik): Kart[] {
  const tekrarla = (n: number, f: (i: number) => Kart) => Array.from({ length: n }, (_, i) => f(i));
  switch (k) {
    case "kart-ok": return YONLER.flatMap((y) => tekrarla(8, () => ({ boy: "A6", kimlik: `kart-ok · ${YON_KISA[y]}`, icerik: svgDugum(okSvg(y)) })));
    case "kart-ok-buyuk": return YONLER.map((y) => ({ boy: "A4", kimlik: `kart-ok-buyuk · ${YON_KISA[y]}`, icerik: svgDugum(okSvg(y)) }));
    case "kart-tekrar": return [2, 3, 4].flatMap((n) => tekrarla(4, () => ({ boy: "A6", kimlik: `kart-tekrar · ${n}`,
      icerik: svgDugum(`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="10" y="26" width="80" height="62" rx="26" fill="none" stroke="#333" stroke-width="7"/><g transform="translate(18 4) scale(1.0)">${noktalar(n).replace(/<svg[^>]*>|<\/svg>/g, "").replace(/currentColor/g, "#333")}</g></svg>`) })));
    case "izgara-4x4": {
      const d = el("div", "ob-baski-izgara");
      for (let i = 0; i < 16; i++) d.append(el("span"));
      return [{ boy: "A4", kimlik: "izgara-4x4 · yere 4 × 4, her kare 50 × 50 cm (maskeleme bandı)", icerik: d }];
    }
    case "kart-robi": return tekrarla(2, () => ({ boy: "A6", kimlik: "kart-robi · rozet", icerik: el("div", "ob-baski-rozet", {}, gorsel("ortak", "robi-seviniyor")) }));
    case "kart-sira": {
      const b1 = OO_BOLGELER[0].gorseller.filter((g) => g.ad.startsWith("sira-")).map((g) => g.ad);
      return [...b1, "sira-canta-ac", "sira-canta-koy", "sira-canta-tak"].map((ad) => ({ boy: "A5", kimlik: `kart-sira · ${ad}`, icerik: el("div", "ob-baski-resim", {}, gorsel(1, ad)) }));
    }
    case "kart-tas": return tekrarla(8, () => ({ boy: "A4", kimlik: "kart-tas · 30 × 30 cm kes", icerik: svgDugum(tasSvg()) }));
    case "kart-dur": return tekrarla(2, () => ({ boy: "A5", kimlik: "kart-dur", icerik: svgDugum(durSvg()) }));
    case "desen-1": case "desen-2": case "desen-3": case "desen-4": {
      const D: Record<string, string[]> = {
        "desen-1": ["kirmizi", "lacivert", "kirmizi", "lacivert"],
        "desen-2": ["kirmizi", "kirmizi", "sari", "kirmizi", "kirmizi", "sari"],
        "desen-3": ["kirmizi", "lacivert", "sari", "kirmizi", "lacivert", "sari"],
        "desen-4": ["kirmizi", "lacivert", "lacivert", "kirmizi", "lacivert", "lacivert"]
      };
      const s = el("div", "ob-baski-desen");
      for (let i = 0; i < 8; i++) { const c = el("span", D[k][i] ? "" : "ob-bos"); if (D[k][i]) c.innerHTML = desenOgesi(D[k][i]); s.append(c); }
      return [{ boy: "A4", kimlik: k, icerik: s }];
    }
    default: {
      const n = Number(k.slice(-1));
      const b = OO_BOLGELER[n - 1];
      const r = el("div", "ob-baski-resim ob-baski-resim--dost", {}, gorsel(b.no, dostGorseli(b, "seviniyor")));
      r.style.setProperty("--dost", DOST[n - 1].renk);
      return [{ boy: "A4", kimlik: `kart-dost-${n} · ${b.dost}`, icerik: r }];
    }
  }
}

function sayfalar(liste: Kart[]): HTMLElement[] {
  const s: HTMLElement[] = [];
  for (const boy of ["A4", "A5", "A6"] as Boy[]) {
    const bu = liste.filter((k) => k.boy === boy);
    const sigar = boy === "A4" ? 1 : boy === "A5" ? 2 : 4;
    for (let i = 0; i < bu.length; i += sigar) {
      const p = el("div", `ob-baski-sayfa ob-baski-sayfa--${boy}`);
      for (const k of bu.slice(i, i + sigar)) p.append(el("div", "ob-baski-kart", {}, k.icerik, el("small", "ob-baski-kimlik", {}, k.kimlik)));
      s.push(p);
    }
  }
  return s;
}

function yazdir(icerik: HTMLElement[]) {
  document.getElementById("ob-baski")?.remove();
  const kap = el("div", "", { id: "ob-baski" }, ...icerik);
  document.body.append(kap);
  document.body.classList.add("ob-baski-modu");
  const bitir = () => { document.body.classList.remove("ob-baski-modu"); kap.remove(); removeEventListener("afterprint", bitir); };
  addEventListener("afterprint", bitir);
  /* görseller yüklensin */
  setTimeout(() => print(), 300);
}

export const basilacakKartlar = (d: EkransizDers) => d.basilacak.flatMap(kartlar);
export function kartlariYazdir(d: EkransizDers) { yazdir(sayfalar(basilacakKartlar(d))); }

/** Ders kartı (tek A4) */
export function dersKarti(d: EkransizDers): HTMLElement {
  const bolum = (baslik: string, ...cocuk: (Node | string)[]) => el("section", "", {}, el("h4", "", {}, baslik), ...cocuk);
  const liste = (x: string[], sira = false) => el(sira ? "ol" : "ul", "", {}, ...x.map((m) => el("li", "", {}, m)));
  return el("article", "ob-ders-karti", {},
    el("header", "", {},
      el("p", "ob-ders-ust", {}, `Ekransız ders ${d.no} · ${d.oncesi === "final" ? "Bütün bölgelerden sonra" : `Bölge ${d.oncesi}'den önce`} · ${d.sure} dk`),
      el("h3", "", {}, `${d.ad}: “${d.oyunAdi}”`),
      el("p", "", {}, d.hedef)),
    bolum("Malzeme", liste(d.malzeme)),
    ...(d.hazirlik ? [bolum("Hazırlık", el("p", "", {}, d.hazirlik))] : []),
    bolum("Akış", el("ol", "", {}, ...d.akis.map((a) => el("li", "", {}, el("b", "", {}, `${a.dk} dk `), a.metin)))),
    bolum("Söylenecek cümleler", liste(d.cumleler)),
    bolum("Gözlem", el("ul", "ob-gozlem", {}, ...d.gozlem.map((g) => el("li", "", {}, el("span", "ob-kutu"), g)))),
    ...(d.not ? [bolum("Not", el("p", "", {}, d.not))] : []));
}
export function dersKartiniYazdir(d: EkransizDers) { yazdir([el("div", "ob-baski-sayfa ob-baski-sayfa--ders", {}, dersKarti(d))]); }
