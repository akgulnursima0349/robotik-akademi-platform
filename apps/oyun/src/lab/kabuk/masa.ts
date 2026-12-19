/* Çalışma masası: Arduino Uno, breadboard ve malzeme tepsisi. Parçalar sürüklenir, kablolar çekilir;
   çalışırken butona basılır, potansiyometre çevrilir. Devrenin elektrik durumu (LED parlaklığı, yanık LED, buzzer) burada görünür. */
import { s } from "./dom";
import { bostaUclar, type Devre, type DevreSonucu, type Kablo } from "../devre/devre";
import { PARCA_TANIMLARI, bacakDelikleri, engelUzakligi, ledMi, type ParcaOrnegi, type ParcaTuru } from "../devre/parcalar";
import { SATIRLAR, SUTUN, delikAnahtari, type Delik, type PinAdi, type Satir, type Uc } from "../devre/tahta";
import type { MotorDurumu } from "../devre/motor";

/* ---------- yerleşim (SVG birimleri) ---------- */
export const ARALIK = 22;
/** sütun 0'dan başlar */
const deX = (sutun: number) => 525 + sutun * ARALIK;
const SATIR_Y: Record<Satir, number> = { "+": 195, "-": 215, a: 255, b: 277, c: 299, d: 321, e: 343, f: 393, g: 415, h: 437, i: 459, j: 481 };
export const delikXY = (d: Delik) => ({ x: deX(d.sutun), y: SATIR_Y[d.satir] });
type Nokta = { x: number; y: number };
const UST_PINLER = ["SCL", "SDA", "AREF", "GND", "13", "12", "~11", "~10", "~9", "8", "7", "~6", "~5", "4", "~3", "2", "TX→1", "RX←0"];
const ALT_PINLER = ["IOREF", "RESET", "3.3V", "5V", "GND", "GND", "Vin", "", "A0", "A1", "A2", "A3", "A4", "A5"];
const BAGLANABILIR = new Set(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "A0", "A1", "A2", "A3", "A4", "A5", "5V", "3.3V", "GND"]);
export const PIN_KONUM: { pin: PinAdi; p: Nokta }[] = (() => {
  const l: { pin: PinAdi; p: Nokta }[] = [];
  UST_PINLER.forEach((ad, i) => { const t = ad.replace("~", "").replace("TX→", "").replace("RX←", ""); if (BAGLANABILIR.has(t)) l.push({ pin: t as PinAdi, p: { x: 148 + i * 16 + (i >= 10 ? 14 : 0), y: 178 } }); });
  ALT_PINLER.forEach((ad, i) => { if (BAGLANABILIR.has(ad)) l.push({ pin: ad as PinAdi, p: { x: 186 + i * 16 + (i >= 8 ? 6 : 0), y: 452 } }); });
  return l;
})();
const BANTLAR: Partial<Record<ParcaTuru, string[]>> = {
  r220: ["#d52b1e", "#d52b1e", "#7a4a1e", "#c9a44a"], r1k: ["#7a4a1e", "#1b1b1b", "#d52b1e", "#c9a44a"], r10k: ["#7a4a1e", "#1b1b1b", "#f07d1a", "#c9a44a"]
};
const LED_RENK: Partial<Record<ParcaTuru, [string, string, string]>> = {
  "led-kirmizi": ["#c7202c", "#ff5a3c", "#ff4b2b"], "led-sari": ["#d9a400", "#ffe14d", "#ffd21f"], "led-yesil": ["#1e9a4a", "#5df08a", "#3be070"]
};

const RENK_ADI: Record<string, string> = { "#f28c28": "Turuncu", "#2f80ed": "Mavi", "#27ae60": "Yeşil", "#f2c94c": "Sarı", "#9b51e0": "Mor", "#e056a0": "Pembe", "#1d1d22": "Siyah", "#d62d20": "Kırmızı" };
/** kaydırıcısı olan parçalar: potansiyometrenin düğmesi, mesafe sensörünün önündeki engel */
const AYARLI = new Set<ParcaTuru>(["pot", "hcsr04", "su"]);
export interface LcdGoruntusu { satirlar: string[]; isik: boolean }
export interface TepsiOgesi { tur: ParcaTuru; adet: number }
export interface MasaSecenegi { tepsi: TepsiOgesi[]; not: string[] }

export class Masa {
  readonly svg: SVGSVGElement;
  readonly devre: Devre = { parcalar: [], kablolar: [] };
  /** devrenin yapısı değişti (parça, kablo, LED yönü) */
  degisti: () => void = () => {};
  /** çalışırken buton ya da potansiyometre değişti */
  girdiDegisti: () => void = () => {};
  /** program çalışıyor mu (buton basma ve pot çevirme yalnız çalışırken anlamlı ama her zaman serbest) */
  calisiyor = false;
  /** koruma kipi (Düzey I): dirençsiz LED yanık gösterilmez, üstünde sarı uyarı simgesi çıkar */
  koruma = false;
  /** devre kilitli (programlama sahnesi): parça ve kablo değişmez; buton, potansiyometre ve kaydırıcılar çalışır */
  kilitli = false;
  private motor: MotorDurumu | null = null;
  private katman: Record<"masa" | "isik" | "parca" | "kablo" | "gosterge", SVGGElement>;
  private tepsiYeri = new Map<ParcaTuru, Nokta>();
  private sayac = 0;
  private sonDurum: DevreSonucu | null = null;
  private karttakiL: SVGCircleElement;
  private txrx: SVGCircleElement[];
  private halka = s("circle", { r: 9, class: "uc-halka", visibility: "hidden" });
  private sur: null | { tur: "parca"; p: ParcaOrnegi; yeni: boolean; ofs: Nokta; bas: Nokta; g: SVGGElement; onceki: Delik | null; basma: boolean }
    | { tur: "kablo"; bas: { uc: Uc; n: Nokta }; cizgi: SVGPathElement; tiklama: boolean }
    | { tur: "pot"; p: ParcaOrnegi; basX: number; basY: number; basAyar: number; dikey: boolean } = null;

  constructor(readonly secenek: MasaSecenegi) {
    this.svg = s("svg", { viewBox: "0 0 1000 720", class: "lab-svg", role: "group", "aria-label": "Çalışma masası: Arduino Uno, breadboard ve malzeme tepsisi" });
    this.katman = { masa: s("g"), isik: s("g", { "pointer-events": "none" }), parca: s("g"), kablo: s("g"), gosterge: s("g", { "pointer-events": "none" }) };
    this.svg.append(tanimlar(), this.katman.masa, this.katman.isik, this.katman.parca, this.katman.kablo, this.katman.gosterge);
    const n = secenek.tepsi.length;
    secenek.tepsi.forEach((t, i) => this.tepsiYeri.set(t.tur, { x: 520 + ((i + 0.5) * 430) / n, y: 652 }));
    masaCiz(this.katman.masa, secenek, this.tepsiYeri);
    this.karttakiL = this.katman.masa.querySelector<SVGCircleElement>(".uno-l")!;
    this.txrx = [...this.katman.masa.querySelectorAll<SVGCircleElement>(".uno-tx")];
    this.katman.gosterge.append(this.halka);
    this.olaylar();
    this.ciz();
  }

  /* ---------- devre işlemleri ---------- */
  kalan(tur: ParcaTuru): number { return (this.secenek.tepsi.find((t) => t.tur === tur)?.adet ?? 0) - this.devre.parcalar.filter((p) => p.tur === tur).length; }
  private dolu(haric?: string): Set<string> {
    const d = new Set<string>();
    for (const p of this.devre.parcalar) if (p.id !== haric) for (const b of bacakDelikleri(p)) if (b) d.add(delikAnahtari(b));
    for (const k of this.devre.kablolar) for (const u of [k.a, k.b]) if (u.tur === "delik") d.add(delikAnahtari(u.delik));
    return d;
  }
  /** parçayı bir deliğe yerleştirir; sığmıyorsa false */
  yerlestir(p: ParcaOrnegi, konum: Delik): boolean {
    const t = PARCA_TANIMLARI[p.tur];
    if (t.satirlar && !t.satirlar.includes(konum.satir)) return false;
    const yeni = { ...p, konum };
    const delikler = bacakDelikleri(yeni);
    if (delikler.some((d) => !d || d.sutun < 0 || d.sutun >= SUTUN || d.satir === "+" || d.satir === "-")) return false;
    const d = this.dolu(p.id);
    if (delikler.some((x) => d.has(delikAnahtari(x!)))) return false;
    const i = this.devre.parcalar.findIndex((x) => x.id === p.id);
    if (i >= 0) this.devre.parcalar[i] = yeni; else this.devre.parcalar.push(yeni);
    return true;
  }
  /** test ve geliştirici için: türüyle parça ekler */
  parcaEkle(tur: ParcaTuru, sutun: number, satir: Satir, yon: 1 | -1 = 1, id = `${tur}-${++this.sayac}`): string | null {
    const p: ParcaOrnegi = { id, tur, konum: { sutun, satir }, yon, ayar: AYARLI.has(tur) ? 0.5 : undefined };
    if (!this.yerlestir(p, { sutun, satir })) return null;
    this.ciz(); this.degisti(); return id;
  }
  kabloEkle(a: Uc, b: Uc): boolean {
    const konum = (u: Uc) => (u.tur === "pin" ? PIN_KONUM.find((k) => k.pin === u.pin && !this.pinDolu(k.p))?.p ?? PIN_KONUM.find((k) => k.pin === u.pin)!.p : delikXY(u.delik));
    const d = this.dolu();
    if ((a.tur === "delik" && d.has(delikAnahtari(a.delik))) || (b.tur === "delik" && d.has(delikAnahtari(b.delik)))) return false;
    const gnd = [a, b].some((u) => (u.tur === "pin" && u.pin === "GND") || (u.tur === "delik" && u.delik.satir === "-"));
    const arti = [a, b].some((u) => (u.tur === "pin" && (u.pin === "5V" || u.pin === "3.3V")) || (u.tur === "delik" && u.delik.satir === "+"));
    const renkler = ["#f28c28", "#2f80ed", "#27ae60", "#f2c94c", "#9b51e0", "#e056a0"];
    const k: Kablo & { pa?: Nokta; pb?: Nokta } = { id: `k${++this.sayac}`, a, b, renk: gnd ? "#1d1d22" : arti ? "#d62d20" : renkler[this.devre.kablolar.length % renkler.length] };
    (k as { pa: Nokta }).pa = konum(a); (k as { pb: Nokta }).pb = konum(b);
    this.devre.kablolar.push(k);
    this.ciz(); this.degisti();
    return true;
  }
  private pinDolu(n: Nokta) { return this.devre.kablolar.some((k) => { const x = k as Kablo & { pa: Nokta; pb: Nokta }; return (x.pa.x === n.x && x.pa.y === n.y) || (x.pb.x === n.x && x.pb.y === n.y); }); }
  parcaSil(id: string) { this.devre.parcalar = this.devre.parcalar.filter((p) => p.id !== id); this.ciz(); this.degisti(); }
  bas(id: string, basili: boolean) { const p = this.devre.parcalar.find((x) => x.id === id); if (p && p.basili !== basili) { p.basili = basili; this.ciz(); this.girdiDegisti(); } }
  ayarla(id: string, ayar: number) { const p = this.devre.parcalar.find((x) => x.id === id); if (p) { p.ayar = Math.min(1, Math.max(0, ayar)); this.ciz(); this.girdiDegisti(); } }
  /** yanan LED tepsiye yenilenir */
  yanikLedleriKaldir(ids: Iterable<string>) { const s_ = new Set(ids); this.devre.parcalar = this.devre.parcalar.filter((p) => !s_.has(p.id)); this.ciz(); this.degisti(); }

  /** elektrik durumunu gösterir */
  durumGoster(d: DevreSonucu | null, buzzer: { frekans: number } | null, servolar?: Map<string, number>, lcd?: LcdGoruntusu | null) { this.sonDurum = d; this.buzzer = buzzer; if (servolar) this.servolar = servolar; this.lcd = d ? lcd ?? null : null; this.isiklariCiz(); }
  private lcd: LcdGoruntusu | null = null;
  /** servoların kol açısı (derece); program durunca kol olduğu yerde kalır */
  private servolar = new Map<string, number>();
  private buzzer: { frekans: number } | null = null;
  /** DC motorun yönü ve hızı (pervane çizimi için) */
  motorGoster(m: MotorDurumu | null) { this.motor = m; this.isiklariCiz(); }
  yukleniyor(acik: boolean) { this.txrx.forEach((t) => t.classList.toggle("yanip", acik)); }

  /* ---------- çizim ---------- */
  private parcaKonumu(p: ParcaOrnegi): Nokta { return delikXY(p.konum); }
  ciz() {
    const { parca, kablo } = this.katman;
    parca.replaceChildren(); kablo.replaceChildren();
    for (const t of this.secenek.tepsi) {
      const kalan = this.kalan(t.tur);
      if (kalan <= 0) continue;
      const g = parcaCiz({ id: `tepsi-${t.tur}`, tur: t.tur, konum: { sutun: 0, satir: "a" }, yon: 1, ayar: 0.5 });
      const yer = this.tepsiYeri.get(t.tur)!, olc = t.tur === "lcd" ? 0.45 : t.tur === "hcsr04" ? 0.8 : t.tur === "l298n" ? 0.55 : t.tur === "pil" ? 0.7 : 1, gen = genislik(t.tur) * olc;
      g.setAttribute("transform", `translate(${yer.x - gen / 2} ${yer.y}) scale(${olc})`);
      g.dataset.tepsi = t.tur;
      g.setAttribute("aria-label", `${PARCA_TANIMLARI[t.tur].ad} (tepside ${kalan}). Sürükleyip breadboard'a bırak.`);
      parca.append(g);
    }
    for (const p of this.devre.parcalar) {
      const g = parcaCiz(p);
      const yer = this.parcaKonumu(p);
      g.setAttribute("transform", `translate(${yer.x} ${yer.y})`);
      g.dataset.id = p.id;
      parca.append(g);
    }
    for (const k0 of this.devre.kablolar) {
      const k = k0 as Kablo & { pa: Nokta; pb: Nokta };
      const orta = { x: (k.pa.x + k.pb.x) / 2, y: Math.min(k.pa.y, k.pb.y) - 30 - Math.abs(k.pa.x - k.pb.x) * 0.12 };
      const d = `M${k.pa.x} ${k.pa.y} Q${orta.x} ${orta.y} ${k.pb.x} ${k.pb.y}`;
      const g = s("g", { class: "kablo", tabindex: "0", role: "button", "data-kablo": k.id, "aria-label": `Kablo: ${ucAd(k.a)} – ${ucAd(k.b)}. Sökmek için tıkla.` },
        s("path", { d, class: "kablo-golge" }), s("path", { d, class: "kablo-dis", stroke: k.renk ?? "#f28c28" }), s("path", { d, class: "kablo-parlak" }),
        s("circle", { cx: k.pa.x, cy: k.pa.y, r: 4.5, class: "kablo-uc" }), s("circle", { cx: k.pb.x, cy: k.pb.y, r: 4.5, class: "kablo-uc" }));
      const sok = () => { this.devre.kablolar = this.devre.kablolar.filter((x) => x !== k0); this.ciz(); this.degisti(); };
      g.addEventListener("pointerdown", (e) => { if (this.sur?.tur === "kablo" || this.kilitli) return; e.stopPropagation(); sok(); });
      g.addEventListener("keydown", (e) => { if (!this.kilitli && (e.key === "Enter" || e.key === "Delete" || e.key === "Backspace")) sok(); });
      kablo.append(g);
    }
    /* hiçbir yere değmeyen kablo uçları ve bacaklar: turuncu halka */
    for (const b of bostaUclar(this.devre)) {
      const n = b.tur === "kablo" ? (this.devre.kablolar.find((x) => x.id === b.kablo) as Kablo & { pa: Nokta; pb: Nokta })[b.uc === "a" ? "pa" : "pb"] : delikXY(b.delik);
      kablo.append(s("circle", { cx: n.x, cy: n.y, r: 9, class: "bosta-uc" }, s("title", {}, b.tur === "kablo" ? "Bu kablo ucu boşta: bu sütunda başka hiçbir şey yok" : "Bu bacak boşta: bu sütunda başka hiçbir şey yok")));
    }
    this.isiklariCiz();
  }
  /** masadaki boşta kalan uçların okunur açıklaması ("turuncu kablonun c10'daki ucu" gibi) */
  bostaUcMesajlari(): string[] {
    return bostaUclar(this.devre).map((b) => {
      const yer = b.delik.satir === "+" || b.delik.satir === "-" ? `${b.delik.satir} rayında` : `${b.delik.satir}${b.delik.sutun + 1} deliğinde`;
      const nerede = b.delik.satir === "+" || b.delik.satir === "-" ? "o rayda" : `${b.delik.sutun + 1}. sütunun o yarısında`;
      if (b.tur === "kablo") {
        const k = this.devre.kablolar.find((x) => x.id === b.kablo)!;
        return `${RENK_ADI[k.renk ?? ""] ?? "Bir"} kablonun ${yer}ki ucu boşta: ${nerede} başka hiçbir şey yok. Ucu bağlamak istediğin bacağın sütununa taşı.`;
      }
      const p = this.devre.parcalar.find((x) => x.id === b.parca)!;
      return `${PARCA_TANIMLARI[p.tur].ad}: ${yer}ki bacağı boşta, ${nerede} başka hiçbir şey yok. Aynı sütuna bir kablo ya da başka bir bacak gelmeli.`;
    });
  }
  private isiklariCiz() {
    const isik = this.katman.isik;
    isik.replaceChildren();
    const d = this.sonDurum;
    for (const p of this.devre.parcalar) {
      const g = this.katman.parca.querySelector<SVGGElement>(`[data-id="${p.id}"]`);
      if (!g) continue;
      if (ledMi(p.tur)) {
        const l = d?.ledler.get(p.id);
        const parlak = l ? Math.min(1, l.parlaklik) : 0;
        const korunan = this.koruma && !!l?.yandi;
        g.classList.toggle("yanik", !!l?.yandi && !this.koruma);
        g.classList.toggle("korunan", korunan);
        g.style.setProperty("--parlaklik", String(parlak));
        if (korunan) {
          const yer = this.parcaKonumu(p);
          isik.append(s("g", { class: "koruma-simge", transform: `translate(${yer.x + 11} ${yer.y - 66})` },
            s("path", { d: "M0 -11 L11 8 H-11 Z", fill: "#f5d581", stroke: "#b8913a", "stroke-width": 1.5, "stroke-linejoin": "round" }),
            s("text", { x: 0, y: 5.5, class: "koruma-isaret", "text-anchor": "middle" }, "!")));
        }
        g.classList.toggle("isikli", parlak > 0.02);
        if (parlak > 0.02 && !l?.yandi) {
          const yer = this.parcaKonumu(p), renk = LED_RENK[p.tur]![2];
          isik.append(s("circle", { cx: yer.x + 11, cy: yer.y - 42, r: 14 + 56 * Math.sqrt(parlak), fill: renk, opacity: 0.2 + 0.35 * parlak, class: "parilti", filter: "url(#bulanik)" }));
        }
      }
      if (p.tur === "rgb") {
        const kanal = (k: string) => { const l = d?.ledler.get(`${p.id}#${k}`); return l && !l.yandi ? Math.min(1, l.parlaklik) : 0; };
        const [r, gr, bl] = ["r", "g", "b"].map(kanal);
        const en = Math.max(r, gr, bl);
        const renk = `rgb(${Math.round(255 * r / (en || 1))}, ${Math.round(255 * gr / (en || 1))}, ${Math.round(255 * bl / (en || 1))})`;
        g.style.setProperty("--parlaklik", String(en));
        g.classList.toggle("isikli", en > 0.02);
        g.querySelector<SVGPathElement>(".led-kubbe")?.style.setProperty("fill", en > 0.02 ? renk : "#eef2f4");
        if (en > 0.02) { const yer = this.parcaKonumu(p); isik.append(s("circle", { cx: yer.x + 1.5 * ARALIK, cy: yer.y - 44, r: 14 + 56 * Math.sqrt(en), fill: renk, opacity: 0.2 + 0.35 * en, class: "parilti", filter: "url(#bulanik)" })); }
      }
      if (p.tur === "servo") {
        const aci = this.servolar.get(p.id) ?? 90;
        g.querySelector(".servo-kol")?.setAttribute("transform", `translate(${ARALIK} -50) rotate(${aci - 90})`);
        g.querySelector(".servo-aci")!.textContent = `${Math.round(aci)}°`;
      }
      if (p.tur === "lcd") {
        const l = this.lcd;
        g.classList.toggle("lcd-acik", !!l?.isik);
        g.querySelectorAll<SVGTextElement>(".lcd-satir").forEach((t, i) => { t.textContent = (l?.satirlar[i] ?? "").slice(0, 16).padEnd(16, " ").replace(/ /g, "\u00a0"); });
      }
      if (p.tur === "dc-motor") {
        const m = this.motor, doner = !!m && m.yon !== "dur" && m.hiz > 0;
        g.classList.toggle("doner", doner);
        g.classList.toggle("geri", doner && m!.yon === "geri");
        g.style.setProperty("--pervane-sure", `${doner ? (0.9 - 0.75 * Math.min(1, m!.hiz)).toFixed(2) : 1}s`);
        const ok = g.querySelector(".motor-yon");
        ok?.setAttribute("visibility", doner ? "visible" : "hidden");
        ok?.setAttribute("transform", `translate(${genislik(p.tur) / 2} -92)${doner && m!.yon === "geri" ? " scale(-1 1)" : ""}`);
        g.setAttribute("aria-label", `${PARCA_TANIMLARI[p.tur].ad}: ${doner ? `${m!.yon === "ileri" ? "ileri" : "geri"} dönüyor, hız %${Math.round(m!.hiz * 100)}` : "duruyor"}`);
      }
      if (p.tur === "buzzer" && this.buzzer) {
        const yer = this.parcaKonumu(p);
        isik.append(s("g", { class: "buzzer-ses", transform: `translate(${yer.x + 22} ${yer.y - 54})` },
          ...[0, 1, 2].map((i) => s("path", { d: `M${12 + i * 9} -14 q8 14 0 28`, fill: "none", stroke: "#ffe58a", "stroke-width": 3, "stroke-linecap": "round", style: `animation-delay:${i * 0.15}s` })),
          s("text", { x: -6, y: -22, class: "buzzer-hz", "text-anchor": "middle" }, `${Math.round(this.buzzer.frekans)} Hz`)));
      }
    }
    /* kısa devreyi yapan kablolar kırmızı yanıp söner */
    const kisa = new Set(d?.kisaKablolar ?? []);
    this.katman.kablo.querySelectorAll<SVGGElement>("[data-kablo]").forEach((g) => g.classList.toggle("kablo--kisa", kisa.has(g.dataset.kablo!)));
    /* kartın üstündeki L ışığı 13. pine bağlıdır */
    this.karttakiL.classList.toggle("yanik", !!d && d.gerilim("13") > 2.5);
  }

  /* ---------- işaretçi ---------- */
  private svgNokta(e: PointerEvent): Nokta { const m = this.svg.getScreenCTM()!.inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y }; }
  private enYakinUc(p: Nokta, yaricap = 12): { uc: Uc; n: Nokta } | null {
    let en: { uc: Uc; n: Nokta } | null = null, enD = yaricap;
    for (const k of PIN_KONUM) { const d = Math.hypot(k.p.x - p.x, k.p.y - p.y); if (d < enD) { enD = d; en = { uc: { tur: "pin", pin: k.pin }, n: k.p }; } }
    const sutun = Math.round((p.x - 525) / ARALIK);
    if (sutun >= 0 && sutun < SUTUN) for (const satir of SATIRLAR) {
      if ((satir === "+" || satir === "-") && (sutun + 1) % 6 === 0) continue;
      const n = { x: deX(sutun), y: SATIR_Y[satir] }; const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < enD) { enD = d; en = { uc: { tur: "delik", delik: { sutun, satir } }, n }; }
    }
    return en;
  }
  private ucBos(u: { uc: Uc; n: Nokta }) { return u.uc.tur === "delik" ? !this.dolu().has(delikAnahtari(u.uc.delik)) : !this.pinDolu(u.n); }
  /** sürüklenen parçanın ilk bacağının oturacağı delik */
  private hedefDelik(p: ParcaOrnegi, sol: Nokta): Delik | null {
    const sutun = Math.round((sol.x - 525) / ARALIK);
    let satir: Satir | null = null, enD = 16;
    for (const r of SATIRLAR) { if (r === "+" || r === "-") continue; const d = Math.abs(SATIR_Y[r] - sol.y); if (d < enD) { enD = d; satir = r; } }
    if (!satir || Math.abs(deX(sutun) - sol.x) > 14) return null;
    const izin = PARCA_TANIMLARI[p.tur].satirlar;
    if (izin && !izin.includes(satir)) satir = izin[0] as Satir;
    return { sutun, satir };
  }
  private olaylar() {
    const svg = this.svg;
    svg.addEventListener("pointerdown", (e) => {
      const p = this.svgNokta(e);
      if (this.sur?.tur === "kablo" && this.sur.tiklama) { this.kabloBitir(p); return; }
      const g = (e.target as Element).closest<SVGGElement>(".parca");
      if (g) {
        e.preventDefault(); svg.setPointerCapture(e.pointerId);
        if (g.dataset.tepsi) {
          if (this.kilitli) return;
          const tur = g.dataset.tepsi as ParcaTuru;
          const yeni: ParcaOrnegi = { id: `${tur}-${++this.sayac}`, tur, konum: { sutun: 0, satir: "a" }, yon: 1, ayar: AYARLI.has(tur) ? 0.5 : undefined };
          const t = g.transform.baseVal.consolidate()!.matrix;
          this.sur = { tur: "parca", p: yeni, yeni: true, ofs: { x: p.x - t.e, y: p.y - t.f }, bas: p, g, onceki: null, basma: false };
          g.classList.add("tutuluyor");
          return;
        }
        const parca = this.devre.parcalar.find((x) => x.id === g.dataset.id)!;
        /* potansiyometrenin düğmesi: yana sürükleyince döner */
        if (parca.tur === "pot" && (e.target as Element).closest(".pot-dugme")) { this.sur = { tur: "pot", p: parca, basX: p.x, basY: p.y, basAyar: parca.ayar ?? 0.5, dikey: false }; return; }
        /* mesafe sensörünün önündeki engel: yukarı çekince uzaklaşır */
        if ((parca.tur === "hcsr04" || parca.tur === "su") && (e.target as Element).closest(".engel-tutamak")) { this.sur = { tur: "pot", p: parca, basX: p.x, basY: p.y, basAyar: parca.ayar ?? 0.5, dikey: true }; return; }
        if (this.kilitli) { if (parca.tur === "buton") { this.sur = { tur: "parca", p: parca, yeni: false, ofs: { x: 0, y: 0 }, bas: p, g, onceki: parca.konum, basma: true }; this.bas(parca.id, true); } return; }
        const t = g.transform.baseVal.consolidate()!.matrix;
        this.sur = { tur: "parca", p: parca, yeni: false, ofs: { x: p.x - t.e, y: p.y - t.f }, bas: p, g, onceki: parca.konum, basma: parca.tur === "buton" };
        if (parca.tur === "buton") this.bas(parca.id, true);
        return;
      }
      if (this.kilitli) return;
      const u = this.enYakinUc(p);
      if (u && this.ucBos(u)) {
        const cizgi = s("path", { class: "kablo-taslak" }); this.katman.gosterge.append(cizgi);
        this.sur = { tur: "kablo", bas: u, cizgi, tiklama: false };
        svg.setPointerCapture(e.pointerId); e.preventDefault();
      }
    });
    svg.addEventListener("pointermove", (e) => {
      const p = this.svgNokta(e), sur = this.sur;
      if (sur?.tur === "pot") { this.ayarla(sur.p.id, sur.dikey ? sur.basAyar - (p.y - sur.basY) / 150 : sur.basAyar + (p.x - sur.basX) / 160); return; }
      if (sur?.tur === "parca") {
        if (Math.hypot(p.x - sur.bas.x, p.y - sur.bas.y) > 6 && !this.kilitli) {
          if (sur.basma) { sur.basma = false; this.bas(sur.p.id, false); }
          if (!sur.g.classList.contains("tutuluyor")) { sur.g.classList.add("tutuluyor"); this.katman.parca.append(sur.g); }
          sur.g.setAttribute("transform", `translate(${p.x - sur.ofs.x} ${p.y - sur.ofs.y})`);
        }
        return;
      }
      const u = this.enYakinUc(p);
      this.halka.setAttribute("visibility", u ? "visible" : "hidden");
      if (u) { this.halka.setAttribute("cx", String(u.n.x)); this.halka.setAttribute("cy", String(u.n.y)); this.halka.classList.toggle("dolu", !this.ucBos(u)); }
      if (sur?.tur === "kablo") sur.cizgi.setAttribute("d", `M${sur.bas.n.x} ${sur.bas.n.y} L${u?.n.x ?? p.x} ${u?.n.y ?? p.y}`);
    });
    svg.addEventListener("pointerup", (e) => {
      const p = this.svgNokta(e), sur = this.sur;
      if (sur?.tur === "pot") { this.sur = null; return; }
      if (sur?.tur === "parca") {
        this.sur = null;
        if (this.kilitli) { if (sur.basma) this.bas(sur.p.id, false); return; }
        const tasindi = Math.hypot(p.x - sur.bas.x, p.y - sur.bas.y) > 6;
        if (!tasindi) {
          if (sur.basma) { this.bas(sur.p.id, false); return; }
          /* tıklama: LED'in yönünü çevir */
          if (!sur.yeni && ledMi(sur.p.tur)) { sur.p.yon = sur.p.yon === 1 ? -1 : 1; this.ciz(); this.degisti(); return; }
          if (sur.yeni) { sur.g.classList.remove("tutuluyor"); }
          this.ciz(); return;
        }
        const hedef = this.hedefDelik(sur.p, { x: p.x - sur.ofs.x, y: p.y - sur.ofs.y });
        if (hedef && this.yerlestir(sur.p, hedef)) { /* yerleşti */ }
        else if (!sur.yeni && p.y > 540) this.devre.parcalar = this.devre.parcalar.filter((x) => x.id !== sur.p.id); /* tepsiye geri */
        this.ciz(); this.degisti();
        return;
      }
      if (sur?.tur === "kablo") {
        const u = this.enYakinUc(p);
        if (u && u.n.x === sur.bas.n.x && u.n.y === sur.bas.n.y) { sur.tiklama = true; return; }
        this.kabloBitir(p);
      }
    });
    /* klavye: parçalar odaklanabilir */
    svg.addEventListener("keydown", (e) => {
      const g = (e.target as Element).closest<SVGGElement>(".parca"); if (!g?.dataset.id) return;
      const p = this.devre.parcalar.find((x) => x.id === g.dataset.id); if (!p) return;
      if ((e.key === "Delete" || e.key === "Backspace") && !this.kilitli) { e.preventDefault(); this.parcaSil(p.id); }
      else if ((e.key === "r" || e.key === "R") && ledMi(p.tur) && !this.kilitli) { p.yon = p.yon === 1 ? -1 : 1; this.ciz(); this.degisti(); }
      else if (e.key === " " && p.tur === "buton") { e.preventDefault(); this.bas(p.id, true); }
      else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && p.tur === "pot") { e.preventDefault(); this.ayarla(p.id, (p.ayar ?? 0.5) + (e.key === "ArrowRight" ? 0.05 : -0.05)); }
      else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && (p.tur === "hcsr04" || p.tur === "su")) { e.preventDefault(); this.ayarla(p.id, (p.ayar ?? 0.5) + (e.key === "ArrowUp" ? 0.025 : -0.025)); }
      else return;
      this.svg.querySelector<SVGGElement>(`[data-id="${p.id}"]`)?.focus();
    });
    svg.addEventListener("keyup", (e) => {
      const g = (e.target as Element).closest<SVGGElement>(".parca"); if (!g?.dataset.id) return;
      if (e.key === " ") { this.bas(g.dataset.id, false); this.svg.querySelector<SVGGElement>(`[data-id="${g.dataset.id}"]`)?.focus(); }
    });
  }
  private kabloBitir(p: Nokta) {
    if (this.sur?.tur !== "kablo") return;
    const bas = this.sur.bas; this.sur.cizgi.remove(); this.sur = null;
    const u = this.enYakinUc(p);
    if (!u || (u.n.x === bas.n.x && u.n.y === bas.n.y) || !this.ucBos(u)) return;
    this.kabloEkle(bas.uc, u.uc);
  }
}

const ucAd = (u: Uc) => (u.tur === "pin" ? (/^\d+$/.test(u.pin) ? `D${u.pin}` : u.pin) : u.delik.satir === "+" || u.delik.satir === "-" ? `${u.delik.satir} rayı` : `${u.delik.satir}${u.delik.sutun + 1}`);
function genislik(t: ParcaTuru): number { return Math.max(...PARCA_TANIMLARI[t].bacaklar.map(([x]) => x)) * ARALIK; }

/* ---------- parça çizimleri: ilk bacak (0,0) noktasında, gövde yukarıda ---------- */
function parcaCiz(p: ParcaOrnegi): SVGGElement {
  const t = PARCA_TANIMLARI[p.tur];
  const g = s("g", { class: `parca parca--${p.tur}${ledMi(p.tur) ? " parca--led" : ""}`, tabindex: "0", role: "button", "aria-label": t.ad + (p.tur === "buton" ? (p.basili ? " (basılı)" : "") : "") });
  const w = genislik(p.tur);
  if (ledMi(p.tur)) {
    const [govde, , ] = LED_RENK[p.tur]!;
    const anotX = p.yon === 1 ? 0 : ARALIK, katotX = p.yon === 1 ? ARALIK : 0;
    g.append(
      s("path", { d: `M${anotX} 0 V-12 l${p.yon * 3} -5 l${-p.yon * 3} -5 V-30`, class: "bacak" }),
      s("path", { d: `M${katotX} 0 V-30`, class: "bacak" }),
      s("path", { d: "M-1 -31 h24 v-4 h-24 z", fill: govde, opacity: 0.9 }),
      s("path", { d: `M1 -35 V-46 A10 10 0 0 1 21 -46 V-35 Z`, class: "led-kubbe", style: `fill:${govde}` }),
      s("path", { d: "M5 -45 A6 6 0 0 1 10 -51", class: "led-parlak" }),
      s("text", { x: anotX + (p.yon === 1 ? -9 : 9), y: -4, class: "led-arti", "text-anchor": "middle" }, "+"),
      s("rect", { x: -10, y: -64, width: 42, height: 70, class: "tutamak" })
    );
  } else if (BANTLAR[p.tur]) {
    const b = BANTLAR[p.tur]!;
    g.append(
      s("path", { d: `M0 0 V-9 H${w / 2 - 22} M${w / 2 + 22} -9 H${w} V0`, class: "bacak" }),
      s("rect", { x: w / 2 - 24, y: -17, width: 48, height: 16, rx: 7, class: "direnc-govde" }),
      ...b.map((r, i) => s("rect", { x: w / 2 - 15 + i * 7 + (i === 3 ? 9 : 0), y: -17, width: 4, height: 16, fill: r })),
      s("rect", { x: w / 2 - 22, y: -15, width: 44, height: 4, rx: 2, class: "direnc-parlak" }),
      s("rect", { x: -8, y: -28, width: w + 16, height: 34, class: "tutamak" })
    );
  } else if (p.tur === "dht11") {
    g.append(
      ...[0, 1, 2].map((i) => s("path", { d: `M${i * ARALIK} 0 V-18`, class: "bacak" })),
      s("rect", { x: -9, y: -28, width: 62, height: 13, rx: 1.5, fill: "#16523a" }),
      s("rect", { x: -6, y: -94, width: 56, height: 68, rx: 4, class: "dht-govde" }),
      ...Array.from({ length: 20 }, (_, i) => s("rect", { x: -1 + (i % 4) * 12.5, y: -88 + Math.floor(i / 4) * 9.5, width: 8, height: 5.5, rx: 1, class: "dht-delik" })),
      s("text", { x: 22, y: -32, class: "dht-yazi", "text-anchor": "middle" }, "DHT11"),
      ...["DATA", "VCC", "GND"].map((a, i) => s("text", { x: i * ARALIK, y: -18.5, class: "dht-bacak-yazi", "text-anchor": "middle" }, a)),
      s("rect", { x: -12, y: -98, width: 68, height: 102, class: "tutamak" })
    );
  } else if (p.tur === "buton") {
    /* dört bacak: (0,0) (2,0) üst sırada e, (0,1) (2,1) alt sırada f; gövde ortadaki boşluğun üstünde */
    const dy = SATIR_Y.f - SATIR_Y.e;
    const bas = p.basili ? 3 : 0;
    g.append(
      ...[[0, 0], [w, 0], [0, dy], [w, dy]].map(([x, y]) => s("rect", { x: x - 2, y: y - 6, width: 4, height: 8, fill: "#c3c9d1" })),
      s("rect", { x: -8, y: -6, width: w + 16, height: dy + 12, rx: 4, fill: "#2a2a30", stroke: "#111" }),
      s("circle", { cx: w / 2, cy: dy / 2 + bas, r: 13, fill: p.basili ? "#a82222" : "#d63a3a", stroke: "#6e1414", "stroke-width": 2, class: "buton-kapak" }),
      s("rect", { x: -12, y: -10, width: w + 24, height: dy + 20, class: "tutamak" })
    );
  } else if (p.tur === "pot") {
    const a = p.ayar ?? 0.5, aci = -135 + a * 270;
    g.append(
      ...[0, 1, 2].map((i) => s("path", { d: `M${i * ARALIK} 0 V-14`, class: "bacak" })),
      s("rect", { x: -10, y: -40, width: w + 20, height: 28, rx: 4, fill: "#2f62c9", stroke: "#1d4290" }),
      s("g", { class: "pot-dugme", transform: `translate(${w / 2} -54) rotate(${aci})` },
        s("circle", { r: 18, fill: "#e8e8ec", stroke: "#8e959c", "stroke-width": 2 }),
        s("rect", { x: -2, y: -16, width: 4, height: 12, rx: 2, fill: "#2a2a30" })),
      s("text", { x: w / 2, y: -20, class: "pot-yazi", "text-anchor": "middle" }, `%${Math.round(a * 100)}`),
      s("rect", { x: -14, y: -76, width: w + 28, height: 82, class: "tutamak" })
    );
    g.querySelector(".pot-dugme")!.append(s("circle", { r: 20, class: "tutamak" }));
  } else if (p.tur === "ldr") {
    g.append(
      s("path", { d: `M0 0 V-24 M${w} 0 V-24`, class: "bacak" }),
      s("circle", { cx: w / 2, cy: -34, r: 16, fill: "#f2e8c8", stroke: "#b39a68", "stroke-width": 2 }),
      s("path", { d: `M${w / 2 - 10} -40 h6 v6 h-6 v6 h14 v-6 h-6 v-6 h6`, fill: "none", stroke: "#b8562b", "stroke-width": 2.2 }),
      s("rect", { x: -10, y: -54, width: w + 20, height: 60, class: "tutamak" })
    );
  } else if (p.tur === "rgb") {
    /* saydam kubbe, dört bacak: R, ortak − (en uzun), G, B */
    g.append(
      ...[0, 1, 2, 3].map((i) => s("path", { d: `M${i * ARALIK} 0 V-${i === 1 ? 22 : 30}`, class: "bacak" })),
      s("path", { d: `M-4 -31 h${3 * ARALIK + 8} v-4 h-${3 * ARALIK + 8} z`, fill: "#dfe6ea", opacity: 0.9 }),
      s("path", { d: `M${-2} -35 V-48 A${1.5 * ARALIK + 2} ${1.5 * ARALIK + 2} 0 0 1 ${3 * ARALIK + 2} -48 V-35 Z`, class: "led-kubbe", style: "fill:#eef2f4" }),
      s("path", { d: "M6 -47 A8 8 0 0 1 12 -54", class: "led-parlak" }),
      ...["R", "−", "G", "B"].map((a, i) => s("text", { x: i * ARALIK, y: 8, class: "dht-bacak-yazi", "text-anchor": "middle" }, a)),
      s("rect", { x: -10, y: -70, width: 3 * ARALIK + 20, height: 82, class: "tutamak" })
    );
  } else if (p.tur === "servo") {
    /* mavi gövde, üstte beyaz kol; üç kablo: turuncu sinyal, kırmızı +, kahverengi − */
    g.append(
      ...[["#f08a24", 0], ["#d63a3a", 1], ["#6b3f22", 2]].map(([r, i]) => s("path", { d: `M${Number(i) * ARALIK} 0 V-14`, stroke: String(r), "stroke-width": 3.5, fill: "none" })),
      s("rect", { x: -6, y: -20, width: 2 * ARALIK + 12, height: 8, rx: 2, fill: "#222" }),
      s("rect", { x: ARALIK - 26, y: -46, width: 52, height: 26, rx: 3, fill: "#2b6fd6", stroke: "#1a4e9e" }),
      s("text", { x: ARALIK, y: -29, class: "dht-yazi", "text-anchor": "middle" }, "SG90"),
      s("circle", { cx: ARALIK, cy: -50, r: 7, fill: "#e9edf0", stroke: "#9aa3ab" }),
      s("g", { class: "servo-kol", transform: `translate(${ARALIK} -50)` },
        s("path", { d: "M-4 0 L-2.5 -26 Q0 -30 2.5 -26 L4 0 Z", fill: "#f4f6f8", stroke: "#9aa3ab", "stroke-width": 1.2 }),
        s("circle", { r: 4, fill: "#c9ced4" })),
      s("text", { x: ARALIK + 34, y: -40, class: "pot-yazi servo-aci", "text-anchor": "start" }, "90°"),
      s("rect", { x: -12, y: -84, width: 2 * ARALIK + 24, height: 92, class: "tutamak" })
    );
  } else if (p.tur === "hcsr04") {
    /* mavi kart, iki gümüş göz; önünde (yukarıda) sürüklenebilen engel ve uzaklık yazısı */
    const cm = engelUzakligi(p.ayar), y = -78 - ((cm - 2) / 198) * 150, tepside = p.id.startsWith("tepsi-");
    g.append(
      ...[0, 1, 2, 3].map((i) => s("path", { d: `M${i * ARALIK} 0 V-12`, class: "bacak" })),
      s("rect", { x: -22, y: -42, width: 3 * ARALIK + 44, height: 30, rx: 3, fill: "#2366b8", stroke: "#164580" }),
      ...[0, 1].map((i) => s("g", {}, s("circle", { cx: -4 + i * 74, cy: -40, r: 15, fill: "url(#metal)", stroke: "#7b838c" }), s("circle", { cx: -4 + i * 74, cy: -40, r: 10, fill: "#3a3f45" }))),
      ...["VCC", "Trig", "Echo", "GND"].map((a, i) => s("text", { x: i * ARALIK, y: -15, class: "dht-bacak-yazi", "text-anchor": "middle", fill: "#fff" }, a)),
      ...(tepside ? [] : [s("path", { d: `M${1.5 * ARALIK} -56 V${y + 12}`, stroke: "#9ec5ff", "stroke-width": 2, "stroke-dasharray": "4 5", class: "mesafe-isini" }),
      s("g", { class: "engel-tutamak", transform: `translate(${1.5 * ARALIK} ${y})`, "aria-label": `Engel ${cm} cm uzakta; yukarı aşağı sürükle` },
        s("rect", { x: -46, y: -12, width: 92, height: 22, rx: 4, fill: "#8a7c6b", stroke: "#5e5245" }),
        s("text", { x: 0, y: 4, class: "pot-yazi", "text-anchor": "middle", fill: "#fff" }, `${cm} cm`),
        s("rect", { x: -50, y: -18, width: 100, height: 34, class: "tutamak" }))]),
      s("rect", { x: -26, y: -60, width: 3 * ARALIK + 52, height: 66, class: "tutamak" })
    );
  } else if (p.tur === "ir") {
    /* siyah kubbeli alıcı, üç bacak */
    g.append(
      ...[0, 1, 2].map((i) => s("path", { d: `M${i * ARALIK} 0 V-16`, class: "bacak" })),
      s("rect", { x: -6, y: -40, width: 2 * ARALIK + 12, height: 24, rx: 3, fill: "#1e1e24" }),
      s("ellipse", { cx: ARALIK, cy: -40, rx: 12, ry: 10, fill: "#2c2c34" }),
      s("ellipse", { cx: ARALIK - 3, cy: -43, rx: 4, ry: 3, fill: "#55556a" }),
      ...["OUT", "GND", "VCC"].map((a, i) => s("text", { x: i * ARALIK, y: 10, class: "dht-bacak-yazi", "text-anchor": "middle" }, a)),
      s("rect", { x: -10, y: -54, width: 2 * ARALIK + 20, height: 60, class: "tutamak" })
    );
  } else if (p.tur === "su") {
    /* su seviyesi sensörü: kırmızı şerit, iletken izler; bardağın suyu sürüklenerek yükselir */
    const a = Math.min(1, Math.max(0, p.ayar ?? 0.3)), tepside = p.id.startsWith("tepsi-");
    const ust = -150, alt = -18, suY = alt - (alt - ust) * (0.08 + a * 0.62);
    g.append(
      ...[0, 1, 2].map((i) => s("path", { d: `M${i * ARALIK} 0 V-14`, class: "bacak" })),
      ...(tepside ? [] : [s("rect", { x: -30, y: ust - 10, width: 2 * ARALIK + 60, height: alt - ust + 14, rx: 6, fill: "rgba(200,230,245,.35)", stroke: "#9fc3d6", "stroke-width": 2 }),
        s("rect", { x: -28, y: suY, width: 2 * ARALIK + 56, height: alt - suY + 2, fill: "rgba(43,181,176,.55)" })]),
      s("rect", { x: -6, y: ust, width: 2 * ARALIK + 12, height: alt - ust, rx: 3, fill: "#c0392b", stroke: "#8e2a20" }),
      ...[0, 1, 2, 3, 4].map((i) => s("path", { d: `M${4 + i * 8} ${ust + 8} V${alt - 30}`, stroke: "#e8c46a", "stroke-width": 2.4 })),
      ...["S", "+", "−"].map((a_, i) => s("text", { x: i * ARALIK, y: 10, class: "dht-bacak-yazi", "text-anchor": "middle" }, a_)),
      ...(tepside ? [] : [s("g", { class: "engel-tutamak", transform: `translate(${ARALIK} ${suY})`, "aria-label": `Su seviyesi %${Math.round(a * 100)}; yukarı aşağı sürükle` },
        s("rect", { x: 36, y: -11, width: 52, height: 22, rx: 4, fill: "#2b8f8a" }),
        s("text", { x: 62, y: 4, class: "pot-yazi", "text-anchor": "middle" }, `%${Math.round(a * 100)}`),
        s("rect", { x: -40, y: -16, width: 132, height: 32, class: "tutamak" }))]),
      s("rect", { x: -32, y: ust - 14, width: 2 * ARALIK + 64, height: alt - ust + 20, class: "tutamak" })
    );
  } else if (p.tur === "lcd") {
    /* 16×2 LCD: dört başlık bacağı (GND VCC SDA SCL) tahtanın en alt sırasında, ekran aşağıda sarkar */
    const x0 = 1.5 * ARALIK - 104;
    g.append(
      ...[0, 1, 2, 3].map((i) => s("path", { d: `M${i * ARALIK} 0 V12`, class: "bacak" })),
      s("rect", { x: x0, y: 10, width: 208, height: 70, rx: 4, fill: "#1d6a3a", stroke: "#124726" }),
      s("rect", { x: x0 + 10, y: 24, width: 188, height: 46, rx: 3, class: "lcd-cam" }),
      s("text", { x: x0 + 17, y: 43, class: "lcd-satir" }, ""),
      s("text", { x: x0 + 17, y: 63, class: "lcd-satir" }, ""),
      ...["GND", "VCC", "SDA", "SCL"].map((a, i) => s("text", { x: i * ARALIK, y: 20, class: "dht-bacak-yazi", "text-anchor": "middle", fill: "#fff" }, a)),
      s("rect", { x: x0 - 4, y: -6, width: 216, height: 90, class: "tutamak" })
    );
  } else if (p.tur === "buzzer") {
    g.append(
      s("path", { d: `M0 0 V-14 M${w} 0 V-14`, class: "bacak" }),
      s("ellipse", { cx: w / 2, cy: -16, rx: 26, ry: 6, fill: "#111" }),
      s("rect", { x: w / 2 - 26, y: -46, width: 52, height: 30, fill: "#1e1e22" }),
      s("ellipse", { cx: w / 2, cy: -46, rx: 26, ry: 7, fill: "#2c2c32" }),
      s("circle", { cx: w / 2, cy: -46, r: 4, fill: "#0a0a0c" }),
      s("text", { x: -2, y: -24, class: "led-arti", "text-anchor": "middle" }, "+"),
      s("rect", { x: -10, y: -58, width: w + 20, height: 64, class: "tutamak" })
    );
  } else if (p.tur === "l298n") {
    /* motor sürücü kartı: soğutucu, iki vidalı klemens, yedi bacak */
    const ad = ["ENA", "IN1", "IN2", "VS", "GND", "OUT1", "OUT2"];
    g.append(
      ...ad.map((_, i) => s("path", { d: `M${i * ARALIK} 0 V-14`, class: "bacak" })),
      s("rect", { x: -16, y: -110, width: w + 32, height: 98, rx: 6, fill: "#5563c1", stroke: "#3f4c9e", "stroke-width": 2 }),
      s("rect", { x: w / 2 - 34, y: -104, width: 68, height: 36, rx: 3, fill: "url(#metal)", stroke: "#7b838c" }),
      ...Array.from({ length: 7 }, (_, i) => s("rect", { x: w / 2 - 30 + i * 9.5, y: -102, width: 4, height: 32, rx: 1, fill: "#8e969f" })),
      ...[-6, w - 30].map((x) => s("g", {}, s("rect", { x, y: -104, width: 36, height: 22, rx: 3, fill: "#7cc6a8", stroke: "#4f9a7d" }),
        ...[0, 1].map((k) => s("circle", { cx: x + 10 + k * 16, cy: -93, r: 5, fill: "#e9edf0", stroke: "#8e959c" })))),
      s("text", { x: w / 2, y: -52, class: "dht-yazi", "text-anchor": "middle", fill: "#fff" }, "L298N"),
      ...ad.map((a, i) => s("text", { x: i * ARALIK, y: -18, class: "dht-bacak-yazi", "text-anchor": "middle", fill: "#fff" }, a)),
      s("rect", { x: -20, y: -114, width: w + 40, height: 120, class: "tutamak" })
    );
  } else if (p.tur === "dc-motor") {
    /* sarı dişli kutulu motor; pervane hızla orantılı döner, yanında yön oku */
    g.append(
      s("path", { d: `M0 0 V-24 Q0 -30 8 -30 M${w} 0 V-24 Q${w} -30 ${w - 8} -30`, class: "bacak" }),
      s("text", { x: -9, y: -6, class: "led-arti", "text-anchor": "middle" }, "+"),
      s("text", { x: w + 9, y: -6, class: "led-arti", "text-anchor": "middle" }, "−"),
      s("rect", { x: -4, y: -74, width: w + 8, height: 46, rx: 8, fill: "#f5d581", stroke: "#c9a64a", "stroke-width": 2 }),
      s("rect", { x: 6, y: -66, width: w - 12, height: 10, rx: 4, fill: "#fbe7a6" }),
      s("rect", { x: w / 2 - 3, y: -90, width: 6, height: 18, rx: 2, fill: "#c9ced4" }),
      s("g", { class: "pervane-yer", transform: `translate(${w / 2} -92)` },
        s("g", { class: "pervane" },
          s("path", { d: "M0 0 C10 -6 30 -6 42 0 C30 6 10 6 0 0 Z", fill: "#7cc6a8", stroke: "#4f9a7d", "stroke-width": 1.5 }),
          s("path", { d: "M0 0 C-10 -6 -30 -6 -42 0 C-30 6 -10 6 0 0 Z", fill: "#7cc6a8", stroke: "#4f9a7d", "stroke-width": 1.5 }),
          s("circle", { r: 5, fill: "#4f9a7d" }))),
      s("g", { class: "motor-yon", transform: `translate(${w / 2} -92)`, visibility: "hidden" },
        s("path", { d: "M-30 -18 A34 34 0 0 1 30 -18", fill: "none", stroke: "#5563c1", "stroke-width": 3, "stroke-linecap": "round" }),
        s("path", { d: "M30 -18 l-10 -2 l6 -8 z", fill: "#5563c1", class: "motor-yon-ucu" })),
      s("rect", { x: -14, y: -134, width: w + 28, height: 140, class: "tutamak" })
    );
  } else if (p.tur === "pil") {
    /* 4 × AA pil yuvası; kırmızı (+) ve siyah (−) kablo bacakları */
    g.append(
      s("path", { d: "M0 0 V-22", class: "bacak", style: "stroke:#d62d20" }),
      s("path", { d: `M${ARALIK} 0 V-22`, class: "bacak", style: "stroke:#1d1d22" }),
      s("rect", { x: -44, y: -82, width: ARALIK + 88, height: 62, rx: 6, fill: "#3b3f4a", stroke: "#262a33", "stroke-width": 2 }),
      ...[0, 1, 2, 3].map((i) => s("g", {},
        s("rect", { x: -38, y: -76 + i * 13.5, width: ARALIK + 70, height: 11, rx: 5, fill: i % 2 ? "#f2a08f" : "#f5d581" }),
        s("rect", { x: i % 2 ? -38 : ARALIK + 28, y: -74 + i * 13.5, width: 4, height: 7, rx: 1, fill: "#c9ced4" }))),
      s("text", { x: -9, y: -6, class: "led-arti", "text-anchor": "middle" }, "+"),
      s("text", { x: ARALIK + 10, y: -6, class: "led-arti", "text-anchor": "middle" }, "−"),
      s("text", { x: ARALIK / 2, y: -88, class: "pot-yazi", "text-anchor": "middle" }, "6 V"),
      s("rect", { x: -48, y: -104, width: ARALIK + 96, height: 110, class: "tutamak" })
    );
  }
  return g;
}

/* ---------- sabit çizimler ---------- */
function tanimlar() {
  const d = s("defs");
  d.innerHTML = `
  <linearGradient id="ahsap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b98252"/><stop offset=".5" stop-color="#a87444"/><stop offset="1" stop-color="#966638"/></linearGradient>
  <pattern id="damar" width="240" height="40" patternUnits="userSpaceOnUse"><path d="M0 12 Q60 4 120 14 T240 10" fill="none" stroke="#7d5330" stroke-opacity=".3" stroke-width="2"/><path d="M0 30 Q80 36 150 28 T240 32" fill="none" stroke="#c99566" stroke-opacity=".3" stroke-width="1.5"/></pattern>
  <linearGradient id="uno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d8f9b"/><stop offset="1" stop-color="#05707a"/></linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#8e969f"/></linearGradient>
  <linearGradient id="bb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#e7e3d8"/></linearGradient>
  <linearGradient id="kece" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a33"/><stop offset="1" stop-color="#22302a"/></linearGradient>
  <filter id="bulanik" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="golge" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".3"/></filter>
  <filter id="kucukGolge" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".35"/></filter>`;
  return d;
}

function masaCiz(g: SVGGElement, secenek: MasaSecenegi, tepsiYeri: Map<ParcaTuru, Nokta>) {
  g.append(s("rect", { width: 1000, height: 720, fill: "url(#ahsap)" }), s("rect", { width: 1000, height: 720, fill: "url(#damar)" }));
  g.append(s("path", { d: "M-10 236 C 10 236, 14 236, 32 236", stroke: "#2a2a30", "stroke-width": 16, fill: "none", "stroke-linecap": "round" }));
  /* --- Arduino Uno --- */
  const u = s("g", { filter: "url(#golge)" });
  u.append(s("path", { d: "M44 160 H424 L436 172 V214 L448 226 V420 L436 432 V472 H44 Z", fill: "url(#uno)", stroke: "#05616a", "stroke-width": 2 }));
  for (const [x, y] of [[66, 176], [420, 186], [66, 456], [424, 456]]) u.append(s("circle", { cx: x, cy: y, r: 7, fill: "#e9edf0", stroke: "#a5adb5", "stroke-width": 2 }), s("circle", { cx: x, cy: y, r: 3.2, fill: "#6d7780" }));
  u.append(s("rect", { x: 26, y: 208, width: 74, height: 58, rx: 3, fill: "url(#metal)", stroke: "#7b838c" }), s("rect", { x: 34, y: 220, width: 20, height: 34, fill: "#596069" }));
  u.append(s("rect", { x: 30, y: 384, width: 70, height: 52, rx: 4, fill: "#1f1f24" }), s("circle", { cx: 50, cy: 410, r: 10, fill: "#0c0c10" }));
  u.append(s("rect", { x: 112, y: 176, width: 22, height: 22, rx: 3, fill: "url(#metal)" }), s("circle", { cx: 123, cy: 187, r: 7, fill: "#b42727" }));
  u.append(s("rect", { x: 212, y: 342, width: 206, height: 58, rx: 3, fill: "#26262c" }), s("rect", { x: 220, y: 350, width: 190, height: 42, rx: 2, fill: "#16161a" }));
  for (let i = 0; i < 14; i++) u.append(s("rect", { x: 226 + i * 13.4, y: 338, width: 6, height: 6, fill: "#c9ced4" }), s("rect", { x: 226 + i * 13.4, y: 398, width: 6, height: 6, fill: "#c9ced4" }));
  u.append(s("text", { x: 315, y: 376, class: "uno-yazi uno-yazi--yonga", "text-anchor": "middle" }, "ATMEGA328P"));
  u.append(s("rect", { x: 176, y: 300, width: 34, height: 14, rx: 7, fill: "url(#metal)" }), s("rect", { x: 140, y: 230, width: 30, height: 30, rx: 2, fill: "#202026" }));
  for (const [x, y] of [[112, 318], [138, 318]]) u.append(s("circle", { cx: x, cy: y, r: 12, fill: "#c7cbd0", stroke: "#8e959c" }), s("path", { d: `M${x - 12} ${y} h24`, stroke: "#8e959c" }));
  u.append(s("text", { x: 300, y: 262, class: "uno-yazi uno-yazi--buyuk", "text-anchor": "middle" }, "UNO"), s("text", { x: 300, y: 284, class: "uno-yazi", "text-anchor": "middle" }, "ARDUINO"));
  u.append(s("path", { d: "M291 214 a8 7 0 1 1 0 .1 M308 214 a8 7 0 1 1 0 .1", fill: "none", stroke: "#fff", "stroke-width": 3 }));
  const isikEtiket = (x: number, y: number, ad: string, sinif: string) => { u.append(s("rect", { x: x - 5, y: y - 3, width: 10, height: 6, rx: 1, fill: "#e8e2c8" }), s("circle", { cx: x, cy: y, r: 3.4, class: sinif }), s("text", { x: x + 9, y: y + 3, class: "uno-yazi uno-yazi--kucuk" }, ad)); };
  isikEtiket(180, 214, "L", "uno-isik uno-l");
  isikEtiket(180, 230, "TX", "uno-isik uno-tx");
  isikEtiket(180, 246, "RX", "uno-isik uno-tx");
  isikEtiket(404, 300, "ON", "uno-isik uno-on");
  const baslik = (x: number, y: number, adet: number) => u.append(s("rect", { x: x - 8, y: y - 8, width: adet * 16, height: 16, rx: 1.5, fill: "#18181c" }));
  baslik(148, 178, 10); baslik(310, 178, 8); baslik(186, 452, 8); baslik(316, 452, 6);
  UST_PINLER.forEach((ad, i) => { const x = 148 + i * 16 + (i >= 10 ? 14 : 0); u.append(s("rect", { x: x - 3, y: 175, width: 6, height: 6, fill: "#0a0a0c", stroke: "#3c3c44" }), s("text", { x: x + 3, y: 190, class: "uno-yazi uno-yazi--pin", transform: `rotate(-90 ${x + 3} 190)`, "text-anchor": "end" }, ad)); });
  ALT_PINLER.forEach((ad, i) => { if (!ad) return; const x = 186 + i * 16 + (i >= 8 ? 6 : 0); u.append(s("rect", { x: x - 3, y: 449, width: 6, height: 6, fill: "#0a0a0c", stroke: "#3c3c44" }), s("text", { x: x + 3, y: 440, class: "uno-yazi uno-yazi--pin", transform: `rotate(-90 ${x + 3} 440)`, "text-anchor": "start" }, ad)); });
  u.append(s("text", { x: 230, y: 168, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "DIGITAL (PWM ~)"), s("text", { x: 250, y: 470, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "POWER"), s("text", { x: 356, y: 470, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "ANALOG IN"));
  g.append(u);
  /* --- breadboard --- */
  const b = s("g", { filter: "url(#golge)" });
  b.append(s("rect", { x: 496, y: 170, width: 474, height: 334, rx: 8, fill: "url(#bb)", stroke: "#cfc9ba" }));
  b.append(s("rect", { x: 500, y: 362, width: 466, height: 12, fill: "#dcd6c8" }));
  b.append(s("path", { d: "M512 186 H960", stroke: "#d63a3a", "stroke-width": 2 }), s("path", { d: "M512 224 H960", stroke: "#2f62c9", "stroke-width": 2 }));
  b.append(s("text", { x: 506, y: 199, class: "bb-yazi bb-yazi--arti" }, "+"), s("text", { x: 506, y: 219, class: "bb-yazi bb-yazi--eksi" }, "−"));
  for (const satir of SATIRLAR) for (let c = 0; c < SUTUN; c++) {
    if ((satir === "+" || satir === "-") && (c + 1) % 6 === 0) continue;
    b.append(s("rect", { x: deX(c) - 3.5, y: SATIR_Y[satir] - 3.5, width: 7, height: 7, rx: 1, class: "delik" }));
  }
  for (const satir of ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as Satir[]) b.append(s("text", { x: 510, y: SATIR_Y[satir] + 4, class: "bb-yazi", "text-anchor": "middle" }, satir));
  for (let c = 0; c < SUTUN; c++) if (c === 0 || (c + 1) % 5 === 0) b.append(s("text", { x: deX(c), y: 244, class: "bb-yazi", "text-anchor": "middle" }, String(c + 1)), s("text", { x: deX(c), y: 498, class: "bb-yazi", "text-anchor": "middle" }, String(c + 1)));
  g.append(b);
  /* --- malzeme tepsisi --- */
  g.append(s("rect", { x: 496, y: 560, width: 474, height: 140, rx: 14, fill: "url(#kece)", filter: "url(#golge)" }));
  g.append(s("text", { x: 516, y: 584, class: "tepsi-yazi" }, "MALZEMELER"));
  for (const t of secenek.tepsi) { const n = tepsiYeri.get(t.tur)!; g.append(s("text", { x: n.x, y: 694, class: "tepsi-ad", "text-anchor": "middle" }, PARCA_TANIMLARI[t.tur].ad.replace(/ \(.*\)/, ""))); }
  /* sol alt: kısa bilgi kartı */
  const not = s("g", { transform: "translate(44 520) rotate(-1.5)", filter: "url(#kucukGolge)" });
  not.append(s("rect", { width: 410, height: 172, rx: 4, fill: "#fff8d6" }));
  secenek.not.slice(0, 6).forEach((m, i) => not.append(s("text", { x: 18, y: 32 + i * 24, class: "not-yazi" }, m)));
  g.append(not);
}
