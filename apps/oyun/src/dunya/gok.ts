/* Gökyüzü, güneş, sis ve gün–gece geçişi. Bölgeler ortak kullanır. */
import * as THREE from "three";

export interface GokRenkleri { ust: THREE.Color; ufuk: THREE.Color; sis: THREE.Color }
export const SONBAHAR_GOGU: Record<"gun" | "aksam" | "gece", GokRenkleri> = {
  gun: { ust: new THREE.Color(0x5f9fdc), ufuk: new THREE.Color(0xe6e4d0), sis: new THREE.Color(0xd6dcd6) },
  aksam: { ust: new THREE.Color(0x4a64a8), ufuk: new THREE.Color(0xffb27a), sis: new THREE.Color(0xd8b49a) },
  gece: { ust: new THREE.Color(0x060a1c), ufuk: new THREE.Color(0x1b2647), sis: new THREE.Color(0x0e1530) }
};

export class Gok {
  readonly gunes: THREE.DirectionalLight;
  readonly yari: THREE.HemisphereLight;
  readonly kubbe: THREE.Mesh;
  private mat: THREE.ShaderMaterial;
  private sis: THREE.FogExp2;

  /** bulutKati: bulut gürültüsünün kat sayısı (düşük kalitede 3: göğün her pikselinde daha az iş) */
  constructor(sahne: THREE.Scene, private renkler = SONBAHAR_GOGU, private sisCarpani = 1, bulutKati = 5) {
    this.mat = new THREE.ShaderMaterial({
      defines: { BULUT_KAT: bulutKati },
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { ust: { value: new THREE.Color() }, ufuk: { value: new THREE.Color() }, gunes: { value: new THREE.Vector3(0, 0.1, -1) }, gunesRenk: { value: new THREE.Color(0xffc27a) }, yildiz: { value: 0 }, bulut: { value: new THREE.Color(0xffffff) }, bulutGolge: { value: new THREE.Color(0x9aa3b5) }, bulutluluk: { value: 0.5 }, zaman: { value: 0 } },
      vertexShader: `varying vec3 vY; void main(){ vY = normalize((modelMatrix * vec4(position,1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
      fragmentShader: `uniform vec3 ust; uniform vec3 ufuk; uniform vec3 gunes; uniform vec3 gunesRenk; uniform float yildiz;
        uniform vec3 bulut; uniform vec3 bulutGolge; uniform float bulutluluk; uniform float zaman; varying vec3 vY;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float gurultu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < BULUT_KAT; i++) { v += a * gurultu(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
        void main(){ vec3 d = normalize(vY); float t = smoothstep(-0.05, 0.55, d.y);
          vec3 c = mix(ufuk, ust, t);
          vec3 gy = normalize(gunes);
          float g = max(dot(d, gy), 0.0); c += gunesRenk * (pow(g, 600.0) * 2.0 + pow(g, 12.0) * 0.35);
          vec3 q = floor(d * 380.0); float s = step(0.9975, h(q)) * smoothstep(0.05, 0.35, d.y) * yildiz; c += vec3(s);
          /* bulutlar: göğü düzlem sayıp üstüne iki katlı gürültü; ufka doğru incelir, yavaşça akar */
          if (d.y > 0.0) {
            vec2 p = d.xz / (d.y + 0.12) * 1.6 + vec2(zaman * 0.006, zaman * 0.0025);
            float n = fbm(p), ince = fbm(p * 3.1 + 4.0);
            float yogun = smoothstep(1.0 - bulutluluk * 0.62, 1.05 - bulutluluk * 0.3, n * 0.8 + ince * 0.3);
            float isik = clamp(0.55 + (fbm(p + gy.xz * 0.08) - n) * 3.0, 0.0, 1.0);
            vec3 bc = mix(bulutGolge, bulut, isik) + gunesRenk * pow(g, 6.0) * 0.6;
            c = mix(c, bc, yogun * smoothstep(0.0, 0.18, d.y) * 0.92);
          }
          gl_FragColor = vec4(c, 1.0); }`
    });
    this.kubbe = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), this.mat);
    this.kubbe.frustumCulled = false; this.kubbe.renderOrder = -1;
    sahne.add(this.kubbe);
    this.sis = new THREE.FogExp2(0xd9967a, 0.006); sahne.fog = this.sis;
    this.yari = new THREE.HemisphereLight(0xffffff, 0x5a5a3a, 1); sahne.add(this.yari);
    this.gunes = new THREE.DirectionalLight(0xffc89a, 2.2);
    this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    const k = this.gunes.shadow.camera; k.left = k.bottom = -38; k.right = k.top = 38; k.near = 1; k.far = 200;
    this.gunes.shadow.bias = -0.0004; this.gunes.shadow.normalBias = 0.04;
    sahne.add(this.gunes, this.gunes.target);
  }

  /** bulut gürültüsünün kat sayısı (grafik kalitesi değişince; gölgelendirici bir kez yeniden derlenir) */
  bulutKati(n: number) {
    if (this.mat.defines.BULUT_KAT === n) return;
    this.mat.defines.BULUT_KAT = n; this.mat.needsUpdate = true;
  }

  /** göğün ufuk rengi (su yansıması için) */
  get ufukRengi(): THREE.Color { return this.mat.uniforms.ufuk.value as THREE.Color; }

  /** gece: 0 gündüz, 0,5 akşam, 1 gece */
  guncelle(gece: number, oyuncu: THREE.Vector3) {
    const g = gece, R = this.renkler;
    const ara = (a: THREE.Color, b: THREE.Color, c: THREE.Color) => (g < 0.5 ? a.clone().lerp(b, g * 2) : b.clone().lerp(c, (g - 0.5) * 2));
    const u = this.mat.uniforms;
    u.ust.value.copy(ara(R.gun.ust, R.aksam.ust, R.gece.ust));
    u.ufuk.value.copy(ara(R.gun.ufuk, R.aksam.ufuk, R.gece.ufuk));
    u.yildiz.value = Math.max(0, (g - 0.6) * 2.5);
    u.zaman.value = performance.now() / 1000;
    /* bulutlar gündüz beyaz, akşam pembe-turuncu, gece koyu */
    u.bulut.value.copy(ara(new THREE.Color(0xffffff), new THREE.Color(0xffc9a8), new THREE.Color(0x2a3352)));
    u.bulutGolge.value.copy(ara(new THREE.Color(0xa7b1c2), new THREE.Color(0x8a6f8e), new THREE.Color(0x121a30)));
    /* sis ufukla aynı renkte: uzak tepeler göğe karışır */
    const sis = ara(R.gun.sis, R.aksam.sis, R.gece.sis).lerp(u.ufuk.value, 0.6);
    this.sis.color.copy(sis);
    this.sis.density = (0.0026 + g * g * 0.012) * this.sisCarpani;
    /* güneş batıda alçalır; gece ay ışığı */
    const yuk = Math.max(0.05, 0.9 - g * 1.2);
    const gYon = new THREE.Vector3(-0.85, yuk, 0.2).normalize();
    u.gunes.value.copy(gYon);
    u.gunesRenk.value.setRGB(1, 0.75 - g * 0.3, 0.45 - g * 0.3).multiplyScalar(Math.max(0, 1 - g * 1.4));
    this.gunes.color.setHSL(g < 0.75 ? 0.08 : 0.62, g < 0.75 ? 0.8 : 0.35, g < 0.75 ? 0.78 - g * 0.2 : 0.75);
    this.gunes.intensity = g < 0.75 ? 2.6 - g * 2.4 : 0.75;
    this.yari.intensity = 1.25 - g * 0.7;
    this.yari.color.copy(sis).lerp(new THREE.Color(0xffffff), 0.5);
    this.gunes.position.copy(oyuncu).addScaledVector(g < 0.75 ? gYon : new THREE.Vector3(0.4, 1, 0.5).normalize(), 80);
    this.gunes.target.position.copy(oyuncu);
    this.kubbe.position.copy(oyuncu);
  }
}
