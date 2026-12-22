/* Çimen: oyuncunun çevresinde rüzgârda sallanan ot öbekleri (tek çizim çağrısı, örnekli ağ).
   - Öbekler dünyaya sabit bir ızgarada durur (konum karmadan): oyuncu yürüdükçe yalnız çemberin içindekiler çizilir,
     aynı yere dönünce aynı öbek aynı yerdedir. Çemberin kenarında küçülerek kaybolurlar, birden belirmezler.
   - Rengi altındaki boyalı zeminden alınır: çayırda soluk yeşil, tarlada saman sarısı; yolda, suda, dik yamaçta bitmez.
   - Rüzgâr köşe gölgelendiricisinde: uç sallanır, kök yerinde kalır. Gölge düşürmez (ucuz), gölge alır. */
import * as THREE from "three";
import { ORTU, type AraziVerisi } from "./arazi";
import type { Zemin } from "./zeminDokusu";

export interface CimenAyari { yaricap: number; aralik: number; boy: [number, number] }
/** grafik kalitesine göre; düşük kalitede çimen yok */
export function cimenAyari(yogunluk: number): CimenAyari | null {
  if (yogunluk < 0.6) return null;
  if (yogunluk < 0.9) return { yaricap: 16, aralik: 0.55, boy: [0.18, 0.36] };
  return { yaricap: 24, aralik: 0.45, boy: [0.18, 0.4] };
}

const OTLU = new Set<number>([ORTU.cayir, ORTU.tarla, ORTU.cali, ORTU.sulak, ORTU.agac]);

function karma(i: number, j: number, t: number): number {
  let h = (i * 374761393 + j * 668265263 + t * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** bir öbek: kökten yayılan 7 yaprak; her yaprak iki dilimli (kıvrılır). "uc" özniteliği: 0 kök, 1 uç */
function obekGeometrisi(): THREE.BufferGeometry {
  const pos: number[] = [], uc: number[] = [], idx: number[] = [];
  const YAPRAK = 7;
  for (let k = 0; k < YAPRAK; k++) {
    const aci = (k / YAPRAK) * Math.PI * 2 + karma(k, 3, 1) * 0.8, egik = 0.25 + karma(k, 5, 2) * 0.45, boy = 0.7 + karma(k, 7, 3) * 0.45;
    const dx = Math.cos(aci), dz = Math.sin(aci), en = 0.03 + karma(k, 9, 4) * 0.016;
    const kok = [dx * 0.03, dz * 0.03];
    const b = pos.length / 3;
    /* üç halka: kök (iki köşe), orta (iki köşe), uç (tek köşe) */
    const halka = [[0, 1], [0.55, 0.75], [1, 0]] as const;
    for (const [t, genis] of halka) {
      const yat = egik * t * t * boy, y = boy * t * (1 - egik * 0.35 * t);
      const cx = kok[0] + dx * yat, cz = kok[1] + dz * yat;
      if (genis > 0) {
        pos.push(cx - dz * en * genis, y, cz + dx * en * genis, cx + dz * en * genis, y, cz - dx * en * genis);
        uc.push(t, t);
      } else { pos.push(cx, y, cz); uc.push(t); }
    }
    idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uc", new THREE.Float32BufferAttribute(uc, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  /* ot ışığı zemin gibi alsın: normaller yukarı. İnce yaprağın kendi normali yana bakar; arka yüzde ters dönüp otu
     uzaktan kara noktalara çevirir */
  const n = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  return g;
}

export class Cimen {
  readonly nesne: THREE.InstancedMesh;
  private merkez = new THREE.Vector2(Infinity, Infinity);
  private zaman = { value: 0 };
  private m4 = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private olcek = new THREE.Vector3();
  private konum = new THREE.Vector3();
  private renk = new THREE.Color();
  private yukari = new THREE.Vector3(0, 1, 0);

  private ayar: CimenAyari;
  /** ayar null ise çimen gizli başlar (düşük kalite); kapasite en yüksek kaliteye göre: kalite sonradan artabilir */
  constructor(private a: AraziVerisi, private zemin: Zemin, ayar: CimenAyari | null, private engel: (x: number, z: number) => boolean) {
    const en = cimenAyari(1)!;
    this.ayar = ayar ?? en;
    const enCok = Math.ceil((Math.PI * en.yaricap ** 2) / en.aralik ** 2 * 1.15);
    const malzeme = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide });
    const zaman = this.zaman;
    malzeme.onBeforeCompile = (sh) => {
      sh.uniforms.zaman = zaman;
      sh.vertexShader = sh.vertexShader
        .replace("void main() {", "attribute float uc;\nuniform float zaman;\nvarying float vUc;\nvoid main() {\n  vUc = uc;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          {
            vec4 dk = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            vec2 w = dk.xz;
            float dalga = sin(zaman * 1.7 + w.x * 0.35 + w.y * 0.21) * 0.6 + sin(zaman * 2.9 + w.x * 0.9 - w.y * 0.7) * 0.25;
            float savrul = (0.08 + 0.05 * dalga) * uc * uc;
            transformed.x += savrul * 1.0;
            transformed.z += savrul * 0.45;
          }`);
      sh.fragmentShader = sh.fragmentShader
        .replace("void main() {", "varying float vUc;\nvoid main() {")
        .replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= mix(0.78, 1.18, vUc);")
        /* iki yüzlü malzemede arka yüzün normali ters çevrilir: ot arkadan kapkara görünür. Normal hep yukarı (zemin gibi) */
        .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n  normal = normalize(vNormal);\n  nonPerturbedNormal = normal;");
    };
    malzeme.customProgramCacheKey = () => "cimen";
    this.nesne = new THREE.InstancedMesh(obekGeometrisi(), malzeme, enCok);
    this.nesne.name = "cimen";
    this.nesne.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.nesne.setColorAt(0, new THREE.Color());
    this.nesne.count = 0;
    this.nesne.castShadow = false; this.nesne.receiveShadow = true;
    this.nesne.frustumCulled = false;
    this.nesne.visible = ayar !== null;
  }

  /** Grafik kalitesi değişti (oyun yavaşlayınca kendiliğinden de): null gizler */
  ayarla(ayar: CimenAyari | null) {
    this.nesne.visible = ayar !== null;
    if (ayar && (ayar.yaricap !== this.ayar.yaricap || ayar.aralik !== this.ayar.aralik)) { this.ayar = ayar; this.merkez.set(Infinity, Infinity); }
  }

  /** zemin pikseli: renk (sRGB 0–1) ve yol örtücülüğü */
  private piksel(x: number, z: number, cik: [number, number, number]): number {
    const Z = this.zemin, n = Z.n;
    if (!Z.renk) { cik[0] = 0.6; cik[1] = 0.58; cik[2] = 0.35; return 0; }
    const i = Math.max(0, Math.min(n - 1, Math.floor((x / Z.boyut + 0.5) * n))), j = Math.max(0, Math.min(n - 1, Math.floor((z / Z.boyut + 0.5) * n)));
    const k = (j * n + i) * 4;
    cik[0] = Z.renk[k] / 255; cik[1] = Z.renk[k + 1] / 255; cik[2] = Z.renk[k + 2] / 255;
    return Z.yol ? Z.yol[k + 3] / 255 : 0;
  }

  guncelle(oyuncu: THREE.Vector3, t: number) {
    this.zaman.value = t;
    if (!this.nesne.visible) return;
    const A = this.ayar.aralik;
    if (Math.hypot(oyuncu.x - this.merkez.x, oyuncu.z - this.merkez.y) < A * 4) return;
    this.merkez.set(oyuncu.x, oyuncu.z);
    const R = this.ayar.yaricap, a = this.a, rgb: [number, number, number] = [0, 0, 0];
    const i0 = Math.floor((oyuncu.x - R) / A), i1 = Math.ceil((oyuncu.x + R) / A), j0 = Math.floor((oyuncu.z - R) / A), j1 = Math.ceil((oyuncu.z + R) / A);
    const [bk, bu] = this.ayar.boy;
    let n = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (n >= this.nesne.instanceMatrix.count) break;
      const x = (i + karma(i, j, 1)) * A, z = (j + karma(i, j, 2)) * A;
      const d = Math.hypot(x - oyuncu.x, z - oyuncu.z);
      if (d > R || !a.icinde(x, z, 1)) continue;
      if (!OTLU.has(a.ortuSinifi(x, z)) || a.suUzakligi(x, z) < 1.2 || a.egim(x, z) > 0.8 || this.engel(x, z)) continue;
      const yol = this.piksel(x, z, rgb);
      if (yol > 0.25) continue;
      /* çemberin kenarında küçülür; bazı noktalar boş (öbekler dağınık dursun) */
      if (karma(i, j, 5) < 0.18) continue;
      const kenar = Math.min(1, (R - d) / (R * 0.25));
      const boy = (bk + (bu - bk) * karma(i, j, 3)) * kenar * (1 - yol * 2);
      if (boy < 0.04) continue;
      this.konum.set(x, a.yukseklik(x, z) - 0.02, z);
      this.q.setFromAxisAngle(this.yukari, karma(i, j, 4) * Math.PI * 2);
      this.olcek.set(boy * (0.8 + karma(i, j, 6) * 0.5), boy, boy * (0.8 + karma(i, j, 7) * 0.5));
      this.nesne.setMatrixAt(n, this.m4.compose(this.konum, this.q, this.olcek));
      /* zeminin renginden biraz daha canlı ve açık */
      this.renk.setRGB(Math.min(1, rgb[0] * 1.12), Math.min(1, rgb[1] * 1.16), rgb[2] * 0.92, THREE.SRGBColorSpace);
      this.nesne.setColorAt(n, this.renk);
      n++;
    }
    this.nesne.count = n;
    this.nesne.instanceMatrix.needsUpdate = true;
    if (this.nesne.instanceColor) this.nesne.instanceColor.needsUpdate = true;
  }
}
