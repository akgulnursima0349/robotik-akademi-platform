/* Çizici, kamera ve son işlem (parlama). Grafik kalitesi buradan uygulanır. */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ekranKartiAdi, KALITE, type Kalite, type KaliteProfili } from "../ayar/ayar";
import type { Bolge } from "../bolge/bolge";

/** sisin kalite uygulanmadan önceki uzaklığı */
const ILK_SIS = new WeakMap<THREE.Fog, number>();

export class Goruntu {
  readonly cizici: THREE.WebGLRenderer;
  readonly kamera = new THREE.PerspectiveCamera(55, 1, 0.1, 900);
  private birlestirici: EffectComposer;
  private gecis: RenderPass;
  private parlama: UnrealBloomPass;
  profil: KaliteProfili;
  private bolge: Bolge | null = null;

  constructor(kap: HTMLElement, kalite: Kalite) {
    this.profil = KALITE[kalite];
    /* kenar yumuşatma yalnızca çizici kurulurken seçilebilir */
    this.cizici = new THREE.WebGLRenderer({ antialias: this.profil.kenarYumusatma, powerPreference: "high-performance" });
    this.cizici.outputColorSpace = THREE.SRGBColorSpace;
    this.cizici.toneMapping = THREE.ACESFilmicToneMapping;
    this.cizici.shadowMap.type = THREE.PCFShadowMap;
    /* bir karede birden çok geçiş çizilir; sayaç kare başında sıfırlanır */
    this.cizici.info.autoReset = false;
    this.cizici.domElement.tabIndex = 0;
    this.cizici.domElement.setAttribute("aria-label", "Oyun sahnesi");
    kap.append(this.cizici.domElement);
    /* parlama açıkken sahne ara hedefe çizilir: kenar yumuşatma o hedefte çok örnekle yapılır (yoksa ince otlar ve ağaç
       kenarları tırtıklı görünür). Ekran kartı yoksa (yazılımla çizim) çok örnek kare başına saniyeler sürer: kapalı */
    const yazilim = /swiftshader|llvmpipe|softpipe|software/i.test(ekranKartiAdi());
    this.birlestirici = new EffectComposer(this.cizici, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: this.profil.kenarYumusatma && !yazilim ? 4 : 0 }));
    this.gecis = new RenderPass(new THREE.Scene(), this.kamera);
    this.parlama = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.6, 0.86);
    this.birlestirici.addPass(this.gecis);
    this.birlestirici.addPass(this.parlama);
    this.birlestirici.addPass(new OutputPass());
    addEventListener("resize", () => this.boyutla());
    this.kaliteUygula(kalite);
  }
  boyutla() {
    const w = innerWidth, h = innerHeight;
    this.cizici.setSize(w, h); this.birlestirici.setSize(w, h);
    this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
  }
  kaliteUygula(k: Kalite) {
    this.profil = KALITE[k];
    const oran = Math.min(devicePixelRatio, this.profil.cozunurluk);
    this.cizici.setPixelRatio(oran); this.birlestirici.setPixelRatio(oran);
    this.cizici.shadowMap.enabled = this.profil.golge > 0;
    this.parlama.enabled = this.profil.parlama;
    this.kamera.far = 900 * this.profil.gorus; this.kamera.updateProjectionMatrix();
    this.boyutla();
    if (this.bolge) this.bolgeyeUygula(this.bolge);
  }
  /** bölgenin sahnesine geçer; gölge çözünürlüğünü ve ışık ayarlarını uygular */
  bolgeyeUygula(b: Bolge) {
    this.bolge = b;
    b.kaliteUygula?.(this.profil.yogunluk);
    this.gecis.scene = b.sahne;
    this.parlama.strength = b.isik.parlama;
    this.cizici.toneMappingExposure = b.isik.pozlama;
    const g = this.profil.golge;
    b.sahne.traverse((o) => {
      const l = o as THREE.DirectionalLight | THREE.SpotLight;
      if (!(l as THREE.Light).isLight || !l.shadow || !l.castShadow) return;
      if (g && l.shadow.mapSize.x !== g && (l as THREE.DirectionalLight).isDirectionalLight) {
        l.shadow.mapSize.set(g, g); l.shadow.map?.dispose(); l.shadow.map = null;
      }
    });
    /* sis: düşük kalitede görüş kısalır, uzak nesneler sisle kaybolur */
    const sis = b.sahne.fog;
    if (sis instanceof THREE.Fog) {
      if (!ILK_SIS.has(sis)) ILK_SIS.set(sis, sis.far);
      sis.far = ILK_SIS.get(sis)! * this.profil.gorus;
    }
  }
  /** sahne geçişi olmadan bir sahneyi çiz (ör. açılış) */
  ciz(dt: number) {
    this.cizici.info.reset();
    /* parlama kapalıyken ara çizim hedefi ve ekran kopyası gereksiz: sahne doğrudan ekrana çizilir
       (ton eşleme ve renk uzayını çizici kendisi uygular) */
    if (this.parlama.enabled) this.birlestirici.render(dt);
    else this.cizici.render(this.gecis.scene, this.kamera);
  }
  /** çizimin bitmesini bekler (ölçüm için): bir pikseli okumak sırayı boşaltır */
  esitle() { const gl = this.cizici.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  get bilgi() { const i = this.cizici.info; return { cizim: i.render.calls, ucgen: i.render.triangles, geometri: i.memory.geometries, doku: i.memory.textures }; }
}
