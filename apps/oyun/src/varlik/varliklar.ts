/* Model yükleme ve çoğaltma. Modeller ve lisansları: veri/lisanslar.ts */
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as IskeletAraci from "three/examples/jsm/utils/SkeletonUtils.js";

const yukleyici = new GLTFLoader();
const onbellek = new Map<string, Promise<GLTF>>();
/** Modelin baytları. Normalde .glb dosyası indirilir; gömülü derlemede (GOMULU=1) base64 JS modülünden okunur. */
async function ham(yol: string): Promise<ArrayBuffer> {
  if (import.meta.env.VITE_GOMULU === "1") {
    const m: { default: string } = await import(/* @vite-ignore */ new URL(`./modeller-js/${yol}.js`, document.baseURI).href);
    const s = atob(m.default); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b.buffer;
  }
  const y = await fetch(new URL(`./modeller/${yol}.glb`, document.baseURI));
  if (!y.ok) throw new Error(`Model indirilemedi: ${yol} (${y.status})`);
  return y.arrayBuffer();
}
export function yukle(yol: string): Promise<GLTF> {
  let p = onbellek.get(yol);
  if (!p) {
    p = ham(yol).then((b) => yukleyici.parseAsync(b, "")).then((g) => {
      /* paketler Phong'dan dönüştürülmüş: metalik değer 0,4 ortam yansıması olmadan rengi karartıyor */
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh; if (!m.isMesh) return;
        for (const x of Array.isArray(m.material) ? m.material : [m.material]) {
          const s = x as THREE.MeshStandardMaterial; if (!s.isMeshStandardMaterial) continue;
          s.metalness = 0; s.roughness = Math.max(0.7, s.roughness);
          /* kendi modellerimiz (sra/) köşeleri paylaşır: az çokgenli görünüm için yüz yüz gölgelenir */
          s.color.multiplyScalar(1.25);
          if (yol.startsWith("sra/")) s.flatShading = true;
        }
      });
      return g;
    });
    onbellek.set(yol, p);
  }
  return p;
}
/** iskeletli modelin bağımsız kopyası */
export async function kopya(yol: string): Promise<{ kok: THREE.Object3D; animasyonlar: THREE.AnimationClip[] }> {
  const g = await yukle(yol);
  const kok = IskeletAraci.clone(g.scene);
  kok.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { kok, animasyonlar: g.animations };
}
/** modeli verilen yüksekliğe ölçekle; tabanı y = 0'a otur */
export function boyaGetir(o: THREE.Object3D, yukseklik: number) {
  o.updateMatrixWorld(true);
  const k = kutu(o), boy = k.max.y - k.min.y || 1;
  o.scale.multiplyScalar(yukseklik / boy);
  o.updateMatrixWorld(true);
  o.position.y -= kutu(o).min.y;
}
/** sınır kutusu; iskeletli ağlarda kemikleri de hesaba katar (ağ kutusu boş dönebiliyor) */
function kutu(o: THREE.Object3D): THREE.Box3 {
  const k = new THREE.Box3(), v = new THREE.Vector3();
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if ((c as THREE.Bone).isBone) { c.getWorldPosition(v); k.expandByPoint(v); }
    else if (m.isMesh && !(m as THREE.SkinnedMesh).isSkinnedMesh) k.expandByObject(m);
  });
  if (k.isEmpty()) k.setFromObject(o);
  /* iskelette kafa kemiği kafanın ortasındadır: tepeye ve tabana pay */
  let iskelet = false; o.traverse((c) => { if ((c as THREE.Bone).isBone) iskelet = true; });
  if (iskelet) { const h = k.max.y - k.min.y; k.max.y += h * 0.07; }
  return k;
}

export interface Yer { x: number; y: number; z: number; aci: number; olcek: number }
/** Bir modeli çok sayıda yere çoğaltır: her ağ için bir InstancedMesh (ağaç, kaya, çimen). */
export async function cogalt(yol: string, yerler: Yer[], golge = true): Promise<THREE.Group> {
  const g = await yukle(yol);
  const grup = new THREE.Group();
  g.scene.updateMatrixWorld(true);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), yukari = new THREE.Vector3(0, 1, 0);
  g.scene.traverse((o) => {
    const ag = o as THREE.Mesh;
    if (!ag.isMesh) return;
    const yerel = ag.matrixWorld.clone();
    const im = new THREE.InstancedMesh(ag.geometry, ag.material, yerler.length);
    yerler.forEach((y, i) => {
      q.setFromAxisAngle(yukari, y.aci); s.setScalar(y.olcek); p.set(y.x, y.y, y.z);
      m.compose(p, q, s).multiply(yerel);
      im.setMatrixAt(i, m);
    });
    im.castShadow = golge; im.receiveShadow = true;
    im.computeBoundingSphere();
    grup.add(im);
  });
  return grup;
}
/** modelin ölçeksiz yüksekliği (çoğaltmada ölçek hesabı için) */
export async function hamBoy(yol: string): Promise<number> {
  const g = await yukle(yol); g.scene.updateMatrixWorld(true);
  const k = new THREE.Box3().setFromObject(g.scene);
  return k.max.y - k.min.y;
}
