/* RizBot Maze'in katı cisim modeli (akademinin labirent robotu).
   Ölçüler sahnedeki modelle aynı (sahne/rizbot.ts): 32 mm tekerler, teker merkezleri arası 82 mm, kart önde 65 mm,
   arkada 45 mm, en ≈ 90 mm. Kart yerden 4 mm yukarıda; önde tek kaygan dayanak, robot iki teker ve dayanakla üç noktada durur.
   Motor: N20 sınıfı redüktörlü DC motorun tork-hız doğrusu ve sürücü gecikmesi. Ürün sayfasında motor bilgisi yok:
   değerler tahmin, düzde 1 m/s'ye rahat çıkacak ve kalkışta lastiği kaydırabilecek güçte seçildi.
   Eksenler (robot): +x ileri, +y yukarı, +z sağ. Orijin aks ortasının altında, zeminde. Birim metre. */
import type { Carpisan, Dunya, Govde, V3 } from "../fizik";
import { dondur, yonQ } from "../robotlar/kenshin";

export const RIZBOT_FIZIK = {
  /** toplam kütle [tahmin: iki N20, 2S küçük LiPo, kart, fan motoru] */
  kutle: 0.13,
  tekerKutlesi: 0.008,
  /** kütle merkezi akstan 12 mm önde (pil ve fan motoru önde), 14 mm yukarıda */
  kutleMerkezi: { x: 0.012, y: 0.014, z: 0 },
  tekerYaricap: 0.016,
  /** lastiğin zemine değen şeridi (18 mm'lik teker, yük ortada toplanır) */
  temasEni: 0.008,
  izYarisi: 0.041,
  /** kart: önde ve arkada akstan uzaklık, yarı en, alt yüzün yerden yüksekliği */
  kart: { on: 0.065, arka: 0.045, yariEn: 0.044, alt: 0.004, kalinlik: 0.0016 },
  dayanak: { x: 0.05, yaricap: 0.002 },
  motor: {
    /** 1000 devirli N20: boşta teker çevresi 1,68 m/s */
    bosDevir: (1000 * 2 * Math.PI) / 60,
    /** teker milinde durma torku [tahmin] */
    durmaTorku: 0.045,
    gecikme: 0.004
  },
  malzeme: {
    lastik: { ad: "riz-lastik", surtunme: 1.0, sekme: 0.05 },
    dayanak: { ad: "riz-dayanak", surtunme: 0.1, sekme: 0.05 },
    govde: { ad: "riz-govde", surtunme: 0.3, sekme: 0.15 }
  }
} as const;

type Q = { x: number; y: number; z: number; w: number };
const nokta = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;

export class RizBotFizik {
  readonly govde: Govde;
  readonly tekerler: [Govde, Govde];
  /** çarpışma denetimi için robotun bütün şekilleri */
  readonly sekiller: Carpisan[] = [];
  private istenen: [number, number] = [0, 0];
  private etkin: [number, number] = [0, 0];
  /** tekerlerin toplam dönme açısı (rad, ileri pozitif) */
  readonly tekerAcisi: [number, number] = [0, 0];
  /** teker açısal hızı (rad/s, ileri pozitif): enkoder */
  readonly tekerDevri: [number, number] = [0, 0];

  /** konum: zemindeki aks ortası (m); yon: y ekseni etrafında (0: +x) */
  constructor(private readonly d: Dunya, konum: { x: number; z: number }, yon = 0) {
    const R = d.R, P = RIZBOT_FIZIK, q = yonQ(yon), k = P.kart;
    this.govde = d.hareketli({ x: konum.x, y: 0, z: konum.z }, q);
    const kx = (k.on - k.arka) / 2, ky = k.alt + k.kalinlik / 2;
    this.sekiller.push(d.kutu(this.govde, { x: (k.on + k.arka) / 2, y: k.kalinlik / 2, z: k.yariEn }, P.malzeme.govde, 0, { x: kx, y: ky, z: 0 }));
    /* fan motoru ve köprü: duvara çarpınca kartla birlikte değen yüksek parça */
    this.sekiller.push(d.kutu(this.govde, { x: 0.012, y: 0.014, z: 0.014 }, P.malzeme.govde, 0, { x: 0.035, y: k.alt + 0.016, z: 0 }));
    const a = P.dayanak;
    this.sekiller.push(d.kure(this.govde, a.yaricap, P.malzeme.dayanak, 0, { x: a.x, y: a.yaricap, z: 0 }));
    d.kutleAyarla(this.govde, P.kutle - 2 * P.tekerKutlesi, P.kutleMerkezi, { x: 0.11, y: 0.03, z: 0.09 });
    const hacim = Math.PI * P.tekerYaricap ** 2 * P.temasEni, yogunluk = P.tekerKutlesi / hacim;
    const yatir = { x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 };
    const tekerler: Govde[] = [];
    for (const s of [-1, 1]) {
      const yerel = { x: 0, y: P.tekerYaricap, z: s * P.izYarisi };
      const dy = dondur(q, yerel);
      const t = d.hareketli({ x: konum.x + dy.x, y: dy.y, z: konum.z + dy.z }, q);
      const desc = R.ColliderDesc.cylinder(P.temasEni / 2, P.tekerYaricap).setRotation(yatir)
        .setFriction(P.malzeme.lastik.surtunme).setRestitution(P.malzeme.lastik.sekme)
        .setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitutionCombineRule(R.CoefficientCombineRule.Min)
        .setDensity(yogunluk);
      this.sekiller.push(d.world.createCollider(desc, t));
      const eklem = d.world.createImpulseJoint(R.JointData.revolute(yerel, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), this.govde, t, true);
      eklem.setContactsEnabled(false);
      tekerler.push(t);
    }
    this.tekerler = tekerler as [Govde, Govde];
    d.oncesi.push(() => this.motorlar());
  }

  /** PWM oranı [-1, 1] */
  surus(sol: number, sag: number) { this.istenen = [Math.max(-1, Math.min(1, sol)), Math.max(-1, Math.min(1, sag))]; }

  private eksen(): V3 { return dondur(this.govde.rotation(), { x: 0, y: 0, z: 1 }); }
  private motorlar() {
    const dt = this.d.adim, m = RIZBOT_FIZIK.motor, eksen = this.eksen(), g = this.govde.angvel();
    this.govde.resetTorques(true);
    for (const i of [0, 1] as const) {
      this.etkin[i] += (this.istenen[i] - this.etkin[i]) * Math.min(1, dt / m.gecikme);
      const t = this.tekerler[i], w0 = t.angvel();
      const w = -nokta({ x: w0.x - g.x, y: w0.y - g.y, z: w0.z - g.z }, eksen);
      this.tekerDevri[i] = w;
      this.tekerAcisi[i] += w * dt;
      const tork = m.durmaTorku * Math.max(-1, Math.min(1, this.etkin[i] - w / m.bosDevir));
      t.resetTorques(true);
      t.addTorque({ x: -tork * eksen.x, y: -tork * eksen.y, z: -tork * eksen.z }, true);
      this.govde.addTorque({ x: tork * eksen.x, y: tork * eksen.y, z: tork * eksen.z }, true);
    }
  }

  get konum(): V3 { return this.govde.translation(); }
  get donme(): Q { return this.govde.rotation(); }
  /** ileri yöndeki hız (m/s) */
  get hiz(): number { const v = this.govde.linvel(); return nokta(v, dondur(this.govde.rotation(), { x: 1, y: 0, z: 0 })); }
  /** dikey eksen etrafındaki açısal hız (rad/s; sola dönüş pozitif): jiroskop */
  get donusHizi(): number { return this.govde.angvel().y; }
  /** dikey eksen etrafındaki yön (rad; 0: +x, sola dönüş pozitif) */
  get yon(): number { const q = this.donme, fx = 1 - 2 * (q.y * q.y + q.z * q.z), fz = 2 * (q.x * q.z - q.w * q.y); return Math.atan2(-fz, fx); }
}
