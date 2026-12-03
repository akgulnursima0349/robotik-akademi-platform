/* Oyunun çekirdeği: bölgeler, kahraman, görev motoru, envanter, kayıt ve arayüzü birbirine bağlar.
   Hikâye verisi veri/ klasöründedir; burada yalnızca kuralların nasıl işletildiği vardır. */
import * as THREE from "three";
import { Goruntu } from "./cekirdek/goruntu";
import { Kontrol, lerpAci } from "./cekirdek/kontrol";
import { zeminAyarla } from "./cekirdek/zemin";
import type { Bolge, BolgeAdi } from "./bolge/bolge";
import { VeriBolgesi } from "./dunya/veriBolgesi";
import { bolgeVerisiYukle } from "./dunya/yukle";
import { KIZILIRMAK } from "./veri/bolgeler/kizilirmak";
import { boyaGetir, cogalt, hamBoy, kopya } from "./varlik/varliklar";
import type { Yayla } from "./bolgeler/yayla/yayla";
import { Surus } from "./bolgeler/yayla/surus";
import { Karakter, type Cinsiyet } from "./karakter/kahraman";
import { Karabas } from "./karakter/karabas";
import { Suru } from "./karakter/suru";
import { konusmaSuresi } from "./karakter/yuz";
import { ses } from "./ses/ses";
import type { Konusma } from "./gorev/tipler";
import { GorevMotoru, type Ilerleme, type OyunOlayi } from "./gorev/motor";
import type { Adim, Eylem, Odul } from "./gorev/tipler";
import { Envanter, bosEnvanter } from "./envanter/envanter";
import { KayitDefteri, KAYIT_SURUMU, type Kayit } from "./kayit/kayit";
import { ayarOku, ayarYaz, type Ayarlar } from "./ayar/ayar";
import { labAc } from "./lab";
import { labKaydiOku } from "./lab/donusum";
import { LABLAR } from "./veri/lablar";
import { el, sesDuzeyi } from "./arayuz/el";
import { Hud, type Kisayol } from "./arayuz/hud";
import { Defter, type DefterSekmesi } from "./arayuz/defter";
import { diyalogGoster } from "./arayuz/diyalog";
import { kartGoster, yukleniyor } from "./arayuz/kart";
import { anaMenu, duraklatma } from "./arayuz/menuler";
import { haritaCiz, type HaritaDurumu } from "./arayuz/harita";
import { GelistiriciPaneli } from "./gelistirici/panel";
import { GOREVLER } from "./veri/gorevler";
import { KISILER, KONUSMALAR } from "./veri/konusmalar";
import { AKSESUARLAR, KARTLAR, PARCALAR } from "./veri/esyalar";

type Yakin = { yer: string; yazi: string; eylemler: Eylem[]; adim: boolean };
/** kendiliğinden kayıt aralığı (saniye) */
const OTOMATIK_KAYIT = 60;
/** harita değişince artar: eski kayıtların konumu kullanılmaz */
const HARITA_SURUMU = 2;
const YURUME = 3.2, KOSMA = 6.2;
/** ilk adımda oyuncu Karabaş'tan bu kadar uzaklaşırsa köpek peşinden gelir (metre) */
const KARABAS_UZAKLIK = 14;

/** Oyunun içinde, şu an oynanan kayda ait her şey */
interface Oturum {
  yer: number;
  kahraman: Cinsiyet;
  motor: GorevMotoru;
  envanter: Envanter;
  programlar: Record<string, unknown>;
  sure: number;
  oyuncu: Karakter;
  kopek: Karabas;
  aci: number;
  /** yaylada vücut ısısı; 0 olunca kulübeye dönülür */
  isi: number;
  /** pusula görevinde yol boyunca ulaşılan en uzak nokta */
  enIleri: number;
  /** ilk adımda oyuncu uzaklaşınca Karabaş peşinden koşar */
  karabasKosuyor: boolean;
  sonKayit: number;
}

export class Oyun {
  readonly kok: HTMLElement;
  private goruntu: Goruntu;
  private hud = new Hud();
  private defter = new Defter();
  private ekran = el("div", "ekran");
  private labKap = el("div", "lab-kap");
  private kontrol: Kontrol;
  private ayar: Ayarlar = ayarOku();
  private kayitlar = new KayitDefteri();
  private kizilirmak!: VeriBolgesi;
  private yayla: Yayla | null = null;
  private aktif!: Bolge;
  private o: Oturum | null = null;
  private surus: Surus | null = null;
  /** konuşma, laboratuvar ya da kart açıkken oyun girdisi kilitlidir */
  private mesgul = 0;
  private duraklatmaKapat: (() => void) | null = null;
  /** görev olayları sırayla işlenir */
  private sira: Promise<void> = Promise.resolve();
  private isaret = isaretKur();
  private gelistirici: GelistiriciPaneli | null = null;
  private zaman = 0;
  private acilisAci = 0;
  private etkilesiyor = false;
  private yer = new THREE.Vector3();
  private sesli = false;
  /** bölgelerde duran kişiler (çoban) ve bölgeden bölgeye giden Selim Hoca */
  private kisiler = new Map<string, Karakter>();
  private hoca: Karakter | null = null;
  /** konuşmada şu an konuşan: kamera yüzüne yaklaşır */
  private konusan: { kisi: string; satir: number; yan: number; konum: THREE.Vector3 | null; dayanak: THREE.Vector3 | null } | null = null;
  /** konuşma kamerasının baktığı nokta (yumuşatılır: animasyonla oynayan baş kamerayı sarsmasın) */
  private bakis = new THREE.Vector3();
  private azHareket = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(kok: HTMLElement) {
    this.kok = kok;
    const tuvalKap = el("div", "tuval-kap");
    kok.append(tuvalKap, this.hud.kok, this.defter.kok, this.labKap, this.ekran);
    this.goruntu = new Goruntu(tuvalKap, this.ayar.kalite);
    this.kontrol = new Kontrol(this.goruntu.cizici.domElement, this.hud.joystick, this.hud.dokunEtkilesim);
    this.ayarlariUygula();
    this.hud.kisayol = (k) => this.kisayol(k);
    this.hud.etkiles = () => (this.kontrol.etkilesimIstegi = true);
    this.defter.kapandi = () => { this.mesgul = Math.max(0, this.mesgul - 1); this.goruntu.cizici.domElement.focus(); };
    addEventListener("keydown", (e) => this.tus(e));
    addEventListener("pagehide", () => this.kaydet());
    addEventListener("error", (e) => this.hud.bildir("Hata: " + (e.message || "bilinmiyor"), "uyari", 10000));
    addEventListener("unhandledrejection", (e) => this.hud.bildir("Hata: " + String((e.reason as Error)?.message ?? e.reason), "uyari", 10000));
    if (new URLSearchParams(location.search).has("gelistirici")) this.gelistiriciKur();
    /* tarayıcı sesi ancak ilk dokunuşta açar; düğmeler hafifçe tıklar */
    const sesAc = () => { ses.baslat(); ses.hazirla(["muzik-kesif", "ortam-nehir", "ortam-ruzgar", "havla-1", "tik"]); };
    addEventListener("pointerdown", sesAc, { once: true, capture: true });
    addEventListener("keydown", sesAc, { once: true, capture: true });
    addEventListener("click", (e) => { if ((e.target as HTMLElement).closest?.("button")) ses.cal("tik", "arayuz", { duzey: 0.7 }); }, true);
  }

  /** dünyayı doldurur ve ana menüyü açar */
  async baslat() {
    const bitti = yukleniyor(this.ekran, "Kızılırmak kıyısı yükleniyor…");
    try {
      const kaynak = await bolgeVerisiYukle(KIZILIRMAK.veri);
      this.kizilirmak = new VeriBolgesi(KIZILIRMAK, kaynak, this.goruntu.profil.yogunluk);
      this.bolgeSahnesi(this.kizilirmak);
      await this.kizilirmak.doldur(
        async (yol, boy) => { const { kok } = await kopya(yol); boyaGetir(kok, boy); return kok; },
        async (yol, yerler, golge) => { const h = await hamBoy(yol); return cogalt(yol, yerler.map((y) => ({ x: y.x, y: y.y - 0.05, z: y.z, aci: y.aci, olcek: y.boy / h })), golge); },
        {
          kisi: async (model) => { const k = await Karakter.yukle(model as "coban"); this.kisiler.set(model, k); return { kok: k.kok, guncelle: (dt, t) => k.animasyon(dt, t) }; },
          suru: async (model, merkez, r, adet) => { const s = await Suru.kur(model, merkez, r, adet); return { kok: s.kok, guncelle: (dt, _t, y) => s.guncelle(dt, y) }; }
        }
      );
      this.hoca = await Karakter.yukle("hoca");
    } finally { bitti(); }
    this.menu();
  }

  /* ---------------- menüler ---------------- */
  private menu() {
    this.hud.gorunur = false;
    anaMenu(this.ekran, {
      kayitlar: this.kayitlar,
      ayarlar: this.ayar,
      ayarDegisti: (a) => this.ayarDegisti(a),
      yeniOyun: (yer, kahraman) => void this.oturumAc(yer, null, kahraman),
      yukle: (yer) => { const k = this.kayitlar.oku(yer); if (k) void this.oturumAc(yer, k, k.kahraman); }
    });
  }
  private ayarDegisti(a: Ayarlar) {
    const kaliteDegisti = a.kalite !== this.ayar.kalite;
    this.ayar = a; ayarYaz(a); this.ayarlariUygula();
    if (kaliteDegisti) this.goruntu.kaliteUygula(a.kalite);
  }
  private ayarlariUygula() {
    this.kontrol.hassasiyet = this.ayar.hassasiyet; this.kontrol.tersY = this.ayar.tersY;
    document.documentElement.dataset.yazi = this.ayar.yazi;
    sesDuzeyi(this.ayar.efekt);
    ses.duzeyler({ muzik: this.ayar.muzik, ortam: this.ayar.ortam ?? 0.8, efekt: this.ayar.efekt, arayuz: this.ayar.arayuz ?? 0.5 });
  }
  private duraklat() {
    if (!this.o || this.duraklatmaKapat) return;
    this.mesgul++;
    this.duraklatmaKapat = duraklatma(this.ekran, {
      ayarlar: this.ayar,
      ayarDegisti: (a) => this.ayarDegisti(a),
      kaydet: () => this.kaydet(),
      devam: () => { this.duraklatmaKapat = null; this.mesgul--; this.goruntu.cizici.domElement.focus(); },
      anaMenuyeDon: () => { this.duraklatmaKapat = null; this.mesgul--; this.oturumuKapat(); }
    });
  }
  private tus(e: KeyboardEvent) {
    if (!this.o || (e.target as HTMLElement).closest?.("input,textarea,select")) return;
    if (this.defter.acik) {
      const s = ({ KeyG: "gunluk", KeyM: "harita", KeyI: "canta" } as Record<string, DefterSekmesi>)[e.code];
      if (s) { e.preventDefault(); this.defter.degistir(s, this.defterBaglami()); }
      return;
    }
    if (this.mesgul || this.surus) { if (e.code === "Escape" && this.surus && !this.mesgul) this.duraklat(); return; }
    if (e.code === "Escape") { e.preventDefault(); this.duraklat(); }
    else if (e.code === "KeyG") this.kisayol("gunluk");
    else if (e.code === "KeyM") this.kisayol("harita");
    else if (e.code === "KeyI") this.kisayol("canta");
  }
  private kisayol(k: Kisayol) {
    if (!this.o) return;
    if (k === "menu") { if (!this.mesgul) this.duraklat(); return; }
    if (this.mesgul && !this.defter.acik) return;
    if (!this.defter.acik) this.mesgul++;
    this.defter.degistir(k, this.defterBaglami());
  }
  private defterBaglami() {
    const o = this.o!;
    return { motor: o.motor, envanter: o.envanter, bolge: this.aktif, harita: this.haritaDurumu(), takDegisti: () => { this.gorunumuGuncelle(); this.kaydet(); } };
  }

  /* ---------------- oturum ---------------- */
  /** kayıttan ya da baştan oyunu kurar */
  private async oturumAc(yer: number, k: Kayit | null, kahraman: Cinsiyet) {
    const bitti = yukleniyor(this.ekran, "Kahramanın hazırlanıyor…");
    try {
      const [oyuncu, kopek] = await Promise.all([Karakter.yukle(kahraman), Karabas.yukle()]);
      kopek.havladi = () => this.havla();
      const motor = new GorevMotoru(GOREVLER, k ? structuredClone(k.gorev) : GorevMotoru.baslangic(GOREVLER));
      const envanter = new Envanter(k ? structuredClone(k.envanter) : bosEnvanter(), AKSESUARLAR);
      this.o = { yer, kahraman, motor, envanter, programlar: k ? { ...k.programlar } : {}, sure: k?.sure ?? 0, oyuncu, kopek, aci: k?.bakis ?? 0, isi: 100, enIleri: -Infinity, karabasKosuyor: false, sonKayit: 0 };
      /* yarım kalan sürüş kaydedilmez: istasyona dönülür */
      if (motor.adim?.id === "surus") motor.adimaDon("istasyon");
      const bolge: BolgeAdi = k?.bolge ?? "kizilirmak";
      /* eski haritadaki konumlar geçersiz: o kayıtlar adımın yerinden açılır */
      const konum = k && Number.isFinite(k.konum[0]) && (k.harita ?? 1) === HARITA_SURUMU ? new THREE.Vector3(k.konum[0], 0, k.konum[1]) : null;
      const adim = motor.adim;
      if (konum) await this.bolgeyeGec(bolge, { konum, bakis: k!.bakis });
      else if (adim) await this.atlamaYerine(adim);
      else await this.bolgeyeGec("kizilirmak", this.kizilirmak.girisler.kulube);
      this.kizilirmak.gece = adim?.ortam?.gece ?? 1;
      this.sandikAcik(motor.adimDurumu("sandik") === "bitti");
      this.gorunumuGuncelle();
      bitti();
      this.hud.gorunur = true;
      this.gelistirici && (this.gelistirici.kok.hidden = false);
      this.goruntu.cizici.domElement.focus();
      if (!k) {
        this.hud.bildir("WASD ya da ok tuşlarıyla yürü, fareyle sürükleyerek etrafına bak. Shift ile koş.", "bilgi", 6000);
        this.kaydet();
        if (adim) this.siraya(() => this.adimBaslat(adim));
      } else {
        this.hedefYaz();
        if (motor.durum.bitti) this.siraya(() => this.oyunBitti());
      }
    } catch (h) {
      bitti();
      this.o = null;
      await kartGoster(this.ekran, { baslik: "Oyun açılamadı", metin: h instanceof Error ? h.message : String(h), dugmeler: [{ id: "tamam", yazi: "Ana menüye dön", ana: true }] });
      this.menu();
    }
  }
  private oturumuKapat() {
    if (!this.o) return;
    this.kaydet();
    const { oyuncu, kopek } = this.o;
    oyuncu.kok.removeFromParent(); kopek.kok.removeFromParent();
    this.o = null; this.surus = null; this.mesgul = 0;
    this.defter.kapat();
    if (this.yayla) this.yayla.mbotBasaKoy();
    this.sandikAcik(false);
    this.kizilirmak.gece = 0.3;
    this.kontrol.kilitli = false;
    this.bolgeSahnesi(this.kizilirmak);
    this.gelistirici && (this.gelistirici.kok.hidden = true);
    this.menu();
  }
  /** şimdiki durumu kendi kayıt yerine yazar */
  kaydet(): boolean {
    const o = this.o; if (!o) return false;
    const p = o.oyuncu.kok.position;
    const surusta = !!this.surus;
    const k: Kayit = {
      surum: KAYIT_SURUMU, kahraman: o.kahraman, gorev: structuredClone(o.motor.durum),
      bolge: this.aktif.ad, konum: surusta ? [NaN, NaN] : [p.x, p.z], bakis: o.aci, harita: HARITA_SURUMU,
      envanter: structuredClone(o.envanter.durum), programlar: o.programlar, sure: Math.round(o.sure), zaman: Date.now()
    };
    o.sonKayit = 0;
    const tamam = this.kayitlar.yaz(o.yer, k);
    if (!tamam && this.kayitlar.engellendi) this.hud.bildir("Oyun kaydedilemiyor: tarayıcı depolamaya izin vermiyor.", "uyari", 6000);
    return tamam;
  }

  /* ---------------- bölgeler ---------------- */
  private async bolgeHazirla(ad: BolgeAdi): Promise<Bolge> {
    if (ad === "kizilirmak") return this.kizilirmak;
    if (!this.yayla) {
      const { Yayla } = await import("./bolgeler/yayla/yayla");
      this.yayla = await Yayla.kur(this.goruntu.profil.yogunluk);
    }
    return this.yayla;
  }
  private bolgeSahnesi(b: Bolge) {
    this.aktif = b;
    zeminAyarla((x, z) => b.yukseklik(x, z));
    b.sahne.add(this.isaret);
    this.goruntu.bolgeyeUygula(b);
  }
  /** oyuncuyu ve Karabaş'ı bir bölgeye taşır */
  private async bolgeyeGec(ad: BolgeAdi, giris: { konum: THREE.Vector3; bakis: number }) {
    const o = this.o!;
    const degisiyor = ad !== this.aktif.ad;
    const bitti = degisiyor && ad === "yayla" && !this.yayla ? yukleniyor(this.ekran, "Divriği kapısı açılıyor…") : () => {};
    try {
      const b = await this.bolgeHazirla(ad);
      this.bolgeSahnesi(b);
      b.sahne.add(o.oyuncu.kok, o.kopek.kok);
      const p = giris.konum;
      o.oyuncu.kok.position.set(p.x, b.yukseklik(p.x, p.z), p.z);
      b.carpisma(o.oyuncu.kok.position);
      o.kopek.kok.position.set(p.x + 1.5, b.yukseklik(p.x + 1.5, p.z - 1.5), p.z - 1.5); o.kopek.hedef.copy(o.kopek.kok.position);
      o.aci = giris.bakis; o.oyuncu.kok.rotation.y = giris.bakis;
      this.kontrol.yaw = giris.bakis + Math.PI;
      this.goruntu.kamera.position.set(p.x - Math.sin(giris.bakis) * 6, p.y + 4, p.z - Math.cos(giris.bakis) * 6);
      this.hud.etkilesim(null);
      if (b.soguk) o.isi = 100;
      /* ilk adımda Karabaş nehir kıyısında bekler */
      if (o.motor.adim?.id === "karabas") { o.kopek.kok.position.set(p.x + 7, b.yukseklik(p.x + 7, p.z - 6), p.z - 6); o.kopek.hedef.copy(o.kopek.kok.position); }
    } finally { bitti(); }
    this.hocaYerlestir();
    /* gölgelendiricileri önceden derle: bir nesne ilk kez göründüğünde oyun takılmasın */
    void this.goruntu.cizici.compileAsync(this.aktif.sahne, this.goruntu.kamera).catch(() => {});
    if (degisiyor && this.o) {
      if (this.aktif.soguk) {
        const sicak = o.envanter.takili("bere") && o.envanter.takili("atki");
        this.hud.bildir(sicak ? "Yayla dondurucu. Bere ve atkın seni koruyor." : "Yayla dondurucu! Bere ve atkı takılı değil: hızla üşüyeceksin.", sicak ? "bilgi" : "uyari", 5000);
      }
      this.hedefYaz();
      this.kaydet();
      this.olay({ tur: "bolgeye-girdi", bolge: ad });
    }
  }
  /** geliştirici atlaması ve konumsuz kayıt: adımın tanımladığı yere koy */
  private async atlamaYerine(a: Adim) {
    const b = await this.bolgeHazirla(a.atlama.bolge);
    const g = a.atlama.konum ? { konum: new THREE.Vector3(a.atlama.konum[0], 0, a.atlama.konum[1]), bakis: a.atlama.bakis ?? 0 } : b.girisler[a.atlama.giris ?? Object.keys(b.girisler)[0]];
    await this.bolgeyeGec(a.atlama.bolge, g);
  }

  /* ---------------- görev akışı ---------------- */
  private bekleyen = 0;
  private siraya(f: () => Promise<void> | void) {
    this.bekleyen++;
    this.sira = this.sira.then(f).catch((h: unknown) => this.hud.bildir("Hata: " + (h instanceof Error ? h.message : String(h)), "uyari", 10000)).finally(() => this.bekleyen--);
  }
  private olay(ol: OyunOlayi) {
    const o = this.o; if (!o) return;
    const il = o.motor.olay(ol);
    if (il) this.siraya(() => this.ilerlemeIsle(il));
  }
  private async ilerlemeIsle(il: Ilerleme) {
    const o = this.o; if (!o) return;
    const yeni = this.oduller(il.oduller, il.biten.id);
    this.hedefYaz();
    if (il.biten.odulKarti) {
      await this.kilitliyken(() => kartGoster(this.ekran, { baslik: il.biten.odulKarti!.baslik, metin: il.biten.odulKarti!.metin, isik: true, kazanilanlar: yeni, dugmeler: [{ id: "devam", yazi: "Devam", ana: true }] }));
    } else if (yeni.length) this.hud.bildir("Çantana eklendi: " + yeni.join(", "), "iyi", 4500);
    if (yeni.length) ses.cal("parca");
    if (il.bitenGorev) {
      const g = il.bitenGorev;
      ses.cal("gorev");
      this.kaydet();
      if (il.yeni) {
        await this.kilitliyken(() => kartGoster(this.ekran, { etiket: { yazi: `${g.etiket.toUpperCase()} TAMAM` }, baslik: g.bitisKarti.baslik, metin: g.bitisKarti.metin, siradaki: g.bitisKarti.siradaki, dugmeler: [{ id: "devam", yazi: "Devam et", ana: true }] }));
      } else { await this.oyunBitti(); return; }
    }
    this.kaydet();
    if (il.yeni) await this.adimBaslat(il.yeni);
  }
  /** ödülleri çantaya koyar; yeni eklenenlerin adlarını döndürür */
  private oduller(liste: Odul[], nerede: string): string[] {
    const o = this.o!, adlar: string[] = [];
    for (const d of liste) {
      if (!o.envanter.ekle(d, nerede)) continue;
      if (d.tur === "parca") adlar.push(PARCALAR.find((p) => p.id === d.id)?.ad ?? d.id);
      else if (d.tur === "aksesuar") adlar.push(AKSESUARLAR.find((p) => p.id === d.id)?.ad ?? d.id);
      else adlar.push("Sivas kartı: " + (KARTLAR.find((p) => p.id === d.id)?.ad ?? d.id));
    }
    this.gorunumuGuncelle();
    return adlar;
  }
  private async adimBaslat(a: Adim) {
    if (!this.o) return;
    this.o.enIleri = -Infinity;
    this.hocaYerlestir();
    this.hedefYaz();
    for (const e of a.baslarken ?? []) { if (this.o?.motor.adim?.id !== a.id) break; await this.eylem(e); }
  }
  private async oyunBitti() {
    const g = GOREVLER[GOREVLER.length - 1];
    this.hud.hedef(null);
    const s = await this.kilitliyken(() => kartGoster(this.ekran, { etiket: { yazi: `${g.etiket.toUpperCase()} TAMAM` }, baslik: g.bitisKarti.baslik, metin: g.bitisKarti.metin, siradaki: g.bitisKarti.siradaki,
      dugmeler: [{ id: "dolas", yazi: "Dolaşmaya devam et", ana: true }, { id: "menu", yazi: "Ana menüye dön" }] }));
    if (s === "menu") this.oturumuKapat();
  }
  /** iş sürerken oyuncu yürüyemez, arayüz kısayolları kapalı */
  private async kilitliyken<T>(f: () => Promise<T>): Promise<T> {
    this.mesgul++; this.kontrol.kilitli = true;
    try { return await f(); } finally { this.mesgul--; if (!this.mesgul) { this.kontrol.kilitli = !!this.surus; this.goruntu.cizici.domElement.focus(); } }
  }
  private async eylem(e: Eylem) {
    const o = this.o; if (!o) return;
    switch (e.tur) {
      case "diyalog": {
        const satirlar = KONUSMALAR[e.id] ?? [];
        let n = 0;
        try {
          await this.kilitliyken(() => diyalogGoster(this.ekran, satirlar, KISILER, { sesli: this.sesli, kahramanResmi: o.kahraman, satir: (s) => this.satirBasladi(s, n++) }));
        } finally { this.konusmaBitti(); }
        return;
      }
      case "sandikAc": this.sandikAcik(true); ses.cal("sandik"); return;
      case "lab": {
        const sonuc = await this.kilitliyken(async () => {
          this.hud.gorunur = false;
          this.labda = true;
          try { return await labAc(e.lab, this.labKap, labKaydiOku(o.programlar[e.lab])); }
          catch (h) { this.hud.bildir("Çalışma masası açılamadı: " + (h instanceof Error ? h.message : String(h)), "uyari", 10000); return null; }
          finally { this.hud.gorunur = !!this.o; this.labda = false; }
        });
        if (sonuc) { o.programlar[e.lab] = sonuc.kayit; this.kaydet(); }
        if (sonuc?.basarili) this.olay({ tur: "lab-bitti", lab: e.lab });
        return;
      }
      case "bolgeGec": {
        ses.cal("kapi");
        const b = await this.bolgeHazirla(e.bolge);
        await this.bolgeyeGec(e.bolge, b.girisler[e.giris]);
        return;
      }
      case "surus": await this.surusBaslat(); return;
    }
  }
  private async surusBaslat() {
    const o = this.o; if (!o || !this.yayla) return;
    const kod = await this.cizgiKodu();
    this.surus = new Surus(this.yayla, kod, o.oyuncu, o.kopek, this.kontrol);
    this.kontrol.kilitli = true;
  }
  /** istasyonda yazılan mBot programının Arduino kodu (yoksa örnek çözüm) */
  private async cizgiKodu(): Promise<string> {
    const k = labKaydiOku(this.o?.programlar.cizgi);
    if (!k) return LABLAR.cizgi.cozum;
    if (k.kod.kod) return k.kod.kod;
    /* eski kayıttan çevrilen programın yalnız blokları var: kod bloklardan üretilir (blok kitaplığı o an indirilir) */
    if (k.kod.bloklar) { const { jsondanKod } = await import("./lab/blok/uretici"); return jsondanKod(k.kod.bloklar); }
    return LABLAR.cizgi.cozum;
  }
  private async surusBitti(s: Surus) {
    this.surus = null;
    const o = this.o; if (!o || !this.yayla) return;
    if (s.basarili) {
      /* robotun yanına in */
      const m = this.yayla.buyukMbot.kok.position, p = new THREE.Vector3(m.x + 2.6, 0, m.z - 1);
      this.yayla.carpisma(p); o.oyuncu.kok.position.set(p.x, this.yayla.yukseklik(p.x, p.z), p.z);
      o.kopek.kok.position.set(p.x + 1, this.yayla.yukseklik(p.x + 1, p.z - 1), p.z - 1); o.kopek.hedef.copy(o.kopek.kok.position);
      this.kontrol.uzaklik = 6.2;
      this.olay({ tur: "surus-bitti" });
      return;
    }
    await this.kilitliyken(() => kartGoster(this.ekran, { etiket: { yazi: "MBOT DURDU", renk: "sari" }, baslik: "mBot izden çıktı", metin: s.neden, dugmeler: [{ id: "geri", yazi: "Programına dön", ana: true }] }));
    this.yayla.mbotBasaKoy();
    o.motor.adimaDon("istasyon");
    await this.bolgeyeGec("yayla", this.yayla.girisler.istasyon);
    this.kontrol.uzaklik = 6.2;
    this.hedefYaz(); this.kaydet();
    await this.eylem({ tur: "lab", lab: "cizgi" });
  }

  /* ---------------- sesler ---------------- */
  private adimYolu = 0;
  /** laboratuvar açık: çalışma müziği, ortam sesleri kısık */
  private labda = false;
  private kusSayaci = 4;
  private koyunSayaci = 8;
  private havla() {
    const o = this.o; if (!o) return;
    const d = o.oyuncu.kok.position.distanceTo(o.kopek.kok.position);
    ses.cal("havla-", "efekt", { cesit: 3, duzey: Math.max(0.15, 1 - d / 30) });
  }
  /** müzik, ortam döngüleri, kuşlar, koyunlar ve ayak sesleri */
  private sesler(dt: number, p: THREE.Vector3, yurunen: number, kosuyor: boolean) {
    if (!ses.acik) return;
    if (this.labda) { ses.muzik("muzik-lab", 0.7); ses.ortamiKis(); return; }
    const b = this.aktif;
    ses.muzik("muzik-kesif", this.o ? 0.85 : 0.6);
    const vb = b instanceof VeriBolgesi ? b : null;
    const gece = vb ? vb.gece : 0;
    /* nehir yaklaştıkça artar */
    const su = vb?.su ? vb.arazi.suUzakligi(p.x, p.z) : Infinity;
    ses.dongu("ortam-nehir", Number.isFinite(su) ? Math.max(0, 1 - Math.max(0, su) / 45) ** 1.5 * 0.9 : su < 0 ? 0.9 : 0);
    ses.dongu("ortam-ruzgar", b.soguk ? 0.75 : 0.22 + Math.min(0.25, Math.max(0, p.y - 10) / 60));
    ses.dongu("ortam-cirk", !b.soguk && gece > 0.65 ? 0.5 * Math.min(1, (gece - 0.65) * 5) : 0);
    const ates = vb?.yerlesim.isiklar.find((l) => l.tur === "ates");
    ses.dongu("ortam-ates", ates ? Math.max(0, 1 - Math.hypot(p.x - ates.konum[0], p.z - ates.konum[1]) / 14) * 0.8 : 0);
    /* gündüz kuşlar */
    this.kusSayaci -= dt;
    if (this.kusSayaci <= 0) { this.kusSayaci = 3 + Math.random() * 7; if (vb && !b.soguk && gece < 0.55) ses.cal("kus-", "ortam", { cesit: 3, duzey: 0.2 + Math.random() * 0.3 }); }
    /* sürünün yanında koyunlar meler */
    this.koyunSayaci -= dt;
    if (this.koyunSayaci <= 0) {
      this.koyunSayaci = 6 + Math.random() * 9;
      for (const s of vb?.yerlesim.surular ?? []) { const d = Math.hypot(p.x - s.merkez[0], p.z - s.merkez[1]); if (d < 40) ses.cal("koyun-", "efekt", { cesit: 2, duzey: Math.max(0.15, 1 - d / 40) * 0.6 }); }
    }
    /* ayak sesleri: adım boyu yürürken 0,75 m, koşarken 1,1 m */
    this.adimYolu += yurunen;
    const boy = kosuyor ? 1.1 : 0.75;
    if (this.adimYolu > boy) {
      this.adimYolu = 0;
      const tur = b.soguk ? "kar" : vb?.kopru?.yukseklik(p.x, p.z) != null ? "tas" : vb && vb.yolaUzaklik(p.x, p.z) < 1.4 ? "toprak" : "cimen";
      ses.cal(`adim-${tur}-`, "efekt", { cesit: 3, duzey: kosuyor ? 0.55 : 0.4 });
    }
  }

  /* ---------------- kişiler ve konuşma ---------------- */
  /** Selim Hoca: kapıdan geçilene kadar kulübenin kapısında, sonra yayladaki istasyonda bekler */
  private hocaYerlestir() {
    const h = this.hoca, o = this.o; if (!h) return;
    const yaylada = !!o && (o.motor.adimDurumu("kapi") === "bitti" || o.motor.durum.bitti);
    const b = yaylada ? this.yayla : this.kizilirmak;
    if (!b) { h.kok.removeFromParent(); return; }
    const y = b.yer(yaylada ? "istasyon" : "kulube"); if (!y) return;
    const p = yaylada ? y.clone().add(new THREE.Vector3(2.2, 0, -0.6)) : y.clone().add(new THREE.Vector3(-2.4, 0, 0.6));
    h.kok.position.set(p.x, b.yukseklik(p.x, p.z), p.z);
    h.kok.rotation.y = yaylada ? Math.PI * 0.75 : 0;
    if (h.kok.parent !== b.sahne) b.sahne.add(h.kok);
  }
  /** konuşan kişinin yüzü ve modeli */
  private konusanKim(kisi: string): { yuz: Karakter["yuz"] | null; goz: THREE.Object3D | null; kok: THREE.Object3D } | null {
    const o = this.o; if (!o) return null;
    if (kisi === "kahraman") return { yuz: o.oyuncu.yuz, goz: o.oyuncu.gozNoktasi, kok: o.oyuncu.kok };
    if (kisi === "karabas") return { yuz: null, goz: o.kopek.gozNoktasi, kok: o.kopek.kok };
    const k = kisi === "hoca" ? this.hoca : this.kisiler.get(kisi);
    if (k && k.kok.parent === this.aktif.sahne) return { yuz: k.yuz, goz: k.gozNoktasi, kok: k.kok };
    return null;
  }
  private satirBasladi(s: Konusma, n: number) {
    const o = this.o; if (!o) return;
    for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) k?.yuz?.sus();
    const kim = this.konusanKim(s.kisi);
    const onceki = this.konusan;
    /* anlatıcı satırında kamera son konuşanda kalır (oyun kamerasına sıçramaz) */
    if (!kim) return;
    this.konusan = { kisi: s.kisi, satir: n, yan: 0, konum: null, dayanak: null };
    if (!onceki) kim.goz?.getWorldPosition(this.bakis);
    /* konuşmada Karabaş koşturmaz: olduğu yerde durur */
    o.kopek.hedef.copy(o.kopek.kok.position);
    kim.yuz?.konus(konusmaSuresi(s.metin));
    kim.yuz?.ifade(s.ifade ?? null);
    if (s.kisi === "karabas") { o.kopek.havliyor = 0.7; o.kopek.sevincli = 3; }
    /* konuşan ve kahraman birbirine döner */
    if (s.kisi !== "kahraman" && s.kisi !== "karabas") {
      const p = o.oyuncu.kok.position, q = kim.kok.position;
      kim.kok.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
      o.aci = Math.atan2(q.x - p.x, q.z - p.z); o.oyuncu.kok.rotation.y = o.aci;
    }
  }
  private konusmaBitti() {
    this.konusan = null;
    const o = this.o; if (!o) return;
    for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) { k?.yuz?.sus(); k?.yuz?.ifade(null); }
    /* oyun kamerası kameranın şu anki yerinden devam eder: konuşma bitince sıçrama olmaz */
    const kam = this.goruntu.kamera.position, p = o.oyuncu.kok.position;
    this.kontrol.yaw = Math.atan2(kam.x - p.x, kam.z - p.z);
  }
  /** konuşma kamerası: konuşanın yüzüne, biraz yandan bakar; az hareket ayarında kesme geçiş */
  private konusmaKamerasi(dt: number): boolean {
    const k = this.konusan; if (!k || !this.o) return false;
    const kim = this.konusanKim(k.kisi); if (!kim?.goz) return false;
    const goz = kim.goz.getWorldPosition(new THREE.Vector3());
    const ileri = new THREE.Vector3(Math.sin(kim.kok.rotation.y), 0, Math.cos(kim.kok.rotation.y));
    const yan = new THREE.Vector3(ileri.z, 0, -ileri.x);
    /* omuz üstünden: konuşanın önünde ve yanında; karşısındaki kahraman görüntüyü kapatmasın */
    const kopek = k.kisi === "karabas";
    /* yan: kahramandan (ya da kahraman konuşuyorsa Karabaş'tan) uzak olan taraf; satır başında bir kez seçilir, kare kare değişmez */
    const aday = (i: number) => goz.clone().addScaledVector(ileri, kopek ? 1.1 : 1.45).addScaledVector(yan, i * (kopek ? 1.7 : 1.0)).add(new THREE.Vector3(0, kopek ? 0.6 : 0.12, 0));
    if (!k.yan) {
      const oteki = k.kisi === "kahraman" ? this.o.kopek.kok.position : this.o.oyuncu.kok.position;
      k.yan = aday(1).distanceToSquared(oteki) >= aday(-1).distanceToSquared(oteki) ? 1 : -1;
    }
    /* kameranın yeri satır başında bir kez hesaplanır; konuşan dönüp kıpırdadıkça kamera onu kovalamaz (yalnız 1,5 m'den çok yer değiştirirse) */
    const p0 = kim.kok.position;
    if (!k.konum || !k.dayanak || k.dayanak.distanceTo(p0) > 1.5) {
      k.konum = aday(k.yan); k.konum.y = Math.max(k.konum.y, this.aktif.yukseklik(k.konum.x, k.konum.z) + 0.4);
      k.dayanak = p0.clone();
    }
    const hedef = k.konum;
    const kam = this.goruntu.kamera, yumusak = 1 - Math.exp(-dt * 4);
    if (this.azHareket) { kam.position.copy(hedef); this.bakis.copy(goz); }
    else { kam.position.lerp(hedef, yumusak); this.bakis.lerp(goz, 1 - Math.exp(-dt * 6)); }
    kam.lookAt(this.bakis);
    return true;
  }

  /* ---------------- görünüm ---------------- */
  /** kamptaki sandığın açık ya da kapalı görünmesi */
  private sandikAcik(acik: boolean) {
    const k = this.kizilirmak?.nesneler.get("sandik-kapali"), a = this.kizilirmak?.nesneler.get("sandik-acik");
    if (k) k.visible = !acik;
    if (a) a.visible = acik;
  }
  /** takılı aksesuarları kahramanın üstünde göster */
  private gorunumuGuncelle() {
    const o = this.o; if (!o) return;
    if (o.oyuncu.gozluk) o.oyuncu.gozluk.visible = o.envanter.takili("gozluk");
    o.oyuncu.kislikGiy(o.envanter.takili("bere"), o.envanter.takili("atki"));
  }
  /** görevin hedef yazısı; görev başka bölgedeyse oraya dönüş */
  private hedefYaz() {
    const a = this.o?.motor.adim;
    if (!a) { this.hud.hedef(null); return; }
    if (a.bolge !== this.aktif.ad) this.hud.hedef(a.bolge === "yayla" ? "Divriği kapısından yaylaya dön" : "Divriği kapısından Kızılırmak kıyısına dön");
    else this.hud.hedef(a.hedef);
  }
  /** görev işaretinin dünyadaki yeri */
  private hedefYeri(): { p: THREE.Vector3; y: number } | null {
    const o = this.o, a = o?.motor.adim; if (!o || !a) return null;
    if (a.bolge !== this.aktif.ad) {
      const p = this.aktif.yer(this.aktif.ad === "yayla" ? "geri" : "kapi");
      return p ? { p, y: this.aktif.ad === "yayla" ? 3 : 9 } : null;
    }
    if (!a.isaret) return null;
    if (a.isaret.yer === "karabas") return { p: o.kopek.kok.position, y: 1.6 };
    const p = this.aktif.yer(a.isaret.yer);
    return p ? { p, y: a.isaret.yukseklik ?? 2.2 } : null;
  }
  private haritaDurumu(): HaritaDurumu {
    const o = this.o, h = this.hedefYeri();
    return { oyuncu: o ? { x: o.oyuncu.kok.position.x, z: o.oyuncu.kok.position.z, aci: o.aci } : null, hedef: h ? { x: h.p.x, z: h.p.z } : null };
  }
  /** yakındaki etkileşim: şimdiki adımın etkileşimi ya da bölgeler arası geçit */
  private etkilesimBul(): Yakin | null {
    const o = this.o; if (!o) return null;
    const p = o.oyuncu.kok.position, a = o.motor.adim;
    const yakinda = (ad: string) => this.aktif.etkilesimler.some((e) => e.ad === ad && Math.hypot(p.x - e.konum.x, p.z - e.konum.z) <= e.yaricap);
    if (a?.etkilesim && a.bolge === this.aktif.ad && yakinda(a.etkilesim.yer)) return { ...a.etkilesim, adim: true };
    /* Divriği kapısı açıldıktan sonra iki bölge arasında serbestçe gidilir */
    if (o.motor.adimDurumu("kapi") === "bitti") {
      if (this.aktif.ad === "kizilirmak" && yakinda("kapi")) return { yer: "kapi", yazi: "Divriği kapısından yaylaya geç", eylemler: [{ tur: "bolgeGec", bolge: "yayla", giris: "kapi" }], adim: false };
      if (this.aktif.ad === "yayla" && yakinda("geri")) return { yer: "geri", yazi: "Kızılırmak kıyısına dön", eylemler: [{ tur: "bolgeGec", bolge: "kizilirmak", giris: "kapi" }], adim: false };
    }
    /* sırası gelmemiş bir görevin yerine gelindi: ne yapılacağını hatırlat (ör. sandıktan önce çadır) */
    const ileride = GOREVLER.flatMap((g) => g.adimlar).find((x) => x.etkilesim && x.bolge === this.aktif.ad && o.motor.adimDurumu(x.id) === "gelecek" && yakinda(x.etkilesim.yer));
    if (ileride && a && this.ipucuYeri !== ileride.etkilesim!.yer) {
      this.ipucuYeri = ileride.etkilesim!.yer;
      this.hud.bildir(`Burası sonra lazım olacak. Önce: ${a.hedef.charAt(0).toLocaleLowerCase("tr") + a.hedef.slice(1)}.`, "bilgi", 4500);
    } else if (!ileride) this.ipucuYeri = null;
    return null;
  }
  /** son ipucu verilen yer: aynı yerde tekrar tekrar söylenmesin */
  private ipucuYeri: string | null = null;
  private etkiles(y: Yakin) {
    if (this.etkilesiyor) return;
    this.etkilesiyor = true;
    const adimId = this.o?.motor.adim?.id;
    this.siraya(async () => {
      try {
        if (y.adim && this.o?.motor.adim?.id !== adimId) return;
        for (const e of y.eylemler) await this.eylem(e);
        if (y.adim) this.olay({ tur: "etkilesti", yer: y.yer });
      } finally { this.etkilesiyor = false; }
    });
  }
  /** soğuktan donunca kulübede ısınır */
  private async usudun() {
    const o = this.o; if (!o) return;
    o.isi = 100;
    await this.bolgeyeGec("kizilirmak", this.kizilirmak.girisler.kulube);
    await this.kilitliyken(() => kartGoster(this.ekran, { baslik: "Çok üşüdün!", metin: "Kulübeye dönüp sobanın başında ısındın. Bere ve atkıyı çantandan (I) takıp yeniden Divriği kapısından geç.", dugmeler: [{ id: "tamam", yazi: "Tamam", ana: true }] }));
  }
  /** kameranın oyuncuyla arasına ağaç girmesin: xz düzleminde doğru parçası–daire kesişimi */
  private kameraEngeli = (h: THREE.Vector3, yon: THREE.Vector3, d: number): number => {
    const yx = yon.x, yz = yon.z, yl = Math.hypot(yx, yz) || 1;
    let en = d;
    for (const e of this.aktif.engeller) {
      const r = e.r + 0.9, dx = e.x - h.x, dz = e.z - h.z;
      if (dx * dx + dz * dz > (d + r) * (d + r)) continue;
      const t = (dx * yx + dz * yz) / (yl * yl); if (t <= 0) continue;
      const px = h.x + yx * t - e.x, pz = h.z + yz * t - e.z, yakin = px * px + pz * pz;
      if (yakin > r * r) continue;
      const giris = t - Math.sqrt(r * r - yakin) / yl;
      if (giris > 0.3 && giris < en) en = giris - 0.2;
    }
    return en;
  };

  /* ---------------- her kare ---------------- */
  kare(dt: number) {
    this.zaman += dt;
    const o = this.o;
    if (!o) this.acilisKaresi(dt);
    else this.oyunKaresi(o, dt);
    this.goruntu.ciz(dt);
    this.gelistirici?.kare(dt, this.goruntu.bilgi);
  }
  private acilisKaresi(dt: number) {
    /* açılışta kamera nehir kıyısında yavaşça döner */
    this.acilisAci += dt * 0.05;
    if (!this.kizilirmak) return;
    const A = KIZILIRMAK.acilis, k = this.goruntu.kamera, b = this.kizilirmak;
    const x = A.merkez[0] + Math.sin(this.acilisAci) * A.yaricap, z = A.merkez[1] + Math.cos(this.acilisAci) * A.yaricap;
    k.position.set(x, b.yukseklik(x, z) + A.yukseklik, z);
    k.lookAt(A.bak[0], b.yukseklik(A.bak[0], A.bak[1]) + 1.5, A.bak[1]);
    this.kizilirmak.guncelle(dt, this.zaman, this.yer.set(A.merkez[0], 0, A.merkez[1]));
    this.sesler(dt, this.yer, 0, false);
    this.isaret.visible = false;
  }
  private oyunKaresi(o: Oturum, dt: number) {
    const adim = o.motor.adim, oyuncu = o.oyuncu, kopek = o.kopek, b = this.aktif;
    this.kontrol.kilitli = this.mesgul > 0 || !!this.surus;
    this.hud.kok.classList.toggle("mesgul", this.mesgul > 0);
    if (!this.mesgul) o.sure += dt;
    if (this.surus) {
      if (this.surus.guncelle(dt)) { const s = this.surus; window.setTimeout(() => this.siraya(() => this.surusBitti(s)), 900); }
    } else {
      const { yon, kos } = this.kontrol.girdi();
      const hiz = yon.lengthSq() > 0.01 ? (kos ? KOSMA : YURUME) * Math.min(1, yon.length()) : 0;
      const yer = this.yer.copy(oyuncu.kok.position).addScaledVector(yon.clone().normalize(), hiz * dt);
      b.carpisma(yer);
      /* karanlık orman: ışık olmadan köprüden geçilmez */
      const gecit = b instanceof VeriBolgesi ? b.yerlesim.karanlikGecit : undefined;
      if (gecit && !o.envanter.aksesuarVar(gecit.aksesuar) && (b as VeriBolgesi).karanliktaDur(yer)) {
        if (!this.hud.bildirimAcik) { this.hud.bildir(gecit.mesaj, "uyari", 3500); kopek.havliyor = 0.8; }
      }
      const yurunen = hiz > 0 ? Math.hypot(yer.x - oyuncu.kok.position.x, yer.z - oyuncu.kok.position.z) : 0;
      oyuncu.hiz = yurunen / Math.max(dt, 1e-4);
      this.sesler(dt, yer, this.mesgul ? 0 : yurunen, kos);
      oyuncu.kok.position.copy(yer);
      if (hiz > 0) o.aci = lerpAci(o.aci, Math.atan2(yon.x, yon.z), 1 - Math.exp(-dt * 12));
      oyuncu.kok.rotation.y = o.aci;
      /* Karabaş: ilk adımda nehir kıyısında bekler; oyuncu ondan uzaklaşırsa havlayıp peşinden koşar. Sonra yanında yürür. */
      const p = oyuncu.kok.position;
      if (adim?.bitis.tur === "yaklas" && adim.bitis.hedef === "karabas") {
        const d = Math.hypot(p.x - kopek.kok.position.x, p.z - kopek.kok.position.z);
        if (!o.karabasKosuyor && d > KARABAS_UZAKLIK) {
          o.karabasKosuyor = true; kopek.havliyor = 0.8;
          this.hud.bildir("Hav hav! Karabaş peşinden koşuyor.", "bilgi", 3000);
        }
        if (o.karabasKosuyor && kopek.havliyor <= 0 && !this.mesgul) kopek.hedef.set(p.x, 0, p.z);
        this.olay({ tur: "yaklasti", hedef: "karabas", uzaklik: d });
      } else if (!this.mesgul) kopek.hedef.set(p.x - Math.sin(o.aci) * 1.6 + Math.cos(o.aci) * 1.2, 0, p.z - Math.cos(o.aci) * 1.6 - Math.sin(o.aci) * 1.2);
      kopek.guncelle(dt, p, b);
    }
    oyuncu.animasyon(dt, this.zaman);
    if (this.hoca?.kok.parent === b.sahne) {
      this.hoca.animasyon(dt, this.zaman);
      /* oyuncu yaklaşınca ona döner */
      const hp = this.hoca.kok.position, pp = oyuncu.kok.position;
      if (!this.konusan && Math.hypot(hp.x - pp.x, hp.z - pp.z) < 7) this.hoca.kok.rotation.y = lerpAci(this.hoca.kok.rotation.y, Math.atan2(pp.x - hp.x, pp.z - hp.z), 1 - Math.exp(-dt * 3));
    }
    if (!this.konusmaKamerasi(dt)) this.kontrol.kamera(this.goruntu.kamera, oyuncu.kok.position, dt, this.kameraEngeli);
    /* ortam: hava adım adım kararır */
    if (adim?.ortam?.gece !== undefined) this.kizilirmak.gece += (adim.ortam.gece - this.kizilirmak.gece) * (1 - Math.exp(-dt * 0.25));
    /* konuşurken fener karşıdakinin yüzüne tutulmaz */
    oyuncu.feneriYak(b === this.kizilirmak && o.envanter.takili("el-feneri") && this.kizilirmak.gece > 0.6 && !this.konusan);
    /* soğuk bölge: bere ve atkı yoksa hızla üşünür, istasyonun sobası ısıtır */
    if (b.soguk && !this.surus && !this.mesgul) {
      const kislik = (o.envanter.takili("bere") ? 1 : 0) + (o.envanter.takili("atki") ? 1 : 0);
      const soba = this.yayla ? Math.hypot(oyuncu.kok.position.x - this.yayla.istasyon.x, oyuncu.kok.position.z - this.yayla.istasyon.z) < 9 : false;
      o.isi = Math.max(0, Math.min(100, o.isi + dt * (soba ? 25 : -[4, 0.9, 0.25][kislik])));
      if (o.isi < 35 && kopek.havliyor <= 0 && Math.random() < dt * 0.3) { kopek.havliyor = 1; this.hud.bildir("Çok üşüyorsun! İstasyonun sobasına git ya da bere ve atkını tak.", "uyari", 3000); }
      if (o.isi <= 0) { o.isi = 1; this.siraya(() => this.usudun()); }
    }
    this.hud.isi(b.soguk ? o.isi : null);
    /* pusula görevi: yolda geri dönme ya da yoldan çok uzaklaşma */
    const py = b instanceof VeriBolgesi ? b.yerlesim.pusula : undefined;
    const pusula = !!adim?.ortam?.pusula && !!py;
    this.hud.pusulaVurgu(pusula);
    if (pusula && py && !this.surus) {
      const p = oyuncu.kok.position, y = (b as VeriBolgesi).yolda(py.yol, p.x, p.z);
      if (y) {
        o.enIleri = Math.max(o.enIleri, y.s);
        const sapti = y.s < o.enIleri - 10 || y.d > py.sapma;
        if (sapti && kopek.havliyor <= 0) { kopek.havliyor = 1.2; this.hud.bildir("Karabaş havlıyor: yanlış yön! Pusula kuzeyi gösteriyor.", "uyari", 2600); }
      }
    }
    b.guncelle(dt, this.zaman, oyuncu.kok.position);
    /* sandık hafifçe kıpırdar */
    const s = this.kizilirmak.nesneler.get("sandik-kapali");
    if (s && adim?.id === "sandik") s.rotation.y = -0.6 + Math.sin(this.zaman * 2) * 0.02;
    /* etkileşim */
    const y = this.surus || this.mesgul ? null : this.etkilesimBul();
    this.hud.etkilesim(y);
    if (this.kontrol.etkilesimIstegi) { this.kontrol.etkilesimIstegi = false; if (y) this.etkiles(y); }
    /* pusula kadranı: güney kameraya göre */
    const k = this.goruntu.kamera;
    this.hud.pusulaYonu(Math.atan2(k.position.x - oyuncu.kok.position.x, k.position.z - oyuncu.kok.position.z));
    haritaCiz(this.hud.harita, b, this.haritaDurumu());
    /* görev işareti */
    const h = this.hedefYeri();
    this.isaret.visible = !!h && !this.mesgul && !this.surus;
    if (h) this.isaret.position.set(h.p.x, b.yukseklik(h.p.x, h.p.z) + h.y + Math.abs(Math.sin(this.zaman * 3)) * 0.35, h.p.z);
    /* kendiliğinden kayıt */
    o.sonKayit += dt;
    if (o.sonKayit > OTOMATIK_KAYIT && !this.surus && !this.mesgul) this.kaydet();
  }

  /* ---------------- geliştirici ---------------- */
  private gelistiriciKur() {
    this.gelistirici = new GelistiriciPaneli({
      adimlar: GOREVLER.flatMap((g) => g.adimlar),
      simdikiAdim: () => this.o?.motor.adim?.id ?? null,
      bolge: () => this.aktif.ad,
      atla: (id) => this.siraya(() => this.atla(id)),
      bitir: () => { const il = this.o?.motor.ilerle(); if (il) this.siraya(() => this.ilerlemeIsle(il)); }
    });
    this.gelistirici.kok.hidden = true;
    this.kok.append(this.gelistirici.kok);
  }
  /** Bir adıma atlar: önceki adımların ödülleri verilir, oyuncu adımın yerine konur. */
  async atla(adimId: string) {
    const o = this.o; if (!o) return;
    this.surus = null; this.kontrol.kilitli = !!this.mesgul;
    this.yayla?.mbotBasaKoy();
    const oduller = o.motor.adimaAtla(adimId);
    o.envanter.durum = bosEnvanter();
    for (const d of oduller) o.envanter.ekle(d);
    const a = o.motor.adim!;
    if (!o.programlar.cizgi && o.motor.adimDurumu("istasyon") === "bitti") o.programlar.cizgi = { kod: { kip: "metin", bloklar: null, kod: LABLAR.cizgi.cozum } };
    this.sandikAcik(o.motor.adimDurumu("sandik") === "bitti");
    this.kizilirmak.gece = a.ortam?.gece ?? this.kizilirmak.gece;
    this.gorunumuGuncelle();
    await this.atlamaYerine(a);
    this.kaydet();
    await this.adimBaslat(a);
  }

  /** uçtan uca testler ve geliştirici için durum bilgisi */
  get test() {
    const o = this.o;
    return {
      adim: o?.motor.adim?.id ?? null,
      bitti: o?.motor.durum.bitti ?? false,
      bolge: this.aktif.ad,
      mesgul: this.mesgul,
      surus: this.surus && { sonuc: this.surus.sonuc.sonuc, bitti: this.surus.bitti },
      cizim: this.goruntu.bilgi,
      esitle: () => this.goruntu.esitle(),
      envanter: o && structuredClone(o.envanter.durum),
      oyuncu: o && { x: o.oyuncu.kok.position.x, z: o.oyuncu.kok.position.z },
      isi: o?.isi ?? null,
      /** oyuncuyu bir konuma ışınlar (test) */
      git: (x: number, z: number, kopekle = true) => { if (o) { o.oyuncu.kok.position.set(x, this.aktif.yukseklik(x, z), z); if (kopekle) o.kopek.kok.position.set(x + 1, this.aktif.yukseklik(x + 1, z), z); } },
      /** kameranın yatay açısı (test: W tuşunun yönünü belirlemek için) */
      kamera: (yaw: number) => { this.kontrol.yaw = yaw; },
      yerler: Object.fromEntries(this.aktif.etkilesimler.map((e) => [e.ad, { x: e.konum.x, z: e.konum.z }])),
      /** bölgenin girişleri ve adlı yerleri (test: haritadan bağımsız konumlar) */
      girisler: Object.fromEntries(Object.entries(this.aktif.girisler).map(([ad, g]) => [ad, { x: g.konum.x, z: g.konum.z, bakis: g.bakis }])),
      nokta: (ad: string) => { const p = this.aktif.yer(ad); return p && { x: p.x, z: p.z }; },
      /** adlı yolun belli bir uzunluktaki noktası (test: pusula ve yürüyüş) */
      yolNoktasi: (ad: string, oran: number) => this.aktif instanceof VeriBolgesi ? this.aktif.yolNoktasi(ad, oran) : null,
      atla: (id: string) => this.siraya(() => this.atla(id)),
      /** sırada iş yok (konuşma, kart ya da laboratuvar oyuncuyu beklemiyor) */
      bosta: this.bekleyen === 0
    };
  }
}

/** sıradaki hedefin üstünde zıplayan sarı ünlem */
function isaretKur(): THREE.Sprite {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
  x.fillStyle = "#ffd23f"; x.strokeStyle = "#1b1640"; x.lineWidth = 8;
  x.beginPath(); x.arc(64, 54, 40, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(44, 88); x.lineTo(64, 120); x.lineTo(84, 88); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = "#ffd23f"; x.fillRect(46, 80, 36, 12);
  x.fillStyle = "#1b1640"; x.font = "900 64px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("!", 64, 58);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true, fog: false }));
  s.scale.set(1.1, 1.1, 1); s.renderOrder = 10; s.visible = false;
  return s;
}
