/* Çalışma masası: renderer, ışık, ortam yansıması, son işlem (ortam kapatması, vurgu konturu, kenar yumuşatma),
   ızgaralı kâğıt zemin, gerçek ölçülerde dohyo ve masa üstü nesneleri (cetvel, mutfak tartısı, A4 kâğıt).
   Kamera yumuşak geçişle yönetilir; etiketler 3D noktalara iğneli HTML kartlardır. Birim metre. */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutlinePass } from "three/examples/jsm/postprocessing/OutlinePass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

/** ekran kartı zayıf mı: yazılım çizimi ya da işlemciyle birleşik kart (okul bilgisayarlarının çoğu) */
export function zayifKart(r: THREE.WebGLRenderer): boolean {
  try {
    const gl = r.getContext(), uz = gl.getExtension("WEBGL_debug_renderer_info");
    const ad = String(gl.getParameter(uz ? uz.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    return /swiftshader|llvmpipe|softpipe|software|basic render|intel|mali|adreno|powervr|vivante/i.test(ad);
  } catch { return false; }
}

export const RING = { yaricap: 0.385, kenarIc: 0.36, yukseklik: 0.025 } as const;
export const ARKA_RENK = 0xf1ede4;
const MUREKKEP = 0x231f33;

/* ---------- dokular ---------- */
export function kagitDokusu(): THREE.CanvasTexture {
  /* 1 m'lik karo: 5 cm ince, 25 cm kalın çizgi */
  const n = 1024, cv = document.createElement("canvas"); cv.width = cv.height = n;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#f1ede4"; c.fillRect(0, 0, n, n);
  /* kâğıt lifi: hafif lekeler */
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(120,100,70,${Math.random() * 0.035})`; c.fillRect(Math.random() * n, Math.random() * n, 1 + Math.random() * 2, 1 + Math.random() * 2); }
  const cizgi = (adim: number, renk: string, kalin: number) => {
    c.strokeStyle = renk; c.lineWidth = kalin;
    for (let i = 0; i <= n; i += adim) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, n); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(n, i); c.stroke(); }
  };
  cizgi(n / 20, "rgba(60,80,140,.16)", 2);
  cizgi(n / 4, "rgba(60,80,140,.30)", 3.5);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
/** dohyo üst yüzü: mat siyah boya (hafif doku), 2,5 cm beyaz kenar, iki kahverengi başlama çizgisi */
function ringUstDokusu(): THREE.CanvasTexture {
  const n = 2048, cv = document.createElement("canvas"); cv.width = cv.height = n;
  const c = cv.getContext("2d")!, m = n / 2, olcek = m / RING.yaricap;
  c.fillStyle = "#151519"; c.fillRect(0, 0, n, n);
  for (let i = 0; i < 60000; i++) { const g = 18 + Math.random() * 16; c.fillStyle = `rgba(${g},${g},${g + 4},.5)`; c.fillRect(Math.random() * n, Math.random() * n, 2, 2); }
  /* fırça izleri: çok hafif halkalar */
  for (let r = 40; r < RING.kenarIc * olcek; r += 9 + Math.random() * 14) { c.strokeStyle = `rgba(255,255,255,${Math.random() * 0.018})`; c.lineWidth = 2 + Math.random() * 3; c.beginPath(); c.arc(m, m, r, 0, Math.PI * 2); c.stroke(); }
  c.strokeStyle = "#f4f2ec"; c.lineWidth = (RING.yaricap - RING.kenarIc) * olcek; c.beginPath(); c.arc(m, m, ((RING.yaricap + RING.kenarIc) / 2) * olcek, 0, Math.PI * 2); c.stroke();
  /* kenarda kullanım izleri */
  for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2, r = (RING.kenarIc + Math.random() * 0.025) * olcek; c.fillStyle = `rgba(60,60,60,${Math.random() * 0.12})`; c.fillRect(m + Math.cos(a) * r, m + Math.sin(a) * r, 3 + Math.random() * 6, 2); }
  c.fillStyle = "#7a4a24";
  for (const x of [-0.1, 0.1]) c.fillRect(m + (x - 0.005) * olcek, m - 0.05 * olcek, 0.01 * olcek, 0.1 * olcek);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
function cetvelDokusu(): THREE.CanvasTexture {
  const w = 2048, h = 128, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#e9d7ae"); g.addColorStop(1, "#d8c08e");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) { c.strokeStyle = `rgba(120,80,30,${Math.random() * 0.08})`; c.beginPath(); const y = Math.random() * h; c.moveTo(0, y); c.bezierCurveTo(w / 3, y + 6, (2 * w) / 3, y - 6, w, y); c.stroke(); }
  c.fillStyle = "#2a2118"; c.font = "bold 26px 'JetBrains Mono', monospace"; c.textAlign = "center";
  const mm = (w - 40) / 300;
  for (let i = 0; i <= 300; i++) {
    const x = 20 + i * mm, boy = i % 10 === 0 ? 44 : i % 5 === 0 ? 30 : 18;
    c.fillRect(x - 1, 0, 2, boy);
    if (i % 10 === 0 && i > 0 && i < 300) c.fillText(String(i / 10), x, 78);
  }
  c.font = "600 18px 'JetBrains Mono', monospace"; c.textAlign = "left"; c.fillText("cm", 30, 110);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
}
export function lcdDokusu(metin: string): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 96;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#b9c8a6"; c.fillRect(0, 0, 256, 96);
  c.fillStyle = "rgba(30,40,20,.12)"; c.font = "bold 64px 'JetBrains Mono', monospace"; c.textAlign = "right"; c.fillText("888 g", 236, 70);
  c.fillStyle = "#1d2616"; c.fillText(metin, 236, 70);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Nesneye ince mürekkep konturu ekler (illüstrasyon görünümü). Küçük ya da saydam parçalar atlanır. */
export function murekkeple(o: THREE.Object3D, aci = 32, opaklik = 0.5) {
  const mat = new THREE.LineBasicMaterial({ color: MUREKKEP, transparent: true, opacity: opaklik, depthWrite: false });
  const eklenecek: [THREE.Mesh, THREE.LineSegments][] = [];
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (!m.isMesh || m.userData.konturYok) return;
    const malz = m.material as THREE.MeshStandardMaterial;
    if (malz.transparent && malz.opacity < 0.9) return;
    const k = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, aci), mat);
    k.raycast = () => {};
    eklenecek.push([m, k]);
  });
  for (const [m, k] of eklenecek) m.add(k);
}

export interface Etiket { el: HTMLElement; nesne: THREE.Object3D; yer: THREE.Vector3; dx: number; dy: number; gorunur: boolean; merkez?: THREE.Vector3; /** iğne boyu: verilirse etiket nesnenin ekrandaki merkezinden dışa doğru açılır */ isinsal?: number }

export class Sahne {
  readonly renderer: THREE.WebGLRenderer;
  readonly sahne = new THREE.Scene();
  readonly kamera = new THREE.PerspectiveCamera(30, 1, 0.005, 30);
  readonly kontrol: OrbitControls;
  readonly composer: EffectComposer;
  readonly vurgu: OutlinePass;
  readonly secim: OutlinePass;
  readonly gunes: THREE.DirectionalLight;
  readonly etiketKatmani: HTMLElement;
  readonly etiketler: Etiket[] = [];
  readonly tarti: { kok: THREE.Group; ekran: THREE.Mesh; tabla: THREE.Object3D };
  readonly kagit: THREE.Mesh;
  /** her karede (sn): fizik ve görünüm */
  guncelle: (dt: number) => void = () => {};
  private gecis: { p0: THREE.Vector3; p1: THREE.Vector3; h0: THREE.Vector3; h1: THREE.Vector3; t: number; sure: number } | null = null;
  private sarsinti = 0;
  private ao: GTAOPass;
  /** çizim çözünürlüğü üst sınırı (zayıf kartta 1) */
  private oranSiniri = 2;
  /** sahne ekranda görünüyor mu (kaydırılıp çıkınca çizim durur, fizik sürer) */
  private gorunur = true;
  hareketAzalt = matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(readonly kap: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    const zayif = zayifKart(this.renderer);
    if (zayif) this.oranSiniri = 1;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.oranSiniri));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = zayif ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = "tuval";
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    kap.append(this.renderer.domElement);
    this.etiketKatmani = Object.assign(document.createElement("div"), { className: "etiket-katmani" });
    kap.append(this.etiketKatmani);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    this.sahne.environmentIntensity = 0.55;
    const arka = new THREE.Color(ARKA_RENK);
    this.sahne.background = arka;
    this.sahne.fog = new THREE.Fog(arka, 2.6, 7);

    /* ışık: sıcak ana ışık (yumuşak gölge), gökyüzü–zemin dolgusu, soğuk kenar ışığı */
    this.sahne.add(new THREE.HemisphereLight(0xfff8ee, 0xd9cdb8, 0.9));
    this.gunes = new THREE.DirectionalLight(0xfff1de, 2.6);
    this.gunes.position.set(0.9, 1.6, 0.6);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(zayif ? 1024 : 4096, zayif ? 1024 : 4096);
    const gk = this.gunes.shadow.camera; gk.left = gk.bottom = -0.75; gk.right = gk.top = 0.75; gk.near = 0.2; gk.far = 4;
    this.gunes.shadow.bias = -0.00012; this.gunes.shadow.normalBias = 0.0015; this.gunes.shadow.radius = 4;
    this.sahne.add(this.gunes, this.gunes.target);
    const kenarIsigi = new THREE.DirectionalLight(0xdfe8ff, 0.7); kenarIsigi.position.set(-1, 0.6, -1.2); this.sahne.add(kenarIsigi);

    /* zemin: ızgaralı kâğıt */
    const doku = kagitDokusu(); doku.repeat.set(8, 8);
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95 }));
    zemin.rotation.x = -Math.PI / 2; zemin.receiveShadow = true; zemin.userData.konturYok = true; this.sahne.add(zemin);

    this.ringKur();
    this.cetvelKur();
    this.tarti = this.tartiKur();
    /* A4 kâğıt (kâğıt testi ve tutuş farkı için), ringin yanında */
    this.kagit = new THREE.Mesh(new THREE.BoxGeometry(0.297, 0.0004, 0.21), new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.9 }));
    this.kagit.position.set(-0.36, 0.0002, 0.55); this.kagit.rotation.y = 0.22; this.kagit.receiveShadow = true; this.sahne.add(this.kagit);

    this.kontrol = new OrbitControls(this.kamera, this.renderer.domElement);
    this.kontrol.enableDamping = true; this.kontrol.dampingFactor = 0.075;
    this.kontrol.minDistance = 0.12; this.kontrol.maxDistance = 3.2;
    this.kontrol.maxPolarAngle = Math.PI * 0.485;
    this.kontrol.addEventListener("start", () => { this.gecis = null; });

    /* son işlem */
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.sahne, this.kamera));
    const ao = this.ao = new GTAOPass(this.sahne, this.kamera, 1, 1);
    /* ortam kapatması en pahalı geçiş: zayıf kartta kapalı başlar */
    ao.enabled = !zayif;
    ao.updateGtaoMaterial({ radius: 0.035, distanceExponent: 1.4, thickness: 0.6, scale: 1.1, samples: 16 });
    ao.blendIntensity = 0.85;
    this.composer.addPass(ao);
    this.vurgu = new OutlinePass(new THREE.Vector2(1, 1), this.sahne, this.kamera);
    Object.assign(this.vurgu, { edgeStrength: 3.2, edgeGlow: 0.25, edgeThickness: 1.4, pulsePeriod: 0 });
    this.vurgu.visibleEdgeColor.set(0x8a6cff); this.vurgu.hiddenEdgeColor.set(0x5a4aa0);
    this.composer.addPass(this.vurgu);
    this.secim = new OutlinePass(new THREE.Vector2(1, 1), this.sahne, this.kamera);
    Object.assign(this.secim, { edgeStrength: 5, edgeGlow: 0.6, edgeThickness: 1.8, pulsePeriod: 2.2 });
    this.secim.visibleEdgeColor.set(0xff7a1a); this.secim.hiddenEdgeColor.set(0xb04a00);
    this.composer.addPass(this.secim);
    this.composer.addPass(new SMAAPass());
    this.composer.addPass(new OutputPass());

    this.kamera.position.set(0.78, 0.6, 0.86);
    this.kontrol.target.set(0, 0.03, 0);
    new ResizeObserver(() => this.boyutla()).observe(kap);
    new IntersectionObserver(([g]) => { this.gorunur = g.isIntersecting; }).observe(kap);
    this.boyutla();
    let son = performance.now();
    /* ?sabit: kareler elle ilerletilir (window.__kare), her kare 1/30 sn: ekran kaydı ve sınama için */
    const sabit = new URLSearchParams(location.search).has("sabit");
    const adim = (dt: number) => {
      this.guncelle(dt);
      this.kameraIlerle(dt);
      this.kontrol.update();
      this.composer.render(dt);
      this.etiketleriYerlestir();
    };
    if (sabit) { (window as unknown as { __kare: (n?: number) => void }).__kare = (n = 1) => { for (let i = 0; i < n; i++) adim(1 / 30); }; return; }
    /* akıcılık: kare süresinin ortancası 4 sn boyunca 1/26 sn'yi aşarsa bir ayrıntı kapanır */
    let olcum: number[] = [], olcumSure = 0, bekle = 4;
    const akicilik = (gercek: number) => {
      if (!this.gorunur || !(gercek > 0) || gercek > 0.5) return;
      if (bekle > 0) { bekle -= gercek; return; }
      olcum.push(gercek); olcumSure += gercek;
      if (olcumSure < 4) return;
      const ortanca = olcum.sort((a, b) => a - b)[olcum.length >> 1];
      olcum = []; olcumSure = 0;
      if (ortanca <= 1 / 26) return;
      bekle = 3;
      if (this.ao.enabled) this.ao.enabled = false;
      else if (this.oranSiniri > 1) { this.oranSiniri = 1; this.boyutla(); }
      else if (this.renderer.shadowMap.type !== THREE.PCFShadowMap || this.gunes.shadow.mapSize.x > 1024) {
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.gunes.shadow.mapSize.set(1024, 1024); this.gunes.shadow.map?.dispose(); this.gunes.shadow.map = null;
      }
    };
    const kare = (simdi: number) => {
      const gercek = (simdi - son) / 1000, dt = Math.min(0.05, gercek); son = simdi;
      akicilik(gercek);
      this.guncelle(dt);
      this.kameraIlerle(dt);
      this.kontrol.update();
      if (this.sarsinti > 0) {
        const s = this.sarsinti * 0.0025; this.sarsinti = Math.max(0, this.sarsinti - dt * 4);
        this.kamera.position.add(new THREE.Vector3((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s));
      }
      if (this.gorunur) { this.composer.render(dt); this.etiketleriYerlestir(); }
      if (!this.kapandi) requestAnimationFrame(kare);
    };
    requestAnimationFrame(kare);
  }
  /** sayfadan çıkılınca: döngü durur, GPU kaynakları bırakılır */
  kapandi = false;
  kapat() {
    if (this.kapandi) return;
    this.kapandi = true;
    this.composer.dispose?.();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private ringKur() {
    const ust = new THREE.MeshStandardMaterial({ map: ringUstDokusu(), roughness: 0.58, metalness: 0 });
    const yan = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.7 });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(RING.yaricap, RING.yaricap, RING.yukseklik, 160), [yan, ust, yan]);
    ring.position.y = RING.yukseklik / 2; ring.castShadow = ring.receiveShadow = true; ring.name = "ring";
    this.sahne.add(ring);
    murekkeple(ring, 40, 0.35);
  }
  private cetvelKur() {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.003, 0.032), [
      new THREE.MeshStandardMaterial({ color: 0xc9ad78, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0xc9ad78, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ map: cetvelDokusu(), roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: 0xc9ad78, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xc9ad78, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0xc9ad78, roughness: 0.7 })]);
    c.position.set(0.22, 0.0015, 0.5); c.rotation.y = -0.35; c.castShadow = c.receiveShadow = true;
    this.sahne.add(c); murekkeple(c, 40, 0.4);
  }
  /** mutfak tartısı: beyaz gövde, paslanmaz tabla, yeşil LCD; robot tablanın üstüne konabilir */
  private tartiKur() {
    const kok = new THREE.Group(); kok.position.set(0.62, 0, -0.32); kok.rotation.y = -0.6;
    const govde = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.022, 0.16), new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.35 }));
    govde.position.y = 0.011; kok.add(govde);
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.003, 0.11), new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.18, metalness: 0.95 }));
    tabla.position.set(0, 0.0235, -0.016); kok.add(tabla);
    const ekran = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.0225), new THREE.MeshStandardMaterial({ map: lcdDokusu("0 g"), roughness: 0.3, emissive: 0x223311, emissiveIntensity: 0.15 }));
    ekran.rotation.x = -Math.PI / 2; ekran.position.set(0, 0.0232, 0.0645); ekran.userData.konturYok = true; kok.add(ekran);
    const cerceve = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.0012, 0.0285), new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.4 }));
    cerceve.position.set(0, 0.0224, 0.0645); kok.add(cerceve);
    for (const x of [-0.06, 0.06]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.003, 18), new THREE.MeshStandardMaterial({ color: 0x9aa1ab, roughness: 0.4 })); d.position.set(x, 0.023, 0.0645); kok.add(d); }
    kok.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    murekkeple(kok, 40, 0.4);
    const tablaUst = new THREE.Object3D(); tablaUst.position.set(0, 0.025, -0.016); kok.add(tablaUst);
    this.sahne.add(kok);
    return { kok, ekran, tabla: tablaUst };
  }
  /** sumo dışındaki derslerin masası: ring, tartı ve A4 kâğıt kalkar; ızgaralı kâğıt ve cetvel kalır */
  sadeMasa() {
    const ring = this.sahne.getObjectByName("ring");
    if (ring) ring.visible = false;
    this.tarti.kok.visible = false;
    this.kagit.visible = false;
  }
  tartiyaYaz(metin: string) { const m = this.tarti.ekran.material as THREE.MeshStandardMaterial; m.map?.dispose(); m.map = lcdDokusu(metin); m.needsUpdate = true; }

  boyutla() {
    const w = Math.max(1, this.kap.clientWidth), h = Math.max(1, this.kap.clientHeight);
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.oranSiniri));
    this.composer.setPixelRatio(Math.min(devicePixelRatio, this.oranSiniri));
    this.kamera.aspect = w / h; this.kamera.updateProjectionMatrix();
  }

  /** kamerayı yumuşakça bir bakış açısına götürür; hareketi azalt açıksa hemen */
  kameraGit(konum: THREE.Vector3Like, hedef: THREE.Vector3Like, sure = 1.4) {
    /* dar ekranda biraz daha uzaktan bak */
    const uzak = this.kamera.aspect < 0.9 ? 1.45 : this.kamera.aspect < 1.25 ? 1.18 : 1;
    const h1 = new THREE.Vector3().copy(hedef), p1 = new THREE.Vector3().copy(konum).sub(h1).multiplyScalar(uzak).add(h1);
    if (this.hareketAzalt || sure <= 0) { this.kamera.position.copy(p1); this.kontrol.target.copy(h1); this.gecis = null; return; }
    this.gecis = { p0: this.kamera.position.clone(), p1, h0: this.kontrol.target.clone(), h1, t: 0, sure };
  }
  private kameraIlerle(dt: number) {
    const g = this.gecis; if (!g) return;
    g.t = Math.min(1, g.t + dt / g.sure);
    const e = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2;
    this.kamera.position.lerpVectors(g.p0, g.p1, e);
    this.kontrol.target.lerpVectors(g.h0, g.h1, e);
    if (g.t >= 1) this.gecis = null;
  }
  sars(guc = 1) { if (!this.hareketAzalt) this.sarsinti = Math.min(1, this.sarsinti + guc); }

  /* ---------- etiketler: 3D noktaya iğneli HTML kart ---------- */
  etiketEkle(metin: string, nesne: THREE.Object3D, yer: THREE.Vector3, dx = 60, dy = -50, sinif = ""): Etiket {
    const el = document.createElement("div");
    el.className = "etiket " + sinif;
    el.innerHTML = `<span class="etiket-cizgi"></span><span class="etiket-nokta"></span><span class="etiket-yazi"></span>`;
    el.querySelector(".etiket-yazi")!.textContent = metin;
    this.etiketKatmani.append(el);
    const e: Etiket = { el, nesne, yer, dx, dy, gorunur: true };
    this.etiketler.push(e);
    return e;
  }
  private etiketleriYerlestir() {
    const w = this.kap.clientWidth, h = this.kap.clientHeight, v = new THREE.Vector3();
    for (const e of this.etiketler) {
      if (!e.gorunur || !e.nesne.visible || !gercektenGorunur(e.nesne)) { e.el.style.display = "none"; continue; }
      v.copy(e.yer); e.nesne.localToWorld(v); v.project(this.kamera);
      if (v.z > 1 || v.x < -1.2 || v.x > 1.2 || v.y < -1.2 || v.y > 1.2) { e.el.style.display = "none"; continue; }
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      if (e.isinsal) {
        /* nesnenin merkezinden noktaya doğru dışa aç: etiketler birbirinin üstüne binmesin */
        const m = (e.merkez ?? new THREE.Vector3()).clone(); e.nesne.localToWorld(m); m.project(this.kamera);
        const mx = (m.x * 0.5 + 0.5) * w, my = (-m.y * 0.5 + 0.5) * h;
        let ux = x - mx, uy = y - my; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
        e.dx = ux * e.isinsal * 1.25; e.dy = uy * e.isinsal;
      }
      e.el.style.display = "";
      e.el.style.transform = `translate(${x}px, ${y}px)`;
      const yazi = e.el.querySelector<HTMLElement>(".etiket-yazi")!, cizgi = e.el.querySelector<HTMLElement>(".etiket-cizgi")!;
      /* yazı ekranın dışına taşmasın: iğne ucu kenardan en az 8 px içeride, yazı o yöne açılır */
      const genis = yazi.offsetWidth || 120, sola = e.dx < 0;
      let ux = x + e.dx; const uy = Math.max(14, Math.min(h - 14, y + e.dy));
      ux = sola ? Math.max(8 + genis, ux) : Math.min(w - 8 - genis, ux);
      const dx = ux - x, dy = uy - y;
      yazi.style.transform = `translate(${dx}px, ${dy}px) translate(${sola ? "-100%" : "0"}, -50%)`;
      const boy = Math.hypot(dx, dy), aci = Math.atan2(dy, dx);
      cizgi.style.width = `${boy}px`; cizgi.style.transform = `rotate(${aci}rad)`;
    }
  }
  /** ekrandaki bir noktadaki en yakın nesne */
  isinla(x: number, y: number, adaylar: THREE.Object3D[]): THREE.Intersection | undefined {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.kamera);
    return ray.intersectObjects(adaylar, true)[0];
  }
}
function gercektenGorunur(o: THREE.Object3D): boolean { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; }

/* ---------- kuvvet oku ---------- */
export class Ok {
  readonly kok = new THREE.Group();
  private govde: THREE.Mesh; private uc: THREE.Mesh;
  constructor(renk: number, readonly kalinlik = 0.0022) {
    const m = new THREE.MeshStandardMaterial({ color: renk, emissive: renk, emissiveIntensity: 0.45, roughness: 0.4, transparent: true, opacity: 0.95, depthTest: false });
    this.govde = new THREE.Mesh(new THREE.CylinderGeometry(kalinlik, kalinlik, 1, 12), m);
    this.uc = new THREE.Mesh(new THREE.ConeGeometry(kalinlik * 2.6, kalinlik * 6, 16), m);
    this.govde.renderOrder = this.uc.renderOrder = 10;
    this.kok.add(this.govde, this.uc);
  }
  /** başlangıç noktası, yön (birim) ve boy (m) */
  ayarla(bas: THREE.Vector3, yon: THREE.Vector3, boy: number) {
    this.kok.visible = boy > 0.002;
    if (!this.kok.visible) return;
    const ucBoy = this.kalinlik * 6, g = Math.max(0.0001, boy - ucBoy);
    this.kok.position.copy(bas);
    this.kok.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), yon.clone().normalize());
    this.govde.scale.set(1, g, 1); this.govde.position.y = g / 2;
    this.uc.position.y = g + ucBoy / 2;
  }
}

/* ---------- toz: çarpışmada kısa ömürlü parçacıklar ---------- */
export class Toz {
  readonly kok = new THREE.Group();
  private parcalar: { m: THREE.Mesh; v: THREE.Vector3; omur: number }[] = [];
  private mat = new THREE.MeshStandardMaterial({ color: 0xcfc6b4, roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
  private geo = new THREE.SphereGeometry(1, 6, 4);
  patlat(nokta: THREE.Vector3, adet = 14) {
    for (let i = 0; i < adet; i++) {
      const m = new THREE.Mesh(this.geo, this.mat.clone()); m.scale.setScalar(0.0012 + Math.random() * 0.0016);
      m.position.copy(nokta);
      const a = Math.random() * Math.PI * 2;
      this.parcalar.push({ m, v: new THREE.Vector3(Math.cos(a) * 0.12, 0.05 + Math.random() * 0.12, Math.sin(a) * 0.12).multiplyScalar(0.6 + Math.random()), omur: 0.5 + Math.random() * 0.4 });
      this.kok.add(m);
    }
  }
  guncelle(dt: number) {
    this.parcalar = this.parcalar.filter((p) => {
      p.omur -= dt; p.v.y -= 0.6 * dt; p.m.position.addScaledVector(p.v, dt);
      (p.m.material as THREE.MeshStandardMaterial).opacity = Math.max(0, p.omur * 1.6);
      if (p.omur > 0) return true;
      this.kok.remove(p.m); (p.m.material as THREE.Material).dispose(); return false;
    });
  }
}
