/* Dünyadaki lamba: bir nesnenin adlı düğümüne ışık ve camına parlama. Işıklar bölge kurulurken (söndürülmüş) eklenir:
   sonradan ışık eklemek bütün gölgelendiricileri yeniden derletir, oyun takılır. */
import * as THREE from "three";

/** uzaktan da görünen parıltı (bütün lambalar aynı dokuyu kullanır) */
let haleDokusu: THREE.Texture | null = null;
function hale(): THREE.Texture {
  if (haleDokusu) return haleDokusu;
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const x = c.getContext("2d");
  if (x) { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  return (haleDokusu = new THREE.CanvasTexture(c));
}

export class Lamba {
  private constructor(readonly isik: THREE.PointLight, private camlar: THREE.MeshStandardMaterial[], private guc: number, private parilti: THREE.Sprite | null) {}

  /** nesnenin `dugum` düğümüne ışık koyar; `cam` adlı malzemeler parlar (kopyalanır: başka nesneleri etkilemesin) */
  static kur(nesne: THREE.Object3D, dugum: string, secenek: { renk?: number; guc?: number; mesafe?: number; cam?: string; hale?: number } = {}): Lamba | null {
    const d = nesne.getObjectByName(dugum); if (!d) return null;
    const isik = new THREE.PointLight(secenek.renk ?? 0xffc070, 0, secenek.mesafe ?? 11, 1.7);
    isik.castShadow = false;
    d.add(isik);
    const camlar: THREE.MeshStandardMaterial[] = [];
    if (secenek.cam) nesne.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const liste = Array.isArray(m.material) ? m.material : [m.material];
      const yeni = liste.map((x) => {
        if (x.name !== secenek.cam || !(x as THREE.MeshStandardMaterial).isMeshStandardMaterial) return x;
        const k = (x as THREE.MeshStandardMaterial).clone();
        k.emissive.set(secenek.renk ?? 0xffc070); k.emissiveIntensity = 0;
        camlar.push(k); return k;
      });
      m.material = Array.isArray(m.material) ? yeni : yeni[0];
    });
    let parilti: THREE.Sprite | null = null;
    if (secenek.hale) {
      parilti = new THREE.Sprite(new THREE.SpriteMaterial({ map: hale(), color: secenek.renk ?? 0xffc070, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      const olcek = new THREE.Vector3(); d.getWorldScale(olcek);
      parilti.scale.setScalar(secenek.hale / Math.max(1e-3, olcek.x));
      parilti.visible = false;
      d.add(parilti);
    }
    return new Lamba(isik, camlar, secenek.guc ?? 3, parilti);
  }
  /** 0 sönük, 1 tam parlak */
  yak(d: number) {
    const x = Math.max(0, Math.min(1, d));
    this.isik.intensity = this.guc * x;
    for (const c of this.camlar) c.emissiveIntensity = x * 2.2;
    if (this.parilti) { this.parilti.visible = x > 0.01; (this.parilti.material as THREE.SpriteMaterial).opacity = x * 0.9; }
  }
  get parlaklik() { return this.isik.intensity / this.guc; }
}
