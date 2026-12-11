/* Masa zemini (Faz 3): ders sayfasının solunda duran canlı 3D çalışma masası.
   Mini Sumo: ringde iki Kenshin başlangıç çizgilerinde bekler.
   Çizgi İzleyen: beyaz kâğıtta siyah bant (düz giriş ve bir viraj), bandın üstünde SiroLine.
   Labirent: 20 cm'lik hücrelerden küçük bir MEB labirenti, bir hücrede RizBot.
   Anlatım adımının sahne anı (SahneAni) kamerayı, vurguyu ve gerekirse zemini yönetir;
   çizimli adımlarda masa genel görünüme döner, çizim sahnenin üstünde kart olarak durur. WebGL yoksa yerinde açıklama. */
import * as THREE from "three";
import type { SahneAni } from "@sra/mufredat";
import { Sahne, murekkeple } from "@sra/sahne/masa";
import { Arena } from "@sra/sahne/masa-arena";
import type { ParcaAdi } from "@sra/sahne/kenshin-ayrintili";
import { webglVar } from "@sra/sahne/studyo";
import { siroline } from "@sra/sahne/siroline";
import { rizbot } from "@sra/sahne/rizbot";
import { aciBul } from "./sahne-acilari";

/** masası olan modüller */
export type MasaModulu = "sumo" | "cizgi" | "labirent";
export const MASA_MODULLERI: readonly MasaModulu[] = ["sumo", "cizgi", "labirent"];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** mor robot x = −0,13'te +x yönüne bakar; açılar ona göre */
const SUMO_ACILARI: Record<SahneAni["aci"] | "genel", [THREE.Vector3, THREE.Vector3]> = {
  genel: [V(0.62, 0.48, 0.74), V(0, 0.03, 0)],
  onden: [V(0.1, 0.16, 0.2), V(-0.13, 0.03, 0)],
  yakin: [V(-0.03, 0.12, 0.17), V(-0.13, 0.035, 0)],
  yandan: [V(-0.12, 0.12, 0.38), V(-0.13, 0.03, 0)],
  ustten: [V(-0.12, 0.5, 0.05), V(-0.13, 0, 0)],
  alttan: [V(0.02, 0.2, 0.24), V(-0.13, 0.03, 0)]
};
const KENSHIN_PARCALARI: ParcaAdi[] = ["bicak", "tekerler", "yanSensorler", "baslatma", "pil", "kart", "servo"];

/** robotlu masaların genel görünümü ve masa açıklaması */
const GENEL: Record<Exclude<MasaModulu, "sumo">, { robot: SahneAni["robot"]; kamera: [THREE.Vector3, THREE.Vector3]; aciklama: string }> = {
  cizgi: {
    robot: "SiroLine", kamera: [V(0.5, 0.36, 0.5), V(0.08, 0.01, -0.04)],
    aciklama: "Çalışma masası: beyaz kâğıtta 19 mm'lik siyah bant, bandın üstünde SiroLine."
  },
  labirent: {
    robot: "RizBot", kamera: [V(0.5, 0.5, 0.55), V(0.09, 0.02, 0)],
    aciklama: "Çalışma masası: 20 cm'lik hücrelerden küçük bir MEB labirenti; RizBot'un solunda ve önünde duvar, sağı açık."
  }
};

export class MasaZemini {
  readonly kap: HTMLElement;
  readonly aciklama: HTMLElement;
  private sahne: Sahne | null = null;
  private arena: Arena | null = null;
  private etiket: ReturnType<Sahne["etiketEkle"]> | null = null;
  /* çizgi ve labirent masası */
  private tasiyici: THREE.Group | null = null;
  private parcalar: Record<string, THREE.Object3D> = {};
  private pist: { zemin: THREE.MeshStandardMaterial; bant: THREE.MeshStandardMaterial } | null = null;
  private salinim = false;
  private zaman = 0;

  constructor(readonly modul: MasaModulu = "sumo") {
    this.aciklama = Object.assign(document.createElement("p"), { className: "dr-masa__aciklama", id: "dr-masa-aciklama" });
    this.aciklama.setAttribute("aria-live", "polite");
    this.kap = document.createElement("div");
    this.kap.className = "dr-masa__sahne";
    this.kap.dataset.masa = modul;
    this.kap.setAttribute("role", "img");
    this.kap.setAttribute("aria-describedby", "dr-masa-aciklama");
    if (!webglVar()) { this.aciklama.textContent = "Bu cihazda 3D çizim açılamadı. Ders, sağdaki bölümlerle eksiksiz yapılabilir."; return; }
    const s = new Sahne(this.kap);
    this.sahne = s;
    s.kamera.position.set(1.2, 0.9, 1.3);
    if (modul === "sumo") {
      this.arena = new Arena(s);
      s.guncelle = (dt) => this.arena?.ilerle(dt);
      void this.arena.kur([{ x: -0.13, z: 0, yon: 0 }, { x: 0.13, z: 0, yon: Math.PI }]);
      const mor = this.arena.modeller[0];
      this.etiket = s.etiketEkle("", mor.kok, V(0, 0, 0), 60, -40);
      this.etiket.gorunur = false;
      this.genel("Çalışma masası: 77 cm'lik dohyoda iki Kenshin başlangıç çizgilerinde bekliyor.");
      return;
    }
    s.sadeMasa();
    if (modul === "cizgi") this.pistKur(s); else this.labirentKur(s);
    const r = modul === "cizgi" ? siroline() : rizbot();
    this.parcalar = r.parcalar as Record<string, THREE.Object3D>;
    murekkeple(r.kok, 40, 0.3);
    const tasiyici = new THREE.Group();
    tasiyici.add(r.kok);
    /* sahne anlarının kamera tablosu RizBot'u x = 0,09'da varsayar */
    if (modul === "labirent") r.kok.position.x = 0.09;
    s.sahne.add(tasiyici);
    this.tasiyici = tasiyici;
    this.etiket = s.etiketEkle("", r.kok, V(0, 0, 0), 60, -40);
    this.etiket.gorunur = false;
    s.guncelle = (dt) => {
      this.zaman += dt;
      if (this.tasiyici) this.tasiyici.position.z = this.salinim && !s.hareketAzalt ? Math.sin(this.zaman * 0.9) * 0.03 : 0;
    };
    this.genel(GENEL[modul].aciklama);
  }

  /** beyaz kâğıtta siyah bant: düz giriş ve sola dönen bir viraj */
  private pistKur(s: Sahne) {
    const zemin = new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.9 });
    const bant = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.5 });
    this.pist = { zemin, bant };
    const kagit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.001, 0.5), zemin);
    kagit.position.set(0.04, 0.0005, -0.09); kagit.receiveShadow = true; kagit.userData.konturYok = true;
    const duz = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.0012, 0.019), bant);
    duz.position.set(-0.04, 0.0011, 0); duz.receiveShadow = true; duz.userData.konturYok = true;
    /* viraj: merkezi (0,28; −0,12), 12 cm yarıçap; düz bandın ucundan −z yönüne döner */
    const viraj = new THREE.Mesh(new THREE.RingGeometry(0.12 - 0.0095, 0.12 + 0.0095, 48, 1, -Math.PI / 2, Math.PI / 2), bant);
    viraj.rotation.x = -Math.PI / 2; viraj.position.set(0.28, 0.0012, -0.12); viraj.receiveShadow = true; viraj.userData.konturYok = true;
    const cikis = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.0012, 0.18), bant);
    cikis.position.set(0.4, 0.0011, -0.21); cikis.receiveShadow = true; cikis.userData.konturYok = true;
    s.sahne.add(kagit, duz, viraj, cikis);
  }

  /** 3 × 3 hücrelik MEB labirenti: siyah mat zemin, 8 cm yüksek 18 mm kalın beyaz duvarlar; RizBot ortadaki hücrede */
  private labirentKur(s: Sahne) {
    const H = 0.2, X0 = -0.21, Z0 = -0.3;
    const zemin = new THREE.Mesh(new THREE.BoxGeometry(3 * H + 0.04, 0.002, 3 * H + 0.04), new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.95 }));
    zemin.position.set(X0 + 1.5 * H, 0.001, Z0 + 1.5 * H); zemin.receiveShadow = true; zemin.userData.konturYok = true;
    s.sahne.add(zemin);
    const duvarM = new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.35 });
    const duvarlar = new THREE.Group();
    /** yatay duvar: z çizgisinde, x hücre aralığında; dikey duvar: x çizgisinde, z hücre aralığında (hücre sayısıyla) */
    const yatay = (zi: number, x0: number, x1: number) => {
      const d = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * H + 0.018, 0.08, 0.018), duvarM);
      d.position.set(X0 + ((x0 + x1) / 2) * H, 0.042, Z0 + zi * H); duvarlar.add(d);
    };
    const dikey = (xi: number, z0: number, z1: number) => {
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.08, (z1 - z0) * H + 0.018), duvarM);
      d.position.set(X0 + xi * H, 0.042, Z0 + ((z0 + z1) / 2) * H); duvarlar.add(d);
    };
    /* dış duvarlar */
    yatay(0, 0, 3); yatay(3, 0, 3); dikey(0, 0, 3); dikey(3, 0, 3);
    /* RizBot'un hücresi (orta): solunda (−z) ve önünde (+x) duvar, sağı açık */
    yatay(1, 1, 2); dikey(2, 1, 2);
    /* labirentin geri kalanı */
    yatay(2, 2, 3); dikey(1, 2, 3); yatay(1, 0, 1);
    duvarlar.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    murekkeple(duvarlar, 40, 0.25);
    s.sahne.add(duvarlar);
  }

  /** genel görünüm; vurgu kalkar, robot yerine döner */
  genel(aciklama?: string) {
    const s = this.sahne;
    if (!s) return;
    if (this.modul === "sumo") s.kameraGit(...SUMO_ACILARI.genel, 1.2);
    else {
      s.kameraGit(...GENEL[this.modul].kamera, 1.2);
      this.robotuKoy(false);
      this.zeminSec("bant");
      this.salinim = false;
    }
    s.secim.selectedObjects = [];
    if (this.etiket) this.etiket.gorunur = false;
    if (aciklama) this.aciklama.textContent = aciklama;
  }

  /** anlatımın sahne anı: masanın robotunun anıysa kamera, vurgulanan parça ve zemin; başka robotun anıysa genel görünüm */
  an(an: SahneAni) {
    const s = this.sahne;
    if (!s) return;
    this.aciklama.textContent = an.aciklama;
    if (this.modul === "sumo") { this.sumoAni(s, an); return; }
    if (an.robot !== GENEL[this.modul].robot) { this.genel(); return; }
    this.robotuKoy(an.aci === "alttan");
    this.zeminSec(an.zemin);
    this.salinim = an.hareket === "salinim";
    const [k, h] = aciBul(an.robot, an.aci);
    s.kameraGit(V(...k), V(...h), 1.2);
    const parca = an.vurgu ? this.parcalar[an.vurgu.parca] : undefined;
    s.secim.selectedObjects = parca ? [parca] : [];
    if (!this.etiket) return;
    if (parca && an.vurgu) {
      /* etiketin iğnesi parçanın ortasında: dünya kutusunun merkezi parçanın kendi eksenine çevrilir */
      parca.updateWorldMatrix(true, true);
      const merkez = new THREE.Box3().setFromObject(parca).getCenter(new THREE.Vector3());
      this.etiket.nesne = parca;
      this.etiket.yer.copy(parca.worldToLocal(merkez));
      this.etiket.el.querySelector(".etiket-yazi")!.textContent = an.vurgu.etiket;
      this.etiket.gorunur = true;
    } else this.etiket.gorunur = false;
  }

  private sumoAni(s: Sahne, an: SahneAni) {
    if (!this.arena) return;
    if (an.robot !== "Kenshin") { this.genel(); return; }
    const [k, h] = SUMO_ACILARI[an.aci] ?? SUMO_ACILARI.genel;
    s.kameraGit(k, h, 1.2);
    const mor = this.arena.modeller[0];
    const p = KENSHIN_PARCALARI.find((x) => x === an.vurgu?.parca);
    s.secim.selectedObjects = p ? [mor.parcalar[p]] : [];
    if (this.etiket) {
      if (p && an.vurgu) { this.etiket.yer.copy(mor.igneler[p]); this.etiket.el.querySelector(".etiket-yazi")!.textContent = an.vurgu.etiket; this.etiket.gorunur = true; }
      else this.etiket.gorunur = false;
    }
  }

  /** alttan bakışta robot ters çevrilip havada tutulur (öğretmenin elinde gibi) */
  private robotuKoy(ters: boolean) {
    const t = this.tasiyici;
    if (!t) return;
    t.rotation.x = ters ? Math.PI : 0;
    t.position.y = ters ? 0.06 : 0;
  }

  /** çizgi pisti: beyaz kâğıtta siyah bant ya da sınıf pisti gibi siyah zeminde beyaz bant */
  private zeminSec(zemin: SahneAni["zemin"]) {
    if (!this.pist) return;
    const siyah = zemin === "beyaz-bant";
    this.pist.zemin.color.set(siyah ? 0x1d1b19 : 0xf7f7f4);
    this.pist.bant.color.set(siyah ? 0xf4f4f0 : 0x141414);
  }

  kapat() { this.arena?.durdur(); this.sahne?.kapat(); this.sahne = null; this.arena = null; this.tasiyici = null; }
}
