/* Karabaş (Kangal). Model: Quaternius hayvan paketi, Kangal renklerine boyanmış. */
import * as THREE from "three";
import { boyaGetir, kopya } from "../varlik/varliklar";
import type { Bolge } from "../bolge/bolge";
import { lerpAci } from "../cekirdek/kontrol";

/** Karabaş: kahramanın yavru Kangal'ı. Oyuncuyu izler, yanlış yönde havlar. */
export class Karabas {
  readonly kok = new THREE.Group();
  karistirici!: THREE.AnimationMixer;
  private eylemler = new Map<string, THREE.AnimationAction>();
  private simdiki = "";
  hedef = new THREE.Vector3();
  havliyor = 0;
  static async yukle(): Promise<Karabas> {
    const k = new Karabas();
    const { kok, animasyonlar } = await kopya("animals_pack/ShibaInu");
    /* Kangal renkleri: açık kum rengi gövde, siyah maske ve kulak */
    kok.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => {
        const y = (x as THREE.MeshStandardMaterial).clone();
        if (x.name === "Main") y.color.set(0xc8a576); else if (x.name === "Main_Light") y.color.set(0xe6d3ae); else if (x.name === "Black") y.color.set(0x1c1612);
        return y;
      });
      m.material = Array.isArray(m.material) ? mats : mats[0];
    });
    boyaGetir(kok, 0.82);
    kok.scale.multiply(new THREE.Vector3(1, 1, 1.15));
    k.kok.add(kok);
    k.karistirici = new THREE.AnimationMixer(kok);
    for (const a of animasyonlar) k.eylemler.set(a.name.replace("AnimalArmature|", ""), k.karistirici.clipAction(a));
    k.oynat("Idle");
    return k;
  }
  oynat(ad: string) {
    if (ad === this.simdiki) return;
    const yeni = this.eylemler.get(ad); if (!yeni) return;
    const eski = this.eylemler.get(this.simdiki);
    yeni.reset().fadeIn(0.25).play(); eski?.fadeOut(0.25);
    this.simdiki = ad;
  }
  /** oyuncuyu takip et: yanında 2 m geride dur */
  guncelle(dt: number, oyuncu: THREE.Vector3, dunya: Bolge) {
    this.karistirici.update(dt);
    const p = this.kok.position, hedef = this.hedef;
    const d = Math.hypot(hedef.x - p.x, hedef.z - p.z);
    if (this.havliyor > 0) { this.havliyor -= dt; this.oynat("Attack"); this.bak(oyuncu, dt); return; }
    if (d > 2.4) {
      const hiz = d > 7 ? 7 : d > 4 ? 4.5 : 2.5;
      const yon = new THREE.Vector3(hedef.x - p.x, 0, hedef.z - p.z).normalize();
      p.addScaledVector(yon, Math.min(d - 2, hiz * dt));
      dunya.carpisma(p, 0.3);
      this.kok.rotation.y = lerpAci(this.kok.rotation.y, Math.atan2(yon.x, yon.z), 1 - Math.exp(-dt * 10));
      this.oynat(hiz > 5 ? "Gallop" : "Walk");
    } else { this.oynat("Idle"); this.bak(oyuncu, dt); }
    p.y = dunya.yukseklik(p.x, p.z);
  }
  private bak(o: THREE.Vector3, dt: number) { const p = this.kok.position; this.kok.rotation.y = lerpAci(this.kok.rotation.y, Math.atan2(o.x - p.x, o.z - p.z), 1 - Math.exp(-dt * 5)); }
}

