/* Nehir: su seviyesi nehrin orta çizgisi boyunca yükseklik verisinden çıkarılır (uydu verisi su yüzünü ölçer), su yüzü OSM'deki kıyı çizgisinden. */
import * as THREE from "three";
import { yolUzunluklari, yolNoktasi, type AraziVerisi } from "./arazi";

export interface SuSeviyesi {
  /** orta çizgi örnekleri ve seviyeleri */
  noktalar: [number, number][];
  seviyeler: number[];
  seviye(x: number, z: number): number;
}

/** Orta çizgiyi 4 m aralıkla örnekler; yükseklikleri geniş bir pencereyle yumuşatır (uydu verisinin dalgası gider). */
export function suSeviyesi(a: AraziVerisi, ortaCizgiler: [number, number][][], pencere = 60): SuSeviyesi {
  const noktalar: [number, number][] = [], seviyeler: number[] = [];
  for (const c of ortaCizgiler) {
    const u = yolUzunluklari(c), parca: [number, number][] = [];
    for (let s = 0; s <= u[u.length - 1]; s += 4) { const p = yolNoktasi(c, u, s); if (a.icinde(p[0], p[1], -20)) parca.push(p); }
    const ham = parca.map(([x, z]) => a.yukseklik(x, z));
    const k = Math.round(pencere / 8);
    parca.forEach((p, i) => {
      /* pencere içinde alçak değerlerin ortalaması: kıyıdaki yüksek pikseller suyu yükseltmesin */
      const v: number[] = []; for (let j = i - k; j <= i + k; j++) if (ham[j] !== undefined) v.push(ham[j]);
      v.sort((x, y) => x - y);
      const alt = v.slice(0, Math.max(1, Math.ceil(v.length / 2)));
      noktalar.push(p); seviyeler.push(alt.reduce((t, x) => t + x, 0) / alt.length - 0.15);
    });
  }
  return {
    noktalar, seviyeler,
    seviye(x, z) {
      /* en yakın iki örneğin uzaklıkla ağırlıklı ortalaması */
      let e1 = Infinity, e2 = Infinity, i1 = 0, i2 = 0;
      for (let i = 0; i < noktalar.length; i++) {
        const d = (noktalar[i][0] - x) ** 2 + (noktalar[i][1] - z) ** 2;
        if (d < e1) { e2 = e1; i2 = i1; e1 = d; i1 = i; } else if (d < e2) { e2 = d; i2 = i; }
      }
      if (!noktalar.length) return 0;
      const w1 = 1 / (Math.sqrt(e1) + 0.1), w2 = 1 / (Math.sqrt(e2) + 0.1);
      return (seviyeler[i1] * w1 + seviyeler[i2] * w2) / (w1 + w2);
    }
  };
}

/** su yüzü: kıyı halkası üçgenlenir; uzun üçgenler parçalanır, her köşe kendi seviyesinde durur */
export function suYuzu(alanlar: [number, number][][], seviye: (x: number, z: number) => number, sinir: number, malzeme: THREE.Material): THREE.Mesh {
  const pos: number[] = [], uv: number[] = [];
  for (const halka of alanlar) {
    /* bölgenin biraz dışına kadar kırp: dev halkanın uzak parçaları üçgenlenmez */
    const kirpik = kirp(halka, sinir);
    if (kirpik.length < 3) continue;
    const v2 = kirpik.map(([x, z]) => new THREE.Vector2(x, z));
    const yuz = THREE.ShapeUtils.triangulateShape(v2, []);
    for (const [a, b, c] of yuz) inceltEkle([kirpik[a], kirpik[b], kirpik[c]], 8, pos, uv, seviye);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, malzeme); m.name = "su"; m.receiveShadow = true;
  return m;
}
function inceltEkle(t: [number, number][], enUzun: number, pos: number[], uv: number[], seviye: (x: number, z: number) => number) {
  const [a, b, c] = t;
  const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(b[0] - c[0], b[1] - c[1]), ca = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const m = Math.max(ab, bc, ca);
  if (m > enUzun) {
    const ort = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    if (m === ab) { const d = ort(a, b); inceltEkle([a, d, c], enUzun, pos, uv, seviye); inceltEkle([d, b, c], enUzun, pos, uv, seviye); }
    else if (m === bc) { const d = ort(b, c); inceltEkle([a, b, d], enUzun, pos, uv, seviye); inceltEkle([a, d, c], enUzun, pos, uv, seviye); }
    else { const d = ort(c, a); inceltEkle([a, b, d], enUzun, pos, uv, seviye); inceltEkle([d, b, c], enUzun, pos, uv, seviye); }
    return;
  }
  /* yüz yukarı baksın: saat yönünün tersi (yukarıdan bakınca) */
  const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const sira = cross > 0 ? [a, c, b] : [a, b, c];
  for (const [x, z] of sira) { pos.push(x, seviye(x, z), z); uv.push(x / 12, z / 12); }
}
/** Sutherland–Hodgman ile kare sınıra kırpma */
function kirp(halka: [number, number][], s: number): [number, number][] {
  let p = halka;
  const kenarlar: [(q: [number, number]) => boolean, (a: [number, number], b: [number, number]) => [number, number]][] = [
    [(q) => q[0] >= -s, (a, b) => kes(a, b, 0, -s)], [(q) => q[0] <= s, (a, b) => kes(a, b, 0, s)],
    [(q) => q[1] >= -s, (a, b) => kes(a, b, 1, -s)], [(q) => q[1] <= s, (a, b) => kes(a, b, 1, s)]
  ];
  for (const [ic, kesis] of kenarlar) {
    const yeni: [number, number][] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[(i + p.length - 1) % p.length], b = p[i];
      if (ic(b)) { if (!ic(a)) yeni.push(kesis(a, b)); yeni.push(b); }
      else if (ic(a)) yeni.push(kesis(a, b));
    }
    p = yeni;
    if (!p.length) break;
  }
  /* art arda yinelenen noktaları at */
  return p.filter((q, i) => i === 0 || q[0] !== p[i - 1][0] || q[1] !== p[i - 1][1]);
}
function kes(a: [number, number], b: [number, number], eksen: 0 | 1, d: number): [number, number] {
  const t = (d - a[eksen]) / (b[eksen] - a[eksen]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/** Su malzemesi: dik bakınca derin ve yarı saydam, yatık bakınca göğün rengini yansıtır (Fresnel); kıyıda ince köpük.
    Kıyıya uzaklık bölgeyi kaplayan küçük bir dokudan okunur (dar derede su yüzünün köşelerinin hepsi kıyıdadır).
    gokRengi her karede göğün ufuk rengiyle güncellenir. */
export function kiyiDokusu(boyut: number, suUzakligi: (x: number, z: number) => number, n = 512, enCok = 4): { doku: THREE.DataTexture; boyut: number; enCok: number } {
  const d = new Uint8Array(n * n), s = boyut / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = -suUzakligi(-s + ((i + 0.5) / n) * boyut, -s + ((j + 0.5) / n) * boyut);
    d[j * n + i] = Number.isFinite(u) ? Math.round(Math.max(0, Math.min(1, u / enCok)) * 255) : 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RedFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return { doku: t, boyut, enCok };
}
export function suMalzemesi(renk: THREE.ColorRepresentation, normal: THREE.Texture, kiyi: { doku: THREE.Texture; boyut: number; enCok: number }): { malzeme: THREE.MeshStandardMaterial; gokRengi: THREE.Color; zaman: { value: number } } {
  const gokRengi = new THREE.Color(0xd6dcd6), zaman = { value: 0 };
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.1, metalness: 0.05, normalMap: normal, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.gokRengi = { value: gokRengi };
    sh.uniforms.zaman = zaman;
    sh.uniforms.kiyiDoku = { value: kiyi.doku };
    sh.uniforms.kiyiOlcek = { value: new THREE.Vector2(kiyi.boyut, kiyi.enCok) };
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", "varying vec2 vSuXZ;\nvoid main() {")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n  vSuXZ = (modelMatrix * vec4(transformed, 1.0)).xz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", `uniform vec3 gokRengi; uniform float zaman; uniform sampler2D kiyiDoku; uniform vec2 kiyiOlcek; varying vec2 vSuXZ;
        float suKarma(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float suGurultu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(suKarma(i), suKarma(i + vec2(1.0, 0.0)), f.x), mix(suKarma(i + vec2(0.0, 1.0)), suKarma(i + vec2(1.0, 1.0)), f.x), f.y); }
        void main() {`)
      .replace("#include <opaque_fragment>", `{
          float bakis = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
          float fr = pow(1.0 - bakis, 4.0);
          outgoingLight = mix(outgoingLight, gokRengi * 0.95, fr * 0.55);
          diffuseColor.a = mix(diffuseColor.a * 0.82, 1.0, fr);
          float n = suGurultu(vSuXZ * 0.9 + vec2(zaman * 0.35, zaman * 0.2)) * 0.6 + suGurultu(vSuXZ * 2.7 - vec2(zaman * 0.5, 0.0)) * 0.4;
          float kiyiUz = texture2D(kiyiDoku, vSuXZ / kiyiOlcek.x + 0.5).r * kiyiOlcek.y;
          float kopuk = smoothstep(0.7, 0.0, kiyiUz + (n - 0.5) * 0.5) * 0.55;
          outgoingLight = mix(outgoingLight, vec3(0.9, 0.92, 0.9), kopuk);
          diffuseColor.a = max(diffuseColor.a, kopuk);
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "su-yuzu";
  return { malzeme: m, gokRengi, zaman };
}
