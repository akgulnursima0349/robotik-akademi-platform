/* Kodla kurulan yapılar: kemerli taş köprü (üstünde yürünür), Divriği kapısından esinlenen taş portal. */
import * as THREE from "three";
import { tasDokusu, desenDokusu } from "../cekirdek/dokular";

export interface Kopru {
  nesne: THREE.Group;
  /** köprünün üstündeyse güverte yüksekliği, değilse null */
  yukseklik(x: number, z: number): number | null;
  /** köprünün ekseni boyunca konum (−L/2…L/2) ve enine uzaklık */
  yerel(x: number, z: number): { u: number; v: number };
  uzunluk: number;
  genislik: number;
}

/** İki kıyı arasında eşek sırtı taş köprü. `bas` ve `son` kıyıdaki uçlar, `su` su seviyesi. */
export function kopruKur(bas: [number, number], son: [number, number], hBas: number, hSon: number, su: number, genislik = 3.4): Kopru {
  const dx = son[0] - bas[0], dz = son[1] - bas[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  const mx = (bas[0] + son[0]) / 2, mz = (bas[1] + son[1]) / 2;
  /* güverte: iki ucu kıyıya oturur, ortası kemerin üstünden geçecek kadar yükselir */
  const ortaEnAz = su + 4.2, duz = (hBas + hSon) / 2, kambur = Math.max(0.6, ortaEnAz - duz);
  const profil = (u: number) => { const t = u / L + 0.5; return hBas + (hSon - hBas) * t + kambur * Math.sin(Math.PI * Math.max(0, Math.min(1, t))); };
  const kemer = Math.max(1, Math.round(L / 13));
  const tas = new THREE.MeshStandardMaterial({ map: tasDokusu("#c8b090"), roughness: 0.88 }); tas.map!.repeat.set(L / 9, 1);
  const s = new THREE.Shape(), N = 24, taban = su - 2.5;
  s.moveTo(-L / 2, taban);
  s.lineTo(L / 2, taban);
  for (let i = N; i >= 0; i--) { const u = -L / 2 + (i / N) * L; s.lineTo(u, profil(u)); }
  s.lineTo(-L / 2, taban);
  /* kemerler: açıklık suyun üstünde */
  const acik = (L * 0.78) / kemer;
  for (let k = 0; k < kemer; k++) {
    const cx = -L * 0.39 + acik * (k + 0.5), r = acik * 0.42, ust = Math.min(profil(cx) - 1.1, su + 0.4 + r);
    const d = new THREE.Path();
    d.moveTo(cx - r, taban + 0.01); d.lineTo(cx - r, ust - r); d.absarc(cx, ust - r, r, Math.PI, 0, true); d.lineTo(cx + r, taban + 0.01); d.lineTo(cx - r, taban + 0.01);
    s.holes.push(d);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: genislik, bevelEnabled: false, curveSegments: 18 });
  geo.translate(0, 0, -genislik / 2);
  const g = new THREE.Group();
  const govde = new THREE.Mesh(geo, tas); govde.castShadow = govde.receiveShadow = true; g.add(govde);
  /* korkuluk: güverte boyunca alçak taş duvar */
  for (const yan of [-1, 1]) for (let i = 0; i < N; i++) {
    const u0 = -L / 2 + (i / N) * L, u1 = -L / 2 + ((i + 1) / N) * L, y0 = profil(u0), y1 = profil(u1);
    const parca = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(u1 - u0, y1 - y0) + 0.05, 0.75, 0.32), tas);
    parca.position.set((u0 + u1) / 2, (y0 + y1) / 2 + 0.36, yan * (genislik / 2 - 0.16)); parca.rotation.z = Math.atan2(y1 - y0, u1 - u0);
    parca.castShadow = true; g.add(parca);
  }
  g.position.set(mx, 0, mz);
  g.rotation.y = -Math.atan2(uz, ux);
  const yerel = (x: number, z: number) => ({ u: (x - mx) * ux + (z - mz) * uz, v: -(x - mx) * uz + (z - mz) * ux });
  return {
    nesne: g, uzunluk: L, genislik, yerel,
    yukseklik(x, z) { const { u, v } = yerel(x, z); return Math.abs(u) <= L / 2 + 0.2 && Math.abs(v) <= genislik / 2 ? profil(u) : null; }
  };
}

/** Divriği kapısından esinlenen taş portal (ayrıntılı taç kapılar 3. perdede) */
export function kapiKur(): THREE.Group {
  const desen = new THREE.MeshStandardMaterial({ map: desenDokusu(), roughness: 0.8 }); desen.map!.repeat.set(2, 4);
  const tas = new THREE.MeshStandardMaterial({ map: tasDokusu("#c4a57e"), roughness: 0.85 });
  const g = new THREE.Group();
  const govde = new THREE.Mesh(new THREE.BoxGeometry(14, 16, 3), [tas, tas, tas, tas, desen, tas]); govde.position.y = 8; g.add(govde);
  const s = new THREE.Shape(); s.moveTo(-3, 0); s.lineTo(3, 0); s.lineTo(3, 7); s.absarc(0, 7, 3, 0, Math.PI, false); s.lineTo(-3, 0);
  const kapiBos = new THREE.Mesh(new THREE.ShapeGeometry(s, 16), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 })); kapiBos.position.set(0, 0, 1.52); g.add(kapiBos);
  const cerceve = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.35, 8, 24, Math.PI), tas); cerceve.position.set(0, 7, 1.6); g.add(cerceve);
  /* temel: yamaçta havada kalmasın */
  const temel = new THREE.Mesh(new THREE.BoxGeometry(15, 4, 4), tas); temel.position.y = -1.8; g.add(temel);
  g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return g;
}

/** demiryolu: balast üstünde iki ray ve traversler, arazinin üstünde */
export function demiryoluKur(noktalar: [number, number][], y: (x: number, z: number) => number, icinde: (x: number, z: number) => boolean): THREE.Group {
  const g = new THREE.Group(); g.name = "demiryolu";
  const balast: number[] = [], ray: number[] = [];
  const kutu = (dizi: number[], x0: number, z0: number, x1: number, z1: number, yari: number, y0: number, y1: number, kalin: number) => {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * yari, nz = (dx / l) * yari;
    const a = [x0 + nx, y0 + kalin, z0 + nz], b = [x0 - nx, y0 + kalin, z0 - nz], c = [x1 - nx, y1 + kalin, z1 - nz], d = [x1 + nx, y1 + kalin, z1 + nz];
    dizi.push(...a, ...b, ...c, ...a, ...c, ...d);
  };
  for (let i = 1; i < noktalar.length; i++) {
    const [x0, z0] = noktalar[i - 1], [x1, z1] = noktalar[i];
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(l / 2));
    for (let k = 0; k < n; k++) {
      const ax = x0 + ((x1 - x0) * k) / n, az = z0 + ((z1 - z0) * k) / n, bx = x0 + ((x1 - x0) * (k + 1)) / n, bz = z0 + ((z1 - z0) * (k + 1)) / n;
      if (!icinde(ax, az) || !icinde(bx, bz)) continue;
      const ya = y(ax, az), yb = y(bx, bz);
      kutu(balast, ax, az, bx, bz, 1.0, ya, yb, 0.12);
      const l2 = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l2, nz = (bx - ax) / l2;
      for (const yan of [-0.36, 0.36]) kutu(ray, ax + nx * yan, az + nz * yan, bx + nx * yan, bz + nz * yan, 0.04, ya, yb, 0.26);
    }
  }
  const geo = (d: number[]) => { const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(d, 3)); b.computeVertexNormals(); return b; };
  const m1 = new THREE.Mesh(geo(balast), new THREE.MeshStandardMaterial({ color: 0x8a8076, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
  const m2 = new THREE.Mesh(geo(ray), new THREE.MeshStandardMaterial({ color: 0x5a5550, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }));
  m1.receiveShadow = true; g.add(m1, m2);
  return g;
}
