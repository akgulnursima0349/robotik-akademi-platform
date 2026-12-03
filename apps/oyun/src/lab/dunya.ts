/* Dünyada çalışan program: laboratuvarda kurulan devre ve yazılan program, masa kapandıktan sonra
   aynı yorumlayıcı ve devre benzetimiyle dünyadaki düzenekte çalışır.
   Girişler dünyadan gelir (buton: oyuncunun tuşu, ışık: gün ışığı); çıkış dünyadaki lambayı yakar. */
import { derle, Yorumlayici } from "./arduino/yorumlayici";
import { SanalKart } from "./devre/kart";
import type { Devre } from "./devre/devre";
import type { Ortam } from "./devre/parcalar";
import type { LabKaydi } from "./kabuk/lab";

export class DunyaDuzenegi {
  private constructor(private kart: SanalKart, private yorum: Yorumlayici, private devre: Devre, private zamanUs = 0) {}

  /** Kayıttaki devreyle programı kurar. Devre ya da program yoksa, derlenmiyorsa oyuncuya söylenecek nedeni döndürür. */
  static kur(kayit: LabKaydi | undefined, ortam: Partial<Ortam> = {}): DunyaDuzenegi | { hata: string } {
    if (!kayit?.devre || !kayit.devre.parcalar.length) return { hata: "Masada kurulu bir devre yok." };
    const kod = kayit.kod?.kod ?? "";
    if (!kod.trim()) return { hata: "Karta yüklenmiş bir program yok." };
    let program;
    try { program = derle(kod).program; } catch (h) { return { hata: "Program derlenmiyor: " + (h instanceof Error ? h.message : String(h)) }; }
    const devre = structuredClone(kayit.devre);
    for (const p of devre.parcalar) if (p.tur === "buton") p.basili = false;
    const kart = new SanalKart(devre, { sicaklik: 18, nem: 40, isik: 100, ...ortam });
    const yorum = new Yorumlayici(program, kart);
    const d = new DunyaDuzenegi(kart, yorum, devre);
    kart.zaman = () => yorum.zaman;
    return d;
  }

  /** devredeki butonlara dünyadan basılır (oyuncunun tuşu) */
  buton(basili: boolean) {
    let degisti = false;
    for (const p of this.devre.parcalar) if (p.tur === "buton" && !!p.basili !== basili) { p.basili = basili; degisti = true; }
    if (degisti) this.kart.bozul();
  }
  /** ortamı değiştirir (ör. gün ışığı) */
  ortam(o: Partial<Ortam>) { Object.assign(this.kart.ortam, o); this.kart.bozul(); }
  /** sanal zamanı ilerletir (milisaniye) */
  ilerlet(dtMs: number) {
    if (this.yorum.durum !== "calisiyor") return;
    this.zamanUs += Math.max(0, Math.min(250, dtMs)) * 1000;
    this.yorum.calistir(this.zamanUs, 150000);
  }
  /** çalışma hatası (varsa) */
  get hata(): string | null {
    return this.yorum.durum === "hata" && this.yorum.hata ? `${this.yorum.hata.satir}. satırda çalışma hatası: ${this.yorum.hata.message}` : null;
  }
  /** en parlak LED'in parlaklığı (0–1); yanmış LED sayılmaz */
  get isik(): number {
    let en = 0;
    for (const l of this.kart.durum.ledler.values()) if (!l.yandi) en = Math.max(en, l.parlaklik);
    return Math.min(1, en);
  }
  get yanik(): boolean { return this.isik >= 0.5; }
}

/** Işığın son birkaç saniyedeki davranışı: sürekli yanıyor mu, yanıp sönüyor mu? (kamp feneri için) */
export class IsikIzleyici {
  private degisimler: number[] = [];
  private t = 0;
  private son: boolean | null = null;
  private sonDegisim = 0;
  constructor(private pencere = 4000) {}
  ekle(dtMs: number, yanik: boolean) {
    this.t += dtMs;
    if (this.son !== null && this.son !== yanik) this.degisimler.push(this.t);
    if (this.son !== yanik) this.sonDegisim = this.t;
    this.son = yanik;
    this.degisimler = this.degisimler.filter((x) => x >= this.t - this.pencere);
  }
  /** son pencerede kaç kez yanıp söndü */
  get degisim(): number { return this.degisimler.length; }
  /** pencere boyunca kesintisiz yanık */
  get surekliYanik(): boolean { return this.son === true && this.t - this.sonDegisim >= this.pencere; }
  /** yanıp sönüyor (pencerede en az iki değişim) */
  get kirpiyor(): boolean { return this.degisimler.length >= 2; }
}
