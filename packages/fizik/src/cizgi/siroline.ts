/* SiroLine Full PCB'nin katı cisim modeli (akademinin çizgi izleyen robotu).
   - Gövde: ana kart, motorlar, pil ve Arduino tek gövde; kütle ve kütle merkezi parametrelerden.
   - Tekerler: 36 mm köpük lastik, gövdeye dönme eklemiyle bağlı; iki teker merkezi arası 125 mm.
   - Ön: kartın altında, ortada tek kaygan dayanak; robot iki teker ve dayanakla üç noktada durur (dört noktada yük dağılımı
     belirsiz kalır, robot bir yana çeker).
   - Motor: "Speed TT" DC motorunun tork-hız doğrusu, sürücü gecikmesi ve ölü bölge. Hızlı kalkışta ve virajda
     lastik kayar; bu kayma ayrıca kodlanmaz, temas sürtünmesinden gelir.
   Eksenler (robot): +x ileri, +y yukarı, +z sağ. Orijin aks merkezinin altında, zeminde. Birim metre. */
import { SIROLINE } from "@sra/robot-motoru";
import type { Carpisan, Dunya, Govde, V3 } from "../fizik";
import { dondur, yonQ } from "../robotlar/kenshin";

export const SIROLINE_FIZIK = {
  /** toplam kütle [tahmin: iki Speed TT, 2S LiPo, kart ve Nano] */
  kutle: 0.165,
  tekerKutlesi: 0.012,
  /** kütle merkezi akstan 22 mm önde, 20 mm yukarıda [tahmin: pil aksın hemen önünde] */
  kutleMerkezi: { x: 0.022, y: 0.02, z: 0 },
  tekerYaricap: SIROLINE.tekerCap / 2000,
  tekerEni: 0.026,
  /** lastiğin zemine değen şeridi: köpük lastik ezilir, yük ortada toplanır. Tam enle (26 mm) iki kenar noktası dönüşe
      gerçekte olmayan kadar direnir (sürtünme kolu) */
  temasEni: 0.006,
  izYarisi: SIROLINE.izGenisligi / 2000,
  /** ön dayanak: akstan ileri (m) ve yarıçap [fotoğraftan] */
  dayanak: { x: 0.142, yaricap: 0.0025 },
  motor: {
    bosDevir: (SIROLINE.motorDevir * 2 * Math.PI) / 60,
    /** teker milinde durma torku [tahmin: 0,07 sn hız tepkisine göre]; 2000 devirli TT motor sınıfı */
    durmaTorku: 0.15,
    /** sürücü ve motor bobininin gecikmesi (sn): elektriksel, çok kısa; hızın asıl gecikmesi kütleden ve torktan gelir */
    gecikme: 0.005,
    oluBolge: SIROLINE.oluBolge / 255
  },
  malzeme: {
    /** köpük lastik / vinil pist [tahmin] */
    lastik: { ad: "siro-lastik", surtunme: 1.0, sekme: 0.05 },
    /** kaygan plastik dayanak */
    dayanak: { ad: "siro-dayanak", surtunme: 0.12, sekme: 0.05 },
    govde: { ad: "siro-govde", surtunme: 0.3, sekme: 0.1 }
  }
} as const;

type Q = { x: number; y: number; z: number; w: number };
const nokta = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;

export class SiroLineFizik {
  readonly govde: Govde;
  readonly tekerler: [Govde, Govde];
  readonly tekerSekli: [Carpisan, Carpisan];
  private istenen: [number, number] = [0, 0];
  private etkin: [number, number] = [0, 0];
  /** tekerlerin toplam dönme açısı (rad, ileri pozitif) */
  readonly tekerAcisi: [number, number] = [0, 0];
  private sonDevir: [number, number] = [0, 0];

  /** konum: zemindeki aks merkezi (m); yon: y ekseni etrafında (0: +x) */
  constructor(private readonly d: Dunya, konum: { x: number; z: number }, yon = 0, zeminY = 0) {
    const R = d.R, P = SIROLINE_FIZIK, q = yonQ(yon);
    this.govde = d.hareketli({ x: konum.x, y: zeminY, z: konum.z }, q);
    /* gövde şekilleri (yoğunluk 0: kütle elle): kart plakası ve ön dayanaklar */
    const kartAlt = 0.0052;
    d.kutu(this.govde, { x: 0.085, y: 0.0008, z: 0.05 }, P.malzeme.govde, 0, { x: 0.06, y: kartAlt + 0.0008, z: 0 });
    d.kutu(this.govde, { x: 0.025, y: 0.012, z: 0.03 }, P.malzeme.govde, 0, { x: 0.01, y: kartAlt + 0.014, z: 0 });
    const a = P.dayanak;
    d.kure(this.govde, a.yaricap, P.malzeme.dayanak, 0, { x: a.x, y: a.yaricap, z: 0 });
    d.kutleAyarla(this.govde, P.kutle - 2 * P.tekerKutlesi, P.kutleMerkezi, { x: 0.17, y: 0.03, z: 0.1 });
    const hacim = Math.PI * P.tekerYaricap ** 2 * P.temasEni, yogunluk = P.tekerKutlesi / hacim;
    const yatir = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };
    const tekerler: Govde[] = [], sekiller: Carpisan[] = [];
    for (const s of [-1, 1]) {
      const yerel = { x: 0, y: P.tekerYaricap, z: s * P.izYarisi };
      const dy = dondur(q, yerel);
      const t = d.hareketli({ x: konum.x + dy.x, y: zeminY + dy.y, z: konum.z + dy.z }, q);
      const desc = R.ColliderDesc.cylinder(P.temasEni / 2, P.tekerYaricap).setRotation(yatir)
        .setFriction(P.malzeme.lastik.surtunme).setRestitution(P.malzeme.lastik.sekme)
        .setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitutionCombineRule(R.CoefficientCombineRule.Min)
        .setDensity(yogunluk);
      sekiller.push(d.world.createCollider(desc, t));
      const eklem = d.world.createImpulseJoint(R.JointData.revolute(yerel, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), this.govde, t, true);
      eklem.setContactsEnabled(false);
      tekerler.push(t);
    }
    this.tekerler = tekerler as [Govde, Govde];
    this.tekerSekli = sekiller as [Carpisan, Carpisan];
    d.oncesi.push(() => this.motorlar());
  }

  /** PWM oranı [-1, 1] */
  surus(sol: number, sag: number) { this.istenen = [Math.max(-1, Math.min(1, sol)), Math.max(-1, Math.min(1, sag))]; }

  private eksen(): V3 { return dondur(this.govde.rotation(), { x: 0, y: 0, z: 1 }); }
  private tekerHizi(i: 0 | 1, eksen: V3): number {
    const w = this.tekerler[i].angvel(), g = this.govde.angvel();
    return -nokta({ x: w.x - g.x, y: w.y - g.y, z: w.z - g.z }, eksen);
  }
  private motorlar() {
    const dt = this.d.adim, m = SIROLINE_FIZIK.motor, eksen = this.eksen();
    this.govde.resetTorques(true);
    for (const i of [0, 1] as const) {
      const hedef = Math.abs(this.istenen[i]) < m.oluBolge ? 0 : this.istenen[i];
      this.etkin[i] += (hedef - this.etkin[i]) * Math.min(1, dt / m.gecikme);
      const w = this.tekerHizi(i, eksen);
      this.sonDevir[i] = w;
      this.tekerAcisi[i] += w * dt;
      const tork = m.durmaTorku * (this.etkin[i] - w / m.bosDevir);
      const t = this.tekerler[i];
      t.resetTorques(true);
      t.addTorque({ x: -tork * eksen.x, y: -tork * eksen.y, z: -tork * eksen.z }, true);
      this.govde.addTorque({ x: tork * eksen.x, y: tork * eksen.y, z: tork * eksen.z }, true);
    }
  }

  get konum(): V3 { return this.govde.translation(); }
  get donme(): Q { return this.govde.rotation(); }
  /** ileri yöndeki hız (m/s) */
  get hiz(): number { const v = this.govde.linvel(); return nokta(v, dondur(this.govde.rotation(), { x: 1, y: 0, z: 0 })); }
  /** tekerin kayma oranı: teker çevresi hızı ile zemindeki gerçek hızın farkı (0 tam tutuş, 1 boşa dönme) */
  kayma(i: 0 | 1): number {
    const P = SIROLINE_FIZIK, w = this.sonDevir[i] * P.tekerYaricap;
    const v = this.tekerler[i].linvel(), ileri = dondur(this.govde.rotation(), { x: 1, y: 0, z: 0 });
    const zemin = nokta(v, ileri), yan = Math.abs(nokta(v, dondur(this.govde.rotation(), { x: 0, y: 0, z: 1 })));
    const fark = Math.hypot(w - zemin, yan), olcek = Math.max(Math.abs(w), Math.abs(zemin), 0.05);
    return Math.max(0, Math.min(1, fark / olcek));
  }
  /** dikey eksen etrafındaki yön (rad; robot-motoru'daki gibi: x'ten "sola" doğru pozitif) */
  get yon(): number { const q = this.donme, fx = 1 - 2 * (q.y * q.y + q.z * q.z), fz = 2 * (q.x * q.z - q.w * q.y); return Math.atan2(-fz, fx); }
}
