/* Oyun sırasındaki ekran: görev yazısı, bildirim, etkileşim düğmesi, pusula, köşe haritası, vücut ısısı, kısayol düğmeleri. */
import { el, seslendir } from "./el";

export type BildirimTuru = "bilgi" | "iyi" | "uyari";
export type Kisayol = "menu" | "gunluk" | "harita" | "canta";

export class Hud {
  readonly kok: HTMLElement;
  readonly joystick = el("div", "joystick", { "aria-hidden": "true" }, el("div", "joy-top"));
  readonly dokunEtkilesim = el("button", "dokun-e", { type: "button", "aria-label": "Etkileşim" }, "E");
  readonly harita = el("canvas", "harita", { width: "300", height: "300", "aria-label": "Küçük harita" }) as HTMLCanvasElement;
  private hedefYazi = el("div", "hedef", { role: "status", "aria-live": "polite" });
  private bildirimKutusu = el("div", "bildirim", { role: "status", "aria-live": "polite", hidden: "" });
  private etkilesimIpucu = el("button", "etkilesim", { type: "button", hidden: "" });
  private kadran = el("div", "pusula-kadran", {}, el("span", "y-k", {}, "K"), el("span", "y-g", {}, "G"), el("span", "y-d", {}, "D"), el("span", "y-b", {}, "B"));
  private pusula = el("div", "pusula", { "aria-label": "Pusula" }, this.kadran, el("div", "pusula-ibre"));
  private termometreDolgu = el("div", "termometre-dolgu");
  private termometre = el("div", "termometre", { role: "meter", "aria-label": "Vücut ısısı", "aria-valuemin": "0", "aria-valuemax": "100", hidden: "" }, el("div", "termometre-cam", {}, this.termometreDolgu), el("span", "termometre-yazi", {}, "Isı"));
  private bildirimZaman = 0;
  private sonEtkilesim: string | null = null;
  /** kısayol düğmesine basılınca */
  kisayol: (k: Kisayol) => void = () => {};
  /** etkileşim düğmesine tıklanınca */
  etkiles: () => void = () => {};

  constructor() {
    const kd = (k: Kisayol, ad: string, tus: string, ikon: string) => {
      const b = el("button", "hud-dugme hud-dugme--" + k, { type: "button", "aria-label": `${ad} (${tus})`, title: `${ad} (${tus})` }, el("span", "hud-ikon hud-ikon--" + ikon, { "aria-hidden": "true" }), el("span", "hud-dugme-ad", {}, ad), el("kbd", "", {}, tus));
      b.addEventListener("click", () => this.kisayol(k));
      return b;
    };
    this.kok = el("div", "hud", { hidden: "" },
      el("div", "sol-ust", {}, kd("menu", "Menü", "Esc", "menu")),
      this.hedefYazi,
      el("div", "sag-ust", {}, this.pusula, this.harita, this.termometre),
      this.etkilesimIpucu, this.bildirimKutusu,
      el("div", "sag-alt", {}, kd("gunluk", "Günlük", "G", "gunluk"), kd("harita", "Harita", "M", "harita"), kd("canta", "Çanta", "I", "canta")),
      this.joystick, this.dokunEtkilesim);
    this.etkilesimIpucu.addEventListener("click", () => this.etkiles());
  }
  set gorunur(v: boolean) { this.kok.hidden = !v; }
  get gorunur() { return !this.kok.hidden; }
  hedef(metin: string | null) {
    this.hedefYazi.hidden = !metin;
    if (metin) this.hedefYazi.replaceChildren(el("span", "hedef-etiket", {}, "GÖREV"), el("span", "", {}, metin));
  }
  bildir(metin: string, tur: BildirimTuru = "bilgi", sure = 3200, sesli = false) {
    const b = this.bildirimKutusu;
    b.textContent = metin; b.dataset.tur = tur; b.hidden = false;
    clearTimeout(this.bildirimZaman); this.bildirimZaman = window.setTimeout(() => (b.hidden = true), sure);
    if (sesli) seslendir(metin);
  }
  get bildirimAcik() { return !this.bildirimKutusu.hidden; }
  /** yakındaki etkileşimi gösterir (null: gizle) */
  etkilesim(e: { yer: string; yazi: string } | null) {
    const anahtar = e ? e.yer + e.yazi : null;
    if (anahtar === this.sonEtkilesim) return;
    this.sonEtkilesim = anahtar;
    this.etkilesimIpucu.hidden = !e;
    this.dokunEtkilesim.classList.toggle("hazir", !!e);
    if (e) this.etkilesimIpucu.replaceChildren(el("kbd", "", {}, "E"), el("span", "", {}, e.yazi));
  }
  /** pusula kadranı kameranın yönüne göre döner (radyan) */
  pusulaYonu(aci: number) { this.kadran.style.transform = `rotate(${(aci * 180) / Math.PI}deg)`; }
  pusulaVurgu(v: boolean) { this.pusula.classList.toggle("vurgu", v); }
  isi(deger: number | null) {
    this.termometre.hidden = deger === null;
    if (deger === null) return;
    this.termometreDolgu.style.height = `${deger}%`;
    this.termometre.setAttribute("aria-valuenow", String(Math.round(deger)));
    this.termometre.classList.toggle("soguk", deger < 35);
  }
}
