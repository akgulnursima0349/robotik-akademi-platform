/* Kodla kurulan yapılar: kemerli taş köprü (üstünde yürünür), Divriği kapısından esinlenen taş portal. */
import * as THREE from "three";
import { tasDokusu, desenDokusu } from "../cekirdek/dokular";

export interface Kopru {
  nesne: THREE.Group;
  /** köprünün üstündeyse güverte yüksekliği, değilse null */
  yukseklik(x: number, z: number): number | null;
  /** köprünün ekseni boyunca konum (−L/2…L/2) ve enine uzaklık */
  yerel(x: number, z: number): { u: number; v: number };
  /** eksenin u noktasındaki boyuna birim yönü */
  yon(u: number): [number, number];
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
    nesne: g, uzunluk: L, genislik, yerel, yon: () => [ux, uz],
    yukseklik(x, z) { const { u, v } = yerel(x, z); return Math.abs(u) <= L / 2 + 0.2 && Math.abs(v) <= genislik / 2 ? profil(u) : null; }
  };
}

/** Eğri Köprü gibi çok kemerli, ekseni kırık taş köprü. Eksen OSM'den (kıyıdan kıyıya noktalar); kemerler sivri, ayaklarda selyaranlar.
    Güverte hafifçe kamburdur; kemerlerin tepesi suyun en az `kemerYuk` üstünde. */
export function egriKopruKur(eksen: [number, number][], y: (x: number, z: number) => number, su: number, kemerSayisi: number, genislik = 2.8, kemerYuk = 2.6): Kopru {
  const uz: number[] = [0];
  for (let i = 1; i < eksen.length; i++) uz.push(uz[i - 1] + Math.hypot(eksen[i][0] - eksen[i - 1][0], eksen[i][1] - eksen[i - 1][1]));
  const L = uz[uz.length - 1];
  const hBas = y(...eksen[0]), hSon = y(...eksen[eksen.length - 1]);
  const ortaEnAz = su + kemerYuk + 0.9, duz = (hBas + hSon) / 2, kambur = Math.max(0.4, ortaEnAz - duz);
  /* s: baştan uzunluk (0…L) */
  const profil = (s: number) => { const t = Math.max(0, Math.min(1, s / L)); return hBas + (hSon - hBas) * t + kambur * Math.sin(Math.PI * t) ** 0.6; };
  const tas = new THREE.MeshStandardMaterial({ map: tasDokusu("#c9b496"), roughness: 0.9 });
  tas.map!.repeat.set(3, 1);
  const g = new THREE.Group(); g.name = "egri-kopru";
  const taban = su - 2.2, acik = (L * 0.86) / kemerSayisi, bas0 = L * 0.07;
  for (let i = 1; i < eksen.length; i++) {
    const [x0, z0] = eksen[i - 1], [x1, z1] = eksen[i], l = uz[i] - uz[i - 1], s0 = uz[i - 1];
    /* bu parçanın şekli: yerel u = 0…l */
    const sh = new THREE.Shape(), N = Math.max(6, Math.ceil(l / 1.5));
    sh.moveTo(0, taban); sh.lineTo(l, taban);
    for (let k = N; k >= 0; k--) { const u = (k / N) * l; sh.lineTo(u, profil(s0 + u)); }
    sh.lineTo(0, taban);
    for (let k = 0; k < kemerSayisi; k++) {
      const a = bas0 + k * acik + acik * 0.14, b = bas0 + (k + 1) * acik - acik * 0.14;
      if (a < s0 + 0.2 || b > s0 + l - 0.2) continue;
      const ua = a - s0, ub = b - s0, w = ub - ua, um = (ua + ub) / 2;
      const tepe = Math.min(profil(a) - 0.7, su + kemerYuk), dogum = tepe - w * 0.62;
      const d = new THREE.Path();
      d.moveTo(ua, taban + 0.01); d.lineTo(ua, dogum);
      d.quadraticCurveTo(ua, dogum + w * 0.42, um, tepe);
      d.quadraticCurveTo(ub, dogum + w * 0.42, ub, dogum);
      d.lineTo(ub, taban + 0.01); d.lineTo(ua, taban + 0.01);
      sh.holes.push(d);
    }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: genislik, bevelEnabled: false, curveSegments: 10 });
    geo.translate(0, 0, -genislik / 2);
    const m = new THREE.Mesh(geo, tas); m.castShadow = m.receiveShadow = true;
    const parca = new THREE.Group(); parca.add(m);
    /* korkuluk */
    for (const yan of [-1, 1]) for (let k = 0; k < N; k++) {
      const u0 = (k / N) * l, u1 = ((k + 1) / N) * l, h0 = profil(s0 + u0), h1 = profil(s0 + u1);
      const p = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(u1 - u0, h1 - h0) + 0.04, 0.6, 0.26), tas);
      p.position.set((u0 + u1) / 2, (h0 + h1) / 2 + 0.29, yan * (genislik / 2 - 0.13)); p.rotation.z = Math.atan2(h1 - h0, u1 - u0); p.castShadow = true;
      parca.add(p);
    }
    /* selyaranlar: ayakların iki yanında üçgen prizma (akıntıyı yarar) */
    for (let k = 1; k < kemerSayisi; k++) {
      const s = bas0 + k * acik; if (s < s0 + 0.3 || s > s0 + l - 0.3) continue;
      const u = s - s0, yuk = su + 1.4 - taban;
      for (const yan of [-1, 1]) {
        const pm = new THREE.Mesh(new THREE.ConeGeometry(acik * 0.3, 0.9, 3), tas);
        pm.rotation.x = yan * Math.PI / 2; pm.position.set(u, taban + yuk * 0.5, yan * (genislik / 2 + 0.4)); pm.scale.set(1, 1, yuk / 0.9 * 0.9);
        pm.castShadow = true; parca.add(pm);
      }
    }
    parca.position.set(x0, 0, z0);
    parca.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    g.add(parca);
  }
  /* noktanın eksene göre yeri: en yakın parça */
  const yerelS = (x: number, z: number) => {
    let en = Infinity, s = 0, v = 0, yon: [number, number] = [1, 0];
    for (let i = 1; i < eksen.length; i++) {
      const [x0, z0] = eksen[i - 1], [x1, z1] = eksen[i], dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1;
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (l * l)));
      const px = x0 + dx * t, pz = z0 + dz * t, d = Math.hypot(x - px, z - pz);
      if (d < en) { en = d; s = uz[i - 1] + t * l; yon = [dx / l, dz / l]; v = (-(x - px) * dz + (z - pz) * dx) / l; }
    }
    return { s, v, yon };
  };
  return {
    nesne: g, uzunluk: L, genislik,
    yerel(x, z) { const r = yerelS(x, z); return { u: r.s - L / 2, v: r.v }; },
    yon(u) { const s = u + L / 2; for (let i = 1; i < eksen.length; i++) if (s <= uz[i] || i === eksen.length - 1) { const dx = eksen[i][0] - eksen[i - 1][0], dz = eksen[i][1] - eksen[i - 1][1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; } return [1, 0]; },
    yukseklik(x, z) { const r = yerelS(x, z); return r.s > 0.05 && r.s < L - 0.05 && Math.abs(r.v) <= genislik / 2 ? profil(r.s) : null; }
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
/** demiryolu hatları: bütün hatlar iki ağda (balast ve raylar) birleşir; çizim çağrısı hat sayısından bağımsız */
export function demiryoluKur(hatlar: [number, number][][], y: (x: number, z: number) => number, icinde: (x: number, z: number) => boolean): THREE.Group {
  const g = new THREE.Group(); g.name = "demiryolu";
  const balast: number[] = [], ray: number[] = [];
  const kutu = (dizi: number[], x0: number, z0: number, x1: number, z1: number, yari: number, y0: number, y1: number, kalin: number) => {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * yari, nz = (dx / l) * yari;
    const a = [x0 + nx, y0 + kalin, z0 + nz], b = [x0 - nx, y0 + kalin, z0 - nz], c = [x1 - nx, y1 + kalin, z1 - nz], d = [x1 + nx, y1 + kalin, z1 + nz];
    dizi.push(...a, ...b, ...c, ...a, ...c, ...d);
  };
  for (const noktalar of hatlar) for (let i = 1; i < noktalar.length; i++) {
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
