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
