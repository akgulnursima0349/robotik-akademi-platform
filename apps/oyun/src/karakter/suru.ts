/* Koyun sürüsü: koyunlar bir merkezin çevresinde otlar, arada birkaç adım yürür. Model: public/modeller/sra/koyun.glb. */
import * as THREE from "three";
import { boyaGetir, kopya } from "../varlik/varliklar";
import { rastgele } from "../dunya/arazi";

interface Koyun { kok: THREE.Object3D; karistirici: THREE.AnimationMixer; eylemler: Map<string, THREE.AnimationAction>; simdiki: string; hedef: THREE.Vector3; sure: number }

export class Suru {
  readonly kok = new THREE.Group();
  private koyunlar: Koyun[] = [];
  private r: () => number;

  private constructor(private merkez: THREE.Vector3, private yaricap: number, tohum: number) { this.r = rastgele(tohum); }

  static async kur(model: string, merkez: [number, number], yaricap: number, adet: number): Promise<Suru> {
    const s = new Suru(new THREE.Vector3(merkez[0], 0, merkez[1]), yaricap, adet * 7 + 3);
    for (let i = 0; i < adet; i++) {
      const { kok, animasyonlar } = await kopya("sra/" + model);
      boyaGetir(kok, 0.82 + s.r() * 0.15);
      const g = new THREE.Group(); g.add(kok);
      const a = s.r() * Math.PI * 2, d = Math.sqrt(s.r()) * yaricap;
      g.position.set(merkez[0] + Math.cos(a) * d, 0, merkez[1] + Math.sin(a) * d); g.rotation.y = s.r() * Math.PI * 2;
      const karistirici = new THREE.AnimationMixer(kok), eylemler = new Map<string, THREE.AnimationAction>();
      for (const c of animasyonlar) eylemler.set(c.name, karistirici.clipAction(c));
      const k: Koyun = { kok: g, karistirici, eylemler, simdiki: "", hedef: g.position.clone(), sure: s.r() * 6 };
      s.oynat(k, s.r() < 0.6 ? "Otla" : "Bekle");
      karistirici.update(s.r() * 2);
      s.koyunlar.push(k); s.kok.add(g);
    }
    return s;
  }
  private oynat(k: Koyun, ad: string) {
    if (k.simdiki === ad) return;
    const y = k.eylemler.get(ad); if (!y) return;
    y.reset().fadeIn(0.4).play(); k.eylemler.get(k.simdiki)?.fadeOut(0.4); k.simdiki = ad;
  }
  guncelle(dt: number, yukseklik: (x: number, z: number) => number) {
    for (const k of this.koyunlar) {
      k.karistirici.update(dt);
      k.sure -= dt;
      const p = k.kok.position, d = Math.hypot(k.hedef.x - p.x, k.hedef.z - p.z);
      if (d > 0.3) {
        const yon = new THREE.Vector3(k.hedef.x - p.x, 0, k.hedef.z - p.z).normalize();
        p.addScaledVector(yon, Math.min(d, 0.55 * dt));
        k.kok.rotation.y = Math.atan2(yon.x, yon.z);
        this.oynat(k, "Yuru");
      } else if (k.sure <= 0) {
        /* yeni karar: çoğunlukla otla, arada birkaç adım yürü */
        if (this.r() < 0.35) {
          const a = this.r() * Math.PI * 2, r = Math.sqrt(this.r()) * this.yaricap;
          k.hedef.set(this.merkez.x + Math.cos(a) * r, 0, this.merkez.z + Math.sin(a) * r);
        } else this.oynat(k, this.r() < 0.7 ? "Otla" : "Bekle");
        k.sure = 3 + this.r() * 6;
      } else if (k.simdiki === "Yuru") this.oynat(k, "Otla");
      p.y = yukseklik(p.x, p.z);
    }
  }
}
