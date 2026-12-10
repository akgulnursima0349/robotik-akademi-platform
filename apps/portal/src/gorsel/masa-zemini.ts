/* Masa zemini (Faz 3): Mini Sumo derslerinde sayfanın solunda duran canlı 3D çalışma masası.
   Ringde iki Kenshin başlangıç çizgilerinde bekler. Anlatım adımının sahne anı (SahneAni) kamerayı ve vurguyu yönetir;
   çizimli adımlarda masa genel görünüme döner, çizim sahnenin üstünde kart olarak durur. WebGL yoksa yerinde açıklama. */
import * as THREE from "three";
import type { SahneAni } from "@sra/mufredat";
import { Sahne } from "@sra/sahne/masa";
import { Arena } from "@sra/sahne/masa-arena";
import type { ParcaAdi } from "@sra/sahne/kenshin-ayrintili";
import { webglVar } from "@sra/sahne/studyo";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** mor robot x = −0,13'te +x yönüne bakar; açılar ona göre */
const ACILAR: Record<SahneAni["aci"] | "genel", [THREE.Vector3, THREE.Vector3]> = {
  genel: [V(0.62, 0.48, 0.74), V(0, 0.03, 0)],
  onden: [V(0.1, 0.16, 0.2), V(-0.13, 0.03, 0)],
  yakin: [V(-0.03, 0.12, 0.17), V(-0.13, 0.035, 0)],
  yandan: [V(-0.12, 0.12, 0.38), V(-0.13, 0.03, 0)],
  ustten: [V(-0.12, 0.5, 0.05), V(-0.13, 0, 0)],
  alttan: [V(0.02, 0.2, 0.24), V(-0.13, 0.03, 0)]
};
const PARCALAR: ParcaAdi[] = ["bicak", "tekerler", "yanSensorler", "baslatma", "pil", "kart", "servo"];

export class MasaZemini {
  readonly kap: HTMLElement;
  private sahne: Sahne | null = null;
  private arena: Arena | null = null;
  private etiket: ReturnType<Sahne["etiketEkle"]> | null = null;
  readonly aciklama: HTMLElement;
  constructor() {
    this.aciklama = Object.assign(document.createElement("p"), { className: "dr-masa__aciklama", id: "dr-masa-aciklama" });
    this.aciklama.setAttribute("aria-live", "polite");
    this.kap = document.createElement("div");
    this.kap.className = "dr-masa__sahne";
    this.kap.setAttribute("role", "img");
    this.kap.setAttribute("aria-describedby", "dr-masa-aciklama");
    if (!webglVar()) { this.aciklama.textContent = "Bu cihazda 3D çizim açılamadı. Ders, sağdaki bölümlerle eksiksiz yapılabilir."; return; }
    const s = new Sahne(this.kap);
    this.sahne = s;
    this.arena = new Arena(s);
    s.guncelle = (dt) => this.arena?.ilerle(dt);
    s.kamera.position.set(1.2, 0.9, 1.3);
    void this.arena.kur([{ x: -0.13, z: 0, yon: 0 }, { x: 0.13, z: 0, yon: Math.PI }]);
    const mor = this.arena.modeller[0];
    this.etiket = s.etiketEkle("", mor.kok, V(0, 0, 0), 60, -40);
    this.etiket.gorunur = false;
    this.genel("Çalışma masası: 77 cm'lik dohyoda iki Kenshin başlangıç çizgilerinde bekliyor.");
  }
  /** genel görünüm; vurgu kalkar */
  genel(aciklama?: string) {
    if (!this.sahne) return;
    this.sahne.kameraGit(...ACILAR.genel, 1.2);
    this.sahne.secim.selectedObjects = [];
    if (this.etiket) this.etiket.gorunur = false;
    if (aciklama) this.aciklama.textContent = aciklama;
  }
  /** anlatımın sahne anı: Kenshin anlarında kamera ve vurgulanan parça; başka robotun anıysa genel görünüm */
  an(an: SahneAni) {
    if (!this.sahne || !this.arena) return;
    this.aciklama.textContent = an.aciklama;
    if (an.robot !== "Kenshin") { this.genel(); return; }
    const [k, h] = ACILAR[an.aci] ?? ACILAR.genel;
    this.sahne.kameraGit(k, h, 1.2);
    const mor = this.arena.modeller[0];
    const p = PARCALAR.find((x) => x === an.vurgu?.parca);
    this.sahne.secim.selectedObjects = p ? [mor.parcalar[p]] : [];
    if (this.etiket) {
      if (p && an.vurgu) { this.etiket.yer.copy(mor.igneler[p]); this.etiket.el.querySelector(".etiket-yazi")!.textContent = an.vurgu.etiket; this.etiket.gorunur = true; }
      else this.etiket.gorunur = false;
    }
  }
  kapat() { this.arena?.durdur(); this.sahne?.kapat(); this.sahne = null; this.arena = null; }
}
