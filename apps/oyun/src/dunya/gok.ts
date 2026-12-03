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

  constructor(sahne: THREE.Scene, private renkler = SONBAHAR_GOGU, private sisCarpani = 1) {
    this.mat = new THREE.ShaderMaterial({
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

  /** gece: 0 gündüz, 0,5 akşam, 1 gece */
  guncelle(gece: number, oyuncu: THREE.Vector3) {
    const g = gece, R = this.renkler;
    const ara = (a: THREE.Color, b: THREE.Color, c: THREE.Color) => (g < 0.5 ? a.clone().lerp(b, g * 2) : b.clone().lerp(c, (g - 0.5) * 2));
    const u = this.mat.uniforms;
    u.ust.value.copy(ara(R.gun.ust, R.aksam.ust, R.gece.ust));
    u.ufuk.value.copy(ara(R.gun.ufuk, R.aksam.ufuk, R.gece.ufuk));
    u.yildiz.value = Math.max(0, (g - 0.6) * 2.5);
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
