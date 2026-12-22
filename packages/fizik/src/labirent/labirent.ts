/* Labirent Ustası'nın gerçek fizikteki (Rapier) karşılığı.
   robot-motoru'daki Labirent ile aynı komutlar (ileri, sola/sağa/geri dön, duvar) ve aynı iz biçimi: öğrencinin kodu,
   görevler ve ölçütler değişmez. Farklar fizikten gelir:
   - Duvarlar ve direkler gerçek cisim. RizBot duvara sürülürse ya da yoldan saparsa gerçekten çarpar.
   - Duvar sensörleri kızılötesi ışın: robotun o anki duruşundan duvara bakar.
   - Robot tekerleriyle gider: kalkışta hızlanır, dönüşten önce frenler, yerinde döner. Süre bu hareketten çıkar.
   Robotun kendi sürüş yazılımı (öğrenci yazmaz, RizBot'un kartında hazır gelir): teker hızı denetimi, jiroskopla yön tutma,
   yan sensörlerle koridorun ortasında kalma ve enkoderle hücre sayma. Art arda ileri() komutları tek koşu olur.
   Robot bir hücrenin ortasına 6 cm kala sensörleri okuyabilecek hıza (0,5 m/s) iner; program dönmeye karar verirse
   kalan 6 cm'de durabilir. Koordinatlar sahnedeki gibi: x doğu, z güney, hücre (x, y) ortası ((x + ½)·20 cm, (y + ½)·20 cm). */
import {
  DUVAR_MM, DUVAR_YUKSEKLIK_MM, HUCRE_MM, Labirent, LabirentDurdu, sagaDon, solaDon,
  type LabirentPozu, type Taraf, type Yon
} from "@sra/robot-motoru";
import { Dunya, type Govde, type Rapier, type V3 } from "../fizik";
import { dondur } from "../robotlar/kenshin";
import { RizBotFizik, RIZBOT_FIZIK } from "./rizbot";

const C = HUCRE_MM / 1000, T = DUVAR_MM / 1000, H = DUVAR_YUKSEKLIK_MM / 1000;
const ADIM = 0.0025, KONTROL = 2, DT = ADIM * KONTROL;
/** sürüş yazılımı: düzde en çok hız, kalkış ve fren ivmesi, karar hızı ve karar noktası (hücre ortasından önce) */
export const RIZBOT_SURUS = { azamiHiz: 1.0, kalkis: 2.5, fren: 2.5, kararHizi: 0.5, karar: 0.06, donusHizi: 10, donusIvmesi: 50 };
/** sensörler (robot ekseninde, m): öndeki çift ileri, yandakiler yana bakar; ışın yüksekliği */
const SENSOR = {
  on: [{ x: 0.06, z: -0.011 }, { x: 0.06, z: 0.011 }], sol: { x: 0.04, z: -0.036 }, sag: { x: 0.04, z: 0.036 }, y: 0.016,
  /** duvar var sayılan en uzak mesafe (sensörden): ön, yan */
  esik: { on: 0.15, yan: 0.12 }, menzil: 0.4
};
/** yan sensörün ortada duran robotta duvara uzaklığı */
const YAN_NOMINAL = (C - T) / 2 - SENSOR.sag.z;
const KARE_ARALIGI = 0.02;

const yonAci = (yon: number) => (1 - yon) * Math.PI / 2;
const kirp = (v: number, a: number) => Math.max(-a, Math.min(a, v));

export class FizikliLabirent extends Labirent {
  private d!: Dunya;
  private r!: RizBotFizik;
  private duvarGovde!: Govde;
  private karelerimiz: LabirentPozu[] = [];
  private sonKare = -1;
  /** koşunun başladığı hücre ortası ve ekseninin yönü (rad, kesintisiz) */
  private koken = { x: 0, z: 0 };
  private eksen = 0;
  /** kesintisiz yön (jiroskop) */
  private th = 0;
  /** koşuda hedeflenen hücre sayısı ve robotun fiziken karar noktasına vardığı hücre sayısı */
  private hedefHucre = 0;
  private varilan = 0;
  /** ize yazılmış, robotun henüz varmadığı ileri kareleri (hücre sırası → iz indisi) */
  private bekleyen: { n: number; i: number }[] = [];
  private bitisHucresi = -1;
  private vRef = 0;
  private wRef = 0;
  private integral: [number, number] = [0, 0];
  private oncekiV = 0;
  private oncekiW = 0;
  private kapandi = false;

  constructor(R: Rapier, harita: readonly string[], yon: Yon = 0, sureSiniri = 90) {
    super(harita, yon, sureSiniri);
    this.kur(R);
  }

  private kur(R: Rapier) {
    const d = this.d = new Dunya(R, { adim: ADIM, cozucuYinelemesi: 8 });
    const h = this.h, W = h.genislik, Y = h.yukseklik;
    const zemin = d.sabit();
    d.kutu(zemin, { x: W * C / 2 + 0.2, y: 0.01, z: Y * C / 2 + 0.2 }, { ad: "labirent-zemin", surtunme: 0.9, sekme: 0.05 }, undefined, { x: W * C / 2, y: -0.01, z: Y * C / 2 });
    /* duvarlar ve direkler (sahnedeki gibi): duvar parçası iki direk arasında */
    const g = this.duvarGovde = d.sabit(), m = { ad: "labirent-duvar", surtunme: 0.3, sekme: 0.2 };
    const duvar = (x: number, y: number) => h.duvar[y * W + x];
    const parca = (cx: number, cz: number, yatay: boolean) => d.kutu(g, yatay ? { x: (C - T) / 2, y: H / 2, z: T / 2 } : { x: T / 2, y: H / 2, z: (C - T) / 2 }, m, undefined, { x: cx, y: H / 2, z: cz });
    for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) {
      if (duvar(x, y) & 1) parca((x + 0.5) * C, y * C, true);
      if (duvar(x, y) & 8) parca(x * C, (y + 0.5) * C, false);
      if (y === Y - 1 && duvar(x, y) & 4) parca((x + 0.5) * C, Y * C, true);
      if (x === W - 1 && duvar(x, y) & 2) parca(W * C, (y + 0.5) * C, false);
    }
    for (let y = 0; y <= Y; y++) for (let x = 0; x <= W; x++) d.kutu(g, { x: T / 2, y: H / 2, z: T / 2 }, m, undefined, { x: x * C, y: H / 2, z: y * C });
    this.koken = this.merkez(this.x, this.y);
    this.th = this.eksen = yonAci(this.yon);
    this.r = new RizBotFizik(d, this.koken, this.eksen);
    for (let i = 0; i < 60; i++) d.ilerle();
    d.adimNo = 0; d.kayit.length = 0;
    this.kareAl(true);
  }

  private merkez(x: number, y: number) { return { x: (x + 0.5) * C, z: (y + 0.5) * C }; }
  override get sure(): number { return this.d ? this.d.zaman : 0; }
  override get kareler(): LabirentPozu[] { return this.karelerimiz; }

  /* ---------- ölçümler ---------- */
  private ileriYon(a = this.eksen) { return { x: Math.cos(a), z: -Math.sin(a) }; }
  /** koşu ekseninde kökenden gidilen yol (enkoder ve direk düzeltmesiyle robotun bildiği konum) */
  private yol(): number { const p = this.r.konum, f = this.ileriYon(); return (p.x - this.koken.x) * f.x + (p.z - this.koken.z) * f.z; }
  private yonGuncelle() { const y = this.r.yon; this.th += Math.atan2(Math.sin(y - this.th), Math.cos(y - this.th)); }
  /** kızılötesi ışın: sensörden duvara uzaklık (m); menzilde duvar yoksa menzil */
  private olc(yer: { x: number; z: number }, yanYon: -1 | 0 | 1): number {
    const R = this.d.R, q = this.r.donme, p = this.r.konum;
    const o = dondur(q, { x: yer.x, y: SENSOR.y, z: yer.z }), yon = dondur(q, { x: yanYon === 0 ? 1 : 0, y: 0, z: yanYon });
    const bas: V3 = { x: p.x + o.x, y: p.y + o.y, z: p.z + o.z };
    const vur = this.d.world.castRay(new R.Ray(bas, yon), SENSOR.menzil, true, undefined, undefined, undefined, undefined, (c) => c.parent()?.handle === this.duvarGovde.handle);
    return vur ? vur.timeOfImpact : SENSOR.menzil;
  }
  private olcum(taraf: Taraf): number {
    if (taraf === "on") return Math.min(...SENSOR.on.map((s) => this.olc(s, 0)));
    return taraf === "sol" ? this.olc(SENSOR.sol, -1) : this.olc(SENSOR.sag, 1);
  }
  private carpti(): boolean {
    let var_ = false;
    const w = this.d.world, dg = this.duvarGovde.handle;
    for (const c of this.r.sekiller) {
      w.contactPairsWith(c, (o) => {
        if (var_ || o.parent()?.handle !== dg) return;
        w.contactPair(c, o, (mf) => { for (let i = 0; i < mf.numContacts(); i++) if (mf.contactDist(i) < 0.0005) var_ = true; });
      });
      if (var_) return true;
    }
    return false;
  }

  /* ---------- sürüş ---------- */
  private kareAl(zorla = false) {
    const t = this.d.zaman;
    if (!zorla && t - this.sonKare < KARE_ARALIGI - 1e-9) return;
    this.sonKare = t;
    const p = this.r.konum, q = this.r.donme, R0 = RIZBOT_FIZIK.tekerYaricap * 1000;
    this.karelerimiz.push({ t: +t.toFixed(3), x: p.x, y: p.y, z: p.z, q: [q.x, q.y, q.z, q.w], sol: this.r.tekerAcisi[0] * R0, sag: this.r.tekerAcisi[1] * R0 });
  }
  /** Gövde hızını (m/s) ve dönüş hızını (rad/s) uygular, bir kontrol aralığı ilerler.
      Teker hızı motorun kendi zıt EMK'sıyla oturur (PWM = hedef devir / boşta devir); fark gövde hızı ve jiroskopla
      düzeltilir. Tekerin kendi devriyle sıkı geri besleme kurulmaz: 8 gramlık teker o kadar hafif ki kayınca devri
      bir adımda sıçrar ve denetim salınır. */
  private tekerler(v: number, w: number) {
    const P = RIZBOT_FIZIK, m = P.motor, b = P.izYarisi, r = P.tekerYaricap;
    const ivme = (v - this.oncekiV) / DT, aciIvme = (w - this.oncekiW) / DT;
    this.oncekiV = v; this.oncekiW = w;
    const ev = v - this.r.hiz, ew = w - this.r.donusHizi;
    this.integral[0] = kirp(this.integral[0] + ev * DT, 0.05);
    this.integral[1] = kirp(this.integral[1] + ew * DT, 0.3);
    const vk = v + 1.2 * ev + 12 * this.integral[0], wk = w + 0.6 * ew + 6 * this.integral[1];
    /* ivme ön beslemesi: gereken tork, durma torkunun kesri olarak (dönüşte gövdenin eylemsizliği küçük, ihmal) */
    const ff = (ivme * P.kutle * r) / 2 / m.durmaTorku, ffw = (aciIvme * 0.00012 * r) / (2 * b) / m.durmaTorku;
    const pwm = [(vk - wk * b) / r / m.bosDevir + ff - ffw, (vk + wk * b) / r / m.bosDevir + ff + ffw];
    this.r.surus(pwm[0], pwm[1]);
    for (let k = 0; k < KONTROL; k++) this.d.ilerle();
    this.yonGuncelle();
    this.kareAl();
  }
  private robotuDurdur() { this.vRef = this.wRef = this.oncekiV = this.oncekiW = 0; this.r.surus(0, 0); this.integral = [0, 0]; }
  /** fizikte kalan sorunlar: çarpma ve süre */
  private denetle(zamanaBak: boolean) {
    if (this.carpti()) { this.robotuDurdur(); for (let i = 0; i < 40; i++) { this.d.ilerle(); this.kareAl(); } this.bekleyeniKapat(); this.dur("carpma"); }
    if (zamanaBak && this.sure > this.sureSiniri) { this.robotuDurdur(); this.bekleyeniKapat(); this.dur("sure"); }
  }
  private bekleyeniKapat() { for (const b of this.bekleyen) this.iz[b.i].t = this.sure; this.bekleyen = []; }
  /** yan sensörlerle koridor ortasından sapma (m, sağa kaymışsa pozitif); duvar yoksa null */
  private sapma(): number | null {
    const sol = this.olc(SENSOR.sol, -1), sag = this.olc(SENSOR.sag, 1), es = SENSOR.esik.yan;
    if (sol < es && sag < es) return (sol - sag) / 2;
    if (sol < es) return sol - YAN_NOMINAL;
    if (sag < es) return YAN_NOMINAL - sag;
    return null;
  }

  /** Koşu ekseninde hedefe git. "dur": hedefte durur; "gec": karar noktasına karar hızıyla varınca döner (robot yürüyor). */
  private kos(hedef: number, kip: "dur" | "gec", zamanaBak = true) {
    const S = RIZBOT_SURUS, son = kip === "gec" ? S.kararHizi : 0;
    const bas = this.sure;
    for (;;) {
      const s = this.yol(), v = this.r.hiz, kalan = hedef - s;
      /* karar noktasına varılan hücreler: iz zamanı ve bitiş */
      while (this.bekleyen.length && s >= this.bekleyen[0].n * C - S.karar - 1e-4) {
        const b = this.bekleyen.shift()!;
        this.iz[b.i].t = this.sure; this.varilan = b.n;
        if (b.n === this.bitisHucresi && this.bitisZamani === null) this.bitisZamani = this.sure;
      }
      if (kip === "gec" && kalan <= 0) return;
      if (kip === "dur" && Math.abs(kalan) < 0.004 && Math.abs(v) < 0.03) { this.robotuDurdur(); return; }
      if (this.sure - bas > 12) { this.robotuDurdur(); this.bekleyeniKapat(); this.dur("carpma"); }
      const izin = Math.sqrt(Math.max(0, son * son + 2 * S.fren * Math.max(0, kalan)));
      let vr = Math.min(S.azamiHiz, izin, this.vRef + S.kalkis * DT);
      if (kip === "dur" && kalan < 0.012) vr = kirp(10 * kalan, 0.1);
      this.vRef = vr;
      /* yön: koşu ekseni + koridorda ortalama */
      const sp = Math.abs(v) > 0.05 ? this.sapma() : null;
      const duzelt = sp === null ? 0 : kirp(2.2 * sp, 0.12);
      const w = kirp(9 * (this.eksen + duzelt - this.th) - 0.08 * this.r.donusHizi, 4);
      this.tekerler(vr, w);
      this.denetle(zamanaBak);
    }
  }
  /** yerinde dön (rad, sola pozitif) */
  private yerindeDon(aci: number) {
    const S = RIZBOT_SURUS, hedef = this.eksen + aci, c = this.koken, bas = this.sure;
    this.wRef = 0;
    for (;;) {
      const e = hedef - this.th, wr = this.r.donusHizi;
      if (Math.abs(e) < 0.012 && Math.abs(wr) < 0.2) break;
      if (this.sure - bas > 3) break;
      const izin = Math.sqrt(2 * S.donusIvmesi * Math.abs(e));
      let w = Math.sign(e) * Math.min(S.donusHizi, izin, Math.abs(this.wRef) + S.donusIvmesi * DT);
      if (Math.abs(e) < 0.03) w = 8 * e;
      this.wRef = w;
      /* aks ortasını hücre ortasında tut */
      const p = this.r.konum, f = this.ileriYon(this.th), ileri = (c.x - p.x) * f.x + (c.z - p.z) * f.z;
      this.tekerler(kirp(4 * ileri, 0.05), w);
      this.denetle(true);
    }
    this.robotuDurdur();
    this.eksen = hedef;
  }

  /** bekleyen koşuyu bitirip hücre ortasında dur */
  private durakla(zamanaBak = true) {
    if (this.hedefHucre > 0) this.kos(this.hedefHucre * C, "dur", zamanaBak);
    /* yeni koşu bu hücreden başlar */
    this.koken = this.merkez(this.x, this.y);
    this.hedefHucre = this.varilan = 0;
  }

  /* ---------- öğrencinin komutları ---------- */
  override ileri(): void {
    this.hazir();
    if (this.duvarVar(this.x, this.y, this.yon)) {
      /* önünde duvar var: robot gerçekten sürer ve çarpar */
      this.hedefHucre++;
      this.kos(this.hedefHucre * C, "dur");
      this.bekleyeniKapat();
      this.dur("carpma");
    }
    this.x += [0, 1, 0, -1][this.yon]; this.y += [-1, 0, 1, 0][this.yon];
    this.enUzakSatir = Math.max(this.enUzakSatir, this.satirNo(this.y));
    this.hedefHucre++;
    this.kaydet("ileri");
    this.bekleyen.push({ n: this.hedefHucre, i: this.iz.length - 1 });
    if (this.x === this.h.bitis.x && this.y === this.h.bitis.y) {
      this.bitisHucresi = this.hedefHucre;
      this.kos(this.hedefHucre * C - RIZBOT_SURUS.karar, "gec");
      const t = this.bitisZamani ?? this.sure;
      if (t > this.sureSiniri) { this.bitisZamani = null; this.durakla(false); this.dur("sure"); }
      this.bitisZamani = t;
      /* bitiş alanında durur (süre varışta ölçüldü) */
      this.durakla(false);
      this.iz.push({ x: this.x, y: this.y, yon: this.yon, olay: "bitis", t, satir: this.satir || undefined });
      throw new LabirentDurdu("bitis");
    }
  }
  protected override don(olay: "sol" | "sag" | "geri") {
    this.hazir();
    this.durakla();
    this.yon = olay === "sol" ? solaDon(this.yon) : olay === "sag" ? sagaDon(this.yon) : sagaDon(sagaDon(this.yon));
    this.yerindeDon(olay === "sol" ? Math.PI / 2 : olay === "sag" ? -Math.PI / 2 : -Math.PI);
    this.koken = this.merkez(this.x, this.y);
    this.kaydet(olay);
    this.sureBak();
  }
  override duvar(taraf: Taraf): boolean {
    if (this.bitisZamani !== null || this.durdu) return true;
    /* yürüyen robot sensörleri karar noktasında okur */
    if (this.hedefHucre > this.varilan) this.kos(this.hedefHucre * C - RIZBOT_SURUS.karar, "gec");
    const d = this.olcum(taraf) < (taraf === "on" ? SENSOR.esik.on : SENSOR.esik.yan);
    if (this.iz.length < 1500 * 4) this.kaydet("bak", { taraf, duvar: d });
    return d;
  }
  override bitir(): void {
    if (this.kapandi) return;
    try { if (!this.durdu && this.bitisZamani === null) this.durakla(); }
    catch (e) { if (!(e instanceof LabirentDurdu)) throw e; }
    finally {
      for (let i = 0; i < 10; i++) { this.d.ilerle(); this.kareAl(); }
      this.kareAl(true);
      this.kapandi = true;
      this.d.yokEt();
    }
  }
  override zamanla(): { bas: number; son: number }[] {
    let t = 0;
    return this.iz.map((k) => { const son = Math.max(t, k.t); const r = { bas: t, son }; t = son; return r; });
  }
}

/** Çalışmadan önce Rapier başlatılmış olmalı */
export const fizikliLabirent = (R: Rapier) => (harita: readonly string[], yon: Yon, sureSiniri: number) => new FizikliLabirent(R, harita, yon, sureSiniri);
