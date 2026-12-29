/* 3D stüdyo: renderer, ışık, ortam yansıması, zemin, kamera ve kalite ayarı.
   Görüntü derslerdeki çalışma masasıyla aynı: ızgaralı kâğıt zemin, sıcak ışık, yumuşak gölge, ortam kapatması (köşe karartması)
   ve kenar yumuşatma. Kurs bilgisayarı (dahili Intel grafik) için: zayıf ekran kartında ağır geçişler kapalı açılır, ilk saniyelerde
   kare hızı ölçülür, gerekirse ortam kapatması, gölge ve çözünürlük düşer. */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ARKA_RENK, kagitDokusu, zayifKart } from "./masa";
import { isikAyarla, ortamKur, type OrtamSecenek } from "./gercekci";

export type Kalite = "yuksek" | "orta" | "dusuk";
export const webglVar = () => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } };

function zeminDokusu(): THREE.CanvasTexture {
  const n = 512, cv = document.createElement("canvas"); cv.width = cv.height = n;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#dfe3e9"; c.fillRect(0, 0, n, n);
  c.strokeStyle = "rgba(120,130,150,.18)"; c.lineWidth = 2;
  for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * n / 4, 0); c.lineTo(i * n / 4, n); c.stroke(); c.beginPath(); c.moveTo(0, i * n / 4); c.lineTo(n, i * n / 4); c.stroke(); }
  c.strokeStyle = "rgba(120,130,150,.32)"; c.lineWidth = 3; c.strokeRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export class Studyo {
  readonly renderer: THREE.WebGLRenderer;
  readonly sahne = new THREE.Scene();
  readonly kamera: THREE.PerspectiveCamera;
  readonly kontrol: OrbitControls;
  readonly gunes: THREE.DirectionalLight;
  readonly hedef = new THREE.Vector3();
  kalite: Kalite = "yuksek";
  /** her karede çağrılır (saniye) */
  guncelle: (dt: number, t: number) => void = () => {};
  private istek = 0; private son = 0; private olcum: number[] = []; private gozlem?: ResizeObserver;

  readonly composer: EffectComposer;
  private ao: GTAOPass;
  /** ekran kartı zayıf (yazılım çizimi ya da işlemciyle birleşik kart) */
  readonly zayif: boolean;

  constructor(readonly kap: HTMLElement, secenek: { kalite?: Kalite; zemin?: "kagit" | "studyo" | "tezgah" | "atolye"; ortam?: Omit<OrtamSecenek, "tur"> } = {}) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    this.zayif = zayifKart(this.renderer);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.zayif ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "l3-tuval";
    kap.append(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.sahne.environmentIntensity = 0.55;
    const zeminTuru = secenek.zemin ?? "tezgah";
    const gercekci = zeminTuru === "tezgah" || zeminTuru === "atolye";
    const kagit = zeminTuru === "kagit";
    const arka = new THREE.Color(kagit ? ARKA_RENK : 0xdde1e7);
    this.sahne.background = arka;
    if (!gercekci) this.sahne.fog = new THREE.Fog(arka, 3.2, 9);

    this.kamera = new THREE.PerspectiveCamera(34, 1, 0.01, 60);
    this.kamera.position.set(0.55, 0.38, 0.6);
    this.kontrol = new OrbitControls(this.kamera, this.renderer.domElement);
    this.kontrol.enableDamping = true; this.kontrol.dampingFactor = 0.08;
    this.kontrol.minDistance = 0.18; this.kontrol.maxDistance = 5;
    this.kontrol.maxPolarAngle = Math.PI * 0.47;

    /* ışık: sıcak ana ışık (yumuşak gölge), gökyüzü–zemin dolgusu, soğuk kenar ışığı */
    this.gunes = new THREE.DirectionalLight(0xfff1de, 2.6);
    this.gunes.position.set(1.2, 2.2, 0.9);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    const gk = this.gunes.shadow.camera; gk.left = gk.bottom = -0.55; gk.right = gk.top = 0.55; gk.near = 0.5; gk.far = 5;
    this.gunes.shadow.bias = -0.00012; this.gunes.shadow.normalBias = 0.0015; this.gunes.shadow.radius = 4;
    this.sahne.add(this.gunes, this.gunes.target);
    this.sahne.add(kagit ? new THREE.HemisphereLight(0xfff8ee, 0xd9cdb8, 0.9) : new THREE.HemisphereLight(0xeef2ff, 0xb9ad9c, gercekci ? 0.45 : 0.75));
    const kenar = new THREE.DirectionalLight(0xdfe8ff, 0.7); kenar.position.set(-1.5, 1.0, -1.6); this.sahne.add(kenar);

    /* zemin: atölye tezgâhı ya da beton atölye zemini (gerçekçi), eski ızgaralı kâğıt ya da açık gri stüdyo zemini */
    if (gercekci) {
      ortamKur(this.sahne, { tur: zeminTuru, ...secenek.ortam });
      isikAyarla(this.renderer, this.sahne, this.gunes);
    } else {
      const zd = kagit ? kagitDokusu() : zeminDokusu(); zd.repeat.set(30, 30);
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: zd, roughness: 0.95 }));
      zemin.rotation.x = -Math.PI / 2; zemin.position.y = -0.0005; zemin.receiveShadow = true;
      this.sahne.add(zemin);
    }

    /* son işlem: ortam kapatması (köşe karartması) ve kenar yumuşatma */
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.sahne, this.kamera));
    this.ao = new GTAOPass(this.sahne, this.kamera, 1, 1);
    this.ao.updateGtaoMaterial({ radius: 0.035, distanceExponent: 1.4, thickness: 0.6, scale: 1.1, samples: 16 });
    this.ao.blendIntensity = 0.85;
    this.composer.addPass(this.ao);
    this.composer.addPass(new SMAAPass());
    this.composer.addPass(new OutputPass());

    this.kaliteUygula(secenek.kalite ?? (this.zayif ? "orta" : "yuksek"));
    this.gozlem = new ResizeObserver(() => this.boyutla()); this.gozlem.observe(kap);
    this.boyutla();
    this.renderer.setAnimationLoop((ms) => this.kare(ms));
  }

  kaliteUygula(k: Kalite) {
    this.kalite = k;
    const oran = Math.min(devicePixelRatio || 1, k === "yuksek" ? 2 : k === "orta" ? 1.25 : 1);
    this.renderer.setPixelRatio(oran);
    this.composer?.setPixelRatio(oran);
    if (this.ao) this.ao.enabled = k === "yuksek" && !this.zayif;
    this.renderer.shadowMap.enabled = k !== "dusuk";
    this.renderer.shadowMap.type = k === "yuksek" && !this.zayif ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    this.gunes.shadow.mapSize.set(k === "yuksek" ? 2048 : 1024, k === "yuksek" ? 2048 : 1024);
    this.gunes.shadow.map?.dispose(); (this.gunes.shadow as any).map = null;
    this.sahne.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.needsUpdate = true; });
    this.boyutla();
  }

  boyutla() {
    const w = Math.max(1, this.kap.clientWidth), h = Math.max(1, this.kap.clientHeight);
    this.renderer.setSize(w, h, false);
    this.composer?.setSize(w, h);
    this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
  }

  /** gölge kamerası hedefi izler: küçük bir alanda keskin gölge */
  golgeyiTasi(p: THREE.Vector3) {
    this.gunes.target.position.copy(p);
    this.gunes.position.set(p.x + 1.2, p.y + 2.2, p.z + 0.9);
  }

  private kare(ms: number) {
    const t = ms / 1000, dt = this.son ? Math.min(0.1, t - this.son) : 1 / 60; this.son = t;
    /* ilk 3 saniye kare hızını ölç; yavaşsa kaliteyi düşür */
    if (this.olcum.length < 180 && dt > 0) {
      this.olcum.push(dt);
      if (this.olcum.length === 90 || this.olcum.length === 180) {
        const fps = this.olcum.length / this.olcum.reduce((a, b) => a + b, 0);
        if (fps < 24 && this.kalite !== "dusuk") this.kaliteUygula(this.kalite === "yuksek" ? "orta" : "dusuk");
        else if (fps < 40 && this.kalite === "yuksek") this.kaliteUygula("orta");
        if (this.olcum.length === 90) this.olcum = this.olcum.slice(0, 90);
      }
    }
    this.guncelle(dt, t);
    this.kontrol.update();
    this.ciz(dt);
  }

  /** bir kare çiz: düşük kalitede son işlem atlanır (doğrudan çizim, kenar yumuşatma yok) */
  ciz(dt = 1 / 60) { if (this.kalite === "dusuk") this.renderer.render(this.sahne, this.kamera); else this.composer.render(dt); }

  kapat() {
    cancelAnimationFrame(this.istek);
    this.renderer.setAnimationLoop(null);
    this.gozlem?.disconnect();
    this.kontrol.dispose();
    this.sahne.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const x of mats) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose(); }
    });
    this.composer.dispose?.();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
