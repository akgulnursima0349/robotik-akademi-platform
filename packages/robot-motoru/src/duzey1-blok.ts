/* Düzey I blok dili (5-6. sınıf, Ünite 2). Blok Atölyesi'nin ızgara dünyasını genişletir: sayılı ileri, eylem, bekle,
   yöne bak, çok haneli tekrar, değişkenler, iken döngüsü, olaylar ve kendi bloklar. Saf veri ve fonksiyonlar (DOM yok).
   Kısa yazım: i l r e b, I5, @> @< @^ @v, 12(...), *(...), ?k ?a ?s ?l(...), ?[un=5](...), [un=0], [un+1], ~[un<5](...),
   {bayrak}(...) {bosluk}(...) {>}(...) {su}(...), !A(...) tanım, A ya da A3 kullanım, p(...) girdi kez tekrarla. */

export type D1Yon = 0 | 1 | 2 | 3;
export type D1Sensor = "onu-acik" | "onu-kapali" | "sagi-acik" | "solu-acik";
export type D1Islec = "<" | ">" | "=" | "<=" | ">=";
export type D1Kosul = { tur: "sensor"; ad: D1Sensor } | { tur: "deg"; ad: string; op: D1Islec; n: number };
export type D1Olay = "bayrak" | "bosluk" | ">" | "<" | "^" | "v" | "su";
export const D1_OLAYLAR: readonly D1Olay[] = ["bayrak", "bosluk", ">", "<", "^", "v", "su"];
/** kendi blok adları kısa yazımda A-H; I "ileri git N" için ayrılmıştır */
export const D1_KENDI_ADLAR = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;

export type D1Blok =
  | { t: "ileri" } | { t: "sol" } | { t: "sag" } | { t: "eylem" } | { t: "bekle" }
  | { t: "ileriN"; n: number }
  | { t: "bak"; y: D1Yon }
  | { t: "tekrar"; n: number; ic: D1Blok[] }
  | { t: "tekrarP"; ic: D1Blok[] }
  | { t: "eger"; k: D1Kosul; ic: D1Blok[] }
  | { t: "kadar"; ic: D1Blok[] }
  | { t: "iken"; k: D1Kosul; ic: D1Blok[] }
  | { t: "ata"; ad: string; n: number }
  | { t: "artir"; ad: string; n: number }
  | { t: "tanim"; ad: string; ic: D1Blok[] }
  | { t: "cagri"; ad: string; n: number | null }
  | { t: "olay"; ad: D1Olay; ic: D1Blok[] };
export type D1BlokTuru = D1Blok["t"];
export type D1KapBlok = Extract<D1Blok, { ic: D1Blok[] }>;
export const D1_KAPLAR: readonly D1BlokTuru[] = ["tekrar", "tekrarP", "eger", "kadar", "iken", "tanim", "olay"];
export const d1KapMi = (b: D1Blok): b is D1KapBlok => (D1_KAPLAR as readonly string[]).includes(b.t);

export class KisaYazimHatasi extends Error {}

const SENSOR_HARF: Record<string, D1Sensor> = { k: "onu-kapali", a: "onu-acik", s: "sagi-acik", l: "solu-acik" };
const SENSOR_KISA: Record<D1Sensor, string> = { "onu-kapali": "k", "onu-acik": "a", "sagi-acik": "s", "solu-acik": "l" };
const YON_KARAKTER: Record<string, D1Yon> = { "^": 0, ">": 1, "v": 2, "<": 3 };
const YON_KISA = ["^", ">", "v", "<"];
const BASIT: Record<string, D1Blok["t"]> = { i: "ileri", l: "sol", r: "sag", e: "eylem", b: "bekle" };

/** kısa yazımı blok listesine çevirir; tanınmayan karakterde KisaYazimHatasi fırlatır */
export function d1Ayristir(kaynak: string): D1Blok[] {
  const s = kaynak.replace(/\s+/g, "");
  let i = 0;
  const hata = (m: string): never => { throw new KisaYazimHatasi(`${m} (konum ${i}: ${s})`); };
  const rakam = (c: string | undefined) => c !== undefined && c >= "0" && c <= "9";
  const sayi = () => {
    const j = i;
    while (rakam(s[i])) i++;
    if (j === i) hata("sayı bekleniyordu");
    return Number(s.slice(j, i));
  };
  const kapali = (ac: string, kapa: string) => {
    if (s[i] !== ac) hata(`'${ac}' bekleniyordu`);
    const j = s.indexOf(kapa, i);
    if (j < 0) hata(`'${kapa}' eksik`);
    const ic = s.slice(i + 1, j);
    i = j + 1;
    return ic;
  };
  const kosulIfade = (): D1Kosul => {
    const ic = kapali("[", "]");
    const m = /^([a-zçğıöşü]+)(<=|>=|<|>|=)(\d+)$/.exec(ic);
    if (!m) hata(`koşul okunamadı: ${ic}`);
    return { tur: "deg", ad: m![1], op: m![2] as D1Islec, n: Number(m![3]) };
  };
  const govde = (): D1Blok[] => {
    if (s[i] !== "(") hata("'(' bekleniyordu");
    i++;
    const r = liste();
    if (s[i] !== ")") hata("')' eksik");
    i++;
    return r;
  };
  const liste = (): D1Blok[] => {
    const r: D1Blok[] = [];
    while (i < s.length && s[i] !== ")") {
      const c = s[i];
      if (c in BASIT) { r.push({ t: BASIT[c] } as D1Blok); i++; }
      else if (c === "I") { i++; r.push({ t: "ileriN", n: sayi() }); }
      else if (rakam(c)) { const n = sayi(); r.push({ t: "tekrar", n, ic: govde() }); }
      else if (c === "p") { i++; r.push({ t: "tekrarP", ic: govde() }); }
      else if (c === "?") {
        i++;
        let k: D1Kosul;
        if (s[i] === "[") k = kosulIfade();
        else { const a = SENSOR_HARF[s[i]]; if (!a) hata("koşul harfi bekleniyordu"); k = { tur: "sensor", ad: a }; i++; }
        r.push({ t: "eger", k, ic: govde() });
      }
      else if (c === "*") { i++; r.push({ t: "kadar", ic: govde() }); }
      else if (c === "~") { i++; const k = kosulIfade(); r.push({ t: "iken", k, ic: govde() }); }
      else if (c === "[") {
        const ic = kapali("[", "]");
        const m = /^([a-zçğıöşü]+)(=|\+)(\d+)$/.exec(ic);
        if (!m) hata(`değişken bloğu okunamadı: ${ic}`);
        r.push({ t: m![2] === "=" ? "ata" : "artir", ad: m![1], n: Number(m![3]) });
      }
      else if (c === "@") { const y = YON_KARAKTER[s[i + 1]]; if (y === undefined) hata("yön bekleniyordu"); r.push({ t: "bak", y }); i += 2; }
      else if (c === "!") {
        const ad = s[i + 1];
        if (!(D1_KENDI_ADLAR as readonly string[]).includes(ad)) hata("kendi blok adı A-H olmalı");
        i += 2; r.push({ t: "tanim", ad, ic: govde() });
      }
      else if ((D1_KENDI_ADLAR as readonly string[]).includes(c)) { i++; r.push({ t: "cagri", ad: c, n: rakam(s[i]) ? sayi() : null }); }
      else if (c === "{") {
        const ad = kapali("{", "}");
        if (!(D1_OLAYLAR as readonly string[]).includes(ad)) hata(`bilinmeyen olay: ${ad}`);
        r.push({ t: "olay", ad: ad as D1Olay, ic: govde() });
      }
      else hata(`tanınmayan karakter '${c}'`);
    }
    return r;
  };
  const p = liste();
  if (i !== s.length) hata("fazla ')'");
  return p;
}

const kosulYaz = (k: D1Kosul) => (k.tur === "sensor" ? SENSOR_KISA[k.ad] : `[${k.ad}${k.op}${k.n}]`);
/** blok listesini kısa yazıma çevirir (d1Ayristir'in tersi) */
export function d1KisaYaz(p: readonly D1Blok[]): string {
  return p.map((b): string => {
    switch (b.t) {
      case "ileri": return "i"; case "sol": return "l"; case "sag": return "r"; case "eylem": return "e"; case "bekle": return "b";
      case "ileriN": return `I${b.n}`;
      case "bak": return `@${YON_KISA[b.y]}`;
      case "tekrar": return `${b.n}(${d1KisaYaz(b.ic)})`;
      case "tekrarP": return `p(${d1KisaYaz(b.ic)})`;
      case "eger": return `?${kosulYaz(b.k)}(${d1KisaYaz(b.ic)})`;
      case "kadar": return `*(${d1KisaYaz(b.ic)})`;
      case "iken": return `~${kosulYaz(b.k)}(${d1KisaYaz(b.ic)})`;
      case "ata": return `[${b.ad}=${b.n}]`;
      case "artir": return `[${b.ad}+${b.n}]`;
      case "tanim": return `!${b.ad}(${d1KisaYaz(b.ic)})`;
      case "cagri": return `${b.ad}${b.n ?? ""}`;
      case "olay": return `{${b.ad}}(${d1KisaYaz(b.ic)})`;
    }
  }).join("");
}

/** blok sayısı: her blok 1, kap blokları içindekilerle birlikte sayılır */
export function d1BlokSay(p: readonly D1Blok[]): number {
  return p.reduce((t, b) => t + 1 + (d1KapMi(b) ? d1BlokSay(b.ic) : 0), 0);
}
/** programdaki blok türleri (iç içe olanlar dahil) */
export function d1Turler(p: readonly D1Blok[], acc = new Set<D1BlokTuru>()): Set<D1BlokTuru> {
  for (const b of p) { acc.add(b.t); if (d1KapMi(b)) d1Turler(b.ic, acc); }
  return acc;
}

/* ---------------- sahne ve çalıştırma ---------------- */
export type D1Toplama = "otomatik" | "eylem" | "yok";
export interface D1Hedef {
  topla?: boolean; ulas?: boolean; eylemSayisi?: number;
  degiskenler?: Record<string, number>;
  gerekenBloklar?: D1BlokTuru[];
  kendiBlok?: boolean;
}
/** çalıştırma için gereken sahne ayarları (ders verisindeki blok sahnesinin alt kümesi) */
export interface D1Dunya {
  haritalar: string[][];
  yon: D1Yon;
  toplama?: D1Toplama;
  hedef: D1Hedef;
  kopruAcilma?: number;
  baslangicDegerleri?: Record<string, number>;
  olayKipi?: boolean;
  olaySirasi?: D1Olay[];
}
export type D1Sebep = "carpma" | "su" | "bos_eylem" | "hedef_eksik" | "eylem_sayisi" | "gereken_blok_yok" | "kendi_blok_yok"
  | "cok_adim" | "tanimsiz_blok" | `degisken_${string}`;
export const D1_ILETILER: Record<string, string> = {
  carpma: "Ah! Önüm kapalıydı, çarptım.",
  su: "Şıp! Suya düştüm.",
  bos_eylem: "Burada yapacak bir şey yok.",
  hedef_eksik: "Program bitti ama görev bitmedi.",
  eylem_sayisi: "Bu kez sayı tutmadı. Kaç kez yapmam gerekiyordu?",
  degisken: "Defterdeki sayı yanlış görünüyor.",
  gereken_blok_yok: "Olur ama bu sahnede yeni bloğu kullanmanı istiyorum.",
  kendi_blok_yok: "Bu sahnede kendi bloğunu yapmalısın.",
  cok_adim: "Çok yoruldum, bu program hiç bitmiyor.",
  tanimsiz_blok: "Bu bloğun tarifini bulamadım."
};
export const d1Ileti = (sebep: string) => D1_ILETILER[sebep.startsWith("degisken_") ? "degisken" : sebep] ?? D1_ILETILER.hedef_eksik;

export const D1_ADIM_SINIRI = 2000;
export const D1_DONGU_SINIRI = 200;
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

class Durdu extends Error { constructor(readonly sebep: D1Sebep) { super(sebep); } }

/** canlandırma için her adımdan sonraki durum */
export interface D1Kare {
  x: number; y: number; yon: D1Yon;
  /** tamamlanan hedef hücreleri "x,y" */
  yapilan: string[];
  degisken: Record<string, number>;
  tik: number;
  /** bu karede ne oldu */
  ne: "basla" | "ileri" | "don" | "bekle" | "eylem" | "olay" | "su-olayi" | "dur";
  olay?: D1Olay;
  sebep?: D1Sebep;
  /** çalışan bloğun yolu (programdaki konumu), vurgulama için */
  yol?: number[];
}

/** tek bir haritada çalışan Robi. Olay kipinde öğrenci olayları tek tek tetikleyebilir. */
export class D1Sahne {
  readonly h: string[][];
  readonly gen: number; readonly yuk: number;
  readonly hedefler = new Set<string>();
  varis: string | null = null;
  x = 0; y = 0; yon: D1Yon;
  yapilan = new Set<string>();
  eylem = 0; tik = 0; adim = 0;
  degisken: Record<string, number>;
  kareler: D1Kare[] = [];
  private tanimlar = new Map<string, D1Blok[]>();
  private isleyiciler = new Map<D1Olay, D1Blok[][]>();
  private suIsleyici: D1Blok[][] | null = null;
  private suda = false;
  private yigin: number[] = [];

  constructor(harita: readonly string[], readonly dunya: D1Dunya, readonly program: D1Blok[]) {
    const gen = Math.max(...harita.map((r) => r.length));
    this.h = harita.map((r) => [...r.padEnd(gen, "#")]);
    this.gen = gen; this.yuk = harita.length;
    this.yon = dunya.yon;
    for (let y = 0; y < this.yuk; y++) for (let x = 0; x < this.gen; x++) {
      const c = this.h[y][x];
      if (c === "R" || c === "P") { this.x = x; this.y = y; }
      if (c === "." || c === "B" || c === "P") this.hedefler.add(`${x},${y}`);
      if (c === "H") this.varis = `${x},${y}`;
    }
    this.degisken = { ...(dunya.baslangicDegerleri ?? {}) };
    program.forEach((b) => {
      if (b.t === "tanim") this.tanimlar.set(b.ad, b.ic);
      if (b.t === "olay") { const l = this.isleyiciler.get(b.ad) ?? []; l.push(b.ic); this.isleyiciler.set(b.ad, l); }
    });
    this.suIsleyici = this.isleyiciler.get("su") ?? null;
    this.kaydet("basla");
  }

  get toplama(): D1Toplama { return this.dunya.toplama ?? "otomatik"; }
  hucre(x: number, y: number) { return x >= 0 && x < this.gen && y >= 0 && y < this.yuk ? this.h[y][x] : "#"; }
  /** köprü açıldı mı (saat kopruAcilma'ya ulaştı mı) */
  get kopruAcik() { return this.tik >= (this.dunya.kopruAcilma ?? 0); }
  acik(x: number, y: number) {
    const c = this.hucre(x, y);
    if (c === "#" || c === "W" || c === "O") return false;
    if (c === "K" && !this.kopruAcik) return false;
    return true;
  }
  private kaydet(ne: D1Kare["ne"], ek: Partial<D1Kare> = {}) {
    this.kareler.push({ x: this.x, y: this.y, yon: this.yon, yapilan: [...this.yapilan], degisken: { ...this.degisken }, tik: this.tik, ne, yol: [...this.yigin], ...ek });
  }
  private say() {
    this.adim++; this.tik++;
    if (this.adim > D1_ADIM_SINIRI) throw new Durdu("cok_adim");
  }
  private ileri() {
    this.say();
    const nx = this.x + DX[this.yon], ny = this.y + DY[this.yon];
    const c = this.hucre(nx, ny);
    if (c === "W" && this.suIsleyici && !this.suda) {
      /* {su} şapkası: Robi suya adım atmaz, o adım yerine su programı çalışır (iç içe tetiklenmez) */
      this.suda = true;
      this.kaydet("su-olayi", { olay: "su" });
      try { for (const p of this.suIsleyici) this.yurut(p, null); } finally { this.suda = false; }
      return;
    }
    if (!this.acik(nx, ny)) throw new Durdu(c === "W" || c === "K" ? "su" : "carpma");
    this.x = nx; this.y = ny;
    const k = `${nx},${ny}`;
    if (this.toplama === "otomatik" && this.hedefler.has(k)) this.yapilan.add(k);
    this.kaydet("ileri");
  }
  private eylemYap() {
    this.say();
    const k = `${this.x},${this.y}`;
    if (this.toplama !== "eylem" || !this.hedefler.has(k) || this.yapilan.has(k)) throw new Durdu("bos_eylem");
    this.yapilan.add(k); this.eylem++;
    this.kaydet("eylem");
  }
  sensor(ad: D1Sensor) {
    const y = this.yon;
    if (ad === "onu-acik" || ad === "onu-kapali") {
      const a = this.acik(this.x + DX[y], this.y + DY[y]);
      return ad === "onu-acik" ? a : !a;
    }
    const y2 = ad === "sagi-acik" ? (y + 1) % 4 : (y + 3) % 4;
    return this.acik(this.x + DX[y2], this.y + DY[y2]);
  }
  kosul(k: D1Kosul) {
    if (k.tur === "sensor") return this.sensor(k.ad);
    const v = this.degisken[k.ad] ?? 0;
    switch (k.op) { case "<": return v < k.n; case ">": return v > k.n; case "=": return v === k.n; case "<=": return v <= k.n; case ">=": return v >= k.n; }
  }
  /** kadar bloğunun ve sahnenin konum hedefi (topla, ulaş) tamam mı */
  tamam(h = this.dunya.hedef) {
    if (h.topla && (this.yapilan.size !== this.hedefler.size || [...this.hedefler].some((k) => !this.yapilan.has(k)))) return false;
    if (h.ulas && `${this.x},${this.y}` !== this.varis) return false;
    return true;
  }
  private yurut(p: readonly D1Blok[], param: number | null) {
    p.forEach((b, sira) => {
      this.yigin.push(sira);
      try { this.blok(b, param); } finally { this.yigin.pop(); }
    });
  }
  private blok(b: D1Blok, param: number | null) {
    switch (b.t) {
      case "ileri": this.ileri(); break;
      case "ileriN": for (let n = 0; n < b.n; n++) this.ileri(); break;
      case "sol": this.say(); this.yon = ((this.yon + 3) % 4) as D1Yon; this.kaydet("don"); break;
      case "sag": this.say(); this.yon = ((this.yon + 1) % 4) as D1Yon; this.kaydet("don"); break;
      case "bak": this.say(); this.yon = b.y; this.kaydet("don"); break;
      case "bekle": this.say(); this.kaydet("bekle"); break;
      case "eylem": this.eylemYap(); break;
      case "tekrar": for (let n = 0; n < b.n; n++) this.yurut(b.ic, param); break;
      case "tekrarP": for (let n = 0; n < (param ?? 0); n++) this.yurut(b.ic, param); break;
      case "eger": if (this.kosul(b.k)) this.yurut(b.ic, param); break;
      case "kadar": {
        let n = 0;
        while (!this.tamam()) { if (++n > D1_DONGU_SINIRI) throw new Durdu("cok_adim"); this.yurut(b.ic, param); }
        break;
      }
      case "iken": {
        let n = 0;
        while (this.kosul(b.k)) { if (++n > D1_DONGU_SINIRI) throw new Durdu("cok_adim"); this.yurut(b.ic, param); }
        break;
      }
      case "ata": this.degisken[b.ad] = b.n; this.kaydet("bekle"); break;
      case "artir": this.degisken[b.ad] = (this.degisken[b.ad] ?? 0) + b.n; this.kaydet("bekle"); break;
      case "tanim": case "olay": break;
      case "cagri": {
        const t = this.tanimlar.get(b.ad);
        if (!t) throw new Durdu("tanimsiz_blok");
        this.yurut(t, b.n);
        break;
      }
    }
  }
  /** olay kipi dışında: şapkasız programı çalıştırır. Durursa sebebi döner. */
  programiCalistir(): D1Sebep | null {
    return this.dene(() => this.yurut(this.program.filter((b) => b.t !== "tanim"), null));
  }
  /** olay kipinde bir olayı tetikler: o olayın bütün şapkaları sırayla çalışır */
  olay(ad: D1Olay): D1Sebep | null {
    const l = this.isleyiciler.get(ad);
    this.kaydet("olay", { olay: ad });
    if (!l) return null;
    return this.dene(() => {
      for (const p of l) {
        const sira = this.program.findIndex((b) => b.t === "olay" && b.ic === p);
        this.yigin.push(sira);
        try { this.yurut(p, null); } finally { this.yigin.pop(); }
      }
    });
  }
  private dene(f: () => void): D1Sebep | null {
    try { f(); return null; } catch (e) {
      if (e instanceof Durdu) { this.kaydet("dur", { sebep: e.sebep }); return e.sebep; }
      throw e;
    }
  }
}

export interface D1HaritaSonucu { basarili: boolean; sebep: D1Sebep | null; sahne: D1Sahne }
export interface D1Sonuc { basarili: boolean; haritalar: D1HaritaSonucu[]; blok: number }

/** programın bittiği andaki sahne durumunu hedefe göre değerlendirir */
export function d1Degerlendir(s: D1Sahne, durma: D1Sebep | null): { basarili: boolean; sebep: D1Sebep | null } {
  const h = s.dunya.hedef;
  let sebep = durma;
  let ok = sebep === null && s.tamam(h);
  if (ok && h.eylemSayisi !== undefined && s.eylem !== h.eylemSayisi) { ok = false; sebep = "eylem_sayisi"; }
  if (ok && h.degiskenler) for (const [k, v] of Object.entries(h.degiskenler)) if (s.degisken[k] !== v) { ok = false; sebep = `degisken_${k}`; }
  const turler = d1Turler(s.program);
  if (ok && h.gerekenBloklar?.length && !h.gerekenBloklar.every((t) => turler.has(t))) { ok = false; sebep = "gereken_blok_yok"; }
  if (ok && h.kendiBlok && !turler.has("tanim")) { ok = false; sebep = "kendi_blok_yok"; }
  if (sebep === null && !ok) sebep = "hedef_eksik";
  return { basarili: ok, sebep: ok ? null : sebep };
}

/** programı sahnenin bütün haritalarında baştan çalıştırır; olay kipinde olaySirasi oynatılır */
export function d1Calistir(dunya: D1Dunya, program: string | D1Blok[]): D1Sonuc {
  const p = typeof program === "string" ? d1Ayristir(program) : program;
  const haritalar = dunya.haritalar.map((harita): D1HaritaSonucu => {
    const s = new D1Sahne(harita, dunya, p);
    let durma: D1Sebep | null = null;
    if (dunya.olayKipi) {
      for (const o of dunya.olaySirasi ?? []) { durma = s.olay(o); if (durma) break; }
    } else durma = s.programiCalistir();
    const d = d1Degerlendir(s, durma);
    return { ...d, sahne: s };
  });
  return { basarili: haritalar.every((h) => h.basarili), haritalar, blok: d1BlokSay(p) };
}

/* ---------------- C++ görünümü (kod sekmesi; çalıştırılmaz) ---------------- */
const OLAY_ADI: Record<D1Olay, string> = {
  bayrak: "bayragaTiklaninca", bosluk: "boslugaBasilinca", ">": "sagOkaBasilinca", "<": "solOkaBasilinca",
  "^": "yukariOkaBasilinca", v: "asagiOkaBasilinca", su: "suyaDeginince"
};
const SENSOR_ADI: Record<D1Sensor, string> = { "onu-kapali": "onuKapali()", "onu-acik": "onuAcik()", "sagi-acik": "sagiAcik()", "solu-acik": "soluAcik()" };
const YON_ADI = ["KUZEY", "DOGU", "GUNEY", "BATI"];
const SAYAC = ["i", "j", "k", "m"];

/** programın C++ biçimi: girinti iki boşluk, tanımlar en üstte, olay yoksa her şey bayragaTiklaninca içinde */
export function d1Cpp(program: string | D1Blok[], eylem = "eylem", fonk: Record<string, string> = {}, param = "adim"): string {
  const p = typeof program === "string" ? d1Ayristir(program) : program;
  const tanimli = new Set<string>();
  const out: string[] = [];
  const kos = (k: D1Kosul) => (k.tur === "sensor" ? SENSOR_ADI[k.ad] : `${k.ad} ${k.op === "=" ? "==" : k.op} ${k.n}`);
  const yaz = (liste: readonly D1Blok[], g: number, d: number) => {
    const ic = "  ".repeat(g);
    for (const b of liste) {
      switch (b.t) {
        case "ileri": out.push(`${ic}ileri();`); break;
        case "ileriN": out.push(`${ic}ileriGit(${b.n});`); break;
        case "sol": out.push(`${ic}solaDon();`); break;
        case "sag": out.push(`${ic}sagaDon();`); break;
        case "bekle": out.push(`${ic}bekle();`); break;
        case "bak": out.push(`${ic}yoneBak(${YON_ADI[b.y]});`); break;
        case "eylem": out.push(`${ic}${eylem}();`); break;
        case "tekrar": case "tekrarP": {
          const v = SAYAC[d], n = b.t === "tekrar" ? b.n : param;
          out.push(`${ic}for (int ${v} = 0; ${v} < ${n}; ${v}++) {`); yaz(b.ic, g + 1, d + 1); out.push(`${ic}}`);
          break;
        }
        case "eger": out.push(`${ic}if (${kos(b.k)}) {`); yaz(b.ic, g + 1, d); out.push(`${ic}}`); break;
        case "kadar": out.push(`${ic}while (!gorevBitti()) {`); yaz(b.ic, g + 1, d); out.push(`${ic}}`); break;
        case "iken": out.push(`${ic}while (${kos(b.k)}) {`); yaz(b.ic, g + 1, d); out.push(`${ic}}`); break;
        case "ata":
          if (tanimli.has(b.ad)) out.push(`${ic}${b.ad} = ${b.n};`);
          else { tanimli.add(b.ad); out.push(`${ic}int ${b.ad} = ${b.n};`); }
          break;
        case "artir": out.push(`${ic}${b.ad} = ${b.ad} + ${b.n};`); break;
        case "cagri": out.push(`${ic}${fonk[b.ad] ?? b.ad}(${b.n ?? ""});`); break;
        case "tanim": case "olay": break;
      }
    }
  };
  for (const b of p) if (b.t === "tanim") {
    const parametreli = d1Turler(b.ic).has("tekrarP");
    out.push(`void ${fonk[b.ad] ?? b.ad}(${parametreli ? `int ${param}` : ""}) {`); yaz(b.ic, 1, 0); out.push("}"); out.push("");
  }
  const olaylar = p.filter((b): b is Extract<D1Blok, { t: "olay" }> => b.t === "olay");
  if (olaylar.length) {
    for (const b of olaylar) { out.push(`void ${OLAY_ADI[b.ad]}() {`); yaz(b.ic, 1, 0); out.push("}"); out.push(""); }
    out.pop();
  } else {
    out.push("void bayragaTiklaninca() {");
    yaz(p.filter((b) => b.t !== "tanim"), 1, 0);
    out.push("}");
  }
  return out.join("\n");
}
