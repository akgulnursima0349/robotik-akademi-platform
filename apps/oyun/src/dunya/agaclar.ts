/* Kodla üretilen Sivas ağaçları: kavak, söğüt, kamış. Az çokgenli, köşe renkli; çok sayıda kopya tek çizimde (InstancedMesh). */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rastgele } from "./arazi";
import type { BitkiYeri } from "./bitki";
import type { Mevsim } from "./boya";

export const KODLA_AGACLAR = ["kavak", "sogut", "kamis", "ardic", "cali", "ot"] as const;
export type KodlaAgac = (typeof KODLA_AGACLAR)[number];

function boya(g: THREE.BufferGeometry, renk: THREE.ColorRepresentation, sapma: number, tohum: number): THREE.BufferGeometry {
  const n = g.toNonIndexed(); const p = n.attributes.position, c = new Float32Array(p.count * 3), r = rastgele(tohum), cl = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    cl.set(renk).offsetHSL((r() - 0.5) * sapma * 0.3, 0, (r() - 0.5) * sapma);
    for (let k = 0; k < 3; k++) { c[(i + k) * 3] = cl.r; c[(i + k) * 3 + 1] = cl.g; c[(i + k) * 3 + 2] = cl.b; }
  }
  n.setAttribute("color", new THREE.BufferAttribute(c, 3));
  n.deleteAttribute("uv");
  return n;
}
function kabart(g: THREE.BufferGeometry, miktar: number, tohum: number) {
  /* aynı konumdaki köşeler birlikte oynasın (çatlak olmasın) */
  const p = g.attributes.position, r = rastgele(tohum), harita = new Map<string, [number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    const a = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let d = harita.get(a); if (!d) { d = [(r() - 0.5) * miktar, (r() - 0.5) * miktar, (r() - 0.5) * miktar]; harita.set(a, d); }
    p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]);
  }
}
/** boyu 1 olan ağaç geometrisi (köşe renkli) */
export function agacGeometrisi(tur: KodlaAgac, mevsim: Mevsim): THREE.BufferGeometry {
  const parcalar: THREE.BufferGeometry[] = [];
  const kis = mevsim === "kis";
  if (tur === "kavak") {
    /* karakavak: ince uzun, sonbaharda altın sarısı */
    const govde = new THREE.CylinderGeometry(0.018, 0.032, 0.32, 5); govde.translate(0, 0.16, 0);
    parcalar.push(boya(govde, 0x6b5a46, 0.1, 1));
    const tac = new THREE.IcosahedronGeometry(0.5, 1); tac.scale(0.2, 0.86, 0.2); tac.translate(0, 0.56, 0); kabart(tac, 0.035, 2);
    parcalar.push(boya(tac, kis ? 0x8a7a68 : 0xd9a636, 0.18, 3));
  } else if (tur === "sogut") {
    /* söğüt: kalın gövde, geniş sarkık taç */
    const govde = new THREE.CylinderGeometry(0.05, 0.08, 0.42, 6); govde.translate(0, 0.21, 0); govde.rotateZ(0.08);
    parcalar.push(boya(govde, 0x5e4f3c, 0.1, 4));
    const r = rastgele(5);
    for (let i = 0; i < 5; i++) {
      const t = new THREE.IcosahedronGeometry(0.22, 1); const a = (i / 5) * Math.PI * 2;
      t.scale(1.05, 1, 1.05); t.translate(Math.cos(a) * 0.2, 0.62 + r() * 0.12, Math.sin(a) * 0.2); kabart(t, 0.06, 6 + i);
      parcalar.push(boya(t, kis ? 0x7d7468 : 0xc2bd58, 0.2, 10 + i));
    }
    const ust = new THREE.IcosahedronGeometry(0.3, 1); ust.scale(1, 0.8, 1); ust.translate(0, 0.78, 0); kabart(ust, 0.05, 20);
    parcalar.push(boya(ust, kis ? 0x857b6e : 0xcfc25c, 0.2, 21));
  } else if (tur === "ardic") {
    /* ardıç: bozkır yamaçlarında koyu yeşil, alçak */
    const govde = new THREE.CylinderGeometry(0.04, 0.06, 0.25, 5); govde.translate(0, 0.12, 0);
    parcalar.push(boya(govde, 0x5b4a38, 0.1, 30));
    const tac = new THREE.ConeGeometry(0.34, 0.9, 7); tac.translate(0, 0.55, 0); kabart(tac, 0.06, 31);
    parcalar.push(boya(tac, 0x3f5a3a, 0.16, 32));
  } else if (tur === "cali") {
    /* bozkır çalısı: alçak, sonbaharda zeytin ve kızıl kahve */
    const r = rastgele(70);
    for (let i = 0; i < 4; i++) {
      const t = new THREE.IcosahedronGeometry(0.34, 0); const a = (i / 4) * Math.PI * 2 + r();
      t.scale(1.2, 0.75, 1.2); t.translate(Math.cos(a) * 0.22 * (i ? 1 : 0), 0.28 + r() * 0.1, Math.sin(a) * 0.22 * (i ? 1 : 0)); kabart(t, 0.08, 71 + i);
      parcalar.push(boya(t, kis ? 0x8d8479 : i % 2 ? 0x8a7a3e : 0x9a6a3e, 0.2, 80 + i));
    }
  } else if (tur === "ot") {
    /* kuru ot öbeği: saman sarısı ince yapraklar */
    const r = rastgele(90);
    for (let i = 0; i < 7; i++) {
      const s = new THREE.ConeGeometry(0.04, 0.9 + r() * 0.3, 3); const a = r() * Math.PI * 2, d = r() * 0.12;
      s.translate(0, 0.45, 0); s.rotateX((r() - 0.5) * 0.7); s.rotateZ((r() - 0.5) * 0.7); s.translate(Math.cos(a) * d, 0, Math.sin(a) * d);
      parcalar.push(boya(s, kis ? 0xcfc6b4 : i % 3 ? 0xd2b46a : 0xb9a05a, 0.15, 91 + i));
    }
  } else {
    /* kamış öbeği */
    const r = rastgele(40);
    for (let i = 0; i < 9; i++) {
      const s = new THREE.ConeGeometry(0.03, 0.8 + r() * 0.2, 4); const a = r() * Math.PI * 2, d = r() * 0.22;
      s.translate(Math.cos(a) * d, 0.42, Math.sin(a) * d); s.rotateX((r() - 0.5) * 0.25); s.rotateZ((r() - 0.5) * 0.25);
      parcalar.push(boya(s, kis ? 0xb9ad94 : 0xb59a5a, 0.2, 41 + i));
      const tepe = new THREE.SphereGeometry(0.035, 4, 3); tepe.scale(1, 2.2, 1); tepe.translate(Math.cos(a) * d, 0.86, Math.sin(a) * d);
      parcalar.push(boya(tepe, 0x7a5a3a, 0.1, 60 + i));
    }
  }
  const g = mergeGeometries(parcalar)!;
  g.computeVertexNormals();
  return g;
}

/** yerlere çoğaltılmış ağaçlar; `ton` her ağacın rengini biraz değiştirir */
export function agacCogalt(tur: KodlaAgac, yerler: BitkiYeri[], mevsim: Mevsim, golge: boolean): THREE.InstancedMesh {
  const g = agacGeometrisi(tur, mevsim);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true });
  const im = new THREE.InstancedMesh(g, m, yerler.length);
  const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), y = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  yerler.forEach((t, i) => {
    q.setFromAxisAngle(y, t.aci); s.set(t.boy * (0.9 + t.ton * 0.2), t.boy, t.boy * (0.9 + t.ton * 0.2)); p.set(t.x, t.y - 0.05, t.z);
    im.setMatrixAt(i, mat.compose(p, q, s));
    /* sonbaharda kimi ağaç daha yeşil, kimi daha turuncu */
    const d = t.ton - 0.5; c.setRGB(1 + d * 0.12, 1 - Math.abs(d) * 0.08, 1 - d * 0.2);
    im.setColorAt(i, c);
  });
  im.castShadow = golge && tur !== "kamis" && tur !== "ot"; im.receiveShadow = true;
  im.computeBoundingSphere();
  im.name = tur;
  return im;
}
