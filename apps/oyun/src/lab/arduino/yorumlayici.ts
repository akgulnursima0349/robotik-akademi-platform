/* Arduino yorumlayıcısı: sözdizim ağacını sanal zamanda adım adım çalıştırır.
   Program hiçbir zaman sayfayı dondurmaz: her çağrıda yalnız verilen sanal süre ve adım bütçesi kadar ilerler. */
import type { Deyim, Fonksiyon, Ifade, Program, TemelTur } from "./agac";
import { ayristir } from "./ayristirici";
import { CalismaHatasi, DerlemeHatasi } from "./hata";
import { BOS, BOYUT, intGenisligi, ortakTur, sar, sayi, sayiMi, yaziya, type Deger, type Hucre, type KitaplikNesnesi } from "./deger";
import { AKIS, CIN, COUT, coutYazisi, FIXED, Girdi, KONSOL_BASLIKLARI, KONSOL_SABITLERI, setprecision, toStringYazisi, type CoutBicimi } from "./konsol";
import { BASLIK_ESLERI, BILINEN_SINIFLAR, ETKISIZ_BASLIKLAR, KITAPLIKLAR } from "./kitapliklar";
import { denetle } from "./denetim";
import { SABITLER } from "./yerlesik";
export { SABITLER, YERLESIKLER, SERIAL_METOTLARI, STRING_METOTLARI } from "./yerlesik";

/** Yorumlayıcının dünyayla konuştuğu kart: pinler, seri port, kitaplık nesneleri */
export interface Kart {
  pinMode(pin: number, mod: number): void;
  digitalWrite(pin: number, deger: number): void;
  digitalRead(pin: number): number;
  analogWrite(pin: number, deger: number): void;
  analogRead(pin: number): number;
  tone(pin: number, frekans: number, sureMs?: number): void;
  noTone(pin: number): void;
  seriBaslat(baud: number): void;
  seriYaz(metin: string): void;
  /** kitaplık sınıfından nesne kurar (DHT, MeDCMotor…) */
  nesne(sinif: string, argumanlar: number[], satir: number): KitaplikNesnesi;
  /** öğretici uyarı (çalışmayı durdurmaz) */
  uyari(mesaj: string, satir: number): void;
  /** pinin istenen düzeyde kaldığı süre (mikrosaniye); darbe gelmezse 0 (yoksa hep 0) */
  pulseIn?(pin: number, deger: number, zamanAsimiUs: number): number;
  /** konsol kipinde cin'in okuyacağı girdi (klavyeden yazılmış gibi) */
  girdi?: string;
}

const PWM_PINLERI = new Set([3, 5, 6, 9, 10, 11]);
/** getline'ın dönüşü: kullanılmaz, yalnız "bir değer" olsun diye */
const CIN_DONUS: Deger = { t: "bool", v: 1 };

/** her deyimin sanal zamanda tuttuğu süre (mikrosaniye) */
const DEYIM_SURESI = 6;

export interface Derleme { program: Program; uyarilar: { mesaj: string; satir: number }[] }

/** C++ konsol kipinde Arduino'ya göre yazılmış hata metinleri C++'a çevrilir */
export function konsolMesaji(m: string): string {
  return m.replace(/Arduino'da/g, "C++'ta").replace(/Arduino'nun/g, "C++'ın").replace(/Arduino /g, "C++ ").replace(/\boyunda\b/g, "atölyede");
}

/** Kaynağı derler; hata varsa DerlemeHatasi fırlatır. kip "konsol": bilgisayardaki C++ (int main, cout, cin). */
export function derle(kaynak: string, kip: "arduino" | "konsol" = "arduino"): Derleme {
  if (kip === "konsol") {
    try { return konsolDerle(kaynak); }
    catch (h) { if (h instanceof DerlemeHatasi) throw new DerlemeHatasi(konsolMesaji(h.message), h.satir); throw h; }
  }
  const ilk = /#\s*include\s*[<"]\s*([\w./]+)/g;
  const basliklar: string[] = [];
  for (let m; (m = ilk.exec(kaynak)); ) basliklar.push(m[1]);
  const siniflar = new Set<string>();
  for (const b of basliklar) {
    const es = BASLIK_ESLERI[b];
    if (!es) {
      const satir = kaynak.slice(0, kaynak.indexOf(b)).split("\n").length;
      throw new DerlemeHatasi(`${b} kitaplığı oyunda yok. Kullanılabilenler: ${Object.keys(KITAPLIKLAR).join(", ")}.`, satir);
    }
    if (!ETKISIZ_BASLIKLAR.has(es)) Object.keys(KITAPLIKLAR[es].siniflar).forEach((s) => siniflar.add(s));
  }
  const program = ayristir(kaynak, { siniflar, bilinenler: BILINEN_SINIFLAR });
  const uyarilar = denetle(program);
  return { program, uyarilar };
}

function konsolDerle(kaynak: string): Derleme {
  const ilk = /#\s*include\s*[<"]\s*([\w./]+)\s*[>"]/g;
  for (let m; (m = ilk.exec(kaynak)); ) {
    if (KONSOL_BASLIKLARI.has(m[1])) continue;
    const satir = kaynak.slice(0, m.index).split("\n").length;
    throw new DerlemeHatasi(`<${m[1]}> burada kullanılamaz. Kullanılabilenler: ${[...KONSOL_BASLIKLARI].map((b) => `<${b}>`).join(", ")}.`, satir);
  }
  const program = ayristir(kaynak, { siniflar: new Set(), konsol: true });
  if (!/#\s*include\s*<\s*iostream\s*>/.test(kaynak) && /\b(cout|cin)\b/.test(kaynak)) {
    const satir = kaynak.split("\n").findIndex((s) => /\b(cout|cin)\b/.test(s)) + 1;
    throw new DerlemeHatasi("cout ve cin için programın en üstüne #include <iostream> yazılmalı.", satir);
  }
  const uyarilar = denetle(program);
  return { program, uyarilar };
}

type Akis = 0 | 1 | 2 | { donus: Deger };
const NORMAL = 0, KIR = 1, DEVAM = 2;
type Gen<T> = Generator<undefined, T, undefined>;

class Kapsam {
  readonly d = new Map<string, Hucre>();
  constructor(readonly ust: Kapsam | null) {}
  bul(ad: string): Hucre | undefined { for (let k: Kapsam | null = this; k; k = k.ust) { const h = k.d.get(ad); if (h) return h; } return undefined; }
}

export type CalismaDurumu = "calisiyor" | "hata" | "durdu";

export class Yorumlayici {
  /** sanal zaman (mikrosaniye) */
  zaman = 0;
  durum: CalismaDurumu = "calisiyor";
  hata: CalismaHatasi | null = null;
  /** şu an çalışan satır (adım adım kip ve vurgulama için) */
  satir = 0;
  private uyanma = 0;
  private gen: Gen<void>;
  private genel = new Kapsam(null);
  private sabitler: Record<string, Deger>;
  private derinlik = 0;
  private rastgele: number;
  private uyarilanlar = new Set<string>();
  private pinModlari = new Map<number, number>();
  private readonly konsol: boolean;
  private girdi: Girdi;
  private cout: CoutBicimi = { sabit: false, basamak: 6 };

  constructor(readonly program: Program, readonly kart: Kart, tohum = 1) {
    this.rastgele = tohum >>> 0 || 1;
    this.konsol = !!program.konsol;
    this.girdi = new Girdi(kart.girdi ?? "");
    this.sabitler = this.konsol ? { ...KONSOL_SABITLERI } : { ...SABITLER };
    if (!this.konsol) for (const b of program.kitapliklar) { const k = KITAPLIKLAR[BASLIK_ESLERI[b] ?? ""]; if (k) for (const [a, v] of Object.entries(k.sabitler)) this.sabitler[a] = { t: "int", v }; }
    this.gen = this.ana();
  }

  /** Sanal zaman hedefe varana ya da adım bütçesi bitene kadar çalışır. Döner: kaç adım atıldı. */
  calistir(hedefUs: number, enCokAdim = 200000): number {
    /* int'in genişliği bu yorumlayıcının kipine göre (sar() modül düzeyinde) */
    intGenisligi(this.konsol ? 32 : 16);
    try { return this.adimla(hedefUs, enCokAdim); }
    finally { intGenisligi(16); }
  }
  private adimla(hedefUs: number, enCokAdim: number): number {
    let adim = 0;
    while (this.durum === "calisiyor") {
      if (this.uyanma > this.zaman) {
        if (this.uyanma > hedefUs) { this.zaman = Math.max(this.zaman, hedefUs); return adim; }
        this.zaman = this.uyanma;
      }
      if (this.zaman >= hedefUs || adim >= enCokAdim) return adim;
      try {
        const r = this.gen.next();
        adim++;
        if (r.done) { this.durum = "durdu"; return adim; }
      } catch (h) {
        this.durum = "hata";
        this.hata = h instanceof CalismaHatasi ? h : new CalismaHatasi(h instanceof Error ? h.message : String(h), this.satir);
        if (this.konsol) this.hata = new CalismaHatasi(konsolMesaji(this.hata.message), this.hata.satir);
        return adim;
      }
    }
    return adim;
  }
  /** program delay() ile uyuyorsa uyanacağı an */
  get uyaniyor(): number { return this.uyanma; }
  durdur() { this.durum = "durdu"; }

  private *ana(): Gen<void> {
    if (this.konsol) {
      /* bilgisayardaki C++: genel değişkenler, sonra main() bir kez çalışır ve program biter */
      const hazir: [string, KitaplikNesnesi][] = [["cout", COUT()], ["cin", CIN()], ["fixed", FIXED()]];
      for (const [ad, n] of hazir) this.genel.d.set(ad, { tur: "nesne", v: { t: "nesne", v: n }, sabit: true });
      for (const t of this.program.globaller) yield* this.tanim(t, this.genel);
      yield* this.cagir(this.program.fonksiyonlar.get("main")!, [], 0);
      return;
    }
    /* kitaplıkların hazır kurduğu nesneler (IrReceiver) */
    for (const b of this.program.kitapliklar) for (const [ad, sinif] of Object.entries(KITAPLIKLAR[BASLIK_ESLERI[b] ?? ""]?.kuresel ?? {}))
      this.genel.d.set(ad, { tur: "nesne", v: { t: "nesne", v: this.kart.nesne(sinif, [], 0) }, sabit: true });
    for (const t of this.program.globaller) yield* this.tanim(t, this.genel);
    const setup = this.program.fonksiyonlar.get("setup")!, loop = this.program.fonksiyonlar.get("loop")!;
    yield* this.cagir(setup, [], 0);
    for (;;) {
      yield* this.cagir(loop, [], 0);
      this.zaman += 4;
      yield;
    }
  }
  private hataVer(mesaj: string, satir: number): never { throw new CalismaHatasi(mesaj, satir); }
  private birKezUyar(anahtar: string, mesaj: string, satir: number) { if (!this.uyarilanlar.has(anahtar)) { this.uyarilanlar.add(anahtar); this.kart.uyari(mesaj, satir); } }

  /* ---------- tanımlar ve değer dönüştürme ---------- */
  private *tanim(t: Deyim & { t: "tanim" }, k: Kapsam): Gen<void> {
    for (const d of t.degiskenler) {
      this.satir = d.satir;
      if (d.tur.sinif) {
        const args: number[] = [];
        for (const a of d.kurucu ?? []) { const v = yield* this.ifade(a, k); args.push(this.sayiAl(v, a.satir, "kurucu argümanı")); }
        k.d.set(d.ad, { tur: "nesne", v: { t: "nesne", v: this.kart.nesne(String(d.tur.ad), args, d.satir) }, sabit: true });
        continue;
      }
      const tur = d.tur.ad as TemelTur;
      if (d.dizi) {
        let uzunluk: number;
        const liste = Array.isArray(d.baslangic) ? d.baslangic : null;
        const metin = !liste && d.baslangic && (d.baslangic as Ifade).t === "metin" ? (d.baslangic as Ifade & { t: "metin" }).deger : null;
        if (d.dizi === "bos") uzunluk = liste ? liste.length : (metin?.length ?? 0) + 1;
        else uzunluk = this.sayiAl(yield* this.ifade(d.dizi, k), d.satir, "dizi uzunluğu");
        if (uzunluk <= 0 || uzunluk > 1000) this.hataVer(`${d.ad} dizisinin uzunluğu ${uzunluk} olamaz (1 ile 1000 arası).`, d.satir);
        if (liste && liste.length > uzunluk) this.hataVer(`${d.ad} dizisine ${uzunluk} eleman sığar ama ${liste.length} değer yazılmış.`, d.satir);
        const hucreler: Hucre[] = [];
        for (let i = 0; i < uzunluk; i++) {
          let v: Deger = tur === "String" ? { t: "String", v: "" } : sayi(tur as "int", 0);
          if (liste && i < liste.length) v = this.donustur(yield* this.ifade(liste[i], k), tur, liste[i].satir);
          else if (metin !== null && i < metin.length) v = sayi(tur as "char", metin.charCodeAt(i));
          hucreler.push({ tur, v });
        }
        k.d.set(d.ad, { tur: "dizi", v: { t: "dizi", eleman: tur, v: hucreler }, sabit: d.tur.sabit });
        continue;
      }
      let v: Deger = tur === "String" ? { t: "String", v: "" } : sayi(tur as "int", 0);
      if (d.baslangic) v = this.donustur(yield* this.ifade(d.baslangic as Ifade, k), tur, d.satir, d.ad);
      k.d.set(d.ad, { tur, v, sabit: d.tur.sabit });
    }
  }
  /** değeri hedef türe çevirir (atamada, parametrede, dönüşte) */
  private donustur(d: Deger, tur: TemelTur, satir: number, ad = ""): Deger {
    if (tur === "String") {
      if (d.t === "String" || d.t === "metin") return { t: "String", v: d.v };
      if (sayiMi(d)) return { t: "String", v: yaziya(d) };
      this.hataVer(`Bu değer String'e çevrilemez.`, satir);
    }
    if (tur === "void") return BOS;
    if (sayiMi(d)) return sayi(tur as "int", tur !== "float" && d.t === "float" ? Math.trunc(d.v) : d.v);
    if (d.t === "metin" && d.v.length === 1 && (tur === "char" || tur === "byte")) return sayi(tur, d.v.charCodeAt(0));
    if (d.t === "String" || d.t === "metin") this.hataVer(`Metin ${ad ? `${ad} değişkenine` : "sayıya"} atanamaz. Metni sayıya çevirmek için .toInt() kullan.`, satir);
    if (d.t === "void") this.hataVer(`Bu fonksiyon bir değer döndürmüyor (void); sonucu bir değişkene atanamaz.`, satir);
    this.hataVer(`Bu değer ${tur} türüne çevrilemez.`, satir);
  }
  private sayiAl(d: Deger, satir: number, ne: string): number {
    if (sayiMi(d)) return d.v;
    if (d.t === "void") this.hataVer(`${ne} için bir sayı gerekiyor ama fonksiyon bir değer döndürmüyor.`, satir);
    this.hataVer(`${ne} için bir sayı gerekiyor${d.t === "String" || d.t === "metin" ? `, "${d.v}" bir metin` : ""}.`, satir);
  }
  private dogruMu(d: Deger, satir: number): boolean {
    if (sayiMi(d)) return d.v !== 0;
    if (d.t === "String" || d.t === "metin") return true;
    this.hataVer("Koşulda bir değer olmalı.", satir);
  }

  /* ---------- deyimler ---------- */
  private *deyim(d: Deyim, k: Kapsam): Gen<Akis> {
    this.satir = d.satir;
    switch (d.t) {
      case "blok": {
        const ic = new Kapsam(k);
        for (const x of d.deyimler) { const a = yield* this.deyim(x, ic); if (a !== NORMAL) return a; }
        return NORMAL;
      }
      case "tanim": yield* this.tanim(d, k); this.zaman += DEYIM_SURESI; yield; return NORMAL;
      case "ifade": yield* this.ifade(d.ifade, k); this.zaman += DEYIM_SURESI; yield; return NORMAL;
      case "bos": this.zaman += 1; yield; return NORMAL;
      case "eger": {
        const kosul = this.dogruMu(yield* this.ifade(d.kosul, k), d.satir);
        this.zaman += 2;
        if (kosul) return yield* this.deyim(d.evet, k);
        if (d.hayir) return yield* this.deyim(d.hayir, k);
        yield; return NORMAL;
      }
      case "iken":
        for (;;) {
          this.satir = d.satir;
          if (!this.dogruMu(yield* this.ifade(d.kosul, k), d.satir)) return NORMAL;
          const a = yield* this.deyim(d.govde, k);
          if (a === KIR) return NORMAL; if (typeof a === "object") return a;
          this.zaman += 2; yield;
        }
      case "yap":
        for (;;) {
          const a = yield* this.deyim(d.govde, k);
          if (a === KIR) return NORMAL; if (typeof a === "object") return a;
          this.satir = d.satir;
          if (!this.dogruMu(yield* this.ifade(d.kosul, k), d.satir)) return NORMAL;
          this.zaman += 2; yield;
        }
      case "icin": {
        const ic = new Kapsam(k);
        if (d.baslangic) yield* this.deyim(d.baslangic, ic);
        for (;;) {
          this.satir = d.satir;
          if (d.kosul && !this.dogruMu(yield* this.ifade(d.kosul, ic), d.satir)) return NORMAL;
          const a = yield* this.deyim(d.govde, ic);
          if (a === KIR) return NORMAL; if (typeof a === "object") return a;
          if (d.adim) yield* this.ifade(d.adim, ic);
          this.zaman += 2; yield;
        }
      }
      case "sec": {
        const v = yield* this.ifade(d.ifade, k);
        const s = this.sayiAl(v, d.satir, "switch");
        let basla = -1;
        for (let i = 0; i < d.durumlar.length && basla < 0; i++) {
          const dd = d.durumlar[i];
          if (dd.deger && this.sayiAl(yield* this.ifade(dd.deger, k), dd.satir, "case") === s) basla = i;
        }
        if (basla < 0) basla = d.durumlar.findIndex((x) => x.deger === null);
        if (basla < 0) { yield; return NORMAL; }
        const ic = new Kapsam(k);
        for (let i = basla; i < d.durumlar.length; i++) for (const x of d.durumlar[i].deyimler) {
          const a = yield* this.deyim(x, ic);
          if (a === KIR) return NORMAL; if (a !== NORMAL) return a;
        }
        return NORMAL;
      }
      case "kir": return KIR;
      case "devam": return DEVAM;
      case "don": return { donus: d.ifade ? yield* this.ifade(d.ifade, k) : BOS };
    }
  }

  private *cagir(f: Fonksiyon, argumanlar: (Deger | Hucre)[], satir: number): Gen<Deger> {
    if (++this.derinlik > 200) this.hataVer(`${f.ad}() kendini durmadan çağırıyor: bellek doldu. Fonksiyonun bir yerde durması gerekir.`, satir);
    const k = new Kapsam(this.genel);
    f.parametreler.forEach((p, i) => {
      const a = argumanlar[i];
      if (p.referans || p.dizi) {
        if (!a || !("tur" in a)) this.hataVer(`${f.ad}() fonksiyonunun ${p.ad} parametresine bir değişken verilmeli.`, satir);
        k.d.set(p.ad, a as Hucre);
      } else {
        const d = "tur" in a ? (a as Hucre).v : (a as Deger);
        k.d.set(p.ad, { tur: p.tur.ad as TemelTur, v: this.donustur(d, p.tur.ad as TemelTur, satir, p.ad) });
      }
    });
    const a = yield* this.deyim(f.govde, k);
    this.derinlik--;
    if (typeof a === "object") return f.donus.ad === "void" ? BOS : this.donustur(a.donus, f.donus.ad as TemelTur, satir);
    return f.donus.ad === "void" ? BOS : sayi((f.donus.ad === "String" ? "int" : f.donus.ad) as "int", 0);
  }

  /* ---------- ifadeler ---------- */
  private hucre(e: Ifade, k: Kapsam, yaz = false): Hucre {
    if (e.t !== "ad") this.hataVer("Burada bir değişken olmalı.", e.satir);
    const h = k.bul(e.ad);
    if (!h) this.hataVer(`${e.ad} tanımlanmamış.`, e.satir);
    if (yaz && h.sabit) this.hataVer(`${e.ad} sabit (const); değeri değiştirilemez.`, e.satir);
    return h;
  }
  /** atanabilir yer: değişken ya da dizi elemanı */
  private *yer(e: Ifade, k: Kapsam): Gen<Hucre> {
    if (e.t === "ad") return this.hucre(e, k, true);
    if (e.t === "indeks") {
      const dz = yield* this.ifade(e.dizi, k);
      const i = this.sayiAl(yield* this.ifade(e.indeks, k), e.satir, "dizi sırası");
      if (dz.t === "dizi") {
        if (i < 0 || i >= dz.v.length) this.hataVer(`Dizinin ${i}. elemanı yok: dizide ${dz.v.length} eleman var (0'dan ${dz.v.length - 1}'e).`, e.satir);
        const h = dz.v[i];
        if (e.dizi.t === "ad" && k.bul(e.dizi.ad)?.sabit) this.hataVer(`${e.dizi.ad} sabit (const); elemanı değiştirilemez.`, e.satir);
        return h;
      }
      this.hataVer("Köşeli parantez [ ] yalnız dizilerde kullanılır.", e.satir);
    }
    this.hataVer("= işaretinin solunda bir değişken olmalı.", e.satir);
  }

  private *ifade(e: Ifade, k: Kapsam): Gen<Deger> {
    switch (e.t) {
      case "sayi": return { t: e.tur, v: e.deger } as Deger;
      case "metin": return { t: "metin", v: e.deger };
      case "karakter": return { t: "char", v: e.deger };
      case "ad": {
        const h = k.bul(e.ad);
        if (h) return h.v;
        const s = this.sabitler[e.ad];
        if (s) return s;
        if (e.ad === "Serial") this.hataVer("Serial tek başına kullanılmaz: Serial.println(…) gibi yaz.", e.satir);
        this.hataVer(`${e.ad} tanımlanmamış.`, e.satir);
      }
      // eslint-disable-next-line no-fallthrough
      case "kosul": return this.dogruMu(yield* this.ifade(e.kosul, k), e.satir) ? yield* this.ifade(e.evet, k) : yield* this.ifade(e.hayir, k);
      case "tekli": {
        const v = yield* this.ifade(e.ifade, k);
        if (e.op === "!") return { t: "bool", v: this.dogruMu(v, e.satir) ? 0 : 1 };
        const n = this.sayiAl(v, e.satir, `${e.op} işareti`);
        const t = sayiMi(v) ? (v.t === "float" ? "float" : ortakTur(v.t, "int")) : "int";
        if (e.op === "-") return sayi(t, -n);
        if (e.op === "+") return sayi(t, n);
        if (t === "float") this.hataVer("~ işareti ondalıklı sayıda kullanılamaz.", e.satir);
        return sayi(t, ~n);
      }
      case "artir": {
        const h = yield* this.yer(e.hedef, k);
        const eski = h.v;
        if (!sayiMi(eski)) this.hataVer(`${e.op} yalnız sayılarda kullanılır.`, e.satir);
        const yeni = sayi(eski.t, eski.v + (e.op === "++" ? 1 : -1));
        h.v = yeni;
        return e.once ? yeni : eski;
      }
      case "atama": {
        const h = yield* this.yer(e.hedef, k);
        let v = yield* this.ifade(e.deger, k);
        if (e.op !== "=") v = this.ikili(e.op.slice(0, -1), h.v, v, e.satir);
        if (h.tur === "dizi" || h.tur === "nesne") this.hataVer("Dizi ya da nesne bütünüyle atanamaz.", e.satir);
        h.v = this.donustur(v, h.tur as TemelTur, e.satir, e.hedef.t === "ad" ? e.hedef.ad : "");
        return h.v;
      }
      case "ikili": {
        if (this.konsol && (e.op === "<<" || e.op === ">>")) return yield* this.akis(e, k);
        if (e.op === "&&") return { t: "bool", v: this.dogruMu(yield* this.ifade(e.sol, k), e.satir) && this.dogruMu(yield* this.ifade(e.sag, k), e.satir) ? 1 : 0 };
        if (e.op === "||") return { t: "bool", v: this.dogruMu(yield* this.ifade(e.sol, k), e.satir) || this.dogruMu(yield* this.ifade(e.sag, k), e.satir) ? 1 : 0 };
        const a = yield* this.ifade(e.sol, k), b = yield* this.ifade(e.sag, k);
        return this.ikili(e.op, a, b, e.satir);
      }
      case "indeks": {
        const dz = yield* this.ifade(e.dizi, k);
        const i = this.sayiAl(yield* this.ifade(e.indeks, k), e.satir, "dizi sırası");
        if (dz.t === "dizi") {
          if (i < 0 || i >= dz.v.length) this.hataVer(`Dizinin ${i}. elemanı yok: dizide ${dz.v.length} eleman var (0'dan ${dz.v.length - 1}'e).`, e.satir);
          return dz.v[i].v;
        }
        if (dz.t === "String" || dz.t === "metin") return { t: "char", v: dz.v.charCodeAt(i) || 0 };
        this.hataVer("Köşeli parantez [ ] yalnız dizilerde kullanılır.", e.satir);
      }
      // eslint-disable-next-line no-fallthrough
      case "donustur": {
        const v = yield* this.ifade(e.ifade, k);
        if (e.tur === "String") return this.donustur(v, "String", e.satir);
        return this.donustur(sayiMi(v) ? v : { t: "int", v: this.sayiAl(v, e.satir, `(${e.tur})`) }, e.tur, e.satir);
      }
      case "boyut": {
        if (this.konsol && e.ifade.t === "metin" && e.ifade.deger === "int") return { t: "uint", v: 4 };
        if (e.ifade.t === "metin" && BOYUT[e.ifade.deger]) return { t: "uint", v: BOYUT[e.ifade.deger] };
        const v = yield* this.ifade(e.ifade, k);
        if (v.t === "dizi") return { t: "uint", v: v.v.length * (BOYUT[v.eleman] ?? 2) };
        if (v.t === "metin") return { t: "uint", v: v.v.length + 1 };
        return { t: "uint", v: BOYUT[v.t] ?? 2 };
      }
      case "uye": {
        const n = yield* this.ifade(e.nesne, k);
        if (n.t === "nesne" && n.v.uye) { this.zaman += 4; return n.v.uye(e.ad); }
        this.hataVer(`${e.ad} bir metot gibi çağrılmalı: .${e.ad}()`, e.satir);
      }
      // eslint-disable-next-line no-fallthrough
      case "metot": return yield* this.metot(e, k);
      case "cagri": return yield* this.cagri(e, k);
    }
  }

  private ikili(op: string, a: Deger, b: Deger, satir: number): Deger {
    const metinA = a.t === "String" || a.t === "metin", metinB = b.t === "String" || b.t === "metin";
    if (op === "+" && (a.t === "String" || b.t === "String")) return { t: "String", v: yaziya(a) + yaziya(b) };
    if (op === "+" && (metinA || metinB)) this.hataVer(metinA && metinB
      ? `İki metin + ile birleştirilemez. Ya ayrı ayrı yazdır ya da String("…") + "…" kullan.`
      : `Metin ile sayı + ile birleştirilemez. Ayrı ayrı yazdır: Serial.print("…"); Serial.println(sayi);`, satir);
    if (metinA || metinB) {
      if (!(metinA && metinB)) this.hataVer(`Metin ile sayı karşılaştırılamaz.`, satir);
      const x = String(a.v), y = String(b.v);
      if (op === "==") return { t: "bool", v: x === y ? 1 : 0 };
      if (op === "!=") return { t: "bool", v: x !== y ? 1 : 0 };
      this.hataVer(`Metinlerde ${op} kullanılamaz.`, satir);
    }
    if (!sayiMi(a) || !sayiMi(b)) this.hataVer(`${op} işlemi için iki sayı gerekiyor.`, satir);
    const t = ortakTur(a.t, b.t), x = a.v, y = b.v;
    switch (op) {
      case "+": return sayi(t, x + y);
      case "-": return sayi(t, x - y);
      case "*": return t === "float" ? sayi(t, x * y) : sayi(t, Number((BigInt(Math.trunc(x)) * BigInt(Math.trunc(y))) % 4294967296n));
      case "/":
        if (y === 0) { if (t === "float") return sayi(t, x / y); this.hataVer("Sıfıra bölme: bölen 0 oldu. Bölmeden önce kontrol et.", satir); }
        return sayi(t, t === "float" ? x / y : Math.trunc(x / y));
      case "%":
        if (t === "float") this.hataVer("% (kalan) işlemi ondalıklı sayıda kullanılamaz.", satir);
        if (y === 0) this.hataVer("Sıfıra göre kalan alınamaz: bölen 0 oldu.", satir);
        return sayi(t, x % y);
      case "==": return { t: "bool", v: x === y ? 1 : 0 };
      case "!=": return { t: "bool", v: x !== y ? 1 : 0 };
      case "<": return { t: "bool", v: x < y ? 1 : 0 };
      case ">": return { t: "bool", v: x > y ? 1 : 0 };
      case "<=": return { t: "bool", v: x <= y ? 1 : 0 };
      case ">=": return { t: "bool", v: x >= y ? 1 : 0 };
    }
    if (t === "float") this.hataVer(`${op} işareti ondalıklı sayıda kullanılamaz.`, satir);
    switch (op) {
      case "&": return sayi(t, x & y);
      case "|": return sayi(t, x | y);
      case "^": return sayi(t, x ^ y);
      case "<<": return sayi(t, x * 2 ** y);
      case ">>": return sayi(t, t === "uint" || t === "ulong" ? Math.floor(x / 2 ** y) : x >> y);
    }
    this.hataVer(`Bilinmeyen işlem: ${op}`, satir);
  }

  private pin(v: Deger, satir: number, analog = false): number {
    const p = this.sayiAl(v, satir, "pin");
    if (analog && p >= 0 && p <= 5) return p + 14;
    if (p < 0 || p > 19 || !Number.isInteger(p)) this.hataVer(`Arduino Uno'da ${p} numaralı pin yok: dijital 0–13, analog A0–A5.`, satir);
    return p;
  }

  /** konsol kipinde << ve >>: sol taraf cout ise ekrana yazar, cin ise girdiden okur; değilse bit kaydırma */
  private *akis(e: Ifade & { t: "ikili" }, k: Kapsam): Gen<Deger> {
    const a = yield* this.ifade(e.sol, k);
    if (a.t === "nesne" && a.v.sinif === AKIS.cikis && e.op === "<<") {
      const b = yield* this.ifade(e.sag, k);
      if (b.t === "nesne" && b.v.sinif === AKIS.sabit) this.cout.sabit = true;
      else if (b.t === "nesne" && b.v.sinif === AKIS.basamak) this.cout.basamak = (b.v as KitaplikNesnesi & { basamak: number }).basamak;
      else if (b.t === "nesne" || b.t === "dizi") this.hataVer(b.t === "dizi" ? "Dizi cout ile tek seferde yazılmaz; elemanlarını bir döngüyle tek tek yaz." : "Bu değer cout ile yazılamaz.", e.satir);
      else this.kart.seriYaz(coutYazisi(b, this.cout));
      this.zaman += 4;
      return a;
    }
    if (a.t === "nesne" && a.v.sinif === AKIS.giris && e.op === ">>") {
      const h = yield* this.yer(e.sag, k);
      this.cinOku(h, e.satir);
      return a;
    }
    if (a.t === "nesne") this.hataVer(a.v.sinif === AKIS.cikis ? "cout ile << kullanılır: cout << x;" : a.v.sinif === AKIS.giris ? "cin ile >> kullanılır: cin >> x;" : `${e.op} burada kullanılamaz.`, e.satir);
    const b = yield* this.ifade(e.sag, k);
    return this.ikili(e.op, a, b, e.satir);
  }
  /** cin >> değişken: girdiden bir sözcük okunur ve değişkenin türüne çevrilir */
  private cinOku(h: Hucre, satir: number) {
    if (h.tur === "dizi" || h.tur === "nesne") this.hataVer("cin ile bir değişkene ya da dizinin bir elemanına okunur: cin >> x; ya da cin >> dizi[i];", satir);
    const s = this.girdi.sozcuk();
    if (s === null) this.hataVer("Girdi bitti: program bir değer daha okumak istedi ama girdi kutusunda değer kalmadı.", satir);
    const tur = h.tur as TemelTur;
    if (tur === "String") { h.v = { t: "String", v: s }; return; }
    if (tur === "char") { h.v = sayi("char", s.charCodeAt(0)); return; }
    if (tur === "float") {
      const m = s.match(/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/);
      if (!m) this.hataVer(`Girdide sayı bekleniyordu, "${s}" geldi.`, satir);
      h.v = sayi("float", Number(m[0])); return;
    }
    const m = s.match(/^[-+]?\d+/);
    if (!m) this.hataVer(`Girdide tamsayı bekleniyordu, "${s}" geldi.`, satir);
    h.v = this.donustur({ t: "long", v: Number(m[0]) }, tur, satir);
  }

  private *cagri(e: Ifade & { t: "cagri" }, k: Kapsam): Gen<Deger> {
    if (this.konsol && e.ad === "getline") {
      const [kaynak, hedef] = e.argumanlar;
      if (kaynak?.t !== "ad" || kaynak.ad !== "cin") this.hataVer("getline'ın ilk değeri cin olmalı: getline(cin, satir);", e.satir);
      const h = yield* this.yer(hedef, k);
      if (h.tur !== "String") this.hataVer("getline bir string değişkenine okur: string satir; getline(cin, satir);", e.satir);
      const s = this.girdi.satir();
      if (s === null) this.hataVer("Girdi bitti: getline bir satır daha okumak istedi.", e.satir);
      h.v = { t: "String", v: s };
      return CIN_DONUS;
    }
    const f = this.program.fonksiyonlar.get(e.ad);
    if (f) {
      const args: (Deger | Hucre)[] = [];
      for (let i = 0; i < e.argumanlar.length; i++) {
        const a = e.argumanlar[i], p = f.parametreler[i];
        if (p && (p.referans || p.dizi)) args.push(a.t === "ad" ? this.hucre(a, k, p.referans) : yield* this.yer(a, k));
        else args.push(yield* this.ifade(a, k));
      }
      return yield* this.cagir(f, args, e.satir);
    }
    const a: Deger[] = [];
    for (const x of e.argumanlar) a.push(yield* this.ifade(x, k));
    const n = (i: number, ne = "değer") => this.sayiAl(a[i], e.argumanlar[i]?.satir ?? e.satir, ne);
    const kart = this.kart, s = e.satir;
    if (this.konsol) switch (e.ad) {
      case "setprecision": return { t: "nesne", v: setprecision(Math.max(0, Math.trunc(n(0, "basamak sayısı")))) };
      case "to_string": return { t: "String", v: toStringYazisi(a[0]) };
      case "abs": case "min": case "max": case "pow": case "sqrt": case "sin": case "cos": case "tan": case "floor": case "ceil": break;
      case "round": return sayi("float", Math.sign(n(0)) * Math.round(Math.abs(n(0))));
      default: this.hataVer(`${e.ad}() C++ Atölyesi'nde yok.`, s);
    }
    switch (e.ad) {
      case "pinMode": {
        const p = this.pin(a[0], s), m = n(1, "mod");
        if (![0, 1, 2].includes(m)) this.hataVer("pinMode'un ikinci değeri INPUT, OUTPUT ya da INPUT_PULLUP olmalı.", s);
        this.pinModlari.set(p, m); kart.pinMode(p, m); this.zaman += 4; return BOS;
      }
      case "digitalWrite": {
        const p = this.pin(a[0], s), v = n(1);
        if (!this.pinModlari.has(p)) this.birKezUyar(`dw${p}`, `${p}. pin için pinMode(${p}, OUTPUT) yazılmamış: LED çok sönük yanar.`, s);
        kart.digitalWrite(p, v ? 1 : 0); this.zaman += 4; return BOS;
      }
      case "digitalRead": this.zaman += 4; return { t: "int", v: kart.digitalRead(this.pin(a[0], s)) ? 1 : 0 };
      case "analogWrite": {
        const p = this.pin(a[0], s), v = Math.max(0, Math.min(255, Math.trunc(n(1))));
        if (!PWM_PINLERI.has(p)) this.birKezUyar(`aw${p}`, `${p}. pin PWM değil (kartta ~ işareti yok): analogWrite yalnız açar ya da kapatır. PWM pinleri: 3, 5, 6, 9, 10, 11.`, s);
        if (n(1) > 255 || n(1) < 0) this.birKezUyar(`awa${p}`, "analogWrite değeri 0 ile 255 arasında olmalı.", s);
        kart.analogWrite(p, v); this.zaman += 4; return BOS;
      }
      case "analogRead": {
        const p = this.pin(a[0], s, true);
        if (p < 14) this.hataVer(`analogRead yalnız A0–A5 pinlerinde çalışır; ${p} bir dijital pin.`, s);
        this.zaman += 112; return { t: "int", v: Math.max(0, Math.min(1023, Math.round(kart.analogRead(p)))) };
      }
      case "millis": return { t: "ulong", v: Math.floor(this.zaman / 1000) >>> 0 };
      case "micros": return { t: "ulong", v: Math.floor(this.zaman) >>> 0 };
      case "delay": case "delayMicroseconds": {
        const v = n(0, "bekleme süresi");
        if (v < 0) this.hataVer("Bekleme süresi eksi olamaz.", s);
        this.uyanma = this.zaman + (e.ad === "delay" ? v * 1000 : v);
        yield;
        return BOS;
      }
      case "pulseIn": {
        const p = this.pin(a[0], s), v = n(1) ? 1 : 0, za = a.length > 2 ? Math.max(1, n(2, "zaman aşımı")) : 1000000;
        const sure = kart.pulseIn ? kart.pulseIn(p, v, za) : 0;
        /* gerçek kart darbe bitene ya da zaman aşımına kadar bekler */
        this.uyanma = this.zaman + (sure > 0 ? sure + 30 : za);
        yield;
        return { t: "ulong", v: Math.round(sure) };
      }
      case "map": {
        const [x, i1, i2, o1, o2] = [0, 1, 2, 3, 4].map((i) => n(i));
        if (i1 === i2) this.hataVer("map'te giriş aralığının iki ucu aynı olamaz.", s);
        return sayi("long", Math.trunc(((x - i1) * (o2 - o1)) / (i2 - i1) + o1));
      }
      case "constrain": { const t = a.every((x) => x.t !== "float") ? "long" : "float"; return sayi(t, Math.min(Math.max(n(0), n(1)), n(2))); }
      case "random": {
        this.rastgele = (this.rastgele * 1103515245 + 12345) >>> 0;
        const r = this.rastgele / 4294967296;
        const [alt, ust] = a.length === 2 ? [n(0), n(1)] : [0, n(0)];
        return sayi("long", ust <= alt ? alt : Math.floor(alt + r * (ust - alt)));
      }
      case "randomSeed": this.rastgele = (n(0) >>> 0) || 1; return BOS;
      case "abs": return sayi(a[0].t === "float" ? "float" : "long", Math.abs(n(0)));
      case "min": return sayi(ortakTur(a[0].t, a[1].t), Math.min(n(0), n(1)));
      case "max": return sayi(ortakTur(a[0].t, a[1].t), Math.max(n(0), n(1)));
      case "pow": return sayi("float", n(0) ** n(1));
      case "sqrt": return sayi("float", Math.sqrt(n(0)));
      case "sq": return sayi(a[0].t === "float" ? "float" : "long", n(0) * n(0));
      case "sin": return sayi("float", Math.sin(n(0)));
      case "cos": return sayi("float", Math.cos(n(0)));
      case "tan": return sayi("float", Math.tan(n(0)));
      case "floor": return sayi("float", Math.floor(n(0)));
      case "ceil": return sayi("float", Math.ceil(n(0)));
      case "round": return sayi("long", Math.round(n(0)));
      case "isDigit": return { t: "bool", v: n(0) >= 48 && n(0) <= 57 ? 1 : 0 };
      case "tone": kart.tone(this.pin(a[0], s), n(1, "frekans"), a.length > 2 ? n(2, "süre") : undefined); return BOS;
      case "noTone": kart.noTone(this.pin(a[0], s)); return BOS;
      case "String": {
        if (!a.length) return { t: "String", v: "" };
        const bicim = a.length > 1 ? n(1, "biçim") : undefined;
        return { t: "String", v: yaziya(a[0], bicim) };
      }
    }
    this.hataVer(`${e.ad}() diye bir fonksiyon yok.`, s);
  }

  private *metot(e: Ifade & { t: "metot" }, k: Kapsam): Gen<Deger> {
    const s = e.satir;
    const a: Deger[] = [];
    for (const x of e.argumanlar) a.push(yield* this.ifade(x, k));
    if (e.nesne.t === "ad" && e.nesne.ad === "Serial" && !k.bul("Serial")) {
      switch (e.ad) {
        case "begin": this.kart.seriBaslat(this.sayiAl(a[0], s, "baud")); return BOS;
        case "print": case "println": {
          const bicim = a.length > 1 ? this.sayiAl(a[1], s, "biçim") : undefined;
          const yazi = (a.length ? yaziya(a[0], bicim) : "") + (e.ad === "println" ? "\n" : "");
          this.kart.seriYaz(yazi);
          return { t: "uint", v: yazi.length };
        }
        case "write": { const v = a[0]; const yazi = v.t === "String" || v.t === "metin" ? v.v : String.fromCharCode(this.sayiAl(v, s, "karakter") & 0xff); this.kart.seriYaz(yazi); return { t: "uint", v: yazi.length }; }
        case "available": return { t: "int", v: 0 };
        case "read": return { t: "int", v: -1 };
        case "flush": case "end": return BOS;
      }
      this.hataVer(`Serial.${e.ad}() oyunda desteklenmiyor.`, s);
    }
    const n = yield* this.ifade(e.nesne, k);
    if (n.t === "nesne") {
      const r = n.v.metot(e.ad, a, s);
      this.zaman += 20;
      return r ?? BOS;
    }
    if (n.t === "String" || n.t === "metin") {
      const v = n.v, sy = (i: number) => this.sayiAl(a[i], s, "değer"), my = (i: number) => (a[i].t === "String" || a[i].t === "metin" ? String(a[i].v) : yaziya(a[i]));
      switch (e.ad) {
        case "length": case "size": return { t: "uint", v: v.length };
        case "toInt": { const m = v.trim().match(/^[-+]?\d+/); return { t: "long", v: m ? sar("long", Number(m[0])) : 0 }; }
        case "toFloat": { const m = v.trim().match(/^[-+]?\d*\.?\d+/); return { t: "float", v: m ? Number(m[0]) : 0 }; }
        case "charAt": return { t: "char", v: v.charCodeAt(sy(0)) || 0 };
        case "substring": return { t: "String", v: v.substring(sy(0), a.length > 1 ? sy(1) : undefined) };
        case "indexOf": return { t: "int", v: v.indexOf(my(0), a.length > 1 ? sy(1) : 0) };
        case "equals": return { t: "bool", v: v === my(0) ? 1 : 0 };
        case "startsWith": return { t: "bool", v: v.startsWith(my(0)) ? 1 : 0 };
        case "endsWith": return { t: "bool", v: v.endsWith(my(0)) ? 1 : 0 };
        case "trim": case "toUpperCase": case "toLowerCase": case "concat": {
          const yeni = e.ad === "trim" ? v.trim() : e.ad === "toUpperCase" ? v.toUpperCase() : e.ad === "toLowerCase" ? v.toLowerCase() : v + my(0);
          if (e.nesne.t === "ad") { const h = k.bul(e.nesne.ad); if (h && h.tur === "String") h.v = { t: "String", v: yeni }; }
          return BOS;
        }
      }
      this.hataVer(`String için ${e.ad}() oyunda desteklenmiyor.`, s);
    }
    this.hataVer(`.${e.ad}() yalnız nesnelerde kullanılır.`, s);
  }
}
