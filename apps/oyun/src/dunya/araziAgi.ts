/* Arazinin ağı: parça parça, uzaklığa göre ayrıntısı azalır (LOD). Üçgen başına renk, düz gölgeleme (az çokgenli görünüm).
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

export function araziAgi(a: AraziVerisi, renk: Renk, ayar: AgAyari, malzeme: THREE.Material): THREE.Group {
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

function parcaGeometrisi(a: AraziVerisi, i0: number, j0: number, i1: number, j1: number, adim: number, renk: Renk): THREE.BufferGeometry {
  const s = a.boyut / 2, h = a.h, N = a.N, A = a.adim;
  const xs: number[] = [], zs: number[] = [];
  for (let i = i0; i < i1; i += adim) xs.push(i); xs.push(i1);
  for (let j = j0; j < j1; j += adim) zs.push(j); zs.push(j1);
  const nx = xs.length - 1, nz = zs.length - 1;
  const etek = 2 * (nx + nz);
  const p = new Float32Array((nx * nz * 2 + etek * 2) * 9), c = new Float32Array(p.length);
  let k = 0;
  const rgb: [number, number, number] = [0, 0, 0], renkli = new THREE.Color();
  const ucgen = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, egim: number) => {
    renk((ax + bx + cx) / 3, (az + bz + cz) / 3, egim, rgb);
    renkli.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
    p.set([ax, ay, az, bx, by, bz, cx, cy, cz], k);
    for (let v = 0; v < 3; v++) { c[k + v * 3] = renkli.r; c[k + v * 3 + 1] = renkli.g; c[k + v * 3 + 2] = renkli.b; }
    k += 9;
  };
  const X = (i: number) => -s + i * A, Z = (j: number) => -s + j * A, Y = (i: number, j: number) => h[j * N + i];
  for (let b = 0; b < nz; b++) for (let q = 0; q < nx; q++) {
    const ia = xs[q], ib = xs[q + 1], ja = zs[b], jb = zs[b + 1];
    const x0 = X(ia), x1 = X(ib), z0 = Z(ja), z1 = Z(jb);
    const y00 = Y(ia, ja), y10 = Y(ib, ja), y01 = Y(ia, jb), y11 = Y(ib, jb);
    const w = x1 - x0, egim1 = Math.hypot(y10 - y00, y01 - y00) / w, egim2 = Math.hypot(y11 - y01, y11 - y10) / w;
    /* köşegen yönü dama gibi değişir: ızgara çizgisi göze batmaz */
    if ((q + b) % 2 === 0) {
      ucgen(x0, y00, z0, x0, y01, z1, x1, y10, z0, egim1);
      ucgen(x1, y10, z0, x0, y01, z1, x1, y11, z1, egim2);
    } else {
      ucgen(x0, y00, z0, x0, y01, z1, x1, y11, z1, egim1);
      ucgen(x0, y00, z0, x1, y11, z1, x1, y10, z0, egim2);
    }
  }
  /* etek: kenar boyunca 3 m aşağı */
  const SARK = 3;
  const kenar = (ia: number, ja: number, ib: number, jb: number) => {
    const xa = X(ia), za = Z(ja), xb = X(ib), zb = Z(jb), ya = Y(ia, ja), yb = Y(ib, jb);
    ucgen(xa, ya, za, xb, yb - SARK, zb, xb, yb, zb, 0);
    ucgen(xa, ya, za, xa, ya - SARK, za, xb, yb - SARK, zb, 0);
  };
  for (let q = 0; q < nx; q++) { kenar(xs[q + 1], zs[0], xs[q], zs[0]); kenar(xs[q], zs[nz], xs[q + 1], zs[nz]); }
  for (let b = 0; b < nz; b++) { kenar(xs[0], zs[b], xs[0], zs[b + 1]); kenar(xs[nx], zs[b + 1], xs[nx], zs[b]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p.subarray(0, k), 3));
  g.setAttribute("color", new THREE.BufferAttribute(c.subarray(0, k), 3));
  g.computeVertexNormals();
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
