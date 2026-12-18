/* Düzey I blok düzenleyici. Paletten dokununca blok imlecin olduğu yere eklenir; bloklar sürüklenerek ya da klavyeyle
   (Alt+oklar) taşınır, Delete ile silinir. Kap blokları (tekrar, eğer, iken, olay şapkaları, kendi blok tanımı) içine blok alır.
   Kendi blok tanımları programın üstündeki ayrı şeritte durur. Rehberli sahnede hazır bloklar kilitlidir: silinmez, taşınmaz,
   sayısı ve seçimi değişmez; içlerine ve aralarına blok eklenebilir. Program bir ağaçtır; her yapı değişikliğinde yeniden çizilir. */
import {
  d1Ayristir, d1BlokSay, d1KapMi, type D1Blok, type D1BlokTuru, type D1Islec, type D1Kosul, type D1Olay, type D1Sensor, type D1Yon
} from "@sra/robot-motoru";
import type { PaletOgesi } from "@sra/mufredat/duzey1";
import { el } from "../arayuz/el";

/** düzenleyicideki bir blok: motorun bloğu + kimlik + kilit; kap bloklarının çocukları `ic`te */
export interface Dugum { id: string; kilit: boolean; blok: D1Blok; ic: Dugum[] | null }
export interface DuzenleyiciAyari {
  palet: PaletOgesi[];
  /** yeni bloklar (palette "Yeni" etiketi ve parıltı) */
  yeni?: PaletOgesi[];
  eylemAdi?: string;
  degiskenler?: string[];
  /** kendi blok adları: { A: "kiremit onar" } */
  fonk?: Record<string, string>;
  olayKipi?: boolean;
  /** açılıştaki program (kısa yazım) */
  baslangic?: string;
  /** başlangıç blokları kilitli mi (rehberli) */
  kilitli?: boolean;
  /** yalnız okunur (gösteri) */
  salt?: boolean;
}

let sayac = 0;
const yeniId = () => `d${++sayac}`;

/** motor bloğunu düğüme çevirir */
export function dugumYap(b: D1Blok, kilit = false): Dugum {
  if (d1KapMi(b)) return { id: yeniId(), kilit, blok: { ...b, ic: [] }, ic: b.ic.map((x) => dugumYap(x, kilit)) };
  return { id: yeniId(), kilit, blok: { ...b }, ic: null };
}

export const SENSOR_AD: Record<D1Sensor, string> = { "onu-kapali": "önüm kapalıysa", "onu-acik": "önüm açıksa", "sagi-acik": "sağım açıksa", "solu-acik": "solum açıksa" };
const SENSORLER = Object.keys(SENSOR_AD) as D1Sensor[];
export const YON_AD: Record<D1Yon, string> = { 0: "yukarı", 1: "sağa", 2: "aşağı", 3: "sola" };
export const TUS_AD: Record<string, string> = { bosluk: "boşluk", "^": "yukarı ok", v: "aşağı ok", ">": "sağ ok", "<": "sol ok" };
const TUSLAR = ["bosluk", "^", "v", ">", "<"] as const;
const ISLECLER: D1Islec[] = ["<", ">", "=", "<=", ">="];

type Renk = "hareket" | "dongu" | "degisken" | "olay" | "kendi";
const RENK: Record<D1BlokTuru, Renk> = {
  ileri: "hareket", ileriN: "hareket", sol: "hareket", sag: "hareket", eylem: "hareket", bekle: "hareket", bak: "hareket",
  tekrar: "dongu", tekrarP: "dongu", kadar: "dongu", eger: "dongu", iken: "dongu",
  ata: "degisken", artir: "degisken", olay: "olay", tanim: "kendi", cagri: "kendi"
};
const SAYI_SINIR: Partial<Record<D1BlokTuru, [number, number]>> = { ileriN: [1, 19], tekrar: [2, 20], ata: [0, 20], artir: [1, 10], iken: [0, 20], eger: [0, 20], cagri: [1, 9] };

/** palet düğmesi: ne ekler, adı ne */
interface PaletDugmesi { oge: PaletOgesi; ad: string; yap: () => D1Blok; harf?: string }

export class D1Duzenleyici {
  readonly palet: HTMLElement;
  readonly alan: HTMLElement;
  /** kendi blok tanımları (şerit) ve ana program */
  tanimlar: Dugum[] = [];
  ana: Dugum[] = [];
  /** yeni blok nereye eklenecek: kap düğümünün id'si (null: ana program) ve sıra */
  imlec: { ust: string | null; i: number } = { ust: null, i: 0 };
  degisince: (() => void) | null = null;
  /** ekran okuyucuya ve öğrenciye kısa bilgi (ör. "ileri git eklendi") */
  bildir: (mesaj: string) => void = () => {};
  private vurgu: string | null = null;
  private dugmeler: PaletDugmesi[] = [];

  constructor(readonly ayar: DuzenleyiciAyari) {
    this.palet = el("div", "d1-palet", { role: "toolbar", "aria-label": "Bloklar", "aria-orientation": "vertical" });
    this.alan = el("div", "d1-program", { "aria-label": "Programın" });
    if (ayar.baslangic) this.yukle(ayar.baslangic, !!ayar.kilitli);
    this.paletiKur();
    this.ciz();
  }

  /* ---------- program ---------- */
  yukle(kisa: string, kilit = false) {
    const p = d1Ayristir(kisa);
    this.tanimlar = p.filter((b) => b.t === "tanim").map((b) => dugumYap(b, kilit));
    this.ana = p.filter((b) => b.t !== "tanim").map((b) => dugumYap(b, kilit));
    this.imlec = { ust: null, i: this.ana.length };
  }
  /** motorun çalıştıracağı program: önce tanımlar, sonra ana program */
  program(): D1Blok[] { return [...this.tanimlar, ...this.ana].map((d) => this.d1(d)); }
  blokSayisi() { return d1BlokSay(this.program()); }
  private parametreli(ad: string) {
    const t = this.tanimlar.find((d) => d.blok.t === "tanim" && d.blok.ad === ad);
    const ara = (l: Dugum[]): boolean => l.some((d) => d.blok.t === "tekrarP" || (d.ic ? ara(d.ic) : false));
    return !!t?.ic && ara(t.ic);
  }
  private d1(d: Dugum): D1Blok {
    if (d.ic) return { ...d.blok, ic: d.ic.map((x) => this.d1(x)) } as D1Blok;
    if (d.blok.t === "cagri") return { ...d.blok, n: this.parametreli(d.blok.ad) ? d.blok.n ?? 1 : null };
    return d.blok;
  }
  /** bir düğümü ve bulunduğu listeyi bulur */
  bul(id: string): { liste: Dugum[]; i: number; ust: Dugum | null } | null {
    const ara = (l: Dugum[], ust: Dugum | null): ReturnType<D1Duzenleyici["bul"]> => {
      for (let i = 0; i < l.length; i++) {
        if (l[i].id === id) return { liste: l, i, ust };
        if (l[i].ic) { const r = ara(l[i].ic!, l[i]); if (r) return r; }
      }
      return null;
    };
    return ara(this.tanimlar, null) ?? ara(this.ana, null);
  }
  private liste(ust: string | null): Dugum[] {
    if (ust === null) return this.ana;
    const r = this.bul(ust);
    return r?.liste[r.i].ic ?? this.ana;
  }
  /** düğüm bir kendi blok tanımının içinde mi */
  private tanimIcinde(ust: string | null): boolean {
    let id = ust;
    while (id) {
      const r = this.bul(id);
      if (!r) return false;
      if (r.liste[r.i].blok.t === "tanim") return true;
      id = r.ust?.id ?? null;
    }
    return false;
  }

  /* ---------- palet ---------- */
  private paletiKur() {
    const a = this.ayar, dg = a.degiskenler ?? [];
    const dugme = (oge: PaletOgesi, ad: string, yap: () => D1Blok, harf?: string): PaletDugmesi => ({ oge, ad, yap, harf });
    for (const oge of a.palet) {
      switch (oge) {
        case "ileri": this.dugmeler.push(dugme(oge, "ileri git", () => ({ t: "ileri" }))); break;
        case "ileriN": this.dugmeler.push(dugme(oge, "ileri git [ ]", () => ({ t: "ileriN", n: 2 }))); break;
        case "sol": this.dugmeler.push(dugme(oge, "sola dön", () => ({ t: "sol" }))); break;
        case "sag": this.dugmeler.push(dugme(oge, "sağa dön", () => ({ t: "sag" }))); break;
        case "eylem": this.dugmeler.push(dugme(oge, a.eylemAdi ?? "topla", () => ({ t: "eylem" }))); break;
        case "bekle": this.dugmeler.push(dugme(oge, "bekle", () => ({ t: "bekle" }))); break;
        case "bak": this.dugmeler.push(dugme(oge, "[yön] bak", () => ({ t: "bak", y: 1 }))); break;
        case "tekrar": this.dugmeler.push(dugme(oge, "[ ] kez tekrarla", () => ({ t: "tekrar", n: 2, ic: [] }))); break;
        case "kadar": this.dugmeler.push(dugme(oge, "görev bitene kadar tekrarla", () => ({ t: "kadar", ic: [] }))); break;
        case "eger": this.dugmeler.push(dugme(oge, "eğer [ ]", () => ({ t: "eger", k: { tur: "sensor", ad: "onu-kapali" }, ic: [] }))); break;
        case "girdi": this.dugmeler.push(dugme(oge, "girdi kez tekrarla", () => ({ t: "tekrarP", ic: [] }))); break;
        case "iken": if (dg.length) this.dugmeler.push(dugme(oge, `[${dg[0]}] [<] [ ] olduğu sürece tekrarla`, () => ({ t: "iken", k: { tur: "deg", ad: dg[0], op: "<", n: 5 }, ic: [] }))); break;
        case "degisken-ata": if (dg.length) this.dugmeler.push(dugme(oge, `[${dg[0]}] = [0] yap`, () => ({ t: "ata", ad: dg[0], n: 0 }))); break;
        case "degisken-artir": if (dg.length) this.dugmeler.push(dugme(oge, `[${dg[0]}] değerini [1] artır`, () => ({ t: "artir", ad: dg[0], n: 1 }))); break;
        case "olay-bayrak": this.dugmeler.push(dugme(oge, "bayrağa tıklanınca", () => ({ t: "olay", ad: "bayrak", ic: [] }))); break;
        case "olay-bosluk": this.dugmeler.push(dugme(oge, "[boşluk] tuşuna basılınca", () => ({ t: "olay", ad: "bosluk", ic: [] }))); break;
        case "olay-oklar": this.dugmeler.push(dugme(oge, "[sağ ok] tuşuna basılınca", () => ({ t: "olay", ad: ">", ic: [] }))); break;
        case "olay-su": this.dugmeler.push(dugme(oge, "Robi suya değince", () => ({ t: "olay", ad: "su", ic: [] }))); break;
        case "kendi-blok":
          for (const [harf, ad] of Object.entries(a.fonk ?? {})) {
            this.dugmeler.push(dugme(oge, `tanım: ${ad}`, () => ({ t: "tanim", ad: harf, ic: [] }), harf));
            this.dugmeler.push(dugme(oge, ad, () => ({ t: "cagri", ad: harf, n: null }), harf));
          }
          break;
      }
    }
    this.palet.replaceChildren(...this.dugmeler.map((d, n) => {
      const yeni = a.yeni?.includes(d.oge);
      const tur = d.yap().t;
      const b = el("button", `d1b d1b--palet d1b--${RENK[tur]}${yeni ? " d1b--yeni" : ""}`, {
        type: "button", "data-palet": String(n), "data-tur": tur, "aria-label": `${d.ad} bloğunu ekle${yeni ? " (yeni blok)" : ""}`
      }, el("span", "d1b-yazi", {}, d.ad), yeni ? el("span", "d1b-yeni", { "aria-hidden": "true" }, "Yeni") : null) as HTMLButtonElement;
      if (a.salt) b.disabled = true;
      b.addEventListener("click", () => { if (this.yutulacak === b) { this.yutulacak = null; return; } this.paletten(n); });
      this.surukle(b, { yeni: n });
      return b;
    }));
    this.paletDurumu();
  }
  /** tanımı yapılmış kendi bloğun tanım düğmesi kapanır */
  private paletDurumu() {
    this.palet.querySelectorAll<HTMLButtonElement>("[data-tur='tanim']").forEach((b) => {
      const d = this.dugmeler[Number(b.dataset.palet)];
      b.disabled = !!this.ayar.salt || this.tanimlar.some((t) => t.blok.t === "tanim" && t.blok.ad === d.harf);
    });
  }
  /** palet düğmesine basınca: blok imlecin yerine eklenir */
  paletten(n: number, hedef?: { ust: string | null; i: number }) {
    if (this.ayar.salt) return;
    const d = this.dugmeler[n];
    if (!d) return;
    const blok = d.yap();
    const dugum = dugumYap(blok);
    let yer = hedef ?? this.imlec;
    if (blok.t === "tanim") {
      if (this.tanimlar.some((t) => t.blok.t === "tanim" && t.blok.ad === d.harf)) { this.bildir(`${d.ad} zaten var.`); return; }
      this.tanimlar.push(dugum);
      this.imlec = { ust: dugum.id, i: 0 };
      this.bildir(`${d.ad} şeridi açıldı. İçine bloklar ekle.`);
      this.degisti();
      return;
    }
    if (blok.t === "olay") yer = { ust: null, i: this.ana.length };
    else if (blok.t === "tekrarP" && !this.tanimIcinde(yer.ust)) {
      this.bildir("Girdi kez tekrarla bloğu yalnız kendi bloğunun tarifine konur. Önce tanım şeridine dokun.");
      return;
    }
    const liste = this.liste(yer.ust);
    const i = Math.max(0, Math.min(yer.i, liste.length));
    liste.splice(i, 0, dugum);
    this.imlec = dugum.ic ? { ust: dugum.id, i: 0 } : { ust: yer.ust, i: i + 1 };
    this.bildir(`${d.ad.replace(/\[[^\]]*\]\s?/g, "").trim()} eklendi.`);
    this.degisti();
  }

  /* ---------- düzenleme ---------- */
  sil(id: string) {
    const r = this.bul(id);
    if (!r || r.liste[r.i].kilit || this.ayar.salt) return;
    r.liste.splice(r.i, 1);
    if (this.imlec.ust === id || (this.imlec.ust && !this.bul(this.imlec.ust))) this.imlec = { ust: r.ust?.id ?? null, i: r.i };
    else if (this.imlec.ust === (r.ust?.id ?? null) && this.imlec.i > r.i) this.imlec.i--;
    if (!r.ust && r.liste === this.tanimlar) this.imlec = { ust: null, i: this.ana.length };
    this.degisti();
  }
  /** bir düğümü başka bir yere taşır (sürükle-bırak ya da klavye) */
  tasi(id: string, ust: string | null, i: number): boolean {
    const r = this.bul(id);
    if (!r || r.liste[r.i].kilit || this.ayar.salt) return false;
    const d = r.liste[r.i];
    if (d.blok.t === "tanim") return false;
    if (d.blok.t === "olay" && ust !== null) return false;
    /* bir kap kendi içine konamaz */
    for (let u = ust; u; u = this.bul(u)?.ust?.id ?? null) if (u === id) return false;
    if (d.blok.t === "tekrarP" && !this.tanimIcinde(ust)) return false;
    const hedef = this.liste(ust);
    r.liste.splice(r.i, 1);
    if (hedef === r.liste && r.i < i) i--;
    hedef.splice(Math.max(0, Math.min(i, hedef.length)), 0, d);
    this.degisti();
    return true;
  }
  temizle() {
    if (this.ayar.salt) return;
    const kalan = (l: Dugum[]): Dugum[] => l.filter((d) => d.kilit).map((d) => (d.ic ? { ...d, ic: kalan(d.ic) } : d));
    this.tanimlar = kalan(this.tanimlar); this.ana = kalan(this.ana);
    this.imlec = { ust: null, i: this.ana.length };
    this.degisti();
  }
  private degisti() { this.ciz(); this.degisince?.(); }

  /* ---------- çalışan bloğu vurgula: motorun yolu (programdaki sıra) düğüme çevrilir ---------- */
  yoldanDugum(yol: number[] | undefined): Dugum | null {
    if (!yol?.length) return null;
    let liste = this.ayar.olayKipi ? [...this.tanimlar, ...this.ana] : this.ana;
    let d: Dugum | null = null;
    for (const s of yol) {
      d = liste[s] ?? null;
      if (!d) return null;
      if (d.blok.t === "cagri") {
        const ad = d.blok.ad;
        const t = this.tanimlar.find((x) => x.blok.t === "tanim" && x.blok.ad === ad);
        if (!t?.ic) return d;
        liste = t.ic;
      } else if (d.ic) liste = d.ic;
    }
    return d;
  }
  vurgula(yol: number[] | undefined | null) {
    const d = yol ? this.yoldanDugum(yol) : null;
    this.vurgu = d?.id ?? null;
    this.alan.querySelectorAll(".d1b--calisiyor").forEach((x) => x.classList.remove("d1b--calisiyor"));
    if (this.vurgu) this.alan.querySelector(`[data-id="${this.vurgu}"]`)?.classList.add("d1b--calisiyor");
  }

  /* ---------- çizim ---------- */
  ciz() {
    const odak = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>("[data-id]")?.dataset.id;
    const parcalar: HTMLElement[] = [];
    if (this.ayar.palet.includes("kendi-blok")) {
      const serit = el("section", "d1-serit", { "aria-label": "Kendi bloklarının tarifi" }, el("p", "d1-serit-baslik", {}, "Kendi bloklarım"));
      if (this.tanimlar.length) serit.append(...this.tanimlar.map((d) => this.dugumCiz(d, null)));
      else serit.append(el("p", "d1-bos", {}, "Paletteki “tanım” bloğuna dokun, kendi bloğunun tarifini burada yap."));
      parcalar.push(serit);
    }
    parcalar.push(this.listeCiz(this.ana, null));
    this.alan.replaceChildren(...parcalar);
    this.paletDurumu();
    if (this.vurgu) this.alan.querySelector(`[data-id="${this.vurgu}"]`)?.classList.add("d1b--calisiyor");
    if (odak) (this.alan.querySelector(`[data-id="${odak}"]`) as HTMLElement | null)?.focus();
  }
  private listeCiz(l: Dugum[], ust: Dugum | null): HTMLElement {
    const k = el("div", "d1-liste", { "data-ust": ust?.id ?? "ana", role: "list" });
    l.forEach((d, i) => {
      if (this.imlecBurada(ust, i)) k.append(this.imlecCiz());
      k.append(this.dugumCiz(d, ust));
    });
    if (this.imlecBurada(ust, l.length)) k.append(this.imlecCiz());
    if (!l.length) k.append(el("p", "d1-bos", {}, ust ? "Buraya blok koy" : this.ayar.olayKipi ? "Paletten bir olay bloğuyla başla" : "Bloklara dokun, programın burada oluşsun"));
    k.addEventListener("click", (e) => {
      if (e.target !== k && !(e.target as HTMLElement).matches(".d1-bos")) return;
      e.stopPropagation();
      if (this.ayar.salt) return;
      this.imlec = { ust: ust?.id ?? null, i: l.length };
      this.ciz();
    });
    return k;
  }
  private imlecBurada(ust: Dugum | null, i: number) {
    return !this.ayar.salt && (this.imlec.ust ?? null) === (ust?.id ?? null) && this.imlec.i === i;
  }
  private imlecCiz() { return el("div", "d1-imlec", { "aria-hidden": "true" }); }

  /** bloğun ekrandaki yazısı (ekran okuyucu için de) */
  blokAdi(b: D1Blok): string {
    const dg = (k: D1Kosul) => (k.tur === "sensor" ? SENSOR_AD[k.ad] : `${k.ad} ${k.op} ${k.n}`);
    switch (b.t) {
      case "ileri": return "ileri git";
      case "ileriN": return `ileri git ${b.n}`;
      case "sol": return "sola dön";
      case "sag": return "sağa dön";
      case "eylem": return this.ayar.eylemAdi ?? "topla";
      case "bekle": return "bekle";
      case "bak": return `${YON_AD[b.y]} bak`;
      case "tekrar": return `${b.n} kez tekrarla`;
      case "tekrarP": return "girdi kez tekrarla";
      case "kadar": return "görev bitene kadar tekrarla";
      case "eger": return `eğer ${dg(b.k)}`;
      case "iken": return `${dg(b.k)} olduğu sürece tekrarla`;
      case "ata": return `${b.ad} = ${b.n} yap`;
      case "artir": return `${b.ad} değerini ${b.n} artır`;
      case "tanim": return `tanım: ${this.ayar.fonk?.[b.ad] ?? b.ad}`;
      case "cagri": return `${this.ayar.fonk?.[b.ad] ?? b.ad}${this.parametreli(b.ad) ? ` ${b.n ?? 1}` : ""}`;
      case "olay": return b.ad === "bayrak" ? "bayrağa tıklanınca" : b.ad === "su" ? "Robi suya değince" : `${TUS_AD[b.ad]} tuşuna basılınca`;
    }
  }

  private dugumCiz(d: Dugum, ust: Dugum | null): HTMLElement {
    const b = d.blok;
    const kilit = d.kilit || !!this.ayar.salt;
    const serbest = this.ayar.olayKipi && !ust && b.t !== "olay";
    const etiket = () => `${this.blokAdi(d.blok)}${d.kilit ? ", kilitli" : ""}${serbest ? ", olay bloğuna bağlı değil, çalışmaz" : ""}`;
    const bas = el("div", "d1b-bas", {});
    const kok = el("div", `d1b d1b--${RENK[b.t]}${d.ic ? " d1b--kap" : ""}${d.kilit ? " d1b--kilit" : ""}${serbest ? " d1b--serbest" : ""}${b.t === "olay" ? " d1b--sapka" : ""}`,
      { "data-id": d.id, "data-tur": b.t, role: "listitem", tabindex: "0", "aria-label": etiket() }, bas);
    const guncelle = () => { kok.setAttribute("aria-label", etiket()); this.degisince?.(); };
    const yazi = (s: string) => bas.append(el("span", "d1b-yazi", {}, s));
    const sayi = (deger: () => number, yaz: (n: number) => void, ad: string) => {
      const [en, ek] = SAYI_SINIR[b.t] ?? [0, 20];
      const g = el("input", "d1b-sayi", { type: "number", inputmode: "numeric", min: String(en), max: String(ek), value: String(deger()), "aria-label": ad }) as HTMLInputElement;
      g.disabled = kilit;
      g.addEventListener("change", () => {
        const n = Math.round(Number(g.value));
        const s = Number.isFinite(n) ? Math.min(ek, Math.max(en, n)) : deger();
        g.value = String(s); yaz(s); guncelle();
      });
      bas.append(g);
    };
    const secim = <T extends string>(secenekler: { deger: T; ad: string }[], simdi: T, yaz: (v: T) => void, ad: string) => {
      const s = el("select", "d1b-secim", { "aria-label": ad }) as HTMLSelectElement;
      for (const o of secenekler) s.append(el("option", "", { value: o.deger }, o.ad));
      s.value = simdi; s.disabled = kilit;
      s.addEventListener("change", () => { yaz(s.value as T); guncelle(); });
      bas.append(s);
      return s;
    };
    const degiskenSec = (simdi: string, yaz: (v: string) => void) =>
      secim((this.ayar.degiskenler ?? [simdi]).map((v) => ({ deger: v, ad: v })), simdi, yaz, "Değişken");
    const kosulDegisken = (k: Extract<D1Kosul, { tur: "deg" }>) => {
      degiskenSec(k.ad, (v) => { k.ad = v; });
      secim(ISLECLER.map((o) => ({ deger: o, ad: o })), k.op, (v) => { k.op = v; }, "Karşılaştırma");
      sayi(() => k.n, (n) => { k.n = n; }, "Sayı");
    };

    switch (b.t) {
      case "ileriN": yazi("ileri git"); sayi(() => b.n, (n) => { b.n = n; }, "Kaç kare"); break;
      case "bak": secim(([1, 3, 0, 2] as D1Yon[]).map((y) => ({ deger: String(y), ad: YON_AD[y] })), String(b.y), (v) => { b.y = Number(v) as D1Yon; }, "Yön"); yazi("bak"); break;
      case "tekrar": sayi(() => b.n, (n) => { b.n = n; }, "Kaç kez"); yazi("kez tekrarla"); break;
      case "eger": {
        yazi("eğer");
        const dg = this.ayar.degiskenler ?? [];
        const simdi = b.k.tur === "sensor" ? b.k.ad : `deg:${b.k.ad}`;
        secim([...SENSORLER.map((s) => ({ deger: s as string, ad: SENSOR_AD[s] })), ...dg.map((v) => ({ deger: `deg:${v}`, ad: `${v} …` }))], simdi, (v) => {
          b.k = v.startsWith("deg:") ? { tur: "deg", ad: v.slice(4), op: "=", n: 0 } : { tur: "sensor", ad: v as D1Sensor };
          this.ciz(); this.degisince?.();
        }, "Koşul");
        if (b.k.tur === "deg") { kosulDegisken(b.k); yazi("ise"); }
        break;
      }
      case "iken": if (b.k.tur === "deg") kosulDegisken(b.k); yazi("olduğu sürece tekrarla"); break;
      case "ata": degiskenSec(b.ad, (v) => { b.ad = v; }); yazi("="); sayi(() => b.n, (n) => { b.n = n; }, "Değer"); yazi("yap"); break;
      case "artir": degiskenSec(b.ad, (v) => { b.ad = v; }); yazi("değerini"); sayi(() => b.n, (n) => { b.n = n; }, "Ne kadar"); yazi("artır"); break;
      case "cagri": yazi(this.ayar.fonk?.[b.ad] ?? b.ad); if (this.parametreli(b.ad)) sayi(() => b.n ?? 1, (n) => { b.n = n; }, "Girdi"); break;
      case "olay":
        if (b.ad === "bayrak" || b.ad === "su") yazi(this.blokAdi(b));
        else { secim(TUSLAR.map((t) => ({ deger: t as string, ad: TUS_AD[t] })), b.ad, (v) => { b.ad = v as D1Olay; }, "Tuş"); yazi("tuşuna basılınca"); }
        break;
      default: yazi(this.blokAdi(b));
    }
    if (d.kilit) bas.append(el("span", "d1b-kilit", { "aria-hidden": "true", title: "Kilitli" }, "🔒"));
    else if (!this.ayar.salt) {
      const sil = el("button", "d1b-sil", { type: "button", "aria-label": `${this.blokAdi(b)} bloğunu sil`, tabindex: "-1" }, "×");
      sil.addEventListener("click", (e) => { e.stopPropagation(); this.sil(d.id); });
      bas.append(sil);
    }
    if (d.ic) {
      const ic = this.listeCiz(d.ic, d);
      ic.classList.add("d1b-ic");
      kok.append(ic, el("div", "d1b-alt"));
    }
    /* dokununca imleç: basit blokta bloğun arkası, kapta içinin sonu */
    kok.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("input, select, button")) return;
      if ((e.target as HTMLElement).closest(".d1b") !== kok) return;
      e.stopPropagation();
      this.imleciKoy(d);
    });
    kok.addEventListener("keydown", (e) => {
      if (e.target !== kok) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.imleciKoy(d); this.bildir(d.ic ? `Yeni bloklar ${this.blokAdi(b)} bloğunun içine eklenecek.` : `Yeni bloklar ${this.blokAdi(b)} bloğundan sonra eklenecek.`); (this.alan.querySelector(`[data-id="${d.id}"]`) as HTMLElement | null)?.focus(); }
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this.sil(d.id); }
      else if (e.altKey && e.key.startsWith("Arrow")) { e.preventDefault(); this.klavyeyleTasi(d.id, e.key); }
    });
    if (!kilit && b.t !== "tanim") this.surukle(bas, { id: d.id }, kok);
    return kok;
  }
  private imleciKoy(d: Dugum) {
    if (this.ayar.salt) return;
    const r = this.bul(d.id);
    if (!r) return;
    this.imlec = d.ic ? { ust: d.id, i: d.ic.length } : { ust: r.ust?.id ?? null, i: r.i + 1 };
    this.ciz();
  }
  /** Alt+yukarı/aşağı: listede bir sıra; Alt+sol: kabın dışına; Alt+sağ: üstteki kabın içine */
  private klavyeyleTasi(id: string, tus: string) {
    const r = this.bul(id);
    if (!r) return;
    const ust = r.ust?.id ?? null;
    let ok = false;
    if (tus === "ArrowUp" && r.i > 0) ok = this.tasi(id, ust, r.i - 1);
    else if (tus === "ArrowDown" && r.i < r.liste.length - 1) ok = this.tasi(id, ust, r.i + 2);
    else if (tus === "ArrowLeft" && r.ust) { const u = this.bul(r.ust.id)!; ok = this.tasi(id, u.ust?.id ?? null, u.i + 1); }
    else if (tus === "ArrowRight" && r.i > 0 && r.liste[r.i - 1].ic) { const k = r.liste[r.i - 1]; ok = this.tasi(id, k.id, k.ic!.length); }
    if (ok) (this.alan.querySelector(`[data-id="${id}"]`) as HTMLElement | null)?.focus();
  }

  /* ---------- sürükle-bırak (fare ve dokunma): palet bloğu ya da programdaki blok, imlecin altındaki listeye ---------- */
  private yutulacak: HTMLElement | null = null;
  private suruklenen = false;
  private surukle(tutamak: HTMLElement, kaynak: { yeni?: number; id?: string }, govde: HTMLElement = tutamak) {
    tutamak.addEventListener("pointerdown", (e) => {
      if (this.ayar.salt || this.suruklenen || !e.isPrimary || e.button > 0 || (e.target as HTMLElement).closest("input, select, .d1b-sil")) return;
      const x0 = e.clientX, y0 = e.clientY, esik = e.pointerType === "mouse" ? 8 : 6;
      let hayalet: HTMLElement | null = null, isaret: HTMLElement | null = null, yer: { ust: string | null; i: number } | null = null;
      try { tutamak.setPointerCapture(e.pointerId); } catch { /* sentetik */ }
      if (e.pointerType === "mouse") e.preventDefault();
      const kutu0 = govde.getBoundingClientRect();
      const hareket = (m: PointerEvent) => {
        if (m.pointerId !== e.pointerId) return;
        if (!hayalet) {
          if (Math.hypot(m.clientX - x0, m.clientY - y0) < esik) return;
          this.suruklenen = true;
          hayalet = govde.cloneNode(true) as HTMLElement;
          hayalet.classList.add("d1-hayalet"); hayalet.setAttribute("aria-hidden", "true");
          hayalet.style.width = `${Math.min(kutu0.width, 360)}px`;
          document.body.append(hayalet);
          isaret = el("div", "d1-isaret", { "aria-hidden": "true" });
          if (kaynak.id) govde.classList.add("d1b--tasiniyor");
        }
        hayalet.style.transform = `translate(${m.clientX - 20}px, ${m.clientY - 20}px)`;
        yer = this.yerBul(m.clientX, m.clientY, kaynak.id);
        isaret!.remove();
        if (yer) {
          const liste = this.alan.querySelector(`.d1-liste[data-ust="${yer.ust ?? "ana"}"]`);
          const cocuk = liste ? [...liste.children].filter((c) => c.matches(".d1b"))[yer.i] ?? null : null;
          liste?.insertBefore(isaret!, cocuk);
        }
      };
      const bitir = (m: PointerEvent | null) => {
        tutamak.removeEventListener("pointermove", hareket);
        tutamak.removeEventListener("pointerup", birak);
        tutamak.removeEventListener("pointercancel", iptal);
        removeEventListener("keydown", esc, true);
        try { if (tutamak.hasPointerCapture(e.pointerId)) tutamak.releasePointerCapture(e.pointerId); } catch { /* yok */ }
        const surukledi = !!hayalet;
        hayalet?.remove(); isaret?.remove(); govde.classList.remove("d1b--tasiniyor");
        setTimeout(() => { this.suruklenen = false; }, 0);
        if (!surukledi) return;
        this.yutulacak = tutamak;
        if (!m || !yer) return;
        if (kaynak.yeni !== undefined) this.paletten(kaynak.yeni, yer);
        else if (kaynak.id && !this.tasi(kaynak.id, yer.ust, yer.i)) this.bildir("Bu blok oraya konamaz.");
      };
      const birak = (m: PointerEvent) => { if (m.pointerId === e.pointerId) bitir(m); };
      const iptal = () => bitir(null);
      const esc = (k: KeyboardEvent) => { if (k.key === "Escape") { k.preventDefault(); iptal(); } };
      tutamak.addEventListener("pointermove", hareket);
      tutamak.addEventListener("pointerup", birak);
      tutamak.addEventListener("pointercancel", iptal);
      addEventListener("keydown", esc, true);
    });
  }
  /** imlecin altındaki liste ve sıra; bir kap kendi içine bırakılamaz */
  private yerBul(x: number, y: number, tasinan?: string): { ust: string | null; i: number } | null {
    const r = this.alan.getBoundingClientRect();
    if (x < r.left - 30 || x > r.right + 30 || y < r.top - 30 || y > r.bottom + 30) return null;
    const liste = document.elementsFromPoint(x, y).find((e) => e.matches?.(".d1-liste") && this.alan.contains(e) && !(tasinan && e.closest(`[data-id="${tasinan}"]`))) as HTMLElement | undefined
      ?? this.alan.querySelector<HTMLElement>('.d1-liste[data-ust="ana"]')!;
    const ust = liste.dataset.ust === "ana" ? null : liste.dataset.ust!;
    const cocuklar = [...liste.children].filter((c) => c.matches(".d1b"));
    let i = cocuklar.findIndex((c) => { const b = c.getBoundingClientRect(); return y < b.top + b.height / 2; });
    if (i < 0) i = cocuklar.length;
    return { ust, i };
  }
}
