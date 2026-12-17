/* Oyunun çekirdeği: bölgeler, kahraman, görev motoru, envanter, kayıt ve arayüzü birbirine bağlar.
   Hikâye verisi veri/ klasöründedir; burada yalnızca kuralların nasıl işletildiği vardır. */
import * as THREE from "three";
import { Goruntu } from "./cekirdek/goruntu";
import { Kontrol, lerpAci } from "./cekirdek/kontrol";
import { zeminAyarla } from "./cekirdek/zemin";
import type { Bolge, BolgeAdi } from "./bolge/bolge";
import { VeriBolgesi } from "./dunya/veriBolgesi";
import { bolgeVerisiYukle } from "./dunya/yukle";
import { VERI_BOLGELERI, BASLANGIC_BOLGESI } from "./veri/bolgeler";
import { boyaGetir, cogalt, hamBoy, kopya } from "./varlik/varliklar";
import type { Yayla } from "./bolgeler/yayla/yayla";
import { Surus } from "./bolgeler/yayla/surus";
import { Karakter, type Cinsiyet, type Hareket, type KarakterModeli } from "./karakter/kahraman";
import { Karabas } from "./karakter/karabas";
import { Suru } from "./karakter/suru";
import { konusmaSuresi } from "./karakter/yuz";
import { ses } from "./ses/ses";
import type { Konusma } from "./gorev/tipler";
import { GorevMotoru, type Ilerleme, type OyunOlayi } from "./gorev/motor";
import type { Adim, Eylem, LabAdi, Odul } from "./gorev/tipler";
import { Envanter, bosEnvanter } from "./envanter/envanter";
import { KayitDefteri, KAYIT_SURUMU, type Kayit } from "./kayit/kayit";
import { altKalite, ayarOku, ayarYaz, type Ayarlar } from "./ayar/ayar";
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
import { AkicilikBekcisi } from "./cekirdek/akicilik";
import { GOREVLER } from "./veri/gorevler";
import { KISILER, KONUSMALAR } from "./veri/konusmalar";
import { AKSESUARLAR, KARTLAR, PARCALAR } from "./veri/esyalar";
import { SAHNELER } from "./veri/sahneler";
import { YOLCULUKLAR } from "./veri/yolculuklar";
import { SahneOynatici, type SahneKisisi, type SahneNoktasi, type SahneOrtami } from "./sahne/sahne";
import { yolculukGoster } from "./arayuz/yolculuk";
import { GECIT } from "./veri/bolgeler/sivas-gar";
import { ROTA } from "./veri/bolgeler/sivas-merkez";
import { GOCUK } from "./veri/bolgeler/maden";
import { BATI, BATI_KAPI } from "./veri/bolgeler/divrigi";
import { Lamba } from "./dunya/lamba";
import { morsDegerlendir, morsIsiklari, morsOku } from "./gorev/mors";
import type { DunyaDuzenegi, IsikIzleyici } from "./lab/dunya";
import type { SinavSonucu } from "./gorev/sinav";
import { sinavGoster } from "./arayuz/sinav";
import { SINAVLAR } from "./veri/sinavlar";
import { YAN_GOREVLER } from "./veri/yanGorevler";
import type { YanGorev } from "./gorev/tipler";
import { DivrigiYolu, type UygulamaBaglami } from "./uygulama/divrigiYolu";
import { Turnuva } from "./uygulama/turnuva";
import { YanBolgeler } from "./uygulama/yanBolgeler";

type Yakin = { yer: string; yazi: string; eylemler: Eylem[]; adim: boolean; yan?: string };
/** kendiliğinden kayıt aralığı (saniye) */
const OTOMATIK_KAYIT = 60;
/** harita değişince artar: eski kayıtların konumu kullanılmaz */
const HARITA_SURUMU = 2;
const YURUME = 3.2, KOSMA = 6.2;
/** ilk adımda oyuncu Karabaş'tan bu kadar uzaklaşırsa köpek peşinden gelir (metre) */
const KARABAS_UZAKLIK = 14;
/** dünyadaki fenerler: hangi bölgede, hangi laboratuvarın programıyla, hangi adımdan sonra yanar */
const DUNYA_FENERLERI: { lamba: string; bolge: BolgeAdi; lab: string; adim: string; uyari?: string; gunIsigi?: boolean }[] = [
  { lamba: "kamp-feneri", bolge: "kangal", lab: "fener", adim: "cadir", uyari: "fener-bozuk" },
  { lamba: "iskele-feneri", bolge: "hafik", lab: "iskele", adim: "iskele-gece", gunIsigi: true }
];
/** gece düzeyinden (0 gündüz, 1 gece) gün ışığı (lüks): gündüz 10 000, gece 1 */
const gunIsigi = (gece: number) => 10000 * Math.pow(1e-4, Math.max(0, Math.min(1, gece)));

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
  sinavlar: Record<string, SinavSonucu>;
  yanGorevler: Record<string, number>;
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
  /** veriden kurulan bölgeler: gerektikçe yüklenir, sonra saklanır */
  private veriBolgeleri = new Map<string, VeriBolgesi>();
  private yuklenen = new Map<string, Promise<VeriBolgesi>>();
  /** açılış menüsünün arkasındaki bölge (oyunun başladığı yer) */
  private baslangic!: VeriBolgesi;
  /** şu an yüklü Kızılırmak bölgesi (Selim Hoca'nın kulübesi) */
  private get kizilirmak(): VeriBolgesi | undefined { return this.veriBolgeleri.get("kizilirmak"); }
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
  private akicilikBekcisi = new AkicilikBekcisi();
  private zaman = 0;
  private acilisAci = 0;
  private etkilesiyor = false;
  private yer = new THREE.Vector3();
  private sesli = false;
  /** bölgelerde duran kişiler (çoban) ve bölgeden bölgeye giden Selim Hoca */
  private kisiler = new Map<string, Karakter>();
  private hoca: Karakter | null = null;
  /** konuşmada şu an konuşan: kamera yüzüne yaklaşır */
  private konusan: { kisi: string; satir: number; yan: number; konum: THREE.Vector3 | null; dayanak: THREE.Vector3 | null; dayanakBakis?: boolean; bakOfset?: THREE.Vector3; aci: number; gecis: { p0: THREE.Vector3; b0: THREE.Vector3; t: number } | null } | null = null;
  /** konuşmada karakterlerin yavaşça döndüğü yönler (anlık dönüş göze titreme gibi görünür) */
  private donusler = new Map<THREE.Object3D, number>();
  /** konuşma kamerasının baktığı nokta (yumuşatılır: animasyonla oynayan baş kamerayı sarsmasın) */
  private bakis = new THREE.Vector3();
  private azHareket = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** kare kare ilerleyen işler (ara sahne kamerası, kapı, yürüyüş): false dönünce biter */
  private isler: ((dt: number) => boolean)[] = [];
  /** ara sahne ya da Mors cevabı kamerayı yönetiyor */
  private sahneKamerasi: { bak: THREE.Vector3 } | null = null;
  /** oynayan ara sahnenin kimliği (Mors ve laboratuvar kameraları ara sahne sayılmaz) */
  private araSahne: string | null = null;
  /** dünyadaki lambalar (bölge kurulurken söndürülmüş eklenir) */
  private lambalar = new Map<string, Lamba>();
  /** kamp feneri: oyuncunun fener programı dünyada çalışır */
  /** dünyadaki fenerler: oyuncunun programı (lamba adına göre) */
  private fenerler = new Map<string, { d: DunyaDuzenegi; iz: IsikIzleyici; kayit: unknown; uyarildi: boolean } | { hata: string; kayit: unknown }>();
  private fenerKuruluyor = new Set<string>();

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
    const bitti = yukleniyor(this.ekran, VERI_BOLGELERI[BASLANGIC_BOLGESI].yukleniyor);
    try {
      this.baslangic = await this.veriBolgesi(BASLANGIC_BOLGESI);
      this.bolgeSahnesi(this.baslangic);
      this.hoca = await Karakter.yukle("hoca");
    } finally { bitti(); }
    this.menu();
  }
  /** veriden bölgeyi kurar ve doldurur (bir kez) */
  private veriBolgesi(ad: string): Promise<VeriBolgesi> {
    let p = this.yuklenen.get(ad);
    if (!p) {
      const Y = VERI_BOLGELERI[ad].yerlesim;
      p = (async () => {
        const b = new VeriBolgesi(Y, await bolgeVerisiYukle(Y.veri), this.goruntu.profil.yogunluk);
        await b.doldur(
          async (yol, boy) => { const { kok } = await kopya(yol); boyaGetir(kok, boy); return kok; },
          async (yol, yerler, golge) => { const h = await hamBoy(yol); return cogalt(yol, yerler.map((y) => ({ x: y.x, y: y.y - 0.05, z: y.z, aci: y.aci, olcek: y.boy / h })), golge); },
          {
            kisi: async (model, ad) => { const k = await Karakter.yukle(model as KarakterModeli); this.kisiler.set(ad, k); return { kok: k.kok, guncelle: (dt, t) => k.animasyon(dt, t) }; },
            suru: async (model, merkez, r, adet) => { const s = await Suru.kur(model, merkez, r, adet); return { kok: s.kok, guncelle: (dt, _t, y) => s.guncelle(dt, y) }; },
            kopek: async (boy) => { const k = await Karabas.yukle(boy); return { kok: k.kok, guncelle: (dt) => k.bekle(dt) }; }
          }
        );
        this.veriBolgeleri.set(ad, b);
        return b;
      })();
      this.yuklenen.set(ad, p);
    }
    return p;
  }
  /** yüklü bölgelerdeki adlı nesne */
  private nesne(ad: string): THREE.Object3D | undefined {
    /* önce içinde bulunulan bölge: aynı adlı nesne (ör. minibüs) birkaç bölgede olabilir */
    if (this.aktif instanceof VeriBolgesi) { const n = this.aktif.nesneler.get(ad); if (n) return n; }
    for (const b of this.veriBolgeleri.values()) { const n = b.nesneler.get(ad); if (n) return n; }
    return undefined;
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
    const bolgeAdi: Record<string, string> = { kangal: "Kangal", "egri-kopru": "Eğri Köprü", hafik: "Hafik Gölü" };
    const yanGorevler = YAN_GOREVLER.filter((g) => o.motor.adimDurumu(g.acilis) === "bitti" || o.motor.durum.bitti).map((g) => {
      const i = o.yanGorevler[g.id] ?? 0;
      return { ad: g.ad, aciklama: g.aciklama, bolge: bolgeAdi[g.bolge] ?? g.bolge, siradaki: i < g.asamalar.length ? g.asamalar[i].yazi : null };
    });
    return { motor: o.motor, envanter: o.envanter, bolge: this.aktif, harita: this.haritaDurumu(), takDegisti: () => { this.gorunumuGuncelle(); this.kaydet(); }, yanGorevler };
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
      this.o = { yer, kahraman, motor, envanter, programlar: k ? { ...k.programlar } : {}, sure: k?.sure ?? 0, oyuncu, kopek, aci: k?.bakis ?? 0, isi: 100, enIleri: -Infinity, karabasKosuyor: false, sonKayit: 0, sinavlar: { ...(k?.sinavlar ?? {}) }, yanGorevler: { ...(k?.yanGorevler ?? {}) } };
      /* yarım kalan sürüş kaydedilmez: istasyona dönülür */
      if (motor.adim?.id === "surus") motor.adimaDon("istasyon");
      /* eski kayıt: hikâyeye sonradan eklenen, oyuncunun geçtiği yerden önceki adımlar bitmiş sayılır, ödülleri verilir */
      if (k) for (const d of motor.eksikleriTamamla()) envanter.ekle(d, "eski-kayit");
      const bolge: BolgeAdi = k?.bolge ?? BASLANGIC_BOLGESI;
      /* eski haritadaki konumlar ve adımın bölgesi dışındaki konumlar geçersiz: o kayıtlar adımın yerinden açılır */
      const adimBolgesi = motor.adim?.bolge;
      const serbest = (x: string) => x === "kizilirmak" || x === "yayla";
      const yerinde = !adimBolgesi || adimBolgesi === bolge || (serbest(adimBolgesi) && serbest(bolge) && motor.adimDurumu("kapi") === "bitti");
      const konum = k && yerinde && Number.isFinite(k.konum[0]) && (k.harita ?? 1) === HARITA_SURUMU ? new THREE.Vector3(k.konum[0], 0, k.konum[1]) : null;
      const adim = motor.adim;
      if (konum) await this.bolgeyeGec(bolge, { konum, bakis: k!.bakis });
      else if (adim) await this.atlamaYerine(adim);
      else { const b = await this.bolgeHazirla("kizilirmak"); await this.bolgeyeGec("kizilirmak", b.girisler.kulube); }
      if (this.aktif instanceof VeriBolgesi) this.aktif.gece = adim?.ortam?.gece ?? 1;
      this.dunyaDurumu();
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
    for (const b of this.veriBolgeleri.values()) b.gece = 0.3;
    this.kontrol.kilitli = false;
    this.bolgeSahnesi(this.baslangic);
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
      envanter: structuredClone(o.envanter.durum), programlar: o.programlar, sinavlar: o.sinavlar, yanGorevler: o.yanGorevler, sure: Math.round(o.sure), zaman: Date.now()
    };
    o.sonKayit = 0;
    const tamam = this.kayitlar.yaz(o.yer, k);
    if (!tamam && this.kayitlar.engellendi) this.hud.bildir("Oyun kaydedilemiyor: tarayıcı depolamaya izin vermiyor.", "uyari", 6000);
    return tamam;
  }

  /* ---------------- bölgeler ---------------- */
  private async bolgeHazirla(ad: BolgeAdi): Promise<Bolge> {
    if (VERI_BOLGELERI[ad]) return this.veriBolgesi(ad);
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
    /* yeni bölgenin ilk saniyelerindeki yükleme takılmaları sayılmaz */
    this.akicilikBekcisi.sifirla(3);
  }
  /** oyuncuyu ve Karabaş'ı bir bölgeye taşır */
  private async bolgeyeGec(ad: BolgeAdi, giris: { konum: THREE.Vector3; bakis: number }) {
    const o = this.o!;
    const degisiyor = ad !== this.aktif.ad;
    const yuklu = ad === "yayla" ? !!this.yayla : this.veriBolgeleri.has(ad);
    const bitti = degisiyor && !yuklu ? yukleniyor(this.ekran, ad === "yayla" ? "Divriği kapısı açılıyor…" : VERI_BOLGELERI[ad].yukleniyor) : () => {};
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
      this.goruntu.kamera.position.set(p.x - Math.sin(giris.bakis) * 6, o.oyuncu.kok.position.y + 3, p.z - Math.cos(giris.bakis) * 6);
      this.hud.etkilesim(null);
      if (b.soguk) o.isi = 100;
      /* ilk adımda Karabaş kampta bekler */
      const ky = b.yer("karabas");
      if (o.motor.adim?.id === "karabas" && ky) { o.kopek.kok.position.set(ky.x, b.yukseklik(ky.x, ky.z), ky.z); o.kopek.hedef.copy(o.kopek.kok.position); }
      o.kopek.sahnede = false;
      this.lambalariKur(b);
    } finally { bitti(); }
    this.dunyaDurumu();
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
  /** yan görevin aşaması sürerken olan olaylar (aşama ancak beklenen olay olursa geçilir) */
  private yanOlaylari: OyunOlayi[] | null = null;
  private olay(ol: OyunOlayi) {
    const o = this.o; if (!o) return;
    this.yanOlaylari?.push(ol);
    const il = o.motor.olay(ol);
    if (il) this.siraya(() => this.ilerlemeIsle(il));
  }
  private async ilerlemeIsle(il: Ilerleme) {
    const o = this.o; if (!o) return;
    for (const e of il.biten.sonra ?? []) await this.eylem(e);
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
    const kart = this.o ? KARTLAR.filter((k) => this.o!.envanter.kartVar(k.id)).length : 0;
    const metin = `${g.bitisKarti.metin} Topladığın Sivas kartı: ${kart} / ${KARTLAR.length}.`;
    const s = await this.kilitliyken(() => kartGoster(this.ekran, { etiket: { yazi: `${g.etiket.toUpperCase()} TAMAM` }, baslik: g.bitisKarti.baslik, metin, siradaki: g.bitisKarti.siradaki,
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
      case "sahne": await this.sahneOyna(e.id); return;
      case "yolculuk": await this.yolculuk(e.id, e.bolge, e.giris); return;
      case "uygulama":
        if (e.id === "mors") await this.morsCevabi();
        else if (e.id === "iskele") await this.iskeleAksami();
        else if (e.id === "gar") await this.gecitTreni();
        else if (e.id === "degirmen") await this.degirmenKanali();
        else if (e.id === "medrese") await this.ciniPanosu();
        else if (e.id === "labirent") await this.divrigiYolu.labirent();
        else if (e.id === "park") await this.divrigiYolu.vagon();
        else if (e.id === "tunel") await this.divrigiYolu.galeri();
        else if (e.id === "pano") await this.divrigiYolu.pano();
        else if (e.id === "robot") await this.turnuva.robotKur();
        else if (e.id === "sumo-1" || e.id === "sumo-2" || e.id === "sumo-3") await this.turnuva.mac(e.id);
        else if (e.id === "dostluk") await this.turnuva.dostluk();
        else if (e.id === "seviye") await this.yanBolgeler.seviye();
        else if (e.id === "kaplica") await this.yanBolgeler.kaplica();
        else if (e.id === "ezgi") await this.yanBolgeler.ezgi();
        else await this.rehberRobot();
        return;
      case "yanYolculuk": await this.yanYolculuk(); return;
      case "sinav": {
        const t = SINAVLAR[e.id]; if (!t) return;
        const sonuc = await this.kilitliyken(() => sinavGoster(this.ekran, t));
        o.sinavlar[e.id] = sonuc; this.kaydet();
        return;
      }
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
    /* turnuvada Hoca sahnenin önünde */
    if (o && this.aktif.ad === "sivas-merkez" && (o.motor.adimDurumu("sivas-don") === "bitti" || o.motor.durum.bitti)) {
      const y = this.aktif.yer("turnuva-hoca");
      if (y) { h.kok.position.set(y.x, this.aktif.yukseklik(y.x, y.z), y.z); h.kok.rotation.y = Math.PI / 2; h.hiz = 0; if (h.kok.parent !== this.aktif.sahne) this.aktif.sahne.add(h.kok); return; }
    }
    const yaylada = !!o && (o.motor.adimDurumu("kapi") === "bitti" || o.motor.adimDurumu("divrigi-tren") === "bitti" || o.motor.durum.bitti);
    /* yaylada önce kar labirentinin sonundaki masanın başında, küçük mBot gelince istasyonda */
    const labirentte = yaylada && !!o && o.motor.adimDurumu("labirent-gecis") !== "bitti" && o.motor.adimDurumu("istasyon") !== "bitti";
    const b = yaylada ? this.yayla : this.kizilirmak;
    /* kulübenin bölgesi henüz yüklenmediyse Hoca da görünmez */
    if (!b) { h.kok.removeFromParent(); return; }
    /* kapı çalınana kadar Hoca içeride (görünmez); sonra kapının eşiğinde */
    if (!yaylada && o && o.motor.adimDurumu("orman") !== "bitti" && !o.motor.durum.bitti) { h.kok.removeFromParent(); return; }
    const esik = yaylada ? null : this.dugumYeri("kulube", "esik");
    const y = b.yer(labirentte ? "labirent-masa" : yaylada ? "istasyon" : "kulube"); if (!y) return;
    const p = esik ?? (labirentte ? y.clone().add(new THREE.Vector3(1.3, 0, -1.2)) : yaylada ? y.clone().add(new THREE.Vector3(2.2, 0, -0.6)) : y.clone().add(new THREE.Vector3(-2.4, 0, 0.6)));
    h.kok.position.set(p.x, esik ? esik.y : b.yukseklik(p.x, p.z), p.z);
    h.kok.rotation.y = labirentte ? -2.4 : yaylada ? Math.PI * 0.75 : (this.nesne("kulube")?.rotation.y ?? 0);
    h.hiz = 0;
    if (h.kok.parent !== b.sahne) b.sahne.add(h.kok);
  }
  /** konuşan kişinin yüzü ve modeli */
  private konusanKim(kisi: string): { yuz: Karakter["yuz"] | null; goz: THREE.Object3D | null; kok: THREE.Object3D; karakter: Karakter | null } | null {
    const o = this.o; if (!o) return null;
    if (kisi === "kahraman") return { yuz: o.oyuncu.yuz, goz: o.oyuncu.gozNoktasi, kok: o.oyuncu.kok, karakter: o.oyuncu };
    if (kisi === "karabas") return { yuz: null, goz: o.kopek.gozNoktasi, kok: o.kopek.kok, karakter: null };
    const k = kisi === "hoca" ? this.hoca : this.kisiler.get(kisi);
    if (k && k.kok.parent === this.aktif.sahne) return { yuz: k.yuz, goz: k.gozNoktasi, kok: k.kok, karakter: k };
    return null;
  }
  private satirBasladi(s: Konusma, n: number) {
    const o = this.o; if (!o) return;
    for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) k?.yuz?.sus();
    const kim = this.konusanKim(s.kisi);
    const onceki = this.konusan;
    /* anlatıcı satırında kamera son konuşanda kalır (oyun kamerasına sıçramaz) */
    if (!kim) return;
    /* ilk satır: oyun kamerasından yumuşak geçiş; konuşan değişince kesme geçiş (çekim-karşı çekim); aynı kişi sürdürürse kamera yerinde kalır */
    const ayni = onceki && onceki.kisi === s.kisi;
    const kam = this.goruntu.kamera;
    this.konusan = ayni ? { ...onceki, satir: n } : { kisi: s.kisi, satir: n, yan: 0, konum: null, dayanak: null, aci: kim.kok.rotation.y,
      gecis: onceki || this.azHareket ? null : { p0: kam.position.clone(), b0: kam.position.clone().add(kam.getWorldDirection(new THREE.Vector3()).multiplyScalar(5)), t: 0 } };
    /* konuşmada Karabaş koşturmaz: olduğu yerde durur */
    o.kopek.hedef.copy(o.kopek.kok.position);
    kim.yuz?.konus(konusmaSuresi(s.metin));
    kim.yuz?.ifade(s.ifade ?? null);
    /* el kol: konuşan anlatır, ötekiler dinler */
    if (!this.azHareket) for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) if (k && k !== kim.karakter && k.kok.parent === this.aktif.sahne && k.kok.position.distanceTo(kim.kok.position) < 8) k.dinle();
    if (!this.azHareket) kim.karakter?.konusmaJesti(konusmaSuresi(s.metin) + 0.4);
    if (s.kisi === "karabas") { o.kopek.havliyor = 0.7; o.kopek.sevincli = 3; }
    /* konuşan ve kahraman birbirine döner */
    if (s.kisi !== "kahraman" && s.kisi !== "karabas") {
      const p = o.oyuncu.kok.position, q = kim.kok.position;
      this.donusler.set(kim.kok, Math.atan2(p.x - q.x, p.z - q.z));
      o.aci = Math.atan2(q.x - p.x, q.z - p.z);
      if (!ayni) this.konusan.aci = Math.atan2(p.x - q.x, p.z - q.z);
    } else if (!ayni) this.konusan.aci = s.kisi === "kahraman" ? o.aci : kim.kok.rotation.y;
  }
  private konusmaBitti() {
    this.konusan = null;
    this.donusler.clear();
    const o = this.o; if (!o) return;
    for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) { k?.yuz?.sus(); k?.yuz?.ifade(null); k?.jestBitir(); }
    /* oyun kamerası kameranın şu anki yerinden devam eder: konuşma bitince sıçrama olmaz */
    const kam = this.goruntu.kamera.position, p = o.oyuncu.kok.position;
    this.kontrol.yaw = Math.atan2(kam.x - p.x, kam.z - p.z);
  }
  /** konuşma kamerası: konuşanın yüzüne, biraz yandan bakar; az hareket ayarında kesme geçiş */
  private konusmaKamerasi(dt: number): boolean {
    const k = this.konusan; if (!k || !this.o) return false;
    const kim = this.konusanKim(k.kisi); if (!kim?.goz) return false;
    /* konuşan yavaşça döner; kamera dönüşün sonundaki yöne göre kurulur, dönüşü kovalamaz */
    for (const [obj, a] of this.donusler) obj.rotation.y = lerpAci(obj.rotation.y, a, 1 - Math.exp(-dt * 8));
    const goz = kim.goz.getWorldPosition(new THREE.Vector3());
    const ileri = new THREE.Vector3(Math.sin(k.aci), 0, Math.cos(k.aci));
    /* bakış gözün biraz altına: baş görüntünün üst üçte birinde kalır, konuşma kutusu yüzü örtmez */
    let bak = goz.clone().add(new THREE.Vector3(0, k.kisi === "karabas" ? -0.05 : -0.32, 0));
    /* Karabaş soluk soluğa başını sallar: bakış başın değil gövdenin üstündeki sabit bir noktaya kurulur, kamera sallanmaz */
    if (k.kisi === "karabas") { k.bakOfset ??= bak.clone().sub(kim.kok.position); bak = kim.kok.position.clone().add(k.bakOfset); }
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
    const hedef = k.konum, kam = this.goruntu.kamera;
    if (k.gecis && k.gecis.t < 1) {
      /* oyun kamerasından ilk çekime: 0,8 sn, hızı sıfırdan başlayıp sıfırda biten geçiş */
      k.gecis.t = Math.min(1, k.gecis.t + dt / 0.8);
      const x = k.gecis.t, e = x * x * (3 - 2 * x);
      kam.position.lerpVectors(k.gecis.p0, hedef, e);
      this.bakis.lerpVectors(k.gecis.b0, bak, e);
    } else {
      /* çekim sabit: kamera yerinde durur, yalnız bakış konuşanın başını yumuşakça izler */
      kam.position.copy(hedef);
      if (k.gecis === null && !k.dayanakBakis) { this.bakis.copy(bak); }
      this.bakis.lerp(bak, 1 - Math.exp(-dt * 3));
    }
    k.dayanakBakis = true;
    kam.lookAt(this.bakis);
    return true;
  }

  /* ---------------- görünüm ---------------- */
  /** kamptaki sandığın açık ya da kapalı görünmesi */
  private sandikAcik(acik: boolean) {
    const k = this.nesne("sandik-kapali"), a = this.nesne("sandik-acik");
    if (k) k.visible = !acik;
    if (a) a.visible = acik;
  }
  /** takılı aksesuarları kahramanın üstünde göster */
  private gorunumuGuncelle() {
    const o = this.o; if (!o) return;
    if (o.oyuncu.gozluk) o.oyuncu.gozluk.visible = o.envanter.takili("gozluk");
    o.oyuncu.kislikGiy(o.envanter.takili("bere"), o.envanter.takili("atki"));
    o.oyuncu.madalyaTak(o.envanter.takili("madalya"));
  }
  /** görevin hedef yazısı; görev başka bölgedeyse oraya dönüş */
  private hedefYaz() {
    const a = this.o?.motor.adim;
    if (!a) { this.hud.hedef(null); return; }
    const geri = this.donusYolu(a.bolge);
    this.hud.hedef(geri ? geri.yazi : a.hedef);
  }
  /** görev başka bölgedeyken oraya dönüş yolu (serbest geçişler: Kızılırmak → Hafik ↔ yayla) */
  private donusYolu(hedef: BolgeAdi): { yazi: string; yer: string } | null {
    const b = this.aktif.ad; if (hedef === b) return null;
    if (b === "kizilirmak" && hedef === "hafik") return { yazi: "Hafik yolundan göle git", yer: "hafik-yolu" };
    return null;
  }
  /** görev işaretinin dünyadaki yeri */
  private hedefYeri(): { p: THREE.Vector3; y: number } | null {
    const o = this.o, a = o?.motor.adim; if (!o || !a) return null;
    if (a.bolge !== this.aktif.ad) {
      const geri = this.donusYolu(a.bolge); if (!geri) return null;
      const p = this.aktif.yer(geri.yer);
      return p ? { p, y: geri.yer === "kapi" ? 9 : 3 } : null;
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
    /* Divriği treninden sonra yayla ile Sivas merkezi arasında gidilir */
    if (o.motor.adimDurumu("divrigi-tren") === "bitti" || o.motor.durum.bitti) {
      if (this.aktif.ad === "sivas-merkez" && yakinda("gar-yolu")) return { yer: "gar-yolu", yazi: "Divriği trenine bin", eylemler: [{ tur: "bolgeGec", bolge: "yayla", giris: "kapi" }], adim: false };
      if (this.aktif.ad === "yayla" && yakinda("geri")) return { yer: "geri", yazi: "Trenle Sivas'a dön", eylemler: [{ tur: "bolgeGec", bolge: "sivas-merkez", giris: "gar" }], adim: false };
    }
    /* Hafik yolu açıldıktan sonra kulübe ile göl arasında gidilir */
    if (o.motor.adimDurumu("hafik-yol") === "bitti" || o.motor.durum.bitti) {
      if (this.aktif.ad === "kizilirmak" && yakinda("hafik-yolu")) return { yer: "hafik-yolu", yazi: "Hafik Gölü'ne yürü", eylemler: [{ tur: "bolgeGec", bolge: "hafik", giris: "varis" }], adim: false };
    }
    /* turnuvaya gelindikten sonra: minibüs durağından yan yolculuklar, yan bölgelerden ve Divriği'den dönüş */
    if (o.motor.adimDurumu("sivas-don") === "bitti" || o.motor.durum.bitti) {
      if (this.aktif.ad === "sivas-merkez" && yakinda("otogar")) return { yer: "otogar", yazi: "Minibüse bin: yan yolculuklar", eylemler: [{ tur: "yanYolculuk" }], adim: false };
      const donus: Partial<Record<BolgeAdi, string>> = { gokpinar: "gokpinar-don", kaplica: "kaplica-don", sarkisla: "sarkisla-don" };
      const d = donus[this.aktif.ad as BolgeAdi];
      if (d && yakinda("donus")) return { yer: "donus", yazi: "Minibüsle Sivas'a dön", eylemler: [{ tur: "yolculuk", id: d, bolge: "sivas-merkez", giris: "otogar" }], adim: false };
      if (this.aktif.ad === "divrigi" && yakinda("durak")) return { yer: "durak", yazi: "Minibüsle Sivas'a dön", eylemler: [{ tur: "yolculuk", id: "divrigi-sivas", bolge: "sivas-merkez", giris: "turnuva" }], adim: false };
    }
    /* turnuvada robot programlandıktan sonra masa hep açık (programı değiştirip maçı yeniden oynamak için) */
    if (this.aktif.ad === "sivas-merkez" && yakinda("arena-masa") && (o.motor.adimDurumu("sumo-lab") === "bitti" || o.motor.durum.bitti))
      return { yer: "arena-masa", yazi: "Sumo robotunu programla", eylemler: [{ tur: "lab", lab: "sumo" }], adim: false };
    /* isteğe bağlı yan görev */
    const yan = this.yanGorevBul((ad) => yakinda(ad));
    if (yan) return yan;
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
        if (y.yan) this.yanOlaylari = [];
        for (const e of y.eylemler) await this.eylem(e);
        if (y.adim) this.olay({ tur: "etkilesti", yer: y.yer });
        if (y.yan) { const olaylar = this.yanOlaylari ?? []; this.yanOlaylari = null; await this.yanGorevIlerle(y.yan, olaylar); }
      } finally { this.etkilesiyor = false; }
    });
  }
  /** soğuktan donunca kulübede ısınır */
  private async usudun() {
    const o = this.o; if (!o) return;
    o.isi = 100;
    { const b = await this.bolgeHazirla("kizilirmak"); await this.bolgeyeGec("kizilirmak", b.girisler.kulube); }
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
  /** gerçek kare süresiyle her karede çağrılır: takılma sürerse kaliteyi bir basamak düşürür */
  akicilik(gercekDt: number) {
    /* masadaki ağır anlar dünyanın kalitesini düşürmesin */
    if (this.labda) { this.akicilikBekcisi.sifirla(2); return; }
    if (!this.ayar.kaliteOto || this.gelistirici || !this.akicilikBekcisi.olc(gercekDt)) return;
    const alt = altKalite(this.ayar.kalite);
    if (!alt) return;
    this.ayar = { ...this.ayar, kalite: alt }; ayarYaz(this.ayar);
    this.goruntu.kaliteUygula(alt);
    this.hud.bildir("Oyun daha akıcı olsun diye grafik kalitesini düşürdüm. Ayarlar'dan değiştirebilirsin.", "bilgi", 5000);
  }
  kare(dt: number) {
    this.zaman += dt;
    const o = this.o;
    if (!o) this.acilisKaresi(dt);
    else this.oyunKaresi(o, dt);
    /* çalışma masası tüm ekranı kapatır: arkadaki dünyayı boşuna çizme (masa kendi sahnesini çizer) */
    if (!this.labda) this.goruntu.ciz(dt);
    this.gelistirici?.kare(dt, this.goruntu.bilgi);
  }
  private acilisKaresi(dt: number) {
    /* açılışta kamera nehir kıyısında yavaşça döner */
    this.acilisAci += dt * 0.05;
    if (!this.baslangic) return;
    const b = this.baslangic, A = b.yerlesim.acilis, k = this.goruntu.kamera;
    const x = A.merkez[0] + Math.sin(this.acilisAci) * A.yaricap, z = A.merkez[1] + Math.cos(this.acilisAci) * A.yaricap;
    k.position.set(x, b.yukseklik(x, z) + A.yukseklik, z);
    k.lookAt(A.bak[0], b.yukseklik(A.bak[0], A.bak[1]) + 1.5, A.bak[1]);
    b.guncelle(dt, this.zaman, this.yer.set(A.merkez[0], 0, A.merkez[1]));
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
      oyuncu.kok.rotation.y = this.konusan ? lerpAci(oyuncu.kok.rotation.y, o.aci, 1 - Math.exp(-dt * 8)) : o.aci;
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
    if (this.isler.length) this.isler = this.isler.filter((f) => f(dt));
    if (this.sahneKamerasi) this.sahneSuresi += dt * 1000;
    /* kucakta taşınan (kuzu): ellerin önünde, karakterle birlikte döner */
    for (const t of this.tasinan.values()) {
      const r = t.kim.kok.rotation.y, p = t.kim.kok.position;
      t.nesne.position.set(p.x + Math.sin(r) * 0.36, p.y + 0.5, p.z + Math.cos(r) * 0.36); t.nesne.rotation.y = r + Math.PI / 2;
      t.kim.hareket = "tasi";
    }
    oyuncu.animasyon(dt, this.zaman);
    if (this.hoca?.kok.parent === b.sahne) {
      this.hoca.animasyon(dt, this.zaman);
      /* oyuncu yaklaşınca ona döner */
      const hp = this.hoca.kok.position, pp = oyuncu.kok.position;
      if (!this.konusan && !this.sahneKamerasi && Math.hypot(hp.x - pp.x, hp.z - pp.z) < 7) this.hoca.kok.rotation.y = lerpAci(this.hoca.kok.rotation.y, Math.atan2(pp.x - hp.x, pp.z - hp.z), 1 - Math.exp(-dt * 3));
    }
    /* Karabaş ocak başında yatıyor: kulübeden çıkılınca kalkıp eşikten yanına gelir */
    if (kopek.sahnede && !this.sahneKamerasi && adim?.id !== "kulube") {
      kopek.sahnede = false;
      const e = this.dugumYeri("kulube", "esik");
      if (e) { kopek.kok.position.copy(e); kopek.hedef.copy(e); }
    }
    if (this.sahneKamerasi) this.goruntu.kamera.lookAt(this.sahneKamerasi.bak);
    else if (!this.konusmaKamerasi(dt)) this.kontrol.kamera(this.goruntu.kamera, oyuncu.kok.position, dt, this.kameraEngeli);
    this.fenerKaresi(dt);
    /* ortam: hava adım adım kararır */
    if (adim?.ortam?.gece !== undefined && b instanceof VeriBolgesi && !this.iskeleDenemesi && !this.geceSahnede) b.gece += (adim.ortam.gece - b.gece) * (1 - Math.exp(-dt * 0.25));
    /* konuşurken fener karşıdakinin yüzüne tutulmaz */
    oyuncu.feneriYak(b instanceof VeriBolgesi && o.envanter.takili("el-feneri") && b.gece > 0.6 && !this.konusan && !this.sahneKamerasi);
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
    const s = this.nesne("sandik-kapali");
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

  /* ---------------- dünya durumu, lambalar ---------------- */
  /** nesnenin adlı düğümünün dünyadaki yeri (ör. kulübenin eşiği) */
  private dugumYeri(nesne: string, dugum: string): THREE.Vector3 | null {
    const d = this.nesne(nesne)?.getObjectByName(dugum);
    return d ? d.getWorldPosition(new THREE.Vector3()) : null;
  }
  /** bölgenin lambaları bir kez, söndürülmüş kurulur */
  private lambalariKur(b: Bolge) {
    if (!(b instanceof VeriBolgesi)) return;
    const kur = (ad: string, nesne: string, dugum: string, secenek: Parameters<typeof Lamba.kur>[2]) => {
      const n = b.nesneler.get(nesne); if (!n || this.lambalar.has(ad)) return;
      const l = Lamba.kur(n, dugum, secenek); if (l) this.lambalar.set(ad, l);
    };
    kur("kamp-feneri", "fener-diregi", "lamba", { cam: "fener_cam", guc: 3.2, mesafe: 13, hale: 1.6 });
    kur("usta-lamba", "usta-lamba", "lamba", { cam: "fener_cam", renk: 0xfff0c8, guc: 3, mesafe: 9, hale: 5 });
    kur("oyuncu-lamba", "oyuncu-lamba", "lamba", { cam: "fener_cam", renk: 0xff5040, guc: 2.6, mesafe: 8, hale: 1.4 });
    kur("ocak", "kulube", "ocak_isik", { renk: 0xff8a30, guc: 1.4, mesafe: 7, hale: 2.4 });
    /* Pılır Höyük canlandırması: saydam, hafif ışıyan göl evleri */
    for (const ad of ["gol-evi-1", "gol-evi-2", "gol-evi-3"]) b.nesneler.get(ad)?.traverse((x) => {
      const m = x as THREE.Mesh; if (!m.isMesh) return;
      const yeni = (m.material as THREE.MeshStandardMaterial).clone(); yeni.transparent = true; yeni.opacity = 0.55; yeni.depthWrite = false; yeni.emissive.set(0xffd9a0); yeni.emissiveIntensity = 0.35;
      m.material = yeni; m.castShadow = false;
    });
    kur("iskele-feneri", "iskele-feneri", "lamba", { cam: "fener_cam", renk: 0xffd070, guc: 3.4, mesafe: 14, hale: 2.2 });
    /* hemzemin geçidin lambaları: her direkte iki kırmızı lamba */
    for (const i of [1, 2]) for (const [k, d] of [["a", "lamba1"], ["b", "lamba2"]] as const) kur(`gecit-${i}${k}`, `gecit-lambasi-${i}`, d, { renk: 0xff2a14, guc: 2.2, mesafe: 9, hale: 0.9 });
    /* çini panosunun eksik çinileri: her biri kendi malzemesiyle (rengi programla değişir) */
    for (const n of [1, 2, 3]) b.nesneler.get("cini-panosu")?.getObjectByName(`eksik_${n}`)?.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.material = (m.material as THREE.MeshStandardMaterial).clone(); });
    if (b.ad === "sivas-merkez") this.muzeKatiKur(b);
  }
  /** Kongre Binası'nın önündeki meydana müze katının ölçekli planı: ahşap döşemeli koridor, kenarında direkler, giriş ve salon kapısı */
  private muzeKatiKur(b: VeriBolgesi) {
    if (b.nesneler.has("muze-kati")) return;
    void import("./lab/cizgi").then(({ MUZE_PISTI }) => {
      if (b.nesneler.has("muze-kati")) return;
      const k = ROTA.olcek, yari = (MUZE_PISTI.koridor ?? 26) * k / 2;
      const dunya = (x: number, y: number) => new THREE.Vector3(ROTA.bas[0] + x * k, 0, ROTA.bas[1] - y * k);
      const grup = new THREE.Group(); grup.name = "muze-kati";
      const zemin = new THREE.MeshStandardMaterial({ color: 0xd9c49c, roughness: 0.9 }), direk = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.7 });
      const yol = MUZE_PISTI.yol.map(([x, y]) => dunya(x, y));
      /* köşeleri yuvarlamadan, her parça ayrı dikdörtgen */
      const parcalar: [THREE.Vector3, THREE.Vector3][] = [];
      let bas = yol[0];
      for (let i = 1; i < yol.length; i++) {
        const onceki = new THREE.Vector3().subVectors(yol[i - 1], bas).normalize(), simdi = new THREE.Vector3().subVectors(yol[i], yol[i - 1]).normalize();
        if (i > 1 && onceki.dot(simdi) < 0.95) { parcalar.push([bas, yol[i - 1]]); bas = yol[i - 1]; }
      }
      parcalar.push([bas, yol[yol.length - 1]]);
      for (const [a, c] of parcalar) {
        const boy = a.distanceTo(c) + yari * 2, orta = a.clone().add(c).multiplyScalar(0.5), aci = Math.atan2(c.x - a.x, c.z - a.z);
        const m = new THREE.Mesh(new THREE.BoxGeometry(yari * 2, 0.06, boy), zemin);
        m.position.set(orta.x, b.yukseklik(orta.x, orta.z) + 0.04, orta.z); m.rotation.y = aci; m.receiveShadow = true; grup.add(m);
        const yan = new THREE.Vector3(Math.cos(aci), 0, -Math.sin(aci)), ileri = new THREE.Vector3(Math.sin(aci), 0, Math.cos(aci));
        for (let t = -boy / 2; t <= boy / 2; t += 1.6) for (const s of [-1, 1]) {
          const p = orta.clone().addScaledVector(ileri, t).addScaledVector(yan, s * (yari + 0.15));
          const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), direk);
          d.position.set(p.x, b.yukseklik(p.x, p.z) + 0.45, p.z); grup.add(d);
        }
      }
      const isaret = (p: THREE.Vector3, renk: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(yari * 2, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: renk })); m.position.set(p.x, b.yukseklik(p.x, p.z) + 0.06, p.z); return m; };
      const g = isaret(yol[0], 0x2fbf5b); g.rotation.y = Math.PI / 2; grup.add(g);
      const son = yol[yol.length - 1], sondan = yol[yol.length - 4];
      const s2 = isaret(son, 0xb5473a); s2.rotation.y = Math.atan2(son.x - sondan.x, son.z - sondan.z) + Math.PI / 2; grup.add(s2);
      b.sahne.add(grup); b.nesneler.set("muze-kati", grup);
    });
  }
  /** kayıttan ya da atlamadan sonra dünyanın görevle uyumlu hâli: sandık, iskele, kulübenin kapısı, Hoca, Karabaş */
  private dunyaDurumu() {
    const o = this.o; if (!o) return;
    const bitti = (id: string) => o.motor.adimDurumu(id) === "bitti" || o.motor.durum.bitti;
    this.sandikAcik(bitti("sandik"));
    const iskele = this.nesne("iskele"); if (iskele) iskele.visible = !bitti("mors-cevap");
    /* maden: rayların sonundaki göçük; Divriği: pano asıldıktan sonra kapının yanında */
    if (this.aktif.ad === "maden") this.divrigiYolu.madenSusle(this.aktif, GOCUK);
    if (this.aktif.ad === "sivas-merkez") void this.turnuva.susle({ robot: bitti("robot-kur"), kupa: bitti("sumo-3") });
    if (this.aktif.ad === "gokpinar") this.yanBolgeler.havuzKur();
    if (this.aktif.ad === "kaplica") this.yanBolgeler.panoKur();
    if (this.aktif.ad === "sarkisla") this.yanBolgeler.kutuKur();
    if (this.aktif.ad === "divrigi" && bitti("pano")) { const y = this.aktif.yer("pano"); if (y) { this.divrigiYolu.panoKur(this.aktif, y, BATI_KAPI, BATI); this.divrigiYolu.ekranCiz({ satirlar: ["Hos geldiniz", "Ziyaretci: 2"], isik: true }); } }
    /* kapı çalındıktan sonra kulübenin kapısı açık, ocak yanıyor */
    const kapi = this.nesne("kulube")?.getObjectByName("kapi_kanadi");
    if (kapi) kapi.rotation.y = bitti("orman") ? 1.75 : 0;
    this.lambalar.get("ocak")?.yak(bitti("orman") ? 1 : 0);
    if (!bitti("mors-cevap")) { this.lambalar.get("usta-lamba")?.yak(0); this.lambalar.get("oyuncu-lamba")?.yak(0); }
    for (const g of YAN_GOREVLER) g.asamalar.forEach((a, i) => { if (a.gizle) { const n = this.nesne(a.gizle); if (n) n.visible = (o.yanGorevler[g.id] ?? 0) <= i; } });
    /* Sivas: bariyer kalkık, geçidin lambaları sönük; panonun çinileri, değirmenin kapağı */
    for (const ad of ["bariyer-1", "bariyer-2"]) for (const k of ["kol", "kol_bant"]) { const n = this.nesne(ad)?.getObjectByName(k); if (n) n.rotation.z = Math.PI / 2; }
    for (const ad of ["gecit-1a", "gecit-1b", "gecit-2a", "gecit-2b"]) this.lambalar.get(ad)?.yak(0);
    if (bitti("medrese-pano")) this.ciniBoya([true, true, true]);
    const kuzu = this.nesne("kuzu");
    if (kuzu && this.aktif.ad === "kangal" && (o.yanGorevler.kuzu ?? 0) === 2) this.tasinan.set("kuzu", { nesne: kuzu, kim: o.oyuncu });
    else if (this.tasinan.has("kuzu") && this.aktif.ad !== "kangal") { this.tasinan.delete("kuzu"); o.oyuncu.hareket = null; }
    this.hocaYerlestir();
    /* sıcaklık ölçülene kadar Karabaş ocağın başında yatar */
    if (o.motor.adim?.id === "kulube" && this.aktif.ad === "kizilirmak") {
      const ocak = this.dugumYeri("kulube", "ocak_onu");
      if (ocak) { o.kopek.sahnede = true; o.kopek.kok.position.copy(ocak); o.kopek.kok.rotation.y = Math.PI * 0.6; o.kopek.oynat("Yat"); }
    }
  }

  /* ---------------- ara sahneler ---------------- */
  /** kamerayı yumuşakça bir yere götürür (az hareket ya da "hemen": kesme geçiş) */
  private kameraGit(konum: THREE.Vector3, bak: THREE.Vector3, sure: number, hemen: boolean, iptal?: AbortSignal): Promise<void> {
    const kam = this.goruntu.kamera;
    const sk = (this.sahneKamerasi ??= { bak: kam.position.clone().add(kam.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)) });
    if (hemen || sure <= 0) { kam.position.copy(konum); sk.bak.copy(bak); return Promise.resolve(); }
    const p0 = kam.position.clone(), b0 = sk.bak.clone();
    let t = 0;
    return new Promise((coz) => {
      this.isler.push((dt) => {
        t += dt * 1000;
        const x = iptal?.aborted ? 1 : Math.min(1, t / sure), e = x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
        kam.position.lerpVectors(p0, konum, e); sk.bak.lerpVectors(b0, bak, e);
        if (x >= 1) { coz(); return false; }
        return true;
      });
    });
  }
  /** kare kare bekleme (deterministik test kipinde de doğru süre) */
  private bekle(ms: number, iptal?: AbortSignal): Promise<void> {
    let t = 0;
    return new Promise((coz) => { this.isler.push((dt) => { t += dt * 1000; if (t >= ms || iptal?.aborted) { coz(); return false; } return true; }); });
  }
  private sahneOrtami(): SahneOrtami {
    const nokta = (n: SahneNoktasi): THREE.Vector3 => {
      if (Array.isArray(n)) return new THREE.Vector3(...n);
      if ("x" in n) return new THREE.Vector3(n.x, this.aktif.yukseklik(n.x, n.z) + n.h, n.z);
      const p = (n.dugum === "kok" ? kisi(n.nesne)?.position.clone() : this.dugumYeri(n.nesne, n.dugum)) ?? new THREE.Vector3();
      if (n.ofset) p.add(new THREE.Vector3(...n.ofset));
      return p.add(new THREE.Vector3(0, n.yukari ?? 0, 0));
    };
    const insanBul = (k: SahneKisisi): Karakter | null => k === "oyuncu" ? this.o!.oyuncu : k === "hoca" ? this.hoca : this.kisiler.get(k) ?? null;
    const kisi = (k: SahneKisisi): THREE.Object3D | null => k === "karabas" ? this.o!.kopek.kok : k === "mbot" ? this.yayla?.buyukMbot.kok ?? null : insanBul(k)?.kok ?? this.nesne(k) ?? null;
    /* yürüyüşte yer: başta ve sonda verilen yükseklik, arada arazinin inişi çıkışı eklenir */
    const yerY = (bas: THREE.Vector3, hedef: THREE.Vector3, x: number, p: THREE.Vector3) => {
      const b = this.aktif, z0 = b.yukseklik(bas.x, bas.z), z1 = b.yukseklik(hedef.x, hedef.z);
      return bas.y + (hedef.y - bas.y) * x + (b.yukseklik(p.x, p.z) - (z0 + (z1 - z0) * x));
    };
    const yuz = (obj: THREE.Object3D, hedef: THREE.Vector3) => { obj.rotation.y = Math.atan2(hedef.x - obj.position.x, hedef.z - obj.position.z); };
    return {
      kamera: (k, b, sure, hemen, iptal) => this.kameraGit(nokta(k), nokta(b), sure, hemen, iptal),
      yuru: (k, h, hiz, bak, hemen, iptal) => {
        const obj = kisi(k); if (!obj) return Promise.resolve();
        if (obj.parent !== this.aktif.sahne) this.aktif.sahne.add(obj);
        const hedef = nokta(h), bas = obj.position.clone(), uzun = Math.hypot(hedef.x - bas.x, hedef.z - bas.z);
        const karabas = k === "karabas" ? this.o!.kopek : null, insan = k === "karabas" ? null : insanBul(k);
        if (karabas) karabas.sahnede = true;
        const bitir = () => { obj.position.copy(hedef); if (bak) yuz(obj, nokta(bak)); if (insan) insan.hiz = 0; if (karabas) karabas.oynat("Bekle"); if (k === "oyuncu") this.o!.aci = obj.rotation.y; };
        if (hemen || uzun < 0.05) { bitir(); return Promise.resolve(); }
        yuz(obj, hedef);
        if (karabas) karabas.oynat(hiz > 3 ? "Kos" : "Yuru", hiz > 3 ? 1.1 : hiz / 2.6);
        let yol = 0;
        return new Promise((coz) => {
          this.isler.push((dt) => {
            yol += hiz * dt;
            const x = iptal.aborted ? 1 : Math.min(1, yol / uzun);
            obj.position.lerpVectors(bas, hedef, x);
            obj.position.y = yerY(bas, hedef, x, obj.position);
            if (insan) insan.hiz = hiz;
            if (k === "oyuncu") this.o!.aci = obj.rotation.y;
            if (x >= 1) { bitir(); coz(); return false; }
            return true;
          });
        });
      },
      koy: (k, h, bak) => {
        const obj = kisi(k); if (!obj) return;
        if (obj.parent !== this.aktif.sahne) this.aktif.sahne.add(obj);
        obj.position.copy(nokta(h)); if (bak) yuz(obj, nokta(bak));
        if (k === "karabas") this.o!.kopek.sahnede = true;
      },
      anim: (k, ad) => { if (k === "karabas") { this.o!.kopek.sahnede = true; this.o!.kopek.oynat(ad as "Yat"); } },
      kapi: (n, d, aci, sure, hemen, iptal) => {
        const kanat = this.nesne(n)?.getObjectByName(d); if (!kanat) return Promise.resolve();
        if (!hemen) ses.cal("kapi");
        const a0 = kanat.rotation.y;
        if (hemen) { kanat.rotation.y = aci; return Promise.resolve(); }
        let t = 0;
        return new Promise((coz) => { this.isler.push((dt) => { t += dt * 1000; const x = iptal.aborted ? 1 : Math.min(1, t / sure); kanat.rotation.y = a0 + (aci - a0) * (1 - (1 - x) ** 2); if (x >= 1) { coz(); return false; } return true; }); });
      },
      isik: (n, d, guc, sure, hemen, iptal) => {
        const l = n === "kulube" && d === "ocak_isik" ? this.lambalar.get("ocak") : undefined; if (!l) return Promise.resolve();
        const hedef = Math.min(1, guc / 4);
        if (hemen) { l.yak(hedef); return Promise.resolve(); }
        let t = 0;
        return new Promise((coz) => { this.isler.push((dt) => { t += dt * 1000; const x = iptal.aborted ? 1 : Math.min(1, t / sure); l.yak(hedef * x); if (x >= 1) { coz(); return false; } return true; }); });
      },
      diyalog: (id, iptal) => this.sahneDiyalogu(id, iptal),
      bekle: (ms, iptal) => this.bekle(ms, iptal),
      diger: (a, hemen, iptal) => this.sahneAdimi(a, hemen, iptal, { nokta, kisi, insanBul, yuz, yerY })
    };
  }
  /** sahnenin içindeki konuşma: konuşma kamerası değil, sahnenin kamerası kalır */
  private sahneDiyalogu(id: string, iptal: AbortSignal) {
    return diyalogGoster(this.ekran, KONUSMALAR[id] ?? [], KISILER, { sesli: this.sesli, kahramanResmi: this.o?.kahraman, iptal, satir: (s) => { const k = s.kisi === "karabas" ? null : this.konusanKim(s.kisi); for (const x of [this.o?.oyuncu, this.hoca, ...this.kisiler.values()]) x?.yuz?.sus(); k?.yuz?.konus(konusmaSuresi(s.metin)); k?.yuz?.ifade(s.ifade ?? null); } });
  }
  /** sahne süresi (test: sahneler 15 saniyeyi geçmesin) */
  private sahneSuresi = 0;
  private sonSahne: { id: string; sure: number } | null = null;
  private geceSahnede = false;
  private tasinanKisi(k: Karakter) { for (const t of this.tasinan.values()) if (t.kim === k) return true; return false; }
  /** sahnede zorlanan lamba parlaklıkları (fenerin "asılmadan" yanmaması için) */
  private lambaZorla = new Map<string, number>();
  /** sahnede kucakta taşınan nesneler */
  private tasinan = new Map<string, { nesne: THREE.Object3D; kim: Karakter }>();
  private altyazi: HTMLElement | null = null;
  private durbunGorunumu: HTMLElement | null = null;
  private karartma: HTMLElement | null = null;
  /** kare kare süren bir tween; iptalde hemen son hâline */
  private tween(sure: number, iptal: AbortSignal | undefined, adim: (x: number) => void): Promise<void> {
    if (sure <= 0 || iptal?.aborted) { adim(1); return Promise.resolve(); }
    let t = 0;
    return new Promise((coz) => { this.isler.push((dt) => { t += dt * 1000; const x = iptal?.aborted ? 1 : Math.min(1, t / sure); adim(x); if (x >= 1) { coz(); return false; } return true; }); });
  }
  private async sahneAdimi(a: Parameters<SahneOrtami["diger"]>[0], hemen: boolean, iptal: AbortSignal,
    y: { nokta: (n: SahneNoktasi) => THREE.Vector3; kisi: (k: string) => THREE.Object3D | null; insanBul: (k: string) => Karakter | null; yuz: (o: THREE.Object3D, h: THREE.Vector3) => void; yerY: (b: THREE.Vector3, h: THREE.Vector3, x: number, p: THREE.Vector3) => number }) {
    const yumusak = (x: number) => x * x * (3 - 2 * x);
    switch (a.t) {
      case "hareket": { const k = y.insanBul(a.kim); if (k) k.hareket = (a.ad as Hareket | null); return; }
      case "gorunur": { const n = y.kisi(a.ad); if (n) n.visible = a.acik; return; }
      case "eylem": {
        if (a.ad === "sandikAc") { this.sandikAcik(true); if (!hemen) ses.cal("sandik"); }
        else if (a.ad === "iskeleKaldir") { const n = this.nesne("iskele"); if (n) n.visible = false; }
        else if (a.ad === "durbunAc") { this.durbunGorunumu?.remove(); this.durbunGorunumu = el("div", "durbun-gorunum", { "aria-hidden": "true" });
          /* dürbünün iki yuvarlak merceği: dışı karanlık */
          this.durbunGorunumu.innerHTML = '<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><defs><mask id="durbun-maske"><rect width="160" height="100" fill="#fff"/><circle cx="62" cy="50" r="27" fill="#000"/><circle cx="98" cy="50" r="27" fill="#000"/></mask></defs><rect width="160" height="100" fill="#05060a" mask="url(#durbun-maske)"/></svg>';
          this.kok.append(this.durbunGorunumu); }
        else if (a.ad === "durbunKapa") { this.durbunGorunumu?.remove(); this.durbunGorunumu = null; }
        return;
      }
      case "lamba": {
        const l = this.lambalar.get(a.ad); if (!l) return;
        if (a.deger === null) { this.lambaZorla.delete(a.ad); return; }
        const d0 = this.lambaZorla.get(a.ad) ?? l.parlaklik, d1 = a.deger;
        return this.tween(hemen ? 0 : a.sure, iptal, (x) => { const d = d0 + (d1 - d0) * x; this.lambaZorla.set(a.ad, d); l.yak(d); });
      }
      case "kaydir": {
        const n = this.nesne(a.nesne); if (!n) return;
        const dugumler = a.dugumler.map((d) => n.getObjectByName(d)).filter((d): d is THREE.Object3D => !!d);
        for (const d of dugumler) d.userData.dinlenme ??= d.position.clone();
        const bas = dugumler.map((d) => d.position.clone());
        return this.tween(hemen ? 0 : a.sure, iptal, (x) => dugumler.forEach((d, i) => d.position.lerpVectors(bas[i], (d.userData.dinlenme as THREE.Vector3).clone().add(new THREE.Vector3(...a.ofset)), yumusak(x))));
      }
      case "sur": {
        const n = this.nesne(a.nesne); if (!n) return;
        n.visible = true;
        const yol = a.yol.map((q) => y.nokta(q));
        for (const q of yol) q.y = this.aktif.yukseklik(q.x, q.z);
        const uz: number[] = [0]; for (let i = 1; i < yol.length; i++) uz.push(uz[i - 1] + yol[i].distanceTo(yol[i - 1]));
        const toplam = uz[uz.length - 1] || 1;
        const tekerler: THREE.Object3D[] = []; n.traverse((c) => { if (c.name.startsWith("teker_")) tekerler.push(c); });
        const olcek = n.scale.x || 1;
        const konum = (s: number) => {
          let i = 1; while (i < yol.length - 1 && uz[i] < s) i++;
          const f = (s - uz[i - 1]) / Math.max(1e-6, uz[i] - uz[i - 1]);
          const p = yol[i - 1].clone().lerp(yol[i], Math.max(0, Math.min(1, f)));
          p.y = this.aktif.yukseklik(p.x, p.z);
          return { p, yon: Math.atan2(yol[i].x - yol[i - 1].x, yol[i].z - yol[i - 1].z) };
        };
        let s0 = 0;
        const yerlestir = (s: number) => {
          const { p, yon } = konum(s);
          n.position.copy(p); n.rotation.y = lerpAci(n.rotation.y, yon, s0 === 0 ? 1 : 0.15);
          for (const t of tekerler) t.rotation.x += (s - s0) / (0.36 * olcek);
          s0 = s;
        };
        if (hemen) { s0 = 0; yerlestir(toplam); return; }
        const sure = (toplam / a.hiz) * 1000 * (a.yavasla ? 1.35 : 1);
        n.rotation.y = konum(0).yon; yerlestir(0.0001);
        return this.tween(sure, iptal, (x) => yerlestir(toplam * (a.yavasla ? 1 - (1 - x) ** 2 : x)));
      }
      case "tasi": {
        const n = this.nesne(a.nesne); if (!n) return;
        if (a.kim) { const k = y.insanBul(a.kim); if (k) { this.tasinan.set(a.nesne, { nesne: n, kim: k }); k.hareket = "tasi"; } }
        else {
          const t = this.tasinan.get(a.nesne); this.tasinan.delete(a.nesne);
          if (t) { t.kim.hareket = null; const p = t.kim.kok.position, r = t.kim.kok.rotation.y; n.position.set(p.x + Math.sin(r) * 0.7, 0, p.z + Math.cos(r) * 0.7); n.position.y = this.aktif.yukseklik(n.position.x, n.position.z); }
        }
        return;
      }
      case "altyazi": {
        this.altyazi?.remove();
        const e = el("p", "sahne-altyazi", { role: "status" }, a.metin); this.kok.append(e); this.altyazi = e;
        await this.bekle(a.sure, iptal);
        e.remove(); if (this.altyazi === e) this.altyazi = null;
        return;
      }
      case "karart": {
        const e = (this.karartma ??= (() => { const d = el("div", "sahne-karart"); this.kok.append(d); return d; })());
        const o0 = Number(e.style.opacity || (a.acik ? 1 : 0)), o1 = a.acik ? 0 : 1;
        await this.tween(hemen ? 0 : a.sure, iptal, (x) => { e.style.opacity = String(o0 + (o1 - o0) * x); });
        if (a.acik) { e.remove(); this.karartma = null; }
        return;
      }
      case "gece": {
        const b = this.aktif; if (!(b instanceof VeriBolgesi)) return;
        const g0 = b.gece;
        this.geceSahnede = true;
        return this.tween(hemen ? 0 : a.sure, iptal, (x) => { b.gece = g0 + (a.deger - g0) * x; });
      }
      case "izle": {
        const hedef = y.kisi(a.ad); if (!hedef) return;
        const kam = this.goruntu.kamera, sk = (this.sahneKamerasi ??= { bak: new THREE.Vector3() });
        const yer = () => { const r = hedef.rotation.y, [ox, oy, oz] = a.ofset; return hedef.position.clone().add(new THREE.Vector3(ox * Math.cos(r) + oz * Math.sin(r), oy, -ox * Math.sin(r) + oz * Math.cos(r))); };
        return this.tween(a.sure, iptal, () => { kam.position.lerp(yer(), 0.12); sk.bak.lerp(hedef.position.clone().add(new THREE.Vector3(0, a.bakYukari ?? 1.2, 0)), 0.2); });
      }
    }
  }
  /** ara sahne: sinema şeritleri, "Geç" düğmesi; bitince oyun kamerası kameranın yerinden devam eder */
  private async sahneOyna(id: string) {
    const s = SAHNELER[id], o = this.o; if (!s || !o) return;
    await this.kilitliyken(async () => {
      const oyn = new SahneOynatici(this.sahneOrtami(), this.azHareket);
      const ust = el("div", "sahne-serit sahne-serit--ust"), alt = el("div", "sahne-serit sahne-serit--alt");
      const gec = el("button", "ikinci-dugme sahne-gec", { type: "button" }, "Geç");
      gec.addEventListener("click", () => oyn.gec());
      const tus = (e: KeyboardEvent) => { if (e.code === "Escape") { e.preventDefault(); oyn.gec(); } };
      addEventListener("keydown", tus, true);
      this.kok.append(ust, alt, gec);
      this.hud.gorunur = false;
      const kam = this.goruntu.kamera;
      this.sahneKamerasi = { bak: kam.position.clone().add(kam.getWorldDirection(new THREE.Vector3()).multiplyScalar(6)) };
      this.sahneSuresi = 0; this.araSahne = id;
      try { await oyn.oynat(s); }
      finally {
        ust.remove(); alt.remove(); gec.remove(); removeEventListener("keydown", tus, true);
        this.altyazi?.remove(); this.altyazi = null;
        this.karartma?.remove(); this.karartma = null;
        this.durbunGorunumu?.remove(); this.durbunGorunumu = null;
        o.oyuncu.kok.visible = true; o.kopek.kok.visible = true;
        this.lambaZorla.clear(); this.geceSahnede = false;
        for (const k of [o.oyuncu, this.hoca, ...this.kisiler.values()]) if (k && !this.tasinanKisi(k)) k.hareket = null;
        this.hud.gorunur = true;
        this.sahneKamerasi = null; this.araSahne = null;
        this.sonSahne = { id, sure: this.sahneSuresi };
        const p = o.oyuncu.kok.position;
        this.kontrol.yaw = Math.atan2(kam.position.x - p.x, kam.position.z - p.z);
      }
    });
  }
  /** son gösterilen yolculuk haritasının yazısı (test) */
  private sonYolculuk = "";
  /** bölgeler arası yolculuk: il haritasında rota, yeni bölge, bölgenin üstünden kısa kamera geçişi ve adı, anlatıcının satırı */
  private async yolculuk(id: string, bolge: BolgeAdi, giris: string) {
    const y = YOLCULUKLAR[id], o = this.o; if (!o) return;
    /* yeni bölge, yola çıkış sahnesi oynarken arkada yüklenir */
    const hazir = this.bolgeHazirla(bolge);
    if (y) await this.sahneOyna(y.once);
    if (y) { this.sonYolculuk = y.yazi; await this.kilitliyken(() => yolculukGoster(this.ekran, { yazi: y.yazi, rota: y.rota, azHareket: this.azHareket })); }
    const b = await hazir;
    await this.bolgeyeGec(bolge, b.girisler[giris]);
    const baslik = b instanceof VeriBolgesi ? b.yerlesim.baslik : null;
    if (baslik) this.hud.bildir(baslik, "bilgi", 3500);
    if (y) await this.sahneOyna(y.sonra);
  }

  /** Sivas minibüs durağı: yan bölgelere yolculuk seçimi */
  private async yanYolculuk() {
    const o = this.o; if (!o) return;
    const durum = (id: string) => { const g = YAN_GOREVLER.find((x) => x.id === id); if (!g) return ""; return (o.yanGorevler[id] ?? 0) >= g.asamalar.length ? " ✓" : ""; };
    const secim = await this.kilitliyken(() => kartGoster(this.ekran, {
      etiket: { yazi: "MİNİBÜS DURAĞI" }, baslik: "Nereye gidelim?",
      metin: "Sivas'ın ilçelerine minibüsler kalkıyor. Her yerde bir derdi olan biri ve bir Sivas kartı seni bekliyor.",
      dugmeler: [
        { id: "gokpinar", yazi: "Gökpınar Gölü (Gürün)" + durum("seviye"), ana: true },
        { id: "kaplica", yazi: "Balıklı Kaplıca (Kangal)" + durum("kaplica") },
        { id: "sarkisla", yazi: "Sivrialan (Şarkışla)" + durum("ezgi") },
        { id: "divrigi", yazi: "Divriği" },
        { id: "vazgec", yazi: "Vazgeç" }
      ]
    }));
    if (secim === "gokpinar" || secim === "kaplica" || secim === "sarkisla") await this.yolculuk(secim, secim, "varis");
    else if (secim === "divrigi") await this.yolculuk("divrigi-don", "divrigi", "durak");
  }

  /* ---------------- yan görevler ---------------- */
  private yanAcik(g: YanGorev): boolean {
    const o = this.o; if (!o) return false;
    return (o.motor.adimDurumu(g.acilis) === "bitti" || o.motor.durum.bitti) && (o.yanGorevler[g.id] ?? 0) < g.asamalar.length;
  }
  private yanGorevBul(yakinda: (ad: string) => boolean): Yakin | null {
    for (const g of YAN_GOREVLER) {
      if (g.bolge !== this.aktif.ad || !this.yanAcik(g)) continue;
      const a = g.asamalar[this.o!.yanGorevler[g.id] ?? 0];
      if (yakinda(a.yer)) return { yer: a.yer, yazi: a.yazi, eylemler: a.eylemler, adim: false, yan: g.id };
    }
    return null;
  }
  private async yanGorevIlerle(id: string, olaylar: OyunOlayi[] = []) {
    const o = this.o, g = YAN_GOREVLER.find((x) => x.id === id); if (!o || !g) return;
    const i = o.yanGorevler[id] ?? 0, a = g.asamalar[i]; if (!a) return;
    /* laboratuvar ya da düzenek başarıyla bitmediyse aşama yerinde kalır */
    const bk = a.bekle;
    if (bk && !olaylar.some((x) => bk.tur === "lab" ? x.tur === "lab-bitti" && x.lab === bk.lab : x.tur === "uygulama-bitti" && x.id === bk.id)) return;
    o.yanGorevler[id] = i + 1;
    if (a.gizle) { const n = this.nesne(a.gizle); if (n) n.visible = false; }
    if (i + 1 >= g.asamalar.length) {
      const yeni = this.oduller(g.oduller, "yan-" + id);
      ses.cal("parca");
      await this.kilitliyken(() => kartGoster(this.ekran, { etiket: { yazi: "YAN GÖREV", renk: "mor" }, baslik: g.odulKarti.baslik, metin: g.odulKarti.metin, isik: true, kazanilanlar: yeni, dugmeler: [{ id: "devam", yazi: "Devam", ana: true }] }));
    } else this.hud.bildir(`Yan görev: ${g.asamalar[i + 1].yazi}.`, "bilgi", 4000);
    this.kaydet();
  }

  /* ---------------- dünyada çalışan programlar ---------------- */
  /** Kangal'da kamp feneri oyuncunun fener programıyla yanar; program yanıp söndürüyorsa Halil Dayı söyler */
  private fenerKaresi(dt: number) {
    const o = this.o; if (!o || this.iskeleDenemesi) return;
    for (const f of DUNYA_FENERLERI) {
      const l = this.lambalar.get(f.lamba);
      if (!l || this.aktif.ad !== f.bolge) continue;
      if (this.lambaZorla.has(f.lamba)) continue;
      if (o.motor.adimDurumu(f.adim) !== "bitti" && !o.motor.durum.bitti) { l.yak(0); continue; }
      const kayit = o.programlar[f.lab], k = this.fenerler.get(f.lamba);
      if (!k || k.kayit !== kayit) {
        if (this.fenerKuruluyor.has(f.lamba)) continue;
        this.fenerKuruluyor.add(f.lamba);
        void import("./lab/dunya").then(({ DunyaDuzenegi, IsikIzleyici }) => {
          const d = DunyaDuzenegi.kur(labKaydiOku(kayit));
          this.fenerler.set(f.lamba, d instanceof DunyaDuzenegi ? { d, iz: new IsikIzleyici(), kayit, uyarildi: false } : { hata: d.hata, kayit });
        }).finally(() => this.fenerKuruluyor.delete(f.lamba));
        continue;
      }
      if (!("d" in k)) { l.yak(0); continue; }
      if (f.gunIsigi && this.aktif instanceof VeriBolgesi) k.d.ortam({ isik: gunIsigi(this.aktif.gece) });
      k.d.ilerlet(dt * 1000);
      l.yak(k.d.isik);
      k.iz.ekle(dt * 1000, k.d.yanik);
      if (f.uyari && !k.uyarildi && !this.mesgul && (k.iz.kirpiyor || k.d.hata)) {
        k.uyarildi = true;
        const id = f.uyari;
        this.siraya(() => this.eylem({ tur: "diyalog", id }));
      }
    }
  }

  /** Hafik'te akşam: gün ışığı azalır, oyuncunun iskele programı LDR'den okur; fener erken yanarsa ya da hiç yanmazsa balıkçı söyler */
  private iskeleDenemesi = false;
  private async iskeleAksami() {
    const o = this.o, b = this.aktif; if (!o || !(b instanceof VeriBolgesi) || b.ad !== "hafik" || this.iskeleDenemesi) return;
    const { DunyaDuzenegi } = await import("./lab/dunya");
    const kur = () => DunyaDuzenegi.kur(labKaydiOku(o.programlar.iskele));
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) {
      this.hud.bildir("İskele fenerin çalışmıyor: " + d.hata + " Balıkçının masasında düzelt.", "uyari", 6000);
      await this.eylem({ tur: "lab", lab: "iskele" });
      d = kur();
      if (!(d instanceof DunyaDuzenegi)) return;
    }
    const duzenek = d, l = this.lambalar.get("iskele-feneri");
    const durum = el("p", "mors-durum", {}, "Akşam oluyor…"), saat = el("div", "aksam-cubuk", { "aria-hidden": "true" }, el("span"));
    const panel = el("div", "mors", { role: "status" }, durum, saat);
    let erken = false, yandi = false;
    this.iskeleDenemesi = true;
    await this.kilitliyken(async () => {
      this.kok.append(panel);
      const f = this.aktif.yer("fener"), m = this.aktif.yer("masa");
      if (f && m) {
        const yon = new THREE.Vector3(f.x - m.x, 0, f.z - m.z).normalize();
        const kam = new THREE.Vector3(m.x - yon.x * 3 + yon.z * 2.5, b.yukseklik(m.x, m.z) + 2.4, m.z - yon.z * 3 - yon.x * 2.5);
        await this.kameraGit(kam, new THREE.Vector3(f.x - yon.x * 2 + yon.z * 6, b.yukseklik(f.x, f.z) + 2.2, f.z - yon.z * 2 - yon.x * 6).lerp(new THREE.Vector3(f.x, b.yukseklik(f.x, f.z) + 2.5, f.z), 0.7), 1000, this.azHareket);
      }
      const SURE = 12000, bas = 0.3, son = 0.95;
      let t = 0;
      b.gece = bas;
      /* göldeki iki kayık: fener yanınca ışığa doğru dönüp kıyıya yaklaşır */
      const kayiklar = (["kayik-1", "kayik-2"] as const).map((ad, i) => {
        const n = this.nesne(ad); if (!n) return null;
        const bas = new THREE.Vector3(...(i ? [35, 0, -25] : [-40, 0, -20]) as [number, number, number]);
        const hedef = new THREE.Vector3(...(i ? [9, 0, 50] : [-6, 0, 52]) as [number, number, number]);
        n.visible = true; n.position.copy(bas);
        return { n, bas, hedef, ilerleme: 0 };
      }).filter((k): k is NonNullable<typeof k> => !!k);
      let yandiZaman = -1;
      try {
        await new Promise<void>((coz) => {
          this.isler.push((dt) => {
            t += dt * 1000;
            const x = Math.min(1, t / SURE), g = bas + (son - bas) * x;
            b.gece = g;
            (saat.firstElementChild as HTMLElement).style.width = `${x * 100}%`;
            duzenek.ortam({ isik: gunIsigi(g) });
            duzenek.ilerlet(dt * 1000);
            l?.yak(duzenek.isik);
            if (g < 0.45 && duzenek.yanik) erken = true;
            if (duzenek.yanik && yandiZaman < 0) yandiZaman = t;
            for (const k of kayiklar) {
              if (yandiZaman >= 0) k.ilerleme = Math.min(1, k.ilerleme + dt / 6);
              const e = k.ilerleme * k.ilerleme * (3 - 2 * k.ilerleme);
              k.n.position.lerpVectors(k.bas, k.hedef, e * 0.85);
              k.n.position.y = b.suYuksekligi(k.n.position.x, k.n.position.z) + 0.05 + Math.sin(t / 600 + k.bas.x) * 0.04;
              const hedefYon = Math.atan2(k.hedef.x - k.n.position.x, k.hedef.z - k.n.position.z);
              k.n.rotation.y = lerpAci(k.n.rotation.y, yandiZaman >= 0 ? hedefYon : k.n.rotation.y, 1 - Math.exp(-dt * 1.5));
            }
            if (x >= 1) { yandi = duzenek.yanik; coz(); return false; }
            return true;
          });
        });
      } finally {
        panel.remove();
        const kam = this.goruntu.kamera, p = o.oyuncu.kok.position;
        this.sahneKamerasi = null;
        this.kontrol.yaw = Math.atan2(kam.position.x - p.x, kam.position.z - p.z);
      }
    });
    this.iskeleDenemesi = false;
    if (!erken && yandi) { this.olay({ tur: "uygulama-bitti", id: "iskele" }); return; }
    b.gece = 0.3; l?.yak(0);
    await this.eylem({ tur: "diyalog", id: erken ? "iskele-erken" : "iskele-yanmadi" });
    await this.eylem({ tur: "lab", lab: "iskele" });
  }

  /** Mors cevabı: usta ışıkla "K" sorar; oyuncu butona (E ya da düğme) basar, kendi programı LED'i yakar; LED'in yanma süreleri okunur */
  private mors: { asama: "usta" | "oyuncu" | "bitti"; okunan: string } | null = null;
  /* ---------------- 3. perde: kar labirenti, maden, Divriği ---------------- */
  private _divrigiYolu: DivrigiYolu | null = null;
  private _turnuva: Turnuva | null = null;
  private get turnuva(): Turnuva {
    return (this._turnuva ??= new Turnuva({
      ...this.uygulamaBaglami(),
      robotParcalari: () => PARCALAR.filter((p) => p.robotaTakilir && this.o?.envanter.parcaVar(p.id)).map((p) => ({ id: p.id, ad: p.ad, aciklama: p.aciklama })),
      kod: (lab) => this.labKodu(lab)
    }));
  }
  private _yanBolgeler: YanBolgeler | null = null;
  private get yanBolgeler(): YanBolgeler { return (this._yanBolgeler ??= new YanBolgeler(this.uygulamaBaglami())); }
  /** laboratuvar kaydındaki programın Arduino kodu; bloklardan da üretilir */
  private async labKodu(lab: LabAdi): Promise<string | null> {
    const k = labKaydiOku(this.o?.programlar[lab]); if (!k) return null;
    if (k.kod.kod?.trim()) return k.kod.kod;
    if (k.kod.bloklar) { const { jsondanKod } = await import("./lab/blok/uretici"); return jsondanKod(k.kod.bloklar); }
    return null;
  }
  private get divrigiYolu(): DivrigiYolu { return (this._divrigiYolu ??= new DivrigiYolu(this.uygulamaBaglami())); }
  private uygulamaBaglami(): UygulamaBaglami {
    return ({
      aktif: () => this.aktif,
      kok: this.kok,
      bildir: (m) => this.hud.bildir(m, "uyari", 6000),
      lab: (lab) => this.eylem({ tur: "lab", lab }),
      diyalog: (id) => this.eylem({ tur: "diyalog", id }),
      bitti: (id) => this.olay({ tur: "uygulama-bitti", id }),
      kilitliyken: (f) => this.kilitliyken(f),
      kareKare: (f) => this.kareKare(f),
      kamera: (k, b, sure = 1000) => this.kameraGit(k, b, sure, this.azHareket),
      kameraKoy: (k, b) => { const sk = (this.sahneKamerasi ??= { bak: b.clone() }); this.goruntu.kamera.position.copy(k); sk.bak.copy(b); },
      kameraBirak: () => this.uygulamaBitti(),
      program: (lab) => labKaydiOku(this.o?.programlar[lab]),
      nesne: (ad) => this.nesne(ad),
      kisi: (m) => Karakter.yukle(m),
      gece: (g) => { const b = this.aktif; if (b instanceof VeriBolgesi) { if (g !== undefined) b.gece = g; return b.gece; } return 0; }
    });
  }
  /* ---------------- 2. perde: dünyada çalışan düzenekler ---------------- */
  /** Kayıttaki programla dünyadaki düzeneği kurar; kurulamazsa oyuncuya söyleyip laboratuvarı açar */
  private async duzenekKur(lab: "gar" | "degirmen" | "medrese", yer: string) {
    const o = this.o; if (!o) return null;
    const { DunyaDuzenegi } = await import("./lab/dunya");
    const kur = () => DunyaDuzenegi.kur(labKaydiOku(o.programlar[lab]));
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) {
      this.hud.bildir(`Düzeneğin çalışmıyor: ${d.hata} ${yer} düzelt.`, "uyari", 6000);
      await this.eylem({ tur: "lab", lab });
      d = kur();
      if (!(d instanceof DunyaDuzenegi)) return null;
    }
    return d;
  }
  /** sahne kamerasını bir yere götürür; bitince oyun kamerası oradan devam eder */
  private async uygulamaKamerasi(konum: THREE.Vector3, bak: THREE.Vector3) { await this.kameraGit(konum, bak, 1000, this.azHareket); }
  private uygulamaBitti() {
    const o = this.o; if (!o) return;
    const kam = this.goruntu.kamera, p = o.oyuncu.kok.position;
    this.sahneKamerasi = null;
    this.kontrol.yaw = Math.atan2(kam.position.x - p.x, kam.position.z - p.z);
  }
  /** her karede çağrılır; true dönünce biter */
  private kareKare(f: (dt: number, t: number) => boolean): Promise<void> {
    let t = 0;
    return new Promise((coz) => { this.isler.push((dt) => { t += dt * 1000; if (f(dt, t)) { coz(); return false; } return true; }); });
  }

  /** Sivas Garı: tren geçide yaklaşınca raydaki pedal (buton) basılır; oyuncunun programı bariyeri (servo) ve lambaları (LED) sürer */
  private gecitCalisiyor = false;
  private async gecitTreni() {
    const o = this.o, b = this.aktif; if (!o || !(b instanceof VeriBolgesi) || b.ad !== "sivas-gar" || this.gecitCalisiyor) return;
    const duzenek = await this.duzenekKur("gar", "Makasçının masasında"); if (!duzenek) return;
    const tren = this.nesne("tren"); if (!tren) return;
    const G = new THREE.Vector3(GECIT[0], 0, GECIT[1]), u = new THREE.Vector3(-0.87, 0, 0.492).normalize(), yol = new THREE.Vector3(0.492, 0, 0.87);
    const kollar = ["bariyer-1", "bariyer-2"].flatMap((ad) => ["kol", "kol_bant"].map((k) => this.nesne(ad)?.getObjectByName(k))).filter((x): x is THREE.Object3D => !!x);
    const lambalar = [["gecit-1a", "gecit-2a"], ["gecit-1b", "gecit-2b"]].map((l) => l.map((ad) => this.lambalar.get(ad)));
    const durum = el("p", "mors-durum", {}, "Tren yaklaşıyor…"), panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum);
    const L = 33, HIZ = 12;
    let s = -95, v = HIZ, sonuc: "tamam" | "gec" | "lamba" | "kalkmadi" | null = null, fren = false, gecti = -1;
    const degisim = [0, 0], son = [false, false]; let ikisi = 0;
    this.gecitCalisiyor = true;
    await this.kilitliyken(async () => {
      this.kok.append(panel);
      tren.visible = true;
      try {
        await this.uygulamaKamerasi(G.clone().addScaledVector(yol, -16).addScaledVector(u, -12).setY(b.yukseklik(G.x, G.z) + 5), G.clone().setY(b.yukseklik(G.x, G.z) + 1.5));
        await this.kareKare((dt) => {
          /* tren: fren yapınca geçidin önünde durur */
          if (fren) v = Math.max(0, v - 9 * dt); 
          s += v * dt;
          const p = G.clone().addScaledVector(u, s);
          tren.position.set(p.x, b.yukseklik(p.x, p.z) + 0.25, p.z); tren.rotation.y = Math.atan2(u.x, u.z);
          const pedal = s > -32 && s - L < 6;
          if (pedal && !fren && sonuc === null && gecti < 0) durum.textContent = "Pedal basıldı: bariyer iniyor, lambalar yanıp sönüyor…";
          duzenek.buton(pedal); duzenek.ilerlet(dt * 1000);
          const aci = duzenek.servo ?? 90;
          for (const k of kollar) k.rotation.z = (aci * Math.PI) / 180;
          const led = duzenek.ledler;
          for (let i = 0; i < 2; i++) {
            const y = (led[i] ?? 0) >= 0.4;
            for (const l of lambalar[i]) l?.yak(led[i] ?? 0);
            if (pedal && y !== son[i]) degisim[i]++;
            son[i] = y;
          }
          if (pedal && son[0] && son[1]) ikisi += dt;
          /* tren geçide 12 m kala bariyer inmiş olmalı */
          if (!fren && sonuc === null && s > -12 && s < -11 && aci > 20) { fren = true; sonuc = "gec"; durum.textContent = "Bariyer inmedi! Makinist frene bastı."; }
          if (fren && v === 0) return true;
          if (s - L > 6 && gecti < 0) { gecti = 0; durum.textContent = "Tren geçti."; }
          if (gecti >= 0) {
            gecti += dt;
            if (aci >= 70) { sonuc = sonuc ?? (degisim[0] >= 2 && degisim[1] >= 2 && ikisi < 0.4 ? "tamam" : "lamba"); return true; }
            if (gecti > 3) { sonuc = sonuc ?? "kalkmadi"; return true; }
          }
          if (s > 160) return true;
          return false;
        });
        if (sonuc === "tamam") {
          durum.textContent = "Bariyer kalktı; yol açık!";
          /* bekleyen köylüler karşıya geçer */
          const yolcular = ["koylu-1", "koylu-2"].map((ad) => this.kisiler.get(ad)).filter((k): k is NonNullable<typeof k> => !!k);
          await this.kareKare((dt, t) => {
            for (const k of yolcular) { k.kok.position.addScaledVector(yol, dt * 1.3); k.kok.position.y = b.yukseklik(k.kok.position.x, k.kok.position.z); k.kok.rotation.y = Math.atan2(yol.x, yol.z); }
            return t > 2600;
          });
        }
      } finally {
        panel.remove(); tren.visible = false; duzenek.buton(false);
        for (const k of kollar) k.rotation.z = Math.PI / 2;
        for (const l of lambalar.flat()) l?.yak(0);
        this.uygulamaBitti();
      }
    });
    this.gecitCalisiyor = false;
    if (sonuc === "tamam") { this.olay({ tur: "uygulama-bitti", id: "gar" }); return; }
    await this.eylem({ tur: "diyalog", id: sonuc === "gec" ? "gar-gec" : sonuc === "kalkmadi" ? "gar-kalkmadi" : "gar-lamba" });
    await this.eylem({ tur: "lab", lab: "gar" });
  }

  /** Değirmen: oyuncu kanalın başındaki düğmeyi (potansiyometre) çevirir; programı kapağı (servo) açar, çark akan suya göre döner */
  private async degirmenKanali() {
    const o = this.o, b = this.aktif; if (!o || !(b instanceof VeriBolgesi) || b.ad !== "degirmen" || this.gecitCalisiyor) return;
    const duzenek = await this.duzenekKur("degirmen", "Değirmencinin masasında"); if (!duzenek) return;
    const degirmen = this.nesne("degirmen"); if (!degirmen) return;
    const kapak = degirmen.getObjectByName("kapak"), cark = degirmen.getObjectByName("cark");
    const kapakY = kapak?.position.y ?? 0;
    const durum = el("p", "mors-durum", {}, "Düğmeyi çevir: çark ne yavaş ne hızlı dönsün."), cubuk = el("div", "aksam-cubuk", { "aria-hidden": "true" }, el("span"));
    const surgu = el("input", "kapak-dugme", { type: "range", min: "0", max: "100", value: "0", "aria-label": "Kapağın düğmesi (potansiyometre)" }) as HTMLInputElement;
    const vazgec = el("button", "ikinci-dugme", { type: "button" }, "Vazgeç");
    const panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum, el("label", "kapak-etiket", {}, "Düğme", surgu), cubuk, vazgec);
    let cik = false, kivam = 0, hizli = 0, oynadi = 0, enAz = 999, enCok = -1, sonuc: "tamam" | "donmuyor" | null = null;
    surgu.addEventListener("input", () => { oynadi++; });
    vazgec.addEventListener("click", () => { cik = true; });
    duzenek.pot(0);
    this.gecitCalisiyor = true;
    await this.kilitliyken(async () => {
      this.kok.append(panel);
      try {
        const m = degirmen.position, yan = new THREE.Vector3(Math.cos(degirmen.rotation.y), 0, -Math.sin(degirmen.rotation.y));
        const on = new THREE.Vector3(Math.sin(degirmen.rotation.y), 0, Math.cos(degirmen.rotation.y));
        await this.uygulamaKamerasi(m.clone().addScaledVector(yan, 6).addScaledVector(on, 11).setY(m.y + 4), m.clone().addScaledVector(yan, 4.5).setY(m.y + 2.4));
        surgu.focus();
        await this.kareKare((dt, t) => {
          duzenek.pot(Number(surgu.value) / 100);
          duzenek.ilerlet(dt * 1000);
          const aci = duzenek.servo ?? 0;
          if (kapak) kapak.position.y = kapakY + (aci / 180) * 0.6;
          if (cark) cark.rotation.x += (aci / 180) * 4 * dt;
          if (oynadi) { enAz = Math.min(enAz, aci); enCok = Math.max(enCok, aci); }
          const iyi = aci >= 60 && aci <= 120;
          kivam = iyi ? kivam + dt : 0;
          (cubuk.firstElementChild as HTMLElement).style.width = `${Math.min(1, kivam / 2.5) * 100}%`;
          if (aci > 150) { hizli += dt; if (hizli > 0.8) durum.textContent = "Su çok hızlı; çark zorlanıyor! Kapağı biraz kıs."; } else hizli = 0;
          if (iyi) durum.textContent = "Tam kıvamında! Taşlar dönüyor…";
          else if (aci < 30 && oynadi) durum.textContent = "Çark zor dönüyor; kapağı biraz daha aç.";
          if (kivam >= 2.5 && oynadi) { sonuc = "tamam"; return true; }
          /* düğme epeyce çevrildiği hâlde kapak kıpırdamıyorsa program düğmeyi izlemiyor */
          if (oynadi > 6 && t > 6000 && enCok - enAz < 15) { sonuc = "donmuyor"; return true; }
          return cik;
        });
        if (sonuc === "tamam") { durum.textContent = "Un öğütülüyor!"; await this.kareKare((dt, t) => { if (cark) cark.rotation.x += 2 * dt; return t > 1500; }); }
      } finally { panel.remove(); this.uygulamaBitti(); }
    });
    this.gecitCalisiyor = false;
    if (sonuc === "tamam") { this.olay({ tur: "uygulama-bitti", id: "degirmen" }); return; }
    if (sonuc === "donmuyor") { await this.eylem({ tur: "diyalog", id: "degirmen-donmuyor" }); await this.eylem({ tur: "lab", lab: "degirmen" }); }
  }

  /** Gök Medrese: programın karıştırdığı renk panoya vurur; renk eksik çinilerden birine uyunca o çini o renge boyanır */
  private ciniBoya(dolu: boolean[]) {
    const renkler = [0x2bb5b0, 0x1f3f7a, 0xefeae0];
    dolu.forEach((d, i) => this.nesne("cini-panosu")?.getObjectByName(`eksik_${i + 1}`)?.traverse((x) => {
      const m = x as THREE.Mesh; if (!m.isMesh) return;
      const mat = m.material as THREE.MeshStandardMaterial; mat.color.set(d ? renkler[i] : 0x3a3430); mat.emissive.set(d ? renkler[i] : 0x000000); mat.emissiveIntensity = d ? 0.25 : 0;
    }));
  }
  private async ciniPanosu() {
    const o = this.o, b = this.aktif; if (!o || !(b instanceof VeriBolgesi) || b.ad !== "sivas-merkez" || this.gecitCalisiyor) return;
    const duzenek = await this.duzenekKur("medrese", "Atölyenin masasında"); if (!duzenek) return;
    const pano = this.nesne("cini-panosu"); if (!pano) return;
    const HEDEF: [number, number, number][] = [[0.1, 1, 0.92], [0.1, 0.18, 1], [1, 1, 1]];
    const dolu = [false, false, false], sure = [0, 0, 0];
    const isik = new THREE.PointLight(0xffffff, 0, 6, 1.6); isik.position.copy(pano.position).add(new THREE.Vector3(Math.sin(pano.rotation.y) * 1.2, 1.6, Math.cos(pano.rotation.y) * 1.2)); b.sahne.add(isik);
    const durum = el("p", "mors-durum", {}, "Işık panoda…"), panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum);
    let sonuc = false;
    this.gecitCalisiyor = true;
    this.ciniBoya(dolu);
    await this.kilitliyken(async () => {
      this.kok.append(panel);
      try {
        const on = new THREE.Vector3(Math.sin(pano.rotation.y), 0, Math.cos(pano.rotation.y));
        const yan = new THREE.Vector3(Math.cos(pano.rotation.y), 0, -Math.sin(pano.rotation.y));
        await this.uygulamaKamerasi(pano.position.clone().addScaledVector(on, 3.4).addScaledVector(yan, -2.6).setY(pano.position.y + 2.2), pano.position.clone().setY(pano.position.y + 1.5));
        await this.kareKare((dt, t) => {
          duzenek.ilerlet(dt * 1000);
          const r = duzenek.rgb ?? [0, 0, 0], en = Math.max(...r);
          isik.color.setRGB(en ? r[0] / en : 0, en ? r[1] / en : 0, en ? r[2] / en : 0); isik.intensity = 3 * en;
          const oran = r.map((x) => (en > 0 ? x / en : 0));
          HEDEF.forEach((h, i) => {
            const uyar = en >= 0.35 && Math.hypot(oran[0] - h[0], oran[1] - h[1], oran[2] - h[2]) <= 0.28;
            sure[i] = uyar ? sure[i] + dt : 0;
            if (!dolu[i] && sure[i] > 0.5) { dolu[i] = true; this.ciniBoya(dolu); durum.textContent = `${["Firuze", "Lacivert", "Beyaz"][i]} tuttu!`; }
          });
          if (dolu.every(Boolean)) { sonuc = true; return t > 600; }
          return t > 15000;
        });
      } finally { panel.remove(); b.sahne.remove(isik); this.uygulamaBitti(); }
    });
    this.gecitCalisiyor = false;
    if (sonuc) { this.olay({ tur: "uygulama-bitti", id: "medrese" }); return; }
    this.ciniBoya([false, false, false]);
    await this.eylem({ tur: "diyalog", id: "medrese-eksik" });
    await this.eylem({ tur: "lab", lab: "medrese" });
  }

  /** Kongre Binası: oyuncunun mBot programı meydandaki müze katı planında rehber robotu sürer */
  private rehberMbot: THREE.Object3D | null = null;
  private async rehberRobot() {
    const o = this.o, b = this.aktif; if (!o || !(b instanceof VeriBolgesi) || b.ad !== "sivas-merkez" || this.gecitCalisiyor) return;
    const [{ calistir, MUZE_PISTI }, { kodKontrolcusu }, { mbot }] = await Promise.all([import("./lab/cizgi"), import("./lab/mbot/mbot"), import("@sra/sahne/mbot")]);
    const kod = labKaydiOku(o.programlar.kongre)?.kod?.kod ?? "";
    let iz;
    try { iz = calistir(MUZE_PISTI, kodKontrolcusu(kod), 30); }
    catch (h) { this.hud.bildir("Rehber robotun programı çalışmıyor: " + (h instanceof Error ? h.message : String(h)), "uyari", 6000); await this.eylem({ tur: "lab", lab: "kongre" }); return; }
    if (!this.rehberMbot) { const m = mbot(); m.kok.scale.setScalar(0.001 * (17 * ROTA.olcek / 0.17)); this.rehberMbot = m.kok; }
    const robot = this.rehberMbot; b.sahne.add(robot);
    const k = ROTA.olcek, koy = (d: { x: number; y: number; a: number }) => { const x = ROTA.bas[0] + d.x * k, z = ROTA.bas[1] - d.y * k; robot.position.set(x, b.yukseklik(x, z) + 0.08, z); robot.rotation.y = d.a; };
    const durum = el("p", "mors-durum", {}, "Rehber robot yola çıktı…"), panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum);
    this.gecitCalisiyor = true;
    koy(iz.iz[0]);
    await this.kilitliyken(async () => {
      this.kok.append(panel);
      try {
        const orta = new THREE.Vector3(ROTA.bas[0] + 70 * k, 0, ROTA.bas[1] - 30 * k);
        await this.uygulamaKamerasi(orta.clone().add(new THREE.Vector3(-6, 0, 12)).setY(b.yukseklik(orta.x, orta.z) + 9), orta.clone().setY(b.yukseklik(orta.x, orta.z)));
        const toplam = iz.iz.length;
        await this.kareKare((_dt, t) => { const i = Math.min(toplam - 1, Math.floor(t / 40)); koy(iz.iz[i]); return i >= toplam - 1 && t > toplam * 40 + 600; });
        durum.textContent = iz.sonuc === "tamam" ? "Robot kongre salonunun kapısına vardı!" : iz.sonuc === "cikti" ? "Robot duvara değdi." : "Robot kapıya varamadı.";
        await this.kareKare((_dt, t) => t > 1200);
      } finally { panel.remove(); this.uygulamaBitti(); }
    });
    this.gecitCalisiyor = false;
    if (iz.sonuc === "tamam") { this.olay({ tur: "uygulama-bitti", id: "kongre" }); return; }
    b.sahne.remove(robot);
    await this.eylem({ tur: "diyalog", id: "kongre-cikti" });
    await this.eylem({ tur: "lab", lab: "kongre" });
  }

  private async morsCevabi() {
    const o = this.o; if (!o || this.mors) return;
    const { DunyaDuzenegi } = await import("./lab/dunya");
    const kur = () => DunyaDuzenegi.kur(labKaydiOku(o.programlar.mors));
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) {
      this.hud.bildir("Mors fenerin çalışmıyor: " + d.hata + " Bekçinin masasında düzelt.", "uyari", 6000);
      await this.eylem({ tur: "lab", lab: "mors" });
      d = kur();
      if (!(d instanceof DunyaDuzenegi)) return;
    }
    const duzenek = d;
    const usta = this.lambalar.get("usta-lamba"), benim = this.lambalar.get("oyuncu-lamba");
    const durum = el("p", "mors-durum"), isaretler = el("div", "mors-isaretler"), led = el("div", "mors-led", { "aria-hidden": "true" });
    const vazgec = el("button", "ikinci-dugme", { type: "button" }, "Vazgeç");
    const panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum, led, isaretler, vazgec);
    const tusD = el("button", "mors-tus", { type: "button", "aria-label": "Butona bas" }, "BAS");
    let basili = false, cik = false;
    const bas = (v: boolean) => { basili = v; tusD.classList.toggle("basili", v); };
    const asagi = (e: KeyboardEvent) => { if (e.code === "KeyE" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) bas(true); } };
    const yukari = (e: KeyboardEvent) => { if (e.code === "KeyE" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); bas(false); } };
    tusD.addEventListener("pointerdown", (e) => { e.preventDefault(); tusD.setPointerCapture?.(e.pointerId); bas(true); });
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) tusD.addEventListener(t, () => bas(false));
    vazgec.addEventListener("click", () => { cik = true; });
    await this.kilitliyken(async () => {
      this.kok.append(panel, tusD);
      addEventListener("keydown", asagi, true); addEventListener("keyup", yukari, true);
      /* kamera oyuncunun arkasından ustanın fenerine bakar */
      const u = this.aktif.yer("usta-lamba"), ol = this.aktif.yer("oyuncu-lamba"), p = o.oyuncu.kok.position;
      if (u && ol) {
        const yon = new THREE.Vector3(u.x - ol.x, 0, u.z - ol.z).normalize();
        const kamYer = new THREE.Vector3(ol.x - yon.x * 4.5 + yon.z * 1.6, this.aktif.yukseklik(ol.x, ol.z) + 2.6, ol.z - yon.z * 4.5 - yon.x * 1.6);
        await this.kameraGit(kamYer, new THREE.Vector3(u.x, this.aktif.yukseklik(u.x, u.z) + 2.4, u.z), 1200, this.azHareket);
        o.oyuncu.kok.position.set(ol.x - yon.x * 1.2 + yon.z * 0.9, p.y, ol.z - yon.z * 1.2 - yon.x * 0.9);
        o.oyuncu.kok.position.y = this.aktif.yukseklik(o.oyuncu.kok.position.x, o.oyuncu.kok.position.z);
        o.aci = Math.atan2(yon.x, yon.z); o.oyuncu.kok.rotation.y = o.aci;
      }
      try {
        while (!cik) {
          /* 1. usta sorar: iki kez K */
          this.mors = { asama: "usta", okunan: "" };
          durum.textContent = "Usta soruyor…"; isaretler.textContent = "";
          for (let tekrar = 0; tekrar < 2 && !cik; tekrar++) {
            for (const [yanik, ms] of morsIsiklari()) {
              usta?.yak(yanik ? 1 : 0);
              if (yanik) isaretler.textContent += ms > 500 ? "–" : "·";
              await this.bekle(ms);
              if (cik) break;
            }
            usta?.yak(0);
            if (tekrar === 0) { await this.bekle(900); isaretler.textContent = ""; }
          }
          if (cik) break;
          /* 2. oyuncunun cevabı: kendi programı LED'i yakar */
          this.mors = { asama: "oyuncu", okunan: "" };
          durum.textContent = "Sıra sende: butona basılı tut, bırak.";
          isaretler.textContent = "";
          const sureler: number[] = [];
          let yanma = 0, sessiz = 0, toplam = 0, onceki = false;
          await new Promise<void>((coz) => {
            this.isler.push((dt) => {
              const ms = dt * 1000;
              duzenek.buton(basili);
              duzenek.ilerlet(ms);
              const yanik = duzenek.yanik;
              benim?.yak(duzenek.isik); led.classList.toggle("yanik", yanik);
              toplam += ms;
              if (yanik) { yanma += ms; sessiz = 0; }
              else { if (onceki && yanma > 0) { sureler.push(yanma); yanma = 0; isaretler.textContent = morsOku(sureler).replace(/-/g, "–").replace(/\./g, "·"); this.mors!.okunan = morsOku(sureler); } sessiz += ms; }
              onceki = yanik;
              const bitti = cik || (sureler.length > 0 && sessiz > 1600) || sureler.length >= 5 || toplam > 15000;
              if (bitti) { coz(); return false; }
              return true;
            });
          });
          benim?.yak(0); led.classList.remove("yanik");
          if (cik) break;
          const sonuc = morsDegerlendir(sureler);
          if (sonuc.dogru) {
            this.mors = { asama: "bitti", okunan: sonuc.okunan };
            ses.cal("parca");
            break;
          }
          await diyalogGoster(this.ekran, KONUSMALAR["mors-yanlis"], KISILER, { sesli: this.sesli, kahramanResmi: o.kahraman });
        }
      } finally {
        panel.remove(); tusD.remove();
        removeEventListener("keydown", asagi, true); removeEventListener("keyup", yukari, true);
        usta?.yak(0); benim?.yak(0);
        const kam = this.goruntu.kamera, p2 = o.oyuncu.kok.position;
        this.sahneKamerasi = null;
        this.kontrol.yaw = Math.atan2(kam.position.x - p2.x, kam.position.z - p2.z);
      }
    });
    const dogru = (this.mors as { asama: string } | null)?.asama === "bitti";
    this.mors = null;
    if (dogru) this.olay({ tur: "uygulama-bitti", id: "mors" });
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
    /* geliştirici atlaması: geçilen laboratuvarların örnek çözümü dünyadaki düzeneklerde çalışsın */
    for (const [lab, adimId] of [["fener", "cadir"], ["mors", "mors-lab"], ["iskele", "iskele-lab"], ["gar", "gar-lab"], ["degirmen", "degirmen-lab"], ["medrese", "medrese-lab"]] as const)
      if (!o.programlar[lab] && o.motor.adimDurumu(adimId) === "bitti") o.programlar[lab] = { kod: { kip: "metin", bloklar: null, kod: LABLAR[lab].cozum }, devre: structuredClone(LABLAR[lab].ornekDevre) };
    if (!o.programlar.kongre && o.motor.adimDurumu("kongre-lab") === "bitti") o.programlar.kongre = { kod: { kip: "metin", bloklar: null, kod: LABLAR.kongre.cozum } };
    for (const [lab, adimId] of [["park", "park-lab"], ["pano", "pano-lab"]] as const)
      if (!o.programlar[lab] && o.motor.adimDurumu(adimId) === "bitti") o.programlar[lab] = { kod: { kip: "metin", bloklar: null, kod: LABLAR[lab].cozum }, devre: structuredClone(LABLAR[lab].ornekDevre) };
    if (!o.programlar.sumo && o.motor.adimDurumu("sumo-lab") === "bitti") o.programlar.sumo = { kod: { kip: "metin", bloklar: null, kod: LABLAR.sumo.cozum } };
    for (const [lab, adimId] of [["labirent", "labirent"], ["tunel", "tunel-lab"]] as const)
      if (!o.programlar[lab] && o.motor.adimDurumu(adimId) === "bitti") o.programlar[lab] = { kod: { kip: "metin", bloklar: null, kod: LABLAR[lab].cozum } };
    if (this.aktif instanceof VeriBolgesi) this.aktif.gece = a.ortam?.gece ?? this.aktif.gece;
    this.gorunumuGuncelle();
    o.kopek.sahnede = false;
    await this.atlamaYerine(a);
    this.dunyaDurumu();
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
      /** kameranın yeri ve baktığı yön (titreme ölçümü) */
      kameraPoz: () => { const k = this.goruntu.kamera, d = k.getWorldDirection(new THREE.Vector3()); return { x: k.position.x, y: k.position.y, z: k.position.z, dx: d.x, dy: d.y, dz: d.z }; },
      yerler: Object.fromEntries(this.aktif.etkilesimler.map((e) => [e.ad, { x: e.konum.x, z: e.konum.z }])),
      /** bölgenin girişleri ve adlı yerleri (test: haritadan bağımsız konumlar) */
      girisler: Object.fromEntries(Object.entries(this.aktif.girisler).map(([ad, g]) => [ad, { x: g.konum.x, z: g.konum.z, bakis: g.bakis }])),
      nokta: (ad: string) => { const p = this.aktif.yer(ad); return p && { x: p.x, z: p.z }; },
      /** adlı yolun belli bir uzunluktaki noktası (test: pusula ve yürüyüş) */
      yolNoktasi: (ad: string, oran: number) => this.aktif instanceof VeriBolgesi ? this.aktif.yolNoktasi(ad, oran) : null,
      atla: (id: string) => this.siraya(() => this.atla(id)),
      bolgeGec: (bolge: BolgeAdi, giris: string) => this.siraya(() => this.eylem({ tur: "bolgeGec", bolge, giris })),
      /** köprünün batı ucu (test) */
      kopruBatisi: () => { const b = this.aktif; if (!(b instanceof VeriBolgesi) || !b.kopru) return null; const u = b.kopru.uzunluk / 2, [a, c] = [b.kopruUcu(-u), b.kopruUcu(u)], k = a[0] < c[0] ? a : c; return { x: k[0], z: k[1] }; },
      /** ara sahne ya da Mors cevabı sürüyor */
      sahne: !!this.araSahne,
      mors: this.mors && { asama: this.mors.asama, okunan: this.mors.okunan },
      lamba: (ad: string) => this.lambalar.get(ad)?.parlaklik ?? null,
      iskeleDenemesi: this.iskeleDenemesi,
      sonYolculuk: this.sonYolculuk,
      sonSahne: this.sonSahne,
      /** ara sahneyi oynat (test, göz kontrolü) */
      sahneOyna: (id: string) => this.siraya(() => this.sahneOyna(id)),
      hareket: (kim: string, ad: string | null) => { const k = kim === "oyuncu" ? o?.oyuncu : kim === "hoca" ? this.hoca : this.kisiler.get(kim); if (k) k.hareket = ad as Hareket | null; },
      nesneYer: (ad: string) => { const n = this.nesne(ad); return n ? { x: n.position.x, y: n.position.y, z: n.position.z, gorunur: n.visible } : null; },
      yanGorevler: o ? { ...o.yanGorevler } : {},
      sinavlar: o ? Object.keys(o.sinavlar) : [],
      iskele: this.nesne("iskele")?.visible ?? null,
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
