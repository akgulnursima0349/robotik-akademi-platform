/* Sanal Arduino Uno: yorumlayıcının pin komutlarını devreye uygular, girişleri devreden okur.
   DHT11 kitaplığı, sensör doğru bağlıysa ortamdan okur; değilse Adafruit kitaplığı gibi "nan" döner. */
import type { Kart } from "../arduino/yorumlayici";
import type { Deger, KitaplikNesnesi } from "../arduino/deger";
import { devreCoz, type Devre, type DevreSonucu, type PinSurusu } from "./devre";
import type { Ortam } from "./parcalar";
import { pinAdi, type PinAdi } from "./tahta";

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
      for (const [id, l] of this.sonuc.ledler) if (l.yandi && !this.yananLedler.has(id)) {
        this.yananLedler.add(id);
        this.uyari("LED yandı! Dirençsiz bağlanan LED'den çok akım geçti. Yeni bir LED tak ve araya 220 Ω direnç koy.", 0);
        this.sonuc = devreCoz(this.devre, this.surus, this.ortam, this.yananLedler);
      }
      if (this.sonuc.kisaDevre.length && !this.kisaUyarisi) {
        this.kisaUyarisi = true;
        const p = this.sonuc.kisaDevre[0];
        this.uyari(`Kısa devre: ${p === "5V" ? "5V" : `${p}. pin`} doğrudan GND'ye bağlanmış gibi çok akım çekiyor. Kartı korumak için o kabloyu çıkar.`, 0);
      }
      if (!this.sonuc.kisaDevre.length) this.kisaUyarisi = false;
    }
    return this.sonuc;
  }
  /** program yeniden başlarken: pinler girişe döner, yanık LED'ler kalır */
  sifirla() {
    this.surus.clear(); this.seri = ""; this.programBaud = 0; this.uyarilar.length = 0; this.ses = null;
    this.havaUyarisi.clear(); this.kisaUyarisi = false; this.servoHedef.clear(); this.bozul();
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
    /* pinMode(OUTPUT) yazılmadan digitalWrite(HIGH): gerçek kartta iç pull-up açılır, LED çok sönük yanar */
    if (!s || s.mod !== "cikis") this.surus.set(ad, deger ? { mod: "pullup" } : { mod: "giris" });
    else this.surus.set(ad, { mod: "cikis", v: deger ? 5 : 0 });
    this.bozul();
  }
  digitalRead(pin: number): number {
    const ad = pinAdi(pin), s = this.surus.get(ad);
    if (s?.mod === "cikis") return s.v > 2.5 ? 1 : 0;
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
