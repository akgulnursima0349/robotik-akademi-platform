/* Ayrıştırıcı: simgelerden sözdizim ağacı kurar. Hatalar Arduino IDE'ninki gibi satır numaralı ama Türkçe ve öğretici. */
import type { Degisken, Deyim, Fonksiyon, Ifade, Program, TemelTur, Tur } from "./agac";
import { DerlemeHatasi } from "./hata";
import { sozcukle, type Simge } from "./sozcuk";

const TUR_SOZCUKLERI = new Set(["void", "int", "long", "short", "unsigned", "signed", "float", "double", "bool", "boolean", "byte", "char", "String", "word", "size_t",
  "uint8_t", "int8_t", "uint16_t", "int16_t", "uint32_t", "int32_t", "const", "static", "volatile"]);
const ANAHTARLAR = new Set(["if", "else", "for", "while", "do", "switch", "case", "default", "break", "continue", "return", "true", "false", "sizeof", "class", "struct", "new", "delete", "goto"]);

export interface AyristirmaSecenegi {
  /** eklenen kitaplıkların tanıttığı sınıf adları (DHT, Servo, MeDCMotor…) */
  siniflar: Set<string>;
  /** oyunun bildiği bütün sınıflar ve başlık dosyaları (eksik #include mesajı için) */
  bilinenler?: Map<string, string>;
  /** C++ konsol kipi: using namespace std; ve std:: atlanır, string = String, program int main() ile başlar */
  konsol?: boolean;
}

export function ayristir(kaynak: string, secenek: AyristirmaSecenegi): Program {
  const { simgeler, kitapliklar } = sozcukle(kaynak);
  const p = new Ayristirici(secenek.konsol ? konsolSimgeleri(simgeler) : simgeler, secenek).program(kitapliklar);
  if (secenek.konsol) p.konsol = true;
  return p;
}

/** konsol kipinde: "using namespace std;" ve "std::" atlanır; string türü String olarak okunur */
function konsolSimgeleri(s: Simge[]): Simge[] {
  const cikti: Simge[] = [];
  for (let i = 0; i < s.length; i++) {
    const x = s[i];
    if (x.tur === "ad" && x.yazi === "using" && s[i + 1]?.yazi === "namespace" && s[i + 2]?.yazi === "std" && s[i + 3]?.yazi === ";") { i += 3; continue; }
    if (x.tur === "ad" && x.yazi === "std" && s[i + 1]?.tur === "isaret" && s[i + 1].yazi === "::") { i += 1; continue; }
    cikti.push(x.tur === "ad" && x.yazi === "string" ? { ...x, yazi: "String" } : x);
  }
  return cikti;
}

class Ayristirici {
  private i = 0;
  constructor(private s: Simge[], private secenek: AyristirmaSecenegi) {}

  private get bu(): Simge { return this.s[this.i]; }
  private bak(k = 1): Simge { return this.s[Math.min(this.i + k, this.s.length - 1)]; }
  private onceki(): Simge { return this.s[Math.max(0, this.i - 1)]; }
  private ilerle(): Simge { const x = this.s[this.i]; if (x.tur !== "son") this.i++; return x; }
  private mi(yazi: string): boolean { const b = this.bu; return (b.tur === "isaret" || b.tur === "ad") && b.yazi === yazi; }
  private al(yazi: string): boolean { if (this.mi(yazi)) { this.i++; return true; } return false; }
  private hata(mesaj: string, satir = this.bu.satir): never { throw new DerlemeHatasi(mesaj, satir); }
  private bekle(yazi: string, ne = ""): Simge {
    if (this.mi(yazi)) return this.ilerle();
    const b = this.bu, o = this.onceki();
    if (yazi === ";") this.hata(`${o.satir}. satırın sonunda ; eksik. Arduino'da her komut noktalı virgülle biter.`, o.satir);
    if (yazi === ")") this.hata(`Parantez kapanmamış: ${ne || "burada"} ) bekleniyordu${b.tur === "son" ? "" : `, "${b.yazi}" geldi`}.`, b.tur === "son" ? o.satir : b.satir);
    if (yazi === "}") this.hata(`Süslü parantez kapanmamış: } eksik${ne ? ` (${ne})` : ""}. Her { için bir } olmalı.`, b.tur === "son" ? o.satir : b.satir);
    this.hata(`"${yazi}" bekleniyordu${ne ? ` (${ne})` : ""}${b.tur === "son" ? "" : `, "${b.yazi}" geldi`}.`, b.tur === "son" ? o.satir : b.satir);
  }
  private adAl(ne: string): string {
    const b = this.bu;
    if (b.tur !== "ad" || ANAHTARLAR.has(b.yazi) || TUR_SOZCUKLERI.has(b.yazi)) this.hata(`${ne} bekleniyordu${b.tur === "son" ? "" : `, "${b.yazi}" geldi`}.`);
    this.i++; return b.yazi;
  }

  /** şimdiki simge bir tür başlatıyor mu */
  private turMu(k = 0): boolean {
    const b = this.bak(k);
    return b.tur === "ad" && (TUR_SOZCUKLERI.has(b.yazi) || this.secenek.siniflar.has(b.yazi));
  }
  private tur(): Tur {
    let sabit = false, isaretsiz = false, isaretli = false, uzun = 0, kisa = false, temel: string | null = null;
    while (this.turMu()) {
      const y = this.ilerle().yazi;
      if (y === "const") sabit = true;
      else if (y === "static" || y === "volatile") { /* etkisiz */ }
      else if (y === "unsigned") isaretsiz = true;
      else if (y === "signed") isaretli = true;
      else if (y === "long") uzun++;
      else if (y === "short") kisa = true;
      else { if (temel) this.hata(`Tür iki kez yazılmış: ${temel} ${y}`); temel = y; }
    }
    void isaretli;
    if (temel && this.secenek.siniflar.has(temel)) return { ad: temel, sinif: true, sabit };
    let ad: TemelTur;
    switch (temel) {
      case null: case "int": ad = uzun ? (isaretsiz ? "ulong" : "long") : isaretsiz ? "uint" : "int"; void kisa; break;
      case "word": case "uint16_t": case "size_t": ad = "uint"; break;
      case "int16_t": ad = "int"; break;
      case "int32_t": ad = "long"; break;
      case "uint32_t": ad = "ulong"; break;
      case "byte": case "uint8_t": ad = "byte"; break;
      case "char": ad = isaretsiz ? "byte" : "char"; break;
      case "int8_t": ad = "char"; break;
      case "bool": case "boolean": ad = "bool"; break;
      case "float": case "double": ad = "float"; break;
      case "String": ad = "String"; break;
      case "void": ad = "void"; break;
      default: this.hata(`Bilinmeyen tür: ${temel}`);
    }
    return { ad, sabit };
  }

  program(kitapliklar: string[]): Program {
    const globaller: (Deyim & { t: "tanim" })[] = [];
    const fonksiyonlar = new Map<string, Fonksiyon>();
    while (this.bu.tur !== "son") {
      if (this.al(";")) continue;
      if (!this.turMu()) {
        const b = this.bu;
        if (b.tur === "ad" && this.bak().yazi === "(") this.hata(`"${b.yazi}(…)" fonksiyonların dışında yazılmış. Komutlar ${this.secenek.konsol ? "main()" : "setup() ya da loop()"} içinde, { } arasına yazılır.`);
        if (this.secenek.konsol && b.tur === "ad" && (b.yazi === "cout" || b.yazi === "cin")) this.hata(`${b.yazi} fonksiyonların dışında yazılmış. Komutlar int main() { … } içine yazılır.`);
        if (b.tur === "ad" && !ANAHTARLAR.has(b.yazi) && this.bak().tur === "ad") this.turYok(b.yazi);
        if (b.yazi === "}") this.hata("Fazladan } var: bunu kapatacak bir { yok.");
        this.hata(`Burada bir tanım bekleniyordu (ör. int sayi = 0; ya da ${this.secenek.konsol ? "int main() { … }" : "void setup() { … }"}), "${b.yazi}" geldi.`);
      }
      const satir = this.bu.satir;
      const tur = this.tur();
      const ad = this.adAl("Ad");
      if (this.mi("(") && !tur.sinif) {
        const f = this.fonksiyon(tur, ad, satir);
        if (f) { if (fonksiyonlar.has(ad)) this.hata(`${ad}() iki kez yazılmış. Her fonksiyon bir kez tanımlanır.`, satir); fonksiyonlar.set(ad, f); }
      } else globaller.push(this.tanimDevami(tur, ad, satir));
    }
    return { kitapliklar, globaller, fonksiyonlar };
  }

  private fonksiyon(donus: Tur, ad: string, satir: number): Fonksiyon | null {
    this.bekle("(");
    const parametreler: Fonksiyon["parametreler"] = [];
    if (!this.mi(")")) {
      if (this.mi("void") && this.bak().yazi === ")") this.ilerle();
      else do {
        if (!this.turMu()) this.hata(`Parametrenin türü yazılmalı: örneğin (int pin).`);
        const t = this.tur();
        const referans = this.al("&");
        const pad = this.adAl("Parametre adı");
        let dizi = false;
        if (this.al("[")) { if (!this.mi("]")) this.ifade(); this.bekle("]"); dizi = true; }
        parametreler.push({ ad: pad, tur: t, dizi, referans });
      } while (this.al(","));
    }
    this.bekle(")", `${ad}( … ) parametrelerinin sonunda`);
    if (this.al(";")) return null; /* yalnız bildirim (prototip) */
    if (!this.mi("{")) this.hata(`${ad}() fonksiyonunun gövdesi { ile başlamalı.`);
    const govde = this.blok(`${ad}() fonksiyonunun sonunda`);
    return { ad, donus, parametreler, govde, satir };
  }

  /** "int a = 1, b[3] = {…};" ya da "DHT dht(2, DHT11);" — tür ve ilk ad okunmuşken */
  private tanimDevami(tur: Tur, ilkAd: string, satir: number): Deyim & { t: "tanim" } {
    if (tur.ad === "void") this.hata(`void türünde değişken olmaz: ${ilkAd}. Sayı için int, ondalıklı için float kullan.`);
    const degiskenler: Degisken[] = [];
    let ad = ilkAd;
    for (;;) {
      const d: Degisken = { ad, tur, satir: this.onceki().satir };
      if (tur.sinif && this.al("(")) {
        d.kurucu = [];
        if (!this.mi(")")) do d.kurucu.push(this.ifade()); while (this.al(","));
        this.bekle(")", `${ad}( … ) kurucusunun sonunda`);
      } else if (this.al("[")) {
        d.dizi = this.mi("]") ? "bos" : this.ifade();
        this.bekle("]");
        if (this.mi("[")) this.hata("Çok boyutlu diziler oyunda desteklenmiyor; tek boyutlu dizi kullan.");
      }
      if (this.al("=")) {
        if (this.al("{")) {
          const liste: Ifade[] = [];
          if (!this.mi("}")) do { if (this.mi("}")) break; liste.push(this.ifade()); } while (this.al(","));
          this.bekle("}", "dizi başlangıç listesi");
          d.baslangic = liste;
          if (!d.dizi) this.hata(`${ad} bir dizi değil ama { … } ile başlatılmış. Dizi için ${ad}[] yaz.`);
        } else {
          if (d.dizi && d.dizi !== "bos" && this.bu.tur !== "metin") this.hata(`Dizi { … } ile başlatılır: ${ad}[] = {1, 2, 3}`);
          d.baslangic = this.atamaIfadesi();
        }
      }
      if (d.dizi === "bos" && !Array.isArray(d.baslangic) && !(d.baslangic && (d.baslangic as Ifade).t === "metin")) this.hata(`${ad}[] dizisinin uzunluğu yazılmalı ya da { … } ile başlatılmalı.`);
      if (tur.sabit && d.baslangic === undefined && !tur.sinif) this.hata(`const ${ad} bir değerle başlatılmalı: const int ${ad} = …;`);
      degiskenler.push(d);
      if (!this.al(",")) break;
      ad = this.adAl("Değişken adı");
    }
    this.bekle(";");
    return { t: "tanim", degiskenler, satir };
  }

  private blok(ne = ""): Deyim & { t: "blok" } {
    const satir = this.bekle("{").satir;
    const deyimler: Deyim[] = [];
    while (!this.mi("}")) {
      if (this.bu.tur === "son") this.bekle("}", ne);
      deyimler.push(this.deyim());
    }
    this.ilerle();
    return { t: "blok", deyimler, satir };
  }

  private deyim(): Deyim {
    const b = this.bu, satir = b.satir;
    if (this.mi("{")) return this.blok();
    if (this.al(";")) return { t: "bos", satir };
    if (b.tur === "ad") switch (b.yazi) {
      case "if": {
        this.ilerle(); this.bekle("(", "if'ten sonra"); const kosul = this.ifade(); this.bekle(")", "if koşulunun sonunda");
        this.koselisiz(";", "if (…) satırının sonunda ; olmamalı: koşul hiçbir şeyi kontrol etmez.");
        const evet = this.deyim();
        const hayir = this.al("else") ? this.deyim() : undefined;
        return { t: "eger", kosul, evet, hayir, satir };
      }
      case "else": this.hata("else'ten önce bir if olmalı. if bloğunun } işaretini kontrol et.");
      // eslint-disable-next-line no-fallthrough
      case "while": {
        this.ilerle(); this.bekle("(", "while'dan sonra"); const kosul = this.ifade(); this.bekle(")", "while koşulunun sonunda");
        this.koselisiz(";", "while (…) satırının sonunda ; olmamalı: döngü boş döner ve takılır.");
        return { t: "iken", kosul, govde: this.deyim(), satir };
      }
      case "do": {
        this.ilerle(); const govde = this.deyim();
        if (!this.al("while")) this.hata("do { … } bloğundan sonra while (koşul); gelmeli.");
        this.bekle("("); const kosul = this.ifade(); this.bekle(")"); this.bekle(";");
        return { t: "yap", govde, kosul, satir };
      }
      case "for": {
        this.ilerle(); this.bekle("(", "for'dan sonra");
        let baslangic: Deyim | undefined;
        if (this.turMu()) { const t = this.tur(); baslangic = this.tanimDevami(t, this.adAl("Döngü değişkeni"), satir); }
        else if (!this.al(";")) { baslangic = { t: "ifade", ifade: this.ifade(), satir }; this.bekle(";"); }
        const kosul = this.mi(";") ? undefined : this.ifade(); this.bekle(";", "for koşulundan sonra");
        const adim = this.mi(")") ? undefined : this.ifade(); this.bekle(")", "for (…) parantezinin sonunda");
        this.koselisiz(";", "for (…) satırının sonunda ; olmamalı: döngü boş döner.");
        return { t: "icin", baslangic, kosul, adim, govde: this.deyim(), satir };
      }
      case "switch": {
        this.ilerle(); this.bekle("("); const ifade = this.ifade(); this.bekle(")"); this.bekle("{");
        const durumlar: { deger: Ifade | null; deyimler: Deyim[]; satir: number }[] = [];
        while (!this.al("}")) {
          if (this.bu.tur === "son") this.bekle("}", "switch");
          const ds = this.bu.satir;
          if (this.al("case")) { const deger = this.kosulIfadesi(); this.bekle(":", "case değerinden sonra"); durumlar.push({ deger, deyimler: [], satir: ds }); }
          else if (this.al("default")) { this.bekle(":"); durumlar.push({ deger: null, deyimler: [], satir: ds }); }
          else { if (!durumlar.length) this.hata("switch içinde önce case gelmeli."); durumlar[durumlar.length - 1].deyimler.push(this.deyim()); }
        }
        return { t: "sec", ifade, durumlar, satir };
      }
      case "break": this.ilerle(); this.bekle(";"); return { t: "kir", satir };
      case "continue": this.ilerle(); this.bekle(";"); return { t: "devam", satir };
      case "return": { this.ilerle(); const ifade = this.mi(";") ? undefined : this.ifade(); this.bekle(";"); return { t: "don", ifade, satir }; }
      case "class": case "struct": case "goto": case "new": case "delete": this.hata(`${b.yazi} oyunda desteklenmiyor.`);
    }
    /* fonksiyonun içinde "void loop() {": önceki fonksiyonun } işareti unutulmuş */
    if (this.turMu() && this.bak().tur === "ad" && this.bak(2).yazi === "(" && !this.secenek.siniflar.has(b.yazi) && (this.bak(3).yazi === ")" || this.turMu(3)))
      this.hata(`${this.bak().yazi}() başka bir fonksiyonun içinde kalmış: önceki fonksiyonun sonunda } eksik. Her { için bir } olmalı.`);
    if (this.turMu() && !(this.bak().tur === "isaret" && this.bak().yazi === "(" && !this.secenek.siniflar.has(b.yazi))) {
      const t = this.tur();
      return this.tanimDevami(t, this.adAl("Değişken adı"), satir);
    }
    /* "Int x" gibi büyük harfle yazılmış tür */
    if (b.tur === "ad" && this.bak().tur === "ad" && !ANAHTARLAR.has(b.yazi)) {
      const kucuk = b.yazi.toLowerCase();
      if (TUR_SOZCUKLERI.has(kucuk)) this.hata(`"${b.yazi}" değil "${kucuk}" yazılmalı: Arduino büyük-küçük harfe duyarlıdır.`);
      this.turYok(b.yazi);
    }
    const ifade = this.ifade();
    this.bekle(";");
    return { t: "ifade", ifade, satir };
  }
  private turYok(ad: string): never {
    const baslik = this.secenek.bilinenler?.get(ad);
    if (baslik) this.hata(`${ad} kullanmak için en üste #include <${baslik}> yazmalısın.`);
    const kucuk = ad.toLowerCase();
    if (TUR_SOZCUKLERI.has(kucuk)) this.hata(`"${ad}" değil "${kucuk}" yazılmalı: Arduino büyük-küçük harfe duyarlıdır.`);
    this.hata(`"${ad}" diye bir tür yok. Yazımı kontrol et.`);
  }
  /** "if (x);" gibi yaygın hatayı yakalar */
  private koselisiz(yazi: string, mesaj: string) { if (this.mi(yazi)) this.hata(mesaj); }

  /* ---------- ifadeler ---------- */
  ifade(): Ifade { return this.atamaIfadesi(); }
  private atamaIfadesi(): Ifade {
    const sol = this.kosulIfadesi();
    const b = this.bu;
    if (b.tur === "isaret" && ["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="].includes(b.yazi)) {
      this.ilerle();
      if (sol.t !== "ad" && sol.t !== "indeks" && sol.t !== "uye") this.hata(`= işaretinin solunda bir değişken olmalı.`, b.satir);
      return { t: "atama", op: b.yazi, hedef: sol, deger: this.atamaIfadesi(), satir: b.satir };
    }
    return sol;
  }
  private kosulIfadesi(): Ifade {
    const k = this.ikili(0);
    if (this.mi("?")) {
      const satir = this.ilerle().satir;
      const evet = this.atamaIfadesi(); this.bekle(":", "?: ifadesinde");
      return { t: "kosul", kosul: k, evet, hayir: this.kosulIfadesi(), satir };
    }
    return k;
  }
  private static ONCELIK: string[][] = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
  private ikili(duzey: number): Ifade {
    if (duzey >= Ayristirici.ONCELIK.length) return this.tekli();
    let sol = this.ikili(duzey + 1);
    for (;;) {
      const b = this.bu;
      if (b.tur !== "isaret" || !Ayristirici.ONCELIK[duzey].includes(b.yazi)) break;
      this.ilerle();
      sol = { t: "ikili", op: b.yazi, sol, sag: this.ikili(duzey + 1), satir: b.satir };
    }
    return sol;
  }
  private tekli(): Ifade {
    const b = this.bu;
    if (b.tur === "isaret") {
      if (b.yazi === "++" || b.yazi === "--") { this.ilerle(); return { t: "artir", op: b.yazi, once: true, hedef: this.tekli(), satir: b.satir }; }
      if (["-", "+", "!", "~"].includes(b.yazi)) { this.ilerle(); return { t: "tekli", op: b.yazi, ifade: this.tekli(), satir: b.satir }; }
      if (b.yazi === "&" || b.yazi === "*") this.hata("İşaretçiler (& ve * ile adres) oyunda desteklenmiyor.");
      /* (int) x biçiminde dönüştürme */
      if (b.yazi === "(" && this.turMu(1) && !this.secenek.siniflar.has(this.bak(1).yazi)) {
        const kaydet = this.i; this.ilerle();
        const t = this.tur();
        if (this.al(")")) return { t: "donustur", tur: t.ad as TemelTur, ifade: this.tekli(), satir: b.satir };
        this.i = kaydet;
      }
    }
    if (b.tur === "ad" && b.yazi === "sizeof") {
      this.ilerle(); this.bekle("(");
      if (this.turMu()) { const t = this.tur(); this.bekle(")"); return { t: "boyut", ifade: { t: "metin", deger: t.ad, satir: b.satir }, satir: b.satir }; }
      const e = this.ifade(); this.bekle(")"); return { t: "boyut", ifade: e, satir: b.satir };
    }
    return this.sonek(this.birincil());
  }
  private sonek(e: Ifade): Ifade {
    for (;;) {
      const b = this.bu;
      if (this.al("[")) { const indeks = this.ifade(); this.bekle("]"); e = { t: "indeks", dizi: e, indeks, satir: b.satir }; }
      else if (this.al(".")) {
        const ad = this.adAl("Üye adı");
        if (this.al("(")) { const argumanlar = this.argumanlar(ad); e = { t: "metot", nesne: e, ad, argumanlar, satir: b.satir }; }
        else e = { t: "uye", nesne: e, ad, satir: b.satir };
      }
      else if (b.tur === "isaret" && (b.yazi === "++" || b.yazi === "--")) { this.ilerle(); e = { t: "artir", op: b.yazi, once: false, hedef: e, satir: b.satir }; }
      else return e;
    }
  }
  private argumanlar(ad: string): Ifade[] {
    const a: Ifade[] = [];
    if (!this.mi(")")) do a.push(this.atamaIfadesi()); while (this.al(","));
    this.bekle(")", `${ad}( … ) çağrısının sonunda`);
    return a;
  }
  private birincil(): Ifade {
    const b = this.bu;
    if (b.tur === "sayi") {
      this.ilerle();
      const v = b.sayi!;
      let tur: TemelTur = b.ondalik ? "float" : b.sonek === "UL" ? "ulong" : b.sonek === "L" ? (v > 2147483647 ? "ulong" : "long") : b.sonek === "U" ? (v > 65535 ? "ulong" : "uint") : v > 32767 ? (v > 2147483647 ? "ulong" : "long") : "int";
      if (b.ondalik) tur = "float";
      return { t: "sayi", deger: v, tur, satir: b.satir };
    }
    if (b.tur === "metin") {
      this.ilerle();
      let deger = b.yazi;
      while (this.bu.tur === "metin") deger += this.ilerle().yazi; /* yan yana metinler birleşir */
      return { t: "metin", deger, satir: b.satir };
    }
    if (b.tur === "karakter") { this.ilerle(); return { t: "karakter", deger: b.yazi.charCodeAt(0), satir: b.satir }; }
    if (this.al("(")) { const e = this.ifade(); this.bekle(")", "ifadenin sonunda"); return e; }
    if (b.tur === "ad") {
      if (b.yazi === "true" || b.yazi === "false") { this.ilerle(); return { t: "sayi", deger: b.yazi === "true" ? 1 : 0, tur: "bool", satir: b.satir }; }
      /* int(x), float(x), String(x) biçiminde dönüştürme */
      if (TUR_SOZCUKLERI.has(b.yazi) && this.bak().yazi === "(") {
        const t = this.tur(); this.bekle("(");
        const argumanlar = this.argumanlar(String(t.ad));
        if (t.ad === "String") return { t: "cagri", ad: "String", argumanlar, satir: b.satir };
        if (argumanlar.length !== 1) this.hata(`${t.ad}(…) tek bir değer alır.`);
        return { t: "donustur", tur: t.ad as TemelTur, ifade: argumanlar[0], satir: b.satir };
      }
      if (ANAHTARLAR.has(b.yazi) || TUR_SOZCUKLERI.has(b.yazi)) this.hata(`"${b.yazi}" burada kullanılamaz.`);
      this.ilerle();
      if (this.al("(")) return { t: "cagri", ad: b.yazi, argumanlar: this.argumanlar(b.yazi), satir: b.satir };
      return { t: "ad", ad: b.yazi, satir: b.satir };
    }
    if (b.tur === "son") this.hata("Kod yarım kalmış: bir değer bekleniyordu.", this.onceki().satir);
    if (b.yazi === ")") this.hata(`Fazladan ) var ya da parantezin içi boş.`);
    if (b.yazi === "}") this.hata(`Burada bir değer bekleniyordu, } geldi. Önceki satırda eksik bir şey olabilir.`);
    this.hata(`"${b.yazi}" burada beklenmiyordu.`);
  }
}
