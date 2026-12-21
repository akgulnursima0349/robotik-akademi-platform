/* Düzey I haritası: ızgara, Robi ve hedefler. Ünite 2 dersleri kendi karolarıyla çizilir (karolar.ts); karosu olmayan hücre düz renklidir.
   Bir motor karesi (D1Kare) verilince Robi'nin yeri, yönü, toplanan hedefler, köprü ve defterdeki sayılar güncellenir. */
import type { D1Kare, D1Yon } from "@sra/robot-motoru";
import { el } from "../arayuz/el";
import { karoTemasi } from "./karolar";

const HUCRE: Record<string, { sinif: string; ad: string }> = {
  "#": { sinif: "engel", ad: "engel" },
  O: { sinif: "nesne", ad: "taş" },
  W: { sinif: "su", ad: "su" },
  ".": { sinif: "hedef", ad: "hedef" },
  B: { sinif: "hedef2", ad: "ikinci hedef" },
  H: { sinif: "varis", ad: "varış" },
  K: { sinif: "kopru", ad: "köprü" },
  P: { sinif: "hedef", ad: "hedef" },
  R: { sinif: "yol", ad: "yol" },
  " ": { sinif: "yol", ad: "yol" }
};
const YON_AD = ["yukarı", "sağa", "aşağı", "sola"];

export class D1Harita {
  readonly kok: HTMLElement;
  private robi: HTMLElement;
  private hucreler = new Map<string, HTMLElement>();
  private defter: HTMLElement | null = null;
  readonly gen: number; readonly yuk: number;

  /** ders: dersin kimliği (ör. d1-2-3); varsa harita o dersin karolarıyla çizilir */
  constructor(readonly harita: readonly string[], private yon: D1Yon, degiskenler: string[] = [], private kopruAcilma = 0, ders?: string) {
    const tema = karoTemasi(ders);
    this.gen = Math.max(...harita.map((r) => r.length)); this.yuk = harita.length;
    const izgara = el("div", "d1-izgara", { role: "img", style: `--sutun:${this.gen};--satir:${this.yuk}`, ...(tema ? { "data-zemin": tema.zemin } : {}) });
    let rx = 0, ry = 0;
    for (let y = 0; y < this.yuk; y++) for (let x = 0; x < this.gen; x++) {
      const c = harita[y][x] ?? "#";
      if (c === "R" || c === "P") { rx = x; ry = y; }
      const h = HUCRE[c] ?? HUCRE["#"];
      const hucre = el("div", `d1-hucre d1-hucre--${h.sinif}`, { "data-x": String(x), "data-y": String(y) });
      if (c === "K") hucre.classList.toggle("d1-hucre--kapali", kopruAcilma > 0);
      const karo = tema?.karolar[c === "P" ? "." : c];
      if (karo) {
        hucre.classList.add("d1-hucre--karo");
        hucre.innerHTML = `<span class="d1-karo d1-karo--once">${karo.once}</span>` + (karo.sonra ? `<span class="d1-karo d1-karo--sonra">${karo.sonra}</span>` : "");
      }
      this.hucreler.set(`${x},${y}`, hucre);
      izgara.append(hucre);
    }
    this.robi = el("div", "d1-robi", { "aria-hidden": "true" }, el("span", "d1-robi-goz"), el("span", "d1-robi-ok"));
    izgara.append(this.robi);
    this.kok = el("div", "d1-harita", {}, izgara);
    if (degiskenler.length) {
      this.defter = el("div", "d1-defter", { "aria-label": "Defter", role: "status" });
      this.kok.append(this.defter);
    }
    izgara.setAttribute("aria-label", this.tarif(rx, ry, yon));
    this.goster({ x: rx, y: ry, yon, yapilan: [], degisken: {}, tik: 0, ne: "basla" });
  }
  private tarif(x: number, y: number, yon: D1Yon) {
    const hedef = [...this.hucreler.values()].filter((h) => h.matches(".d1-hucre--hedef, .d1-hucre--hedef2")).length;
    return `Harita ${this.gen} kare genişlikte, ${this.yuk} kare yükseklikte. Robi ${x + 1}. sütun ${y + 1}. satırda, ${YON_AD[yon]} bakıyor.${hedef ? ` ${hedef} hedef var.` : ""}`;
  }
  /** bir motor karesini çizer */
  goster(k: D1Kare) {
    this.robi.style.setProperty("--x", String(k.x));
    this.robi.style.setProperty("--y", String(k.y));
    this.robi.style.setProperty("--don", `${k.yon * 90}deg`);
    this.robi.classList.toggle("d1-robi--su", k.sebep === "su" || k.ne === "su-olayi");
    this.robi.classList.toggle("d1-robi--carpti", k.sebep === "carpma");
    const yapilan = new Set(k.yapilan);
    for (const [anahtar, h] of this.hucreler) {
      if (h.matches(".d1-hucre--hedef, .d1-hucre--hedef2")) h.classList.toggle("d1-hucre--yapildi", yapilan.has(anahtar));
      if (h.matches(".d1-hucre--kopru")) h.classList.toggle("d1-hucre--kapali", k.tik < this.kopruAcilma);
    }
    if (this.defter) this.defter.replaceChildren(...Object.entries(k.degisken).map(([ad, v]) => el("span", "d1-defter-satir", {}, el("b", "", {}, ad), ` ${v}`)));
    this.kok.querySelector(".d1-izgara")!.setAttribute("aria-label", this.tarif(k.x, k.y, k.yon));
  }
  /** Robi'yi başa al */
  sifirla() {
    for (let y = 0; y < this.yuk; y++) for (let x = 0; x < this.gen; x++) {
      const c = this.harita[y][x];
      if (c === "R" || c === "P") { this.goster({ x, y, yon: this.yon, yapilan: [], degisken: {}, tik: 0, ne: "basla" }); return; }
    }
  }
}
