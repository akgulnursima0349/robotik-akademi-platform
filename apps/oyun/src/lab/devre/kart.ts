/* Sanal Arduino Uno: yorumlayıcının pin komutlarını devreye uygular, girişleri devreden okur.
   DHT11 kitaplığı, sensör doğru bağlıysa ortamdan okur; değilse Adafruit kitaplığı gibi "nan" döner. */
import type { Kart } from "../arduino/yorumlayici";
import { yaziya, type Deger, type KitaplikNesnesi } from "../arduino/deger";
import { devreCoz, kisaDevreKablolari, type Devre, type DevreSonucu, type PinSurusu } from "./devre";
import { engelUzakligi, type Ortam } from "./parcalar";
import { pinAdi, type PinAdi } from "./tahta";

/** koruma kipinin uyarıları: gerçekte ne olacağını söyler, benzetimde hiçbir şey yanmaz */
export const KORUMA_UYARILARI = {
  led: "Dur! Bu LED gerçekte zarar görürdü: direnç olmadan çok akım geçiyor. Araya 220 Ω direnç koy.",
  kisa: (p: string) => `Dur! Bu bağlantı gerçekte kartı ısıtırdı: ${p === "5V" ? "5V" : `${p}. pin`} doğrudan GND'ye gidiyor. Kabloyu çıkar.`
};

export interface SeriSatir { t: number; metin: string }
export interface KartUyarisi { mesaj: string; satir: number; t: number }

export class SanalKart implements Kart {
  /** yorumlayıcının sanal zamanı (mikrosaniye); dışarıdan bağlanır */
  zaman: () => number = () => 0;
  readonly surus = new Map<PinAdi, PinSurusu>();
  readonly yananLedler = new Set<string>();
  /** seri ekranda gösterilen metin */
  seri = "";
  programBaud = 0;
  /** seri ekranın ayarlı baud hızı */
  ekranBaud = 9600;
  readonly uyarilar: KartUyarisi[] = [];
  /** çalan ses: pin ve frekans (yoksa null) */
  ses: { pin: number; frekans: number; bitis: number | null } | null = null;
  private sonuc: DevreSonucu | null = null;
  private kirli = true;
  private havaUyarisi = new Set<number>();
  private kisaUyarisi = false;
  private rastgele = 7;
  /** koruma kipi (Düzey I dersleri): dirençsiz LED yanmaz, sönük kalır ve uyarı yumuşak dille verilir; direnç eklenince aynı LED çalışır */
  koruma = false;
  /** koruma kipinde şu an çok akım geçtiği için sönük tutulan LED'ler */
  readonly korunanLedler = new Set<string>();
  /** devre ya da ortam değişince çağrılır (masayı yeniden çizmek için) */
  degisti: () => void = () => {};

  constructor(public devre: Devre, public ortam: Ortam) {}

  /** Devre, ortam ya da pinler değişti: bir sonraki okumada yeniden çözülür. */
  bozul() { this.kirli = true; this.degisti(); }
  /** son çözüm (gerekirse yeniden çözer) */
  get durum(): DevreSonucu {
    if (this.kirli || !this.sonuc) {
      this.sonuc = devreCoz(this.devre, this.surus, this.ortam, this.yananLedler);
      this.kirli = false;
      this.korunanLedler.clear();
      if (this.koruma) for (const [id, l] of this.sonuc.ledler) if (l.yandi) {
        this.korunanLedler.add(id);
        this.sonuc.ledler.set(id, { ...l, parlaklik: 0 });
        this.uyariBirKez("koruma-led", KORUMA_UYARILARI.led);
      }
      for (const [id, l] of this.sonuc.ledler) if (l.yandi && !this.yananLedler.has(id) && !this.koruma) {
        this.yananLedler.add(id);
        this.uyari("LED yandı! Dirençsiz bağlanan LED'den çok akım geçti. Yeni bir LED tak ve araya 220 Ω direnç koy.", 0);
        this.sonuc = devreCoz(this.devre, this.surus, this.ortam, this.yananLedler);
      }
      if (this.sonuc.kisaDevre.length && !this.kisaUyarisi) {
        this.kisaUyarisi = true;
        const p = this.sonuc.kisaDevre[0];
        const kablolar = kisaDevreKablolari(this.devre, this.surus, this.ortam, this.yananLedler, p);
        const ne = kablolar.length > 1 ? "masada kırmızı yanıp sönen kablolardan birini çıkar" : kablolar.length ? "masada kırmızı yanıp sönen kabloyu çıkar" : "pinden GND'ye giden yolu bul ve o kabloyu çıkar";
        if (this.koruma) this.uyari(KORUMA_UYARILARI.kisa(p), 0);
        else this.uyari(`Kısa devre: ${p === "5V" ? "5V" : `${p}. pin`} doğrudan GND'ye bağlanmış gibi çok akım çekiyor. Kartı korumak için ${ne}.`, 0);
      }
      if (this.sonuc.kisaDevre.length) this.sonuc.kisaKablolar = [...new Set(this.sonuc.kisaDevre.flatMap((p) => kisaDevreKablolari(this.devre, this.surus, this.ortam, this.yananLedler, p)))];
      if (!this.sonuc.kisaDevre.length) this.kisaUyarisi = false;
    }
    return this.sonuc;
  }
  /** program yeniden başlarken: pinler girişe döner, yanık LED'ler kalır */
  sifirla() {
    this.surus.clear(); this.seri = ""; this.programBaud = 0; this.uyarilar.length = 0; this.ses = null;
    this.havaUyarisi.clear(); this.kisaUyarisi = false; this.servoHedef.clear(); this.tetikler.clear(); this.lcd = null; this.irPin = null; this.irKuyruk.length = 0; this.bozul();
  }

  /* ---------- Kart arayüzü ---------- */
  pinMode(pin: number, mod: number) {
    const ad = pinAdi(pin);
    if (mod === 1) this.surus.set(ad, { mod: "cikis", v: 0 });
    else this.surus.set(ad, { mod: mod === 2 ? "pullup" : "giris" });
    this.bozul();
  }
  digitalWrite(pin: number, deger: number) {
    const ad = pinAdi(pin), s = this.surus.get(ad);
    /* mesafe sensörünün Trig'ine verilen darbe: yükselen kenar ve en az 8 µs sonra düşen kenar */
    const onceki = s?.mod === "cikis" && s.v > 2.5;
    if (!onceki && deger) this.tetikler.set(pin, { yukselis: this.zaman(), darbe: null });
    else if (onceki && !deger) { const t = this.tetikler.get(pin); if (t && t.darbe === null) t.darbe = this.zaman() - t.yukselis >= 8 ? this.zaman() : -1; }
    /* pinMode(OUTPUT) yazılmadan digitalWrite(HIGH): gerçek kartta iç pull-up açılır, LED çok sönük yanar */
    if (!s || s.mod !== "cikis") this.surus.set(ad, deger ? { mod: "pullup" } : { mod: "giris" });
    else this.surus.set(ad, { mod: "cikis", v: deger ? 5 : 0 });
    this.bozul();
  }
  private cikisOkumaUyarisi = new Set<number>();
  digitalRead(pin: number): number {
    const ad = pinAdi(pin), s = this.surus.get(ad);
    if (s?.mod === "cikis") {
      /* çıkış yapılmış pin okununca kartın kendi yazdığı değer döner: buton hiç okunmaz */
      if (!this.cikisOkumaUyarisi.has(pin)) { this.cikisOkumaUyarisi.add(pin); this.uyari(`${ad}. pini ÇIKIŞ (OUTPUT) yaptın ama okuyorsun: kart butonu değil kendi yazdığı değeri okur. Buton için bu pinin modunu "GİRİŞ (iç direnç)" (INPUT_PULLUP) yap.`, 0); }
      return s.v > 2.5 ? 1 : 0;
    }
    const d = this.durum;
    if (d.havada(ad)) {
      if (!this.havaUyarisi.has(pin)) { this.havaUyarisi.add(pin); this.uyari(`${ad}. pin havada: hiçbir yere bağlı değilken rastgele okunur. Butonla birlikte 10 kΩ direnç kullan ya da INPUT_PULLUP yaz.`, 0); }
      this.rastgele = (this.rastgele * 1103515245 + 12345) >>> 0;
      return this.rastgele >>> 31;
    }
    const v = d.gerilim(ad);
    return v >= 3 ? 1 : v <= 1.5 ? 0 : (v > 2.25 ? 1 : 0);
  }
  analogWrite(pin: number, deger: number) {
    const ad = pinAdi(pin);
    const pwm = [3, 5, 6, 9, 10, 11].includes(pin);
    const d = Math.max(0, Math.min(255, deger));
    /* PWM pininde 0 ile 255 arası görev oranı; PWM olmayan pinde analogWrite yalnız açar ya da kapatır */
    if (pwm && d > 0 && d < 255) this.surus.set(ad, { mod: "cikis", v: (d / 255) * 5, pwm: d / 255 });
    else this.surus.set(ad, { mod: "cikis", v: (pwm ? d >= 255 : d >= 128) ? 5 : 0 });
    this.bozul();
  }
  analogRead(pin: number): number {
    const ad = pinAdi(pin), d = this.durum;
    if (d.havada(ad)) { this.rastgele = (this.rastgele * 1103515245 + 12345) >>> 0; return 300 + (this.rastgele >>> 24); }
    return (Math.max(0, Math.min(5, d.gerilim(ad))) / 5) * 1023;
  }
  tone(pin: number, frekans: number, sureMs?: number) { this.ses = { pin, frekans, bitis: sureMs ? this.zaman() + sureMs * 1000 : null }; this.surus.set(pinAdi(pin), { mod: "cikis", v: 2.5 }); this.bozul(); }
  noTone(pin: number) { if (this.ses?.pin === pin) this.ses = null; this.surus.set(pinAdi(pin), { mod: "cikis", v: 0 }); this.bozul(); }
  seriBaslat(baud: number) { this.programBaud = baud; }
  seriYaz(metin: string) {
    if (!this.programBaud) { this.uyariBirKez("seri", "Serial.begin(9600) yazılmadan seri ekrana yazılmaz: setup() içine Serial.begin(9600); ekle."); return; }
    this.seri += this.programBaud === this.ekranBaud ? metin : bozukYazi(metin);
    if (this.seri.length > 20000) this.seri = this.seri.slice(-15000);
  }
  /** çalan bir buzzer var mı: tone verilen pin bir buzzer'ın + bacağına, − bacağı GND'ye bağlı */
  buzzerCaliyor(): { frekans: number } | null {
    if (!this.ses) return null;
    if (this.ses.bitis !== null && this.zaman() > this.ses.bitis) { this.ses = null; return null; }
    const d = this.durum, b = d.baglantilar, pin = b.dugum(`pin:${pinAdi(this.ses.pin)}`);
    const var_ = this.devre.parcalar.some((p) => p.tur === "buzzer" && b.bacaklar.get(p.id)?.[0] === pin && b.bacaklar.get(p.id)?.[1] === "pin:GND");
    return var_ ? { frekans: this.ses.frekans } : null;
  }
  /* ---------- HC-SR04 mesafe sensörü ---------- */
  /** dijital pinlere verilen son darbe: yükseliş ve düşüş anı (µs); darbe çok kısaysa -1 */
  private tetikler = new Map<number, { yukselis: number; darbe: number | null }>();
  /** Echo bacağı bu pine bağlı, doğru beslenen mesafe sensörü ve onun Trig'inin bağlı olduğu pin */
  private mesafeSensoru(pin: number): { trig: number | null; uzaklik: number } | null {
    const d = this.durum, b = d.baglantilar, echo = b.dugum(`pin:${pinAdi(pin)}`);
    for (const x of this.devre.parcalar) {
      if (x.tur !== "hcsr04") continue;
      const n = b.bacaklar.get(x.id);
      if (!n || n[2] !== echo) continue;
      if (n[3] !== "pin:GND" || (d.cozum.v.get(n[0]!) ?? 0) < 4) return null;
      let trig: number | null = null;
      for (let p = 0; p <= 19; p++) if (n[1] && b.dugum(`pin:${pinAdi(p)}`) === n[1]) { trig = p; break; }
      return { trig, uzaklik: engelUzakligi(x.ayar) };
    }
    return null;
  }
  pulseIn(pin: number, deger: number, zamanAsimiUs: number): number {
    const m = this.mesafeSensoru(pin);
    if (!m) { this.uyariBirKez("echo", `pulseIn(${pin}) darbe bulamadı: ${pin}. pine bir mesafe sensörünün Echo bacağı bağlı mı? Sensörün VCC'si 5V'a, GND'si GND'ye bağlı olmalı.`); return 0; }
    if (deger !== 1) return 0;
    const t = m.trig === null ? undefined : this.tetikler.get(m.trig);
    if (m.trig === null || !t || t.darbe === null || this.zaman() - (t.darbe < 0 ? t.yukselis : t.darbe) > 60000) {
      this.uyariBirKez("trig", "Sensör ölçmedi: önce Trig pinine 10 mikrosaniyelik bir darbe gönder (digitalWrite HIGH, delayMicroseconds(10), digitalWrite LOW), sonra pulseIn ile Echo'yu oku.");
      return 0;
    }
    if (t.darbe < 0) { this.uyariBirKez("kisa", "Trig darbesi çok kısa: HIGH ile LOW arasına delayMicroseconds(10) yaz."); this.tetikler.delete(m.trig); return 0; }
    this.tetikler.delete(m.trig);
    /* ses havada ~343 m/s: 1 cm'yi gidip gelmesi ~58 µs */
    const us = (m.uzaklik * 2) / 0.0343;
    return us > zamanAsimiUs ? 0 : us;
  }

  /* ---------- LCD (I2C) ---------- */
  lcd: { adres: number; satirlar: string[]; imlec: [number, number]; isik: boolean; acik: boolean; hazir: boolean } | null = null;
  /** masadaki LCD'nin gösterdiği: bağlantısı doğru değilse ekran sönük ve boş (null: LCD yok) */
  lcdGoruntu(): { satirlar: string[]; isik: boolean; bagli: boolean } | null {
    const p = this.devre.parcalar.find((x) => x.tur === "lcd");
    if (!p) return null;
    const d = this.durum, b = d.baglantilar, n = b.bacaklar.get(p.id);
    const beslenen = !!n && n[0] === "pin:GND" && (d.cozum.v.get(n[1] ?? "") ?? 0) > 4;
    const i2c = !!n && n[2] === b.dugum("pin:A4") && n[3] === b.dugum("pin:A5");
    const l = this.lcd;
    if (!beslenen) return { satirlar: ["", ""], isik: false, bagli: false };
    if (!i2c || !l || !l.hazir || l.adres !== 0x27) return { satirlar: ["", ""], isik: true, bagli: i2c };
    return { satirlar: l.acik ? l.satirlar.map((x) => x) : ["", ""], isik: l.isik, bagli: true };
  }
  private lcdNesnesi(argumanlar: number[]): KitaplikNesnesi {
    const [adres, sutun, satir] = argumanlar;
    if (adres !== 0x27) this.uyariBirKez("lcd-adres", `LCD'nin I2C adresi 0x27; ${adres === 0x3f ? "0x3F" : `0x${adres.toString(16).toUpperCase()}`} yazınca ekran cevap vermez.`);
    const l = { adres, satirlar: Array.from({ length: Math.max(1, satir || 2) }, () => " ".repeat(16)), imlec: [0, 0] as [number, number], isik: true, acik: true, hazir: false };
    this.lcd = l;
    void sutun;
    return {
      sinif: "LiquidCrystal_I2C",
      metot: (ad: string, a: Deger[]): Deger | void => {
        const sayi = (i: number) => Number((a[i] as { v: unknown } | undefined)?.v ?? 0);
        switch (ad) {
          case "init": case "begin": l.hazir = true; l.isik = true; return;
          case "backlight": l.isik = true; return;
          case "noBacklight": l.isik = false; return;
          case "display": l.acik = true; return;
          case "noDisplay": l.acik = false; return;
          case "clear": l.satirlar = l.satirlar.map(() => " ".repeat(16)); l.imlec = [0, 0]; return;
          case "home": l.imlec = [0, 0]; return;
          case "setCursor": {
            const x = sayi(0), y = sayi(1);
            if (y < 0 || y >= l.satirlar.length || x < 0 || x > 15) this.uyariBirKez("lcd-imlec", `setCursor(${x}, ${y}): bu LCD'de sütunlar 0–15, satırlar 0–${l.satirlar.length - 1}.`);
            l.imlec = [Math.max(0, Math.min(39, x)), Math.max(0, Math.min(l.satirlar.length - 1, y))]; return;
          }
          case "print": {
            if (!l.hazir) this.uyariBirKez("lcd-init", "LCD'ye yazmadan önce setup() içinde lcd.init(); (ya da lcd.begin();) yaz.");
            let yazi = yaziya(a[0], a.length > 1 ? sayi(1) : undefined);
            if (/[^\x20-\x7e]/.test(yazi)) {
              this.uyariBirKez("lcd-tr", "LCD'nin karakter tablosunda ş, ğ, ı, ö, ü, ç yok: yerlerinde garip işaretler çıkar. Türkçe harfler yerine s, g, i, o, u, c yaz.");
              yazi = [...yazi].map((c) => (/[\x20-\x7e]/.test(c) ? c : "ｱ" + "ﾐ")).join("");
            }
            const [x, y] = l.imlec;
            let sat = l.satirlar[y].padEnd(40, " ");
            sat = sat.slice(0, x) + yazi + sat.slice(x + yazi.length);
            l.satirlar[y] = sat.slice(0, 40);
            if (x + yazi.length > 16) this.uyariBirKez("lcd-tasma", "Yazı 16 karakteri geçti: ekranın dışında kalan kısmı görünmez.");
            l.imlec = [x + yazi.length, y];
            return { t: "int", v: yazi.length };
          }
          default: return;
        }
      }
    };
  }

  /* ---------- kızılötesi alıcı ---------- */
  /** kumandadan gelen ve henüz okunmamış tuşlar (NEC komutları) */
  readonly irKuyruk: number[] = [];
  private irPin: number | null = null;
  /** kumandada bir tuşa basıldı */
  irGonder(komut: number) { this.irKuyruk.push(komut); if (this.irKuyruk.length > 8) this.irKuyruk.shift(); }
  /** alıcının OUT bacağı begin'de verilen pine, GND'si GND'ye, VCC'si 5V'a bağlı mı */
  private irBagli(): boolean {
    if (this.irPin === null) return false;
    const d = this.durum, b = d.baglantilar, pin = b.dugum(`pin:${pinAdi(this.irPin)}`);
    return this.devre.parcalar.some((x) => { if (x.tur !== "ir") return false; const n = b.bacaklar.get(x.id)!; return n[0] === pin && n[1] === "pin:GND" && (d.cozum.v.get(n[2] ?? "") ?? 0) > 4; });
  }
  private irNesnesi(): KitaplikNesnesi {
    let komut = 0;
    const veri: KitaplikNesnesi = { sinif: "IRData", metot: () => undefined, uye: (ad) => ({ t: "int", v: ad === "command" ? komut : ad === "address" ? 0 : ad === "protocol" ? 8 : 0 }) };
    return {
      sinif: "IRrecv",
      metot: (ad: string, a: Deger[]): Deger | void => {
        if (ad === "begin") { this.irPin = Number((a[0] as { v: unknown } | undefined)?.v ?? 0); return; }
        if (ad === "decode" || ad === "available") {
          if (this.irPin === null) { this.uyariBirKez("ir-begin", "Alıcıyı kullanmadan önce setup() içinde IrReceiver.begin(11); gibi pinini söyle."); return { t: "bool", v: 0 } as Deger; }
          if (!this.irBagli()) { if (this.irKuyruk.length) this.uyariBirKez("ir-bag", "Kumandanın sinyali alıcıya ulaşmıyor: alıcının OUT bacağı begin'deki pine, GND'si GND'ye, VCC'si 5V'a bağlı mı?"); this.irKuyruk.length = 0; return { t: "bool", v: 0 } as Deger; }
          if (!this.irKuyruk.length) return { t: "bool", v: 0 } as Deger;
          if (ad === "decode") komut = this.irKuyruk.shift()!;
          return { t: "bool", v: 1 } as Deger;
        }
        return;
      },
      uye: (ad) => (ad === "decodedIRData" ? { t: "nesne", v: veri } : { t: "int", v: 0 })
    };
  }

  /* ---------- servo ---------- */
  /** Servo kitaplığının sürdüğü pinler: istenen açı (write) */
  readonly servoHedef = new Map<number, number>();
  /** masadaki servoların kolunun gerçek açısı: istenen açıya saniyede ~600° döner (SG90: 0,1 sn/60°) */
  private servoKol = new Map<string, { aci: number; t: number }>();
  /** servonun sinyal bacağı hangi Servo pinine bağlı, 5V ve GND bağlı mı; bağlı değilse null */
  private servoPini(id: string): number | null {
    const d = this.durum, b = d.baglantilar, n = b.bacaklar.get(id);
    if (!n || n.some((x) => x === null)) return null;
    if (n[2] !== "pin:GND" || (d.cozum.v.get(n[1]!) ?? 0) < 4) return null;
    for (const pin of this.servoHedef.keys()) if (b.dugum(`pin:${pinAdi(pin)}`) === n[0]) return pin;
    return null;
  }
  /** masadaki her servonun kol açısı (derece, 0–180) */
  servolar(): Map<string, number> {
    const m = new Map<string, number>(), simdi = this.zaman();
    for (const p of this.devre.parcalar) {
      if (p.tur !== "servo") continue;
      const k = this.servoKol.get(p.id) ?? { aci: 90, t: simdi };
      const pin = this.servoPini(p.id);
      if (pin !== null) {
        const hedef = this.servoHedef.get(pin)!, adim = Math.max(0, simdi - k.t) * 0.0006;
        k.aci = Math.abs(hedef - k.aci) <= adim ? hedef : k.aci + Math.sign(hedef - k.aci) * adim;
      }
      k.t = simdi;
      this.servoKol.set(p.id, k);
      m.set(p.id, k.aci);
    }
    return m;
  }

  nesne(sinif: string, argumanlar: number[], satir: number): KitaplikNesnesi {
    if (sinif === "Servo") {
      let pin: number | null = null, son = 90;
      const sinirli = (a: number) => {
        if (a < 0 || a > 180) this.uyariBirKez(`servo-aci`, `Servo 0 ile 180 derece arasında döner; ${Math.round(a)} yazınca ${a < 0 ? 0 : 180} dereceye gider.`);
        return Math.max(0, Math.min(180, a));
      };
      return {
        sinif,
        metot: (ad: string, a: Deger[]): Deger | void => {
          const sayi = (i: number) => Number((a[i] as { v: unknown } | undefined)?.v ?? 0);
          if (ad === "attach") { pin = sayi(0); this.surus.set(pinAdi(pin), { mod: "cikis", v: 0.4 }); this.servoHedef.set(pin, son); this.bozul(); return { t: "int", v: 1 }; }
          if (ad === "detach") { if (pin !== null) this.servoHedef.delete(pin); pin = null; return; }
          if (ad === "attached") return { t: "bool", v: pin !== null ? 1 : 0 } as Deger;
          if (ad === "read") return { t: "int", v: son };
          if (ad === "write" || ad === "writeMicroseconds") {
            const v = ad === "write" ? sayi(0) : ((sayi(0) - 544) / (2400 - 544)) * 180;
            son = Math.round(sinirli(v));
            if (pin === null) { this.uyariBirKez("servo-attach", "Servo bağlanmadan write yazıldı: setup() içinde önce kapak.attach(9); gibi servonun pinini söyle."); return; }
            this.servoHedef.set(pin, son);
            return;
          }
        }
      };
    }
    if (sinif === "LiquidCrystal_I2C") return this.lcdNesnesi(argumanlar);
    if (sinif === "IRrecv") return this.irNesnesi();
    if (sinif === "DHT") {
      const pin = argumanlar[0];
      return {
        sinif,
        metot: (ad: string, _a: Deger[]): Deger | void => {
          if (ad === "begin") return;
          const okur = this.dhtOkur(pin);
          if (ad === "readTemperature") return { t: "float", v: okur ? Math.round(this.ortam.sicaklik) : NaN };
          if (ad === "readHumidity") return { t: "float", v: okur ? Math.round(this.ortam.nem) : NaN };
          if (ad === "computeHeatIndex") return { t: "float", v: okur ? this.ortam.sicaklik : NaN };
        }
      };
    }
    throw new Error(`${sinif} bu masada kullanılamaz.`);
    void satir;
  }
  /** DHT11'in DATA bacağı pine, VCC'si 5V'a (ya da 3.3V'a), GND'si toprağa bağlı mı */
  dhtOkur(pin: number): boolean {
    const d = this.durum, b = d.baglantilar, p = b.dugum(`pin:${pinAdi(pin)}`);
    return this.devre.parcalar.some((x) => {
      if (x.tur !== "dht11") return false;
      const n = b.bacaklar.get(x.id)!;
      return n[0] === p && n[2] === "pin:GND" && n[1] !== null && (d.cozum.v.get(n[1]) ?? 0) > 3;
    });
  }
  uyari(mesaj: string, satir: number) { this.uyarilar.push({ mesaj, satir, t: this.zaman() }); }
  uyariBirKez(anahtar: string, mesaj: string) { if (!this.uyarilar.some((u) => u.mesaj === mesaj)) this.uyari(mesaj, 0); void anahtar; }
}

/** baud hızı uyuşmayınca seri ekranda görülen bozuk karakterler */
function bozukYazi(metin: string): string {
  const k = "⸮�ÿþ¿×ãà¡";
  return [...metin].map((c, i) => (c === "\n" ? c : k[(c.charCodeAt(0) + i) % k.length])).join("");
}
