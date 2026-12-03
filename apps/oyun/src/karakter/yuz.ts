/* Yüz: göz kırpma, konuşurken ağız hareketi ve ifade. Modelin şekil anahtarlarını (morph) sürer:
   agiz_acik, goz_kapali, gulumse, saskin, dusunceli, uzgun (araclar/modeller/uret.py). */
import type * as THREE from "three";

export type Ifade = "gulumse" | "saskin" | "dusunceli" | "uzgun";
export const IFADELER: readonly Ifade[] = ["gulumse", "saskin", "dusunceli", "uzgun"];

export class Yuz {
  private aglar: THREE.Mesh[] = [];
  private kirpma = 1.5 + Math.random() * 3;
  private konusma = 0;
  private hedef: Ifade | null = null;
  private deger: Record<Ifade, number> = { gulumse: 0, saskin: 0, dusunceli: 0, uzgun: 0 };
  private agiz = 0;

  constructor(kok: THREE.Object3D) {
    kok.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.morphTargetDictionary && m.morphTargetInfluences) { m.morphTargetInfluences.fill(0); this.aglar.push(m); }
    });
  }
  get var() { return this.aglar.length > 0; }
  /** konuşma süresi (saniye): ağız bu süre boyunca açılıp kapanır */
  konus(sure: number) { this.konusma = Math.max(this.konusma, sure); }
  sus() { this.konusma = 0; }
  ifade(i: Ifade | null) { this.hedef = i; }

  private yaz(ad: string, v: number) {
    for (const m of this.aglar) { const i = m.morphTargetDictionary![ad]; if (i !== undefined) m.morphTargetInfluences![i] = v; }
  }
  guncelle(dt: number, t: number) {
    if (!this.aglar.length) return;
    /* göz kırpma: birkaç saniyede bir, 0,14 sn */
    this.kirpma -= dt;
    if (this.kirpma < -0.14) this.kirpma = 2 + Math.random() * 3.5;
    this.yaz("goz_kapali", this.kirpma < 0 ? 1 - Math.abs(this.kirpma + 0.07) / 0.07 : 0);
    /* ifade yumuşak geçer */
    const k = 1 - Math.exp(-dt * 8);
    for (const i of IFADELER) { this.deger[i] += ((this.hedef === i ? 1 : 0) - this.deger[i]) * k; this.yaz(i, this.deger[i]); }
    /* konuşma: hece ritminde açılıp kapanan ağız */
    this.konusma = Math.max(0, this.konusma - dt);
    const hedefAgiz = this.konusma > 0 ? 0.25 + 0.75 * Math.abs(Math.sin(t * 11.5) * Math.sin(t * 4.3 + 1)) : 0;
    this.agiz += (hedefAgiz - this.agiz) * (1 - Math.exp(-dt * 25));
    this.yaz("agiz_acik", this.agiz * 0.8);
  }
}

/** konuşma süresi: yazının uzunluğuna göre (okuma hızı) */
export function konusmaSuresi(metin: string): number { return Math.max(0.8, Math.min(4.5, metin.length * 0.045)); }
