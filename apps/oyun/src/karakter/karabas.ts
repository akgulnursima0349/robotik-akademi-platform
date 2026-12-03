/* Karabaş (Kangal yavrusu). Model ve animasyonlar: araclar/modeller/uret.py → public/modeller/sra/karabas.glb. */
import * as THREE from "three";
import { boyaGetir, kopya } from "../varlik/varliklar";
import type { Bolge } from "../bolge/bolge";
import { lerpAci } from "../cekirdek/kontrol";

export type KopekAnimasyonu = "Bekle" | "Yuru" | "Kos" | "Otur" | "Havla" | "KuyrukSalla" | "Kokla" | "Yat";

/** Karabaş: kahramanın yavru Kangal'ı. Oyuncuyu izler, yanlış yönde havlar; durunca kuyruk sallar, bir süre sonra oturur, arada yeri koklar. */
export class Karabas {
  readonly kok = new THREE.Group();
  karistirici!: THREE.AnimationMixer;
  private eylemler = new Map<string, THREE.AnimationAction>();
  private simdiki = "";
  hedef = new THREE.Vector3();
  havliyor = 0;
  /** konuşmada ya da oyuncunun yanında: kuyruk sallar */
  sevincli = 0;
  /** durduğundan beri geçen süre */
  private bekleme = 0;
  gozNoktasi: THREE.Object3D | null = null;
  /** havlama başlarken (ses için) */
  havladi: (() => void) | null = null;
  /** ara sahne ya da ocak başı: köpeği oyun değil sahne yönetir (yürütür, yatırır) */
  sahnede = false;

  /** boy: Karabaş yavru (0,86 m); yetişkin Kangallar daha iri */
  static async yukle(boy = 0.86): Promise<Karabas> {
    const k = new Karabas();
    const { kok, animasyonlar } = await kopya("sra/karabas");
    boyaGetir(kok, boy);
    k.kok.add(kok);
    k.gozNoktasi = kok.getObjectByName("goz_noktasi") ?? null;
    k.karistirici = new THREE.AnimationMixer(kok);
    for (const a of animasyonlar) k.eylemler.set(a.name, k.karistirici.clipAction(a));
    k.oynat("Bekle");
    return k;
  }
  oynat(ad: KopekAnimasyonu, hiz = 1) {
    const yeni = this.eylemler.get(ad); if (!yeni) return;
    yeni.timeScale = hiz;
    if (ad === this.simdiki) return;
    const eski = this.eylemler.get(this.simdiki);
    yeni.reset().fadeIn(0.25).play(); eski?.fadeOut(0.25);
    if (ad === "Havla") this.havladi?.();
    this.simdiki = ad;
  }
  /** oyuncuyu takip et: yanında 2 m geride dur */
  guncelle(dt: number, oyuncu: THREE.Vector3, dunya: Bolge) {
    this.karistirici.update(dt);
    if (this.sahnede) return;
    const p = this.kok.position, hedef = this.hedef;
    const d = Math.hypot(hedef.x - p.x, hedef.z - p.z);
    this.sevincli = Math.max(0, this.sevincli - dt);
    if (this.havliyor > 0) { this.havliyor -= dt; this.oynat("Havla"); this.bak(oyuncu, dt); this.bekleme = 0; return; }
    if (d > 2.4) {
      const hiz = d > 7 ? 7 : d > 4 ? 4.5 : 2.5;
      const yon = new THREE.Vector3(hedef.x - p.x, 0, hedef.z - p.z).normalize();
      p.addScaledVector(yon, Math.min(d - 2, hiz * dt));
      dunya.carpisma(p, 0.3);
      this.kok.rotation.y = lerpAci(this.kok.rotation.y, Math.atan2(yon.x, yon.z), 1 - Math.exp(-dt * 10));
      if (hiz > 5) this.oynat("Kos", 1.1); else this.oynat("Yuru", hiz / 2.6);
      this.bekleme = 0;
    } else {
      this.bekleme += dt;
      /* durunca: önce kuyruk sallar, sonra arada yeri koklar, uzun beklerse oturur */
      if (this.sevincli > 0 || this.bekleme < 2.2) this.oynat("KuyrukSalla");
      else if (this.bekleme > 9) this.oynat("Otur");
      else if (this.bekleme % 6 > 4.4) this.oynat("Kokla");
      else this.oynat("Bekle");
      if (this.simdiki !== "Kokla") this.bak(oyuncu, dt);
    }
    p.y = dunya.yukseklik(p.x, p.z);
  }
  /** yerinde bekleyen köpek: oturur, arada kalkıp kuyruk sallar ya da yeri koklar */
  bekle(dt: number) {
    this.karistirici.update(dt);
    this.bekleme += dt;
    const d = this.bekleme % 24;
    this.oynat(d < 14 ? "Otur" : d < 17 ? "Bekle" : d < 20 ? "Kokla" : "KuyrukSalla");
  }
  private bak(o: THREE.Vector3, dt: number) { const p = this.kok.position; this.kok.rotation.y = lerpAci(this.kok.rotation.y, Math.atan2(o.x - p.x, o.z - p.z), 1 - Math.exp(-dt * 5)); }
}
