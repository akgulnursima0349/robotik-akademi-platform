/* Kızılırmak Ormanı: arazi, nehir, taş köprü, çam ormanı, orman yolu, çadır, kulübe, Divriği kapısı, gökyüzü ve gün–gece.
   Birim metre; +z güney, -x batı (güneş batıda batar). Ağaçlar ve kayalar Quaternius (CC0); arazi, nehir, köprü ve kapı kodla. */
import * as THREE from "three";
import { cogalt, hamBoy, kopya, boyaGetir, type Yer } from "../../varlik/varliklar";
import { kanvas, tasDokusu, desenDokusu } from "../../cekirdek/dokular";
import type { Bolge, BolgeHaritasi, Engel, Etkilesim, Giris } from "../../bolge/bolge";

/* ---------- harita ---------- */
export const HARITA = {
  boyut: 280,
  /** nehir orta çizgisi (z) ve yarı genişliği */
  nehirZ: (x: number) => -62 + 5 * Math.sin(x / 23) + 2 * Math.sin(x / 9.5),
  nehirYari: 8,
  suY: -0.9,
  /** orman yolu orta çizgisi (x) */
  yolX: (z: number) => 6 * Math.sin(z / 17) + 3 * Math.sin(z / 7.3 + 1),
  baslangic: new THREE.Vector3(-6, 0, -44),
  sandik: new THREE.Vector3(9, 0, -33),
  cadir: new THREE.Vector3(-5, 0, -9),
  ormanGiris: 2,
  kulube: new THREE.Vector3(0, 0, 112),
  kapi: new THREE.Vector3(6 * Math.sin(129 / 17) + 3 * Math.sin(129 / 7.3 + 1), 0, 129),
  kopru: new THREE.Vector3(26, 0, 0),
  sinir: { x0: -70, x1: 70, z0: -54, z1: 125 }
};
HARITA.kulube.x = HARITA.yolX(HARITA.kulube.z);
HARITA.kopru.z = HARITA.nehirZ(HARITA.kopru.x);

function gurultu(x: number, z: number) {
  return Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09) * 0.9 + Math.sin(x * 0.033 - z * 0.041) * 1.6 + Math.sin(x * 0.27 + z * 0.31) * 0.18;
}
/** arazi yüksekliği */
export function yukseklik(x: number, z: number): number {
  let h = gurultu(x, z) * 0.7;
  /* kenarlarda dağlar */
  const kx = Math.max(0, Math.abs(x) - 62), kz = Math.max(0, z - 128) + Math.max(0, -z - 92);
  h += (kx * kx + kz * kz) * 0.045 + (kx + kz) * 0.35;
  /* nehir yatağı */
  const d = Math.abs(z - HARITA.nehirZ(x));
  if (d < HARITA.nehirYari + 7) { const t = Math.max(0, (d - HARITA.nehirYari * 0.55) / (HARITA.nehirYari * 0.45 + 7)); h = h * Math.min(1, t * 1.2) + (1 - Math.min(1, t)) * -2.2 + 0.25; }
  /* orman yolu ve kamp yerleri düzleşir */
  if (z > -20 && z < 133) { const yd = Math.abs(x - HARITA.yolX(z)); if (yd < 4) h = h * (0.4 + 0.15 * yd); }
  for (const p of [HARITA.cadir, HARITA.kulube, HARITA.kapi]) { const r = Math.hypot(x - p.x, z - p.z); if (r < 12) h *= Math.min(1, r / 12) * 0.7 + 0.3; }
  return h;
}

function suNormali(): THREE.CanvasTexture {
  return kanvas(256, 256, (c) => {
    const im = c.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const a = Math.sin((x / 256) * Math.PI * 8 + Math.sin((y / 256) * Math.PI * 4) * 1.5), b = Math.cos((y / 256) * Math.PI * 6 + Math.sin((x / 256) * Math.PI * 6));
      const i = (y * 256 + x) * 4; im.data[i] = 128 + a * 40; im.data[i + 1] = 128 + b * 40; im.data[i + 2] = 255; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
}

/* ---------- gökyüzü ---------- */
const GOK = {
  gun: { ust: new THREE.Color(0x5f9fdc), ufuk: new THREE.Color(0xe6e4d0), sis: new THREE.Color(0xcfdbdc) },
  aksam: { ust: new THREE.Color(0x4a64a8), ufuk: new THREE.Color(0xffb27a), sis: new THREE.Color(0xd8b49a) },
  gece: { ust: new THREE.Color(0x060a1c), ufuk: new THREE.Color(0x1b2647), sis: new THREE.Color(0x0e1530) }
};
function gokyuzu(): { mesh: THREE.Mesh; mat: THREE.ShaderMaterial } {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { ust: { value: new THREE.Color() }, ufuk: { value: new THREE.Color() }, gunes: { value: new THREE.Vector3(0, 0.1, -1) }, gunesRenk: { value: new THREE.Color(0xffc27a) }, yildiz: { value: 0 } },
    vertexShader: `varying vec3 vY; void main(){ vY = normalize((modelMatrix * vec4(position,1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform vec3 ust; uniform vec3 ufuk; uniform vec3 gunes; uniform vec3 gunesRenk; uniform float yildiz; varying vec3 vY;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){ vec3 d = normalize(vY); float t = smoothstep(-0.05, 0.55, d.y);
        vec3 c = mix(ufuk, ust, t);
        float g = max(dot(d, normalize(gunes)), 0.0); c += gunesRenk * (pow(g, 600.0) * 2.0 + pow(g, 12.0) * 0.35);
        vec3 q = floor(d * 380.0); float s = step(0.9975, h(q)) * smoothstep(0.05, 0.35, d.y) * yildiz; c += vec3(s);
        gl_FragColor = vec4(c, 1.0); }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat);
  mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, mat };
}

/** 1. perde: Kızılırmak kıyısı, kamp, karanlık orman ve kulübe; güneyde Divriği kapısı. */
export class Kizilirmak implements Bolge {
  readonly ad = "kizilirmak" as const;
  readonly baslik = "Kızılırmak kıyısı";
  readonly soguk = false;
  readonly isik = { parlama: 0.55, pozlama: 1.05 };
  readonly girisler: Record<string, Giris> = {
    baslangic: { konum: HARITA.baslangic.clone(), bakis: 0.3 },
    kulube: { konum: new THREE.Vector3(HARITA.kulube.x + 1, 0, HARITA.kulube.z - 6), bakis: 0 },
    kapi: { konum: new THREE.Vector3(HARITA.kapi.x, 0, 121), bakis: Math.PI }
  };
  readonly sahne = new THREE.Scene();
  readonly gunes: THREE.DirectionalLight;
  readonly gok: THREE.HemisphereLight;
  readonly engeller: Engel[] = [];
  readonly etkilesimler: Etkilesim[] = [];
  readonly gokyuzu = gokyuzu();
  readonly su: THREE.Mesh;
  private suDoku: THREE.CanvasTexture;
  readonly atesBocekleri: THREE.Points;
  readonly kamp: THREE.Group = new THREE.Group();
  sandik?: { kapali: THREE.Object3D; acik: THREE.Object3D };
  kulubeIsigi: THREE.PointLight;
  /** 0 gündüz, 0,5 akşam, 1 gece */
  gece = 0.3;

  /** ağaç, çalı ve çimen sıklığı (grafik ayarı) */
  constructor(private readonly yogunluk = 1) {
    this.sahne.add(this.gokyuzu.mesh);
    this.sahne.fog = new THREE.FogExp2(0xd9967a, 0.012);
    this.gok = new THREE.HemisphereLight(0xffffff, 0x4a5a3a, 1);
    this.sahne.add(this.gok);
    this.gunes = new THREE.DirectionalLight(0xffc89a, 2.2);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    const k = this.gunes.shadow.camera; k.left = k.bottom = -34; k.right = k.top = 34; k.near = 1; k.far = 160;
    this.gunes.shadow.bias = -0.0004; this.gunes.shadow.normalBias = 0.04;
    this.sahne.add(this.gunes, this.gunes.target);

    this.araziKur();
    /* nehir */
    this.suDoku = suNormali(); this.suDoku.repeat.set(30, 6);
    this.su = new THREE.Mesh(new THREE.PlaneGeometry(HARITA.boyut, 46, 1, 1), new THREE.MeshStandardMaterial({ color: 0x3d7f95, roughness: 0.08, metalness: 0.1, normalMap: this.suDoku, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 }));
    this.su.rotation.x = -Math.PI / 2; this.su.position.set(0, HARITA.suY, -62); this.su.receiveShadow = true;
    this.sahne.add(this.su);
    this.kopruKur();
    this.kapiKur();
    this.kulubeIsigi = new THREE.PointLight(0xffb060, 0, 14, 1.6);
    this.kulubeIsigi.position.set(HARITA.kulube.x + 1.5, yukseklik(HARITA.kulube.x, HARITA.kulube.z) + 2, HARITA.kulube.z - 3.2);
    this.sahne.add(this.kulubeIsigi);
    this.atesBocekleri = this.atesBocekleriKur();
    this.sahne.add(this.kamp);
  }

  private araziKur() {
    const B = HARITA.boyut, n = 220;
    const g = new THREE.PlaneGeometry(B, B, n, n).toNonIndexed();
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, yukseklik(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    /* yüzey rengi: üçgen başına (alçak çokgen görünümü) */
    const renk = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const nd = Math.abs(z - HARITA.nehirZ(x)), yol = z > -18 && z < 122 ? Math.abs(x - HARITA.yolX(z)) : 99;
      const r = (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      if (y > 5) c.setHSL(0.09, 0.12, 0.42 + r * 0.08);                         // dağ kayası
      else if (nd < HARITA.nehirYari + 1.5) c.setHSL(0.11, 0.35, 0.58 + r * 0.05); // kıyı kumu
      else if (yol < 1.6 || (z < -18 && Math.abs(x - HARITA.cadir.x + (z + 18) * 0.15) < 1.2 && z > -45)) c.setHSL(0.08, 0.38, 0.38 + r * 0.04); // toprak yol
      else if (z > HARITA.ormanGiris) c.setHSL(0.27, 0.42, 0.24 + r * 0.05);   // orman tabanı
      else c.setHSL(0.24 + r * 0.03, 0.48, 0.38 + r * 0.06);                   // çayır
      for (let k = 0; k < 3; k++) { renk[(i + k) * 3] = c.r; renk[(i + k) * 3 + 1] = c.g; renk[(i + k) * 3 + 2] = c.b; }
    }
    g.setAttribute("color", new THREE.BufferAttribute(renk, 3));
    const arazi = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }));
    arazi.receiveShadow = true; arazi.name = "arazi";
    this.sahne.add(arazi);
  }

  /** ağaç, kaya, çalı, çiçek ve kamp nesneleri (asenkron) */
  async doldur() {
    let tohum = 7;
    const rnd = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
    const yolaYakin = (x: number, z: number, d: number) => z > -22 && z < 124 && Math.abs(x - HARITA.yolX(z)) < d;
    const bos = (x: number, z: number, d: number) => [HARITA.cadir, HARITA.kulube, HARITA.sandik, HARITA.baslangic, HARITA.kapi].every((p) => Math.hypot(x - p.x, z - p.z) > d);
    const nehireYakin = (x: number, z: number, d: number) => Math.abs(z - HARITA.nehirZ(x)) < HARITA.nehirYari + d;
    const yerlestir = async (yollar: string[], adet: number, kosul: (x: number, z: number) => boolean, boy: [number, number], engelR = 0, golge = true, alan = { x0: -100, x1: 100, z0: -95, z1: 140 }) => {
      const gruplar = yollar.map(() => [] as Yer[]);
      adet = Math.round(adet * this.yogunluk);
      for (let i = 0, deneme = 0; i < adet && deneme < adet * 30; deneme++) {
        const x = alan.x0 + rnd() * (alan.x1 - alan.x0), z = alan.z0 + rnd() * (alan.z1 - alan.z0);
        if (!kosul(x, z)) continue;
        const k = Math.floor(rnd() * yollar.length);
        gruplar[k].push({ x, y: yukseklik(x, z) - 0.05, z, aci: rnd() * Math.PI * 2, olcek: boy[0] + rnd() * (boy[1] - boy[0]) });
        if (engelR) this.engeller.push({ x, z, r: engelR });
        i++;
      }
      for (const [k, yol] of yollar.entries()) {
        if (!gruplar[k].length) continue;
        const h = await hamBoy(yol);
        gruplar[k].forEach((y) => (y.olcek /= h));
        this.sahne.add(await cogalt(yol, gruplar[k], golge));
      }
    };
    const camlar = ["nature_pack/PineTree_1", "nature_pack/PineTree_2", "nature_pack/PineTree_3", "nature_pack/PineTree_4", "nature_pack/PineTree_5"];
    /* sık orman: yolun iki yanı */
    await yerlestir(camlar, 520, (x, z) => z > HARITA.ormanGiris + 2 && !yolaYakin(x, z, 4.2) && bos(x, z, 9) && Math.abs(x) < 75, [7, 13], 0.7, true, { x0: -75, x1: 75, z0: 0, z1: 135 });
    /* çayır ve kıyıda seyrek ağaç */
    await yerlestir(["nature_pack/CommonTree_1", "nature_pack/CommonTree_2", "nature_pack/CommonTree_3", "nature_pack/PineTree_2"], 70, (x, z) => z < -4 && !nehireYakin(x, z, 4) && bos(x, z, 10) && !yolaYakin(x, z, 4) && Math.abs(x - HARITA.cadir.x) + Math.abs(z + 20) > 10, [5, 9], 0.6);
    /* nehrin karşı kıyısı */
    await yerlestir(camlar, 120, (x, z) => z < HARITA.nehirZ(x) - HARITA.nehirYari - 3, [7, 12], 0, true, { x0: -100, x1: 100, z0: -110, z1: -60 });
    await yerlestir(["nature_pack/Rock_Moss_1", "nature_pack/Rock_Moss_2", "nature_pack/Rock_Moss_3", "nature_pack/Rock_1", "nature_pack/Rock_2"], 110, (x, z) => !yolaYakin(x, z, 2.5) && bos(x, z, 6), [0.6, 2.2], 0.5);
    await yerlestir(["nature_pack/Bush_1", "nature_pack/Bush_2", "nature_pack/BushBerries_1"], 220, (x, z) => !yolaYakin(x, z, 2.2) && bos(x, z, 5) && !nehireYakin(x, z, 1), [0.7, 1.4], 0, false);
    await yerlestir(["nature_pack/Grass", "nature_pack/Grass_Short", "nature_pack/Flowers", "nature_pack/Flowers"], 700, (x, z) => z < 10 && !nehireYakin(x, z, 0) && !yolaYakin(x, z, 1.2), [0.3, 0.6], 0, false, { x0: -70, x1: 70, z0: -54, z1: 10 });
    await yerlestir(["nature_pack/TreeStump_Moss", "nature_pack/WoodLog_Moss"], 30, (x, z) => z > 4 && !yolaYakin(x, z, 3) && bos(x, z, 6), [0.6, 1.2], 0.6, true, { x0: -60, x1: 60, z0: 4, z1: 125 });
    await yerlestir(["nature_pack/Lilypad"], 40, (x, z) => Math.abs(z - HARITA.nehirZ(x)) < HARITA.nehirYari - 2, [0.6, 1.1], 0, false, { x0: -60, x1: 60, z0: -80, z1: -40 });
    /* nilüferler su yüzünde */
    await this.kampKur();
  }

  private async tekNesne(yol: string, konum: THREE.Vector3, boy: number, aci = 0, engelR = 0) {
    const { kok } = await kopya(yol);
    boyaGetir(kok, boy);
    kok.position.add(new THREE.Vector3(konum.x, yukseklik(konum.x, konum.z), konum.z)); kok.rotation.y = aci;
    this.kamp.add(kok);
    if (engelR) this.engeller.push({ x: konum.x, z: konum.z, r: engelR });
    return kok;
  }
  private async kampKur() {
    const C = HARITA.cadir;
    await this.tekNesne("survival_pack/Tent", C, 2.6, 0.5, 1.9);
    /* çadırın her yanından oturulabilsin: oyuncu sandıktan kuzeyden gelir */
    this.etkilesimler.push({ ad: "cadir", konum: C.clone(), yaricap: 4.4 });
    const ates = await this.tekNesne("survival_pack/Bonfire_Fire", C.clone().add(new THREE.Vector3(4.5, 0, 3.5)), 0.9, 0, 0.8);
    const atesIsigi = new THREE.PointLight(0xff8a3a, 3, 12, 1.8); atesIsigi.position.set(0, 1, 0); ates.add(atesIsigi); atesIsigi.castShadow = false;
    (this.kamp.userData as { ates: THREE.PointLight }).ates = atesIsigi;
    await this.tekNesne("nature_pack/WoodLog_Moss", C.clone().add(new THREE.Vector3(6.2, 0, 2)), 0.5, 1.2, 0.6);
    /* sandık */
    const S = HARITA.sandik;
    const kapali = await this.tekNesne("rpg_items_pack/Chest_Closed", S, 0.75, -0.6, 0.6);
    const acik = await this.tekNesne("rpg_items_pack/Chest_Open", S, 0.95, -0.6); acik.visible = false;
    this.sandik = { kapali, acik };
    this.etkilesimler.push({ ad: "sandik", konum: S.clone(), yaricap: 2.8 });
    /* kulübe */
    const K = HARITA.kulube;
    await this.tekNesne("medieval_village_pack/House_1", K, 6.5, Math.PI, 3.8);
    this.etkilesimler.push({ ad: "kulube", konum: K.clone().add(new THREE.Vector3(0, 0, -4.5)), yaricap: 3.5 });
    this.etkilesimler.push({ ad: "kapi", konum: HARITA.kapi.clone(), yaricap: 7.5 });
    await this.tekNesne("medieval_village_pack/Fence", K.clone().add(new THREE.Vector3(-5, 0, -3)), 1, 0.2);
    await this.tekNesne("medieval_village_pack/Well", K.clone().add(new THREE.Vector3(6, 0, -5)), 2.2, 0, 1.2);
  }

  /** Kızılırmak taş köprüsü: iki kemerli */
  private kopruKur() {
    const tas = new THREE.MeshStandardMaterial({ map: tasDokusu(), roughness: 0.85 }); tas.map!.repeat.set(3, 1);
    const g = new THREE.Group();
    const s = new THREE.Shape(); const L = 26, H = 5.2;
    s.moveTo(-L / 2, -3); s.lineTo(L / 2, -3); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.lineTo(-L / 2, -3);
    for (const cx of [-5.6, 5.6]) { const d = new THREE.Path(); d.moveTo(cx - 4.4, -3); d.lineTo(cx - 4.4, 0.5); d.absarc(cx, 0.5, 4.4, Math.PI, 0, true); d.lineTo(cx + 4.4, -3); d.lineTo(cx - 4.4, -3); s.holes.push(d); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: 3.6, bevelEnabled: false, curveSegments: 20 });
    geo.translate(0, 0, -1.8);
    const govde = new THREE.Mesh(geo, tas); govde.castShadow = govde.receiveShadow = true; g.add(govde);
    for (const z of [-1.95, 1.95]) { const k = new THREE.Mesh(new THREE.BoxGeometry(L, 0.9, 0.35), tas); k.position.set(0, H + 0.45, z); k.castShadow = true; g.add(k); }
    g.rotation.y = Math.PI / 2 - 0.12;
    g.position.set(HARITA.kopru.x, HARITA.suY - 0.2, HARITA.kopru.z);
    this.sahne.add(g);
  }
  /** Divriği kapısından esinlenen taş portal: bölümün sonu */
  private kapiKur() {
    const desen = new THREE.MeshStandardMaterial({ map: desenDokusu(), roughness: 0.8 }); desen.map!.repeat.set(2, 4);
    const tas = new THREE.MeshStandardMaterial({ map: tasDokusu("#c4a57e"), roughness: 0.85 });
    const g = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 3), [tas, tas, tas, tas, desen, tas]); govde.position.y = 8; g.add(govde);
    const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 7); s.absarc(0, 7, 3, 0, Math.PI, false); s.lineTo(-3, 0);
    const kapiBos = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 })); kapiBos.position.set(0, 0, 1.52); g.add(kapiBos);
    const cerceve = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.35, 8, 24, Math.PI), tas); cerceve.position.set(0, 7, 1.6); g.add(cerceve);
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    g.rotation.y = Math.PI;
    g.position.set(HARITA.kapi.x, yukseklik(HARITA.kapi.x, HARITA.kapi.z) - 0.3, HARITA.kapi.z);
    this.sahne.add(g);
  }
  private atesBocekleriKur(): THREE.Points {
    const n = 260, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const z = 4 + Math.random() * 115, x = HARITA.yolX(z) + (Math.random() - 0.5) * 30; p[i * 3] = x; p[i * 3 + 1] = yukseklik(x, z) + 0.5 + Math.random() * 2.5; p[i * 3 + 2] = z; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const m = new THREE.PointsMaterial({ color: 0xd8ff7a, size: 0.32, map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pts = new THREE.Points(g, m); this.sahne.add(pts);
    return pts;
  }

  /** gün–gece ve oyuncunun çevresi */
  guncelle(dt: number, t: number, oyuncu: THREE.Vector3) {
    const g = this.gece;
    const ara = (a: THREE.Color, b: THREE.Color, c: THREE.Color) => (g < 0.5 ? a.clone().lerp(b, g * 2) : b.clone().lerp(c, (g - 0.5) * 2));
    const u = this.gokyuzu.mat.uniforms;
    u.ust.value.copy(ara(GOK.gun.ust, GOK.aksam.ust, GOK.gece.ust));
    u.ufuk.value.copy(ara(GOK.gun.ufuk, GOK.aksam.ufuk, GOK.gece.ufuk));
    u.yildiz.value = Math.max(0, (g - 0.6) * 2.5);
    /* sis ufukla aynı renkte: dağ siluetleri göğe karışır */
    const sis = ara(GOK.gun.sis, GOK.aksam.sis, GOK.gece.sis).lerp(u.ufuk.value, 0.6);
    (this.sahne.fog as THREE.FogExp2).color.copy(sis);
    (this.sahne.fog as THREE.FogExp2).density = 0.0042 + g * g * 0.014;
    /* güneş batıda alçalır; gece ay ışığı */
    const yuk = Math.max(0.05, 0.9 - g * 1.2);
    const gYon = new THREE.Vector3(-0.85, yuk, 0.2).normalize();
    u.gunes.value.copy(gYon);
    u.gunesRenk.value.setRGB(1, 0.75 - g * 0.3, 0.45 - g * 0.3).multiplyScalar(Math.max(0, 1 - g * 1.4));
    this.gunes.color.setHSL(g < 0.75 ? 0.08 : 0.62, g < 0.75 ? 0.8 : 0.35, g < 0.75 ? 0.78 - g * 0.2 : 0.75);
    this.gunes.intensity = g < 0.75 ? 2.6 - g * 2.4 : 0.75;
    this.gok.intensity = 1.25 - g * 0.7;
    this.gok.color.copy(sis).lerp(new THREE.Color(0xffffff), 0.5);
    this.gunes.position.copy(oyuncu).addScaledVector(g < 0.75 ? gYon : new THREE.Vector3(0.4, 1, 0.5).normalize(), 70);
    this.gunes.target.position.copy(oyuncu);
    this.gokyuzu.mesh.position.copy(oyuncu);
    this.suDoku.offset.set(t * 0.012, t * 0.004);
    const ab = this.atesBocekleri.material as THREE.PointsMaterial; ab.opacity = Math.max(0, (g - 0.6) * 2.5) * (0.75 + 0.25 * Math.sin(t * 3));
    const ates = (this.kamp.userData as { ates?: THREE.PointLight }).ates; if (ates) ates.intensity = 2.2 + Math.sin(t * 11) * 0.4 + Math.sin(t * 17) * 0.3 + g * 2;
    this.kulubeIsigi.intensity = g > 0.7 ? 6 : 0;
    void dt;
  }

  /** oyuncunun yürüyebildiği yeri sınırla (ağaçlar, harita kenarı, derin su) */
  yukseklik(x: number, z: number) { return yukseklik(x, z); }
  yer(ad: string): THREE.Vector3 | null {
    const y: Record<string, THREE.Vector3> = { sandik: HARITA.sandik, cadir: HARITA.cadir, kulube: HARITA.kulube.clone().add(new THREE.Vector3(0, 0, -4.5)), kapi: HARITA.kapi, kopru: HARITA.kopru };
    return y[ad] ?? null;
  }
  readonly harita: BolgeHaritasi = {
    sinir: { x0: -70, x1: 70, z0: HARITA.sinir.z0 - 10, z1: HARITA.sinir.z1 + 6 },
    zemin: "#5f8a4a",
    ciz(c, X, Z, olc) {
      c.fillStyle = "#2f5d3a"; c.fillRect(X(-70), Z(2), 140 * olc, (HARITA.sinir.z1 - 2) * olc);
      c.strokeStyle = "#4aa3c7"; c.lineWidth = Math.max(4, HARITA.nehirYari * olc * 1.6); c.beginPath();
      for (let x = -80; x <= 80; x += 4) { const z = HARITA.nehirZ(x); x === -80 ? c.moveTo(X(x), Z(z)) : c.lineTo(X(x), Z(z)); } c.stroke();
      c.strokeStyle = "#d8b47a"; c.lineWidth = Math.max(2.5, olc * 1.8); c.setLineDash([4, 3]); c.beginPath();
      for (let z = -14; z <= 124; z += 3) { const x = HARITA.yolX(z); z === -14 ? c.moveTo(X(x), Z(z)) : c.lineTo(X(x), Z(z)); } c.stroke(); c.setLineDash([]);
    },
    yerler: () => [
      { ad: "sandik", etiket: "Sandık", konum: HARITA.sandik, renk: "#ffcf4a" },
      { ad: "cadir", etiket: "Kamp ve çadır", konum: HARITA.cadir, renk: "#ff8a3a" },
      { ad: "kopru", etiket: "Taş köprü", konum: HARITA.kopru, renk: "#c9a77c" },
      { ad: "kulube", etiket: "Kulübe", konum: HARITA.kulube, renk: "#ffd27a" },
      { ad: "kapi", etiket: "Divriği kapısı", konum: HARITA.kapi, renk: "#c9a77c" }
    ]
  };
  carpisma(p: THREE.Vector3, r = 0.35) {
    const S = HARITA.sinir;
    p.x = Math.max(S.x0, Math.min(S.x1, p.x)); p.z = Math.max(S.z0, Math.min(S.z1, p.z));
    for (const e of this.engeller) {
      const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), m = e.r + r;
      if (d < m && d > 1e-4) { p.x = e.x + (dx / d) * m; p.z = e.z + (dz / d) * m; }
    }
    p.y = yukseklik(p.x, p.z);
  }
}
