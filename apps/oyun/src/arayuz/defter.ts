/* Defter: görev günlüğü (G), büyük harita (M) ve çanta (I) tek pencerede, sekmeli. */
import { el, odakTuzagi } from "./el";
import { haritaCiz, type HaritaDurumu } from "./harita";
import type { GorevMotoru } from "../gorev/motor";
import type { Envanter } from "../envanter/envanter";
import type { Bolge } from "../bolge/bolge";
import { AKSESUARLAR, KARTLAR, PARCALAR } from "../veri/esyalar";

export type DefterSekmesi = "gunluk" | "harita" | "canta";
type CantaSekmesi = "parcalar" | "aksesuarlar" | "kartlar";
const PARCA_TURU: Record<string, string> = { kart: "Kart", bilesen: "Bileşen", sensor: "Sensör", robot: "Robot", arac: "Araç" };

export interface DefterBaglami {
  motor: GorevMotoru;
  envanter: Envanter;
  bolge: Bolge;
  harita: HaritaDurumu;
  /** aksesuar takılıp çıkarılınca */
  takDegisti(id: string): void;
  /** açılmış yan görevler: sıradaki aşama ya da bitti */
  yanGorevler?: { ad: string; aciklama: string; bolge: string; siradaki: string | null }[];
}

export class Defter {
  readonly kok = el("div", "defter-arka", { hidden: "" });
  private sekme: DefterSekmesi = "gunluk";
  private cantaSekme: CantaSekmesi = "parcalar";
  private birak = () => {};
  private b: DefterBaglami | null = null;
  kapandi: () => void = () => {};

  get acik() { return !this.kok.hidden; }
  ac(sekme: DefterSekmesi, b: DefterBaglami) {
    this.sekme = sekme; this.b = b;
    this.kok.hidden = false;
    this.ciz();
    this.birak = odakTuzagi(this.kok, () => this.kapat());
    this.kok.querySelector<HTMLElement>(".defter-sekme[aria-selected='true']")?.focus();
  }
  kapat() {
    if (!this.acik) return;
    this.kok.hidden = true; this.kok.replaceChildren(); this.birak(); this.kapandi();
  }
  /** aynı sekme açıksa kapatır, değilse o sekmeyi açar */
  degistir(sekme: DefterSekmesi, b: DefterBaglami) {
    if (this.acik && this.sekme === sekme) this.kapat();
    else if (this.acik) { this.sekme = sekme; this.b = b; this.ciz(); this.kok.querySelector<HTMLElement>(".defter-sekme[aria-selected='true']")?.focus(); }
    else this.ac(sekme, b);
  }

  private ciz() {
    const sekmeler: [DefterSekmesi, string, string][] = [["gunluk", "Görev günlüğü", "G"], ["harita", "Harita", "M"], ["canta", "Çanta", "I"]];
    const liste = el("div", "defter-sekmeler", { role: "tablist", "aria-label": "Defter" }, ...sekmeler.map(([id, ad, tus]) => {
      const b = el("button", "defter-sekme", { type: "button", role: "tab", "aria-selected": String(id === this.sekme), "aria-controls": "defter-icerik" }, ad, el("kbd", "", {}, tus));
      b.addEventListener("click", () => { this.sekme = id; this.ciz(); this.kok.querySelector<HTMLElement>(".defter-sekme[aria-selected='true']")?.focus(); });
      return b;
    }));
    const kapat = el("button", "defter-kapat", { type: "button", "aria-label": "Kapat (Esc)" }, "×");
    kapat.addEventListener("click", () => this.kapat());
    const icerik = el("div", "defter-icerik", { id: "defter-icerik", role: "tabpanel" },
      this.sekme === "gunluk" ? this.gunluk() : this.sekme === "harita" ? this.harita() : this.canta());
    const pencere = el("div", "defter", { role: "dialog", "aria-modal": "true", "aria-label": "Defter" }, el("div", "defter-ust", {}, liste, kapat), icerik);
    this.kok.replaceChildren(pencere);
    this.kok.onclick = (e) => { if (e.target === this.kok) this.kapat(); };
  }

  private gunluk(): HTMLElement {
    const m = this.b!.motor;
    const kutu = el("div", "gunluk");
    for (const g of m.gorevler) {
      const bitti = m.gorevBitti(g), simdi = m.gorev.id === g.id && !m.durum.bitti;
      const baslamadi = !bitti && !simdi;
      const adimlar = baslamadi ? [] : g.adimlar.filter((a) => m.adimDurumu(a.id) !== "gelecek");
      kutu.append(el("section", "gunluk-gorev" + (bitti ? " bitti" : simdi ? " simdi" : " kilitli"), {},
        el("div", "gunluk-baslik", {}, el("span", "gunluk-etiket", {}, g.etiket), el("h3", "", {}, baslamadi ? "???" : g.ad), bitti ? el("span", "gunluk-tamam", {}, "Tamamlandı") : null),
        baslamadi ? el("p", "gunluk-ozet", {}, "Önceki bölümü bitirince açılır.") : el("p", "gunluk-ozet", {}, g.ozet),
        adimlar.length ? el("ol", "gunluk-adimlar", {}, ...adimlar.map((a) => {
          const d = m.adimDurumu(a.id);
          return el("li", d, {}, el("span", "gunluk-isaret", { "aria-hidden": "true" }), el("span", "", {}, el("b", "", {}, a.hedef), a.aciklama && d === "simdi" ? el("small", "", {}, a.aciklama) : null),
            el("span", "gorunmez", {}, d === "bitti" ? " (tamamlandı)" : " (şimdiki görev)"));
        })) : null));
    }
    const yan = this.b!.yanGorevler ?? [];
    if (yan.length) kutu.append(el("section", "gunluk-gorev gunluk-yan", {},
      el("div", "gunluk-baslik", {}, el("span", "gunluk-etiket", {}, "İsteğe bağlı"), el("h3", "", {}, "Yan görevler")),
      el("ol", "gunluk-adimlar", {}, ...yan.map((y) => el("li", y.siradaki ? "simdi" : "bitti", {}, el("span", "gunluk-isaret", { "aria-hidden": "true" }),
        el("span", "", {}, el("b", "", {}, `${y.ad} · ${y.bolge}`), el("small", "", {}, y.siradaki ? `${y.aciklama} Sıradaki: ${y.siradaki}.` : "Tamamlandı.")))))));
    return kutu;
  }

  private harita(): HTMLElement {
    const b = this.b!;
    const t = el("canvas", "buyuk-harita", { width: "820", height: "620", role: "img", "aria-label": `${b.bolge.baslik} haritası` }) as HTMLCanvasElement;
    haritaCiz(t, b.bolge, b.harita, true);
    const yerler = b.bolge.harita.yerler();
    return el("div", "harita-sekme", {}, el("h3", "", {}, b.bolge.baslik), t,
      el("ul", "harita-lejant", {}, el("li", "", {}, el("span", "lejant-ok", { "aria-hidden": "true" }), "Sen"), b.harita.hedef ? el("li", "", {}, el("span", "lejant-hedef", { "aria-hidden": "true" }), "Görevin hedefi") : null,
        ...yerler.map((y) => el("li", "", {}, el("span", "lejant-nokta", { style: `background:${y.renk}`, "aria-hidden": "true" }), y.etiket))));
  }

  private canta(): HTMLElement {
    const e = this.b!.envanter;
    const alt: [CantaSekmesi, string, number][] = [
      ["parcalar", "Parçalar", PARCALAR.filter((p) => e.parcaVar(p.id)).length],
      ["aksesuarlar", "Aksesuarlar", e.durum.aksesuarlar.length],
      ["kartlar", "Sivas kartları", e.durum.kartlar.length]
    ];
    const sekmeler = el("div", "canta-sekmeler", { role: "tablist", "aria-label": "Çanta bölmeleri" }, ...alt.map(([id, ad, n]) => {
      const b = el("button", "canta-sekme", { type: "button", role: "tab", "aria-selected": String(id === this.cantaSekme) }, ad, el("span", "sayi", {}, String(n)));
      b.addEventListener("click", () => { this.cantaSekme = id; this.ciz(); this.kok.querySelector<HTMLElement>(".canta-sekme[aria-selected='true']")?.focus(); });
      return b;
    }));
    let govde: HTMLElement;
    if (this.cantaSekme === "parcalar") {
      govde = el("div", "esya-izgara", {}, ...PARCALAR.map((p) => {
        const var_ = e.parcaVar(p.id), n = e.durum.parcalar[p.id] ?? 0;
        return el("article", "esya" + (var_ ? "" : " yok"), {},
          el("div", "esya-simge esya-simge--" + p.id, { "aria-hidden": "true" }),
          el("div", "esya-yazi", {}, el("h4", "", {}, var_ ? p.ad : "Henüz bulunmadı", var_ && n > 1 ? el("span", "adet", {}, ` ×${n}`) : null),
            el("span", "esya-tur", {}, PARCA_TURU[p.tur] + (p.robotaTakilir ? " · robota takılır" : "")),
            var_ ? el("p", "", {}, p.aciklama) : null));
      }));
    } else if (this.cantaSekme === "aksesuarlar") {
      govde = el("div", "esya-izgara", {}, ...AKSESUARLAR.map((a) => {
        const var_ = e.aksesuarVar(a.id), takili = e.takili(a.id);
        const b = el("button", "tak-dugme" + (takili ? " takili" : ""), { type: "button", "aria-pressed": String(takili), ...(var_ ? {} : { disabled: "" }) }, var_ ? (takili ? "Takılı" : "Tak") : "Yok");
        b.addEventListener("click", () => { e.degistir(a.id); this.b!.takDegisti(a.id); this.ciz(); this.kok.querySelector<HTMLElement>(`.esya[data-id='${a.id}'] .tak-dugme`)?.focus(); });
        return el("article", "esya" + (var_ ? "" : " yok") + (takili ? " takili" : ""), { "data-id": a.id },
          el("div", "esya-simge esya-simge--" + a.id, { "aria-hidden": "true" }),
          el("div", "esya-yazi", {}, el("h4", "", {}, var_ ? a.ad : "Henüz bulunmadı"), var_ ? el("p", "", {}, a.aciklama) : null), b);
      }));
    } else {
      govde = el("div", "kart-izgara", {}, ...KARTLAR.map((k) => {
        const var_ = e.kartVar(k.id);
        return el("article", "sivas-kart" + (var_ ? "" : " yok"), {},
          el("div", "sivas-kart-ust", {}, el("span", "sivas-kart-bolge", {}, var_ ? k.bolge : "?"), el("h4", "", {}, var_ ? k.ad : "Keşfedilmedi")),
          var_ ? el("p", "", {}, k.metin) : el("p", "", {}, "Yolculukta karşına çıkınca açılır."),
          var_ ? el("a", "sivas-kart-kaynak", { href: k.kaynak, target: "_blank", rel: "noopener" }, "Kaynak") : null);
      }));
    }
    return el("div", "canta", {}, sekmeler, govde);
  }
}
