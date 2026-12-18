/* Kod paneli: solda bloklar, sağda Arduino kodu (mBlock'un Arduino kipi gibi). Bloklar kodu canlı üretir.
   Öğrenci koda elle dokunursa metin kipine geçilir; bloklar kilitlenir. "Bloklara dön" kodu bloklardan yeniden üretir. */
import * as Blockly from "blockly/core";
import { h } from "./dom";
import { aracKutusu, bloklariTanimla } from "../blok/bloklar";
import { ArduinoUretici } from "../blok/uretici";

export type Kip = "blok" | "metin";
export interface KodDurumu { kip: Kip; bloklar: object | null; kod: string }

let tema: Blockly.Theme | null = null;
function temaAl(): Blockly.Theme {
  tema ??= Blockly.Theme.defineTheme("sra-acik", {
    name: "sra-acik", base: Blockly.Themes.Classic,
    componentStyles: { workspaceBackgroundColour: "#fbfaf6", toolboxBackgroundColour: "#ffffff", toolboxForegroundColour: "#17144a", flyoutBackgroundColour: "#f3efe6", flyoutForegroundColour: "#17144a", flyoutOpacity: 1, scrollbarColour: "#cfc9ba", insertionMarkerColour: "#17144a", insertionMarkerOpacity: 0.3 },
    fontStyle: { family: "Lexend, system-ui, sans-serif", weight: "500", size: 11 }
  } as Parameters<typeof Blockly.Theme.defineTheme>[1]);
  return tema;
}

export class KodPaneli {
  readonly kok: HTMLElement;
  kip: Kip = "blok";
  /** kod değişti (yükleme düğmesini "değişti" göstermek için) */
  degisti: () => void = () => {};
  private ws: Blockly.WorkspaceSvg;
  private uretici = new ArduinoUretici();
  private kodAlani = h("textarea", "lab-kod", { spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Arduino kodu" });
  private satirNo = h("div", "lab-satirlar", { "aria-hidden": "true" });
  private kilit = h("div", "blok-kilit", { hidden: "" });
  private kipYazi = h("span", "kod-kip");
  private hata = 0;
  private gozlemci: ResizeObserver;
  private blokAlani: HTMLElement;

  /** secenek.kilitli: program salt okunur (bloklar sürüklenmez, kod yazılmaz); secenek.kodSaltOkunur: kod sekmesi yalnız okunur */
  constructor(dosyaAdi: string, acikBloklar: string[], baslangic: KodDurumu, secenek: { kilitli?: boolean; kodSaltOkunur?: boolean } = {}) {
    bloklariTanimla();
    this.blokAlani = h("div", "blok-alani", { role: "region", "aria-label": "Bloklar" });
    const donD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "Bloklara dön");
    const onay = h("div", "blok-onay", { hidden: "" },
      h("p", "", {}, "Elle yaptığın değişiklikler silinecek; kod bloklardan yeniden üretilecek. Emin misin?"));
    const evet = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "Evet, bloklara dön");
    const hayir = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "Vazgeç");
    onay.append(h("div", "lab-satir", {}, evet, hayir));
    this.kilit.append(h("p", "", {}, "Kodu elle değiştirdin: şimdi metin kipindesin, bloklar kilitli."), donD, onay);
    donD.addEventListener("click", () => { onay.hidden = false; evet.focus(); });
    hayir.addEventListener("click", () => { onay.hidden = true; donD.focus(); });
    evet.addEventListener("click", () => { onay.hidden = true; this.kipAyarla("blok"); this.uret(); });
    const sekmeBlok = h("button", "kod-sekme", { type: "button", "aria-pressed": "true" }, "Bloklar");
    const sekmeKod = h("button", "kod-sekme", { type: "button", "aria-pressed": "false" }, "Kod");
    const sekmeler = h("div", "kod-sekmeler", { role: "group", "aria-label": "Görünüm" }, sekmeBlok, sekmeKod);
    const editor = h("div", "lab-editor", {}, this.satirNo, this.kodAlani);
    this.kok = h("section", "kod-paneli", { "data-gorunum": "blok" },
      h("div", "kod-paneli-ust", {}, h("span", "lab-dosya", {}, dosyaAdi), this.kipYazi, sekmeler),
      h("div", "kod-paneli-govde", {}, h("div", "blok-kap", {}, this.blokAlani, this.kilit), h("div", "kod-kap", {}, editor)));
    const goster = (g: "blok" | "kod") => { this.kok.dataset.gorunum = g; sekmeBlok.setAttribute("aria-pressed", String(g === "blok")); sekmeKod.setAttribute("aria-pressed", String(g === "kod")); if (g === "blok") requestAnimationFrame(() => Blockly.svgResize(this.ws)); };
    sekmeBlok.addEventListener("click", () => goster("blok"));
    sekmeKod.addEventListener("click", () => goster("kod"));

    this.ws = Blockly.inject(this.blokAlani, {
      ...(secenek.kilitli ? { readOnly: true } : { toolbox: aracKutusu(new Set(acikBloklar)) }), renderer: "zelos", theme: temaAl(), trashcan: !secenek.kilitli, sounds: false,
      /* Blockly'nin simgeleri oyunla birlikte sunulur (internete gitmez) */
      media: new URL("./blockly/", document.baseURI).href,
      zoom: { controls: true, wheel: false, startScale: 0.68, maxScale: 1.4, minScale: 0.4 }, move: { scrollbars: true, drag: true, wheel: true }
    });
    if (baslangic.bloklar) Blockly.serialization.workspaces.load(baslangic.bloklar, this.ws);
    this.ws.addChangeListener((e) => { if (!e.isUiEvent && this.kip === "blok") this.uret(); });
    this.kodAlani.addEventListener("input", () => { if (this.kip === "blok") this.kipAyarla("metin"); this.hata = 0; this.satirlar(); this.degisti(); });
    this.kodAlani.addEventListener("scroll", () => { this.satirNo.scrollTop = this.kodAlani.scrollTop; });
    this.kodAlani.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); const a = this.kodAlani.selectionStart; this.kodAlani.setRangeText("  ", a, this.kodAlani.selectionEnd, "end"); this.kodAlani.dispatchEvent(new Event("input")); }
    });
    if (secenek.kilitli || secenek.kodSaltOkunur) { this.kodAlani.readOnly = true; this.kok.dataset.kodSalt = "1"; }
    if (secenek.kilitli) this.kok.dataset.kilitli = "1";
    this.kipAyarla(baslangic.kip);
    if (baslangic.kip === "metin") { this.kodAlani.value = baslangic.kod; this.satirlar(); } else this.uret();
    this.gozlemci = new ResizeObserver(() => Blockly.svgResize(this.ws));
    this.gozlemci.observe(this.blokAlani);
  }
  private kipAyarla(k: Kip) {
    this.kip = k;
    this.kilit.hidden = k === "blok";
    this.kok.dataset.kip = k;
    this.kipYazi.textContent = k === "blok" ? "Kod bloklardan üretiliyor" : "Metin kipi";
  }
  private uret() {
    this.kodAlani.value = this.uretici.program(this.ws).kod;
    this.hata = 0; this.satirlar(); this.degisti();
  }
  private satirlar() {
    const n = this.kodAlani.value.split("\n").length;
    this.satirNo.replaceChildren(...Array.from({ length: n }, (_, i) => h("span", i + 1 === this.hata ? "hatali" : "", {}, String(i + 1))));
  }
  get kod(): string { return this.kodAlani.value; }
  /** hatalı satırı işaretler ve kodu gösterir */
  hataGoster(satir: number) {
    this.hata = satir; this.satirlar();
    if (this.kok.dataset.gorunum === "blok" && innerWidth < 1100) (this.kok.querySelectorAll(".kod-sekme")[1] as HTMLElement).click();
    const satirYuksekligi = 22.4;
    this.kodAlani.scrollTop = Math.max(0, (satir - 3) * satirYuksekligi);
  }
  durum(): KodDurumu { return { kip: this.kip, bloklar: Blockly.serialization.workspaces.save(this.ws), kod: this.kod }; }
  /** test ve geliştirici için */
  bloklariYukle(json: object) { this.kipAyarla("blok"); this.ws.clear(); Blockly.serialization.workspaces.load(json, this.ws); this.uret(); }
  koduYaz(kod: string) { this.kipAyarla("metin"); this.kodAlani.value = kod; this.hata = 0; this.satirlar(); this.degisti(); }
  yokEt() { this.gozlemci.disconnect(); this.ws.dispose(); }
}
