/* Arazinin ağı: parça parça, uzaklığa göre ayrıntısı azalır (LOD). Köşeler paylaşılır, normaller yükseklik verisinden:
   yamaçlar yumuşak gölgelenir. Renk iki yoldan gelir: boyalı zemin dokusu (uv: bölgenin tamamına yayılır) ya da köşe rengi.
   Parça kenarlarına aşağı sarkan etek eklenir: farklı ayrıntıdaki komşu parçaların arasında boşluk görünmez. */
import * as THREE from "three";
import type { AraziVerisi } from "./arazi";

export interface AgAyari {
  /** parça kenarındaki ızgara hücresi sayısı */
  parca: number;
  /** ayrıntı düzeyleri: üçgen başına hücre ve bu düzeyin başladığı uzaklık */
  duzeyler: { adim: number; uzaklik: number }[];
}
/** grafik kalitesine göre ayrıntı */
export function agAyari(yogunluk: number): AgAyari {
  if (yogunluk < 0.6) return { parca: 64, duzeyler: [{ adim: 4, uzaklik: 0 }, { adim: 8, uzaklik: 110 }, { adim: 16, uzaklik: 220 }] };
  return { parca: 64, duzeyler: [{ adim: 2, uzaklik: 0 }, { adim: 4, uzaklik: 100 }, { adim: 8, uzaklik: 200 }, { adim: 16, uzaklik: 340 }] };
}

type Renk = (x: number, z: number, egim: number, cik: [number, number, number]) => void;

/** renk null: köşe rengi yok, malzeme dokuyla boyar (uv bölgenin tamamına göre) */
export function araziAgi(a: AraziVerisi, renk: Renk | null, ayar: AgAyari, malzeme: THREE.Material): THREE.Group {
  const grup = new THREE.Group(); grup.name = "arazi";
  const C = ayar.parca, hucre = a.N - 1, adet = Math.ceil(hucre / C);
  for (let pj = 0; pj < adet; pj++) for (let pi = 0; pi < adet; pi++) {
    const lod = new THREE.LOD();
    const i0 = pi * C, j0 = pj * C, i1 = Math.min(hucre, i0 + C), j1 = Math.min(hucre, j0 + C);
    for (const d of ayar.duzeyler) {
      const g = parcaGeometrisi(a, i0, j0, i1, j1, d.adim, renk);
      const m = new THREE.Mesh(g, malzeme); m.receiveShadow = true;
      lod.addLevel(m, d.uzaklik);
    }
    /* LOD uzaklığı parçanın ortasına göre ölçülür */
    const s = a.boyut / 2, cx = -s + ((i0 + i1) / 2) * a.adim, cz = -s + ((j0 + j1) / 2) * a.adim;
    lod.position.set(cx, 0, cz);
    for (const l of lod.levels) l.object.position.set(-cx, 0, -cz);
    grup.add(lod);
  }
  return grup;
}

function parcaGeometrisi(a: AraziVerisi, i0: number, j0: number, i1: number, j1: number, adim: number, renk: Renk | null): THREE.BufferGeometry {
  const s = a.boyut / 2, h = a.h, N = a.N, A = a.adim;
  const xs: number[] = [], zs: number[] = [];
  for (let i = i0; i < i1; i += adim) xs.push(i); xs.push(i1);
  for (let j = j0; j < j1; j += adim) zs.push(j); zs.push(j1);
  const nx = xs.length, nz = zs.length;
  /* köşeler: ızgara + etek (kenar boyunca bir halka daha, 3 m aşağıda) */
  const halka = 2 * (nx - 1) + 2 * (nz - 1);
  const say = nx * nz + halka;
  const p = new Float32Array(say * 3), nrm = new Float32Array(say * 3), uv = new Float32Array(say * 2), c = renk ? new Float32Array(say * 3) : null;
  const rgb: [number, number, number] = [0, 0, 0], renkli = new THREE.Color();
  const Y = (i: number, j: number) => h[Math.max(0, Math.min(N - 1, j)) * N + Math.max(0, Math.min(N - 1, i))];
  const koy = (k: number, i: number, j: number, dy: number) => {
    const x = -s + i * A, z = -s + j * A, y = Y(i, j) + dy;
    p[k * 3] = x; p[k * 3 + 1] = y; p[k * 3 + 2] = z;
    /* normal: ayrıntı düzeyinin adımıyla merkezi fark (uzak düzeyde küçük tümsekler gölge vermez) */
    const e = Math.max(1, adim / 2), gx = (Y(i + e, j) - Y(i - e, j)) / (2 * e * A), gz = (Y(i, j + e) - Y(i, j - e)) / (2 * e * A);
    const l = Math.hypot(gx, 1, gz);
    nrm[k * 3] = -gx / l; nrm[k * 3 + 1] = 1 / l; nrm[k * 3 + 2] = -gz / l;
    uv[k * 2] = (x + s) / a.boyut; uv[k * 2 + 1] = 1 - (z + s) / a.boyut;
    if (c && renk) {
      renk(x, z, Math.hypot(gx, gz), rgb); renkli.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
      c[k * 3] = renkli.r; c[k * 3 + 1] = renkli.g; c[k * 3 + 2] = renkli.b;
    }
  };
  for (let b = 0; b < nz; b++) for (let q = 0; q < nx; q++) koy(b * nx + q, xs[q], zs[b], 0);
  const SARK = 3, indis: number[] = [];
  /* üst yüz: köşegen yönü dama gibi değişir, ızgara çizgisi göze batmaz */
  for (let b = 0; b < nz - 1; b++) for (let q = 0; q < nx - 1; q++) {
    const v00 = b * nx + q, v10 = v00 + 1, v01 = v00 + nx, v11 = v01 + 1;
    if ((q + b) % 2 === 0) indis.push(v00, v01, v10, v10, v01, v11);
    else indis.push(v00, v01, v11, v00, v11, v10);
  }
  /* etek: kenarı saat yönünde dolaş; her kenar köşesinin altına bir köşe */
  const kenar: number[] = [];
  for (let q = 0; q < nx - 1; q++) kenar.push(q);                               // kuzey: batıdan doğuya
  for (let b = 0; b < nz - 1; b++) kenar.push(b * nx + nx - 1);                 // doğu: kuzeyden güneye
  for (let q = nx - 1; q > 0; q--) kenar.push((nz - 1) * nx + q);               // güney: doğudan batıya
  for (let b = nz - 1; b > 0; b--) kenar.push(b * nx);                          // batı: güneyden kuzeye
  kenar.forEach((v, k) => {
    const alt = nx * nz + k, q = v % nx, b = Math.floor(v / nx);
    koy(alt, xs[q], zs[b], -SARK);
    /* eteğin normali yukarı: kenarda karanlık çizgi olmasın */
    nrm.set(nrm.subarray(v * 3, v * 3 + 3), alt * 3);
  });
  for (let k = 0; k < kenar.length; k++) {
    const a1 = kenar[k], b1 = kenar[(k + 1) % kenar.length], a2 = nx * nz + k, b2 = nx * nz + ((k + 1) % kenar.length);
    indis.push(a1, a2, b1, b1, a2, b2, a1, b1, a2, b1, b2, a2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (c) g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  g.setIndex(indis);
  g.computeBoundingSphere();
  return g;
}

/** Bölgenin çevresi: geniş alanın kaba arazisi, bölgenin içinde kalan kısmı boş. Uzak tepeler sise karışır. */
export function ufukAgi(ufuk: { N: number; boyut: number; h: Float32Array }, ic: number, renk: (y: number, egim: number, cik: [number, number, number]) => void, malzeme: THREE.Material): THREE.Mesh {
  const { N, boyut, h } = ufuk, s = boyut / 2, A = boyut / (N - 1), yari = ic / 2 - A * 0.5;
  const pos: number[] = [], col: number[] = [];
  const rgb: [number, number, number] = [0, 0, 0], cl = new THREE.Color();
  const X = (i: number) => -s + i * A, Y = (i: number, j: number) => h[j * N + i];
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const x0 = X(i), x1 = X(i + 1), z0 = X(j), z1 = X(j + 1);
    if (x1 > -yari && x0 < yari && z1 > -yari && z0 < yari) continue;
    /* bölgenin kenarına değen hücreler biraz alçalır: iç arazinin altına girer */
    const yakin = Math.max(Math.abs((x0 + x1) / 2), Math.abs((z0 + z1) / 2)) < ic / 2 + A * 2 ? 0.6 : 0;
    const y00 = Y(i, j) - yakin, y10 = Y(i + 1, j) - yakin, y01 = Y(i, j + 1) - yakin, y11 = Y(i + 1, j + 1) - yakin;
    const egim = Math.hypot(y10 - y00, y01 - y00) / A;
    for (const [ax, ay, az, bx, by, bz, cx, cy, cz] of [[x0, y00, z0, x0, y01, z1, x1, y10, z0], [x1, y10, z0, x0, y01, z1, x1, y11, z1]]) {
      renk((ay + by + cy) / 3, egim, rgb); cl.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
      pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
      for (let v = 0; v < 3; v++) col.push(cl.r, cl.g, cl.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, malzeme); m.name = "ufuk"; m.receiveShadow = false;
  return m;
}
