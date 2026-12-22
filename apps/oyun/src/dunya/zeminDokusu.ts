/* Boyalı zemin: arazinin rengi üçgen başına değil, bölgenin tamamını kaplayan bir dokuya boyanır.
   - Renk paleti boya.ts'ten (zeminRengi): örtü, eğim, suya uzaklık. Gürültü yumuşak (kumlu benek değil, geniş lekeler).
   - Yollar çizgi olarak çizilir: kenarları üçgenlere göre testere dişi olmaz, düzgün ve yumuşaktır.
   - Yakından bakınca zemin düz boya kalmasın diye iki ölçekte tekrarlanan ayrıntı dokusu rengi hafifçe kırar
     (çimen ve toprak tanesi); iki ölçek üst üste bindiği için tekrar göze batmaz. */
import * as THREE from "three";
import type { AraziVerisi } from "./arazi";
import { zeminRengi, type Mevsim } from "./boya";

/** tamsayı ızgarada karma değer (0–1) */
function karma(i: number, j: number): number {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const yumusat = (t: number) => t * t * (3 - 2 * t);
/** değer gürültüsü: ızgara köşelerindeki karma değerlerin yumuşak ara değeri (0–1); `tekrar` verilirse o kadar hücrede döner */
function degerGurultusu(x: number, z: number, tekrar = 0): number {
  const i = Math.floor(x), j = Math.floor(z), tx = yumusat(x - i), tz = yumusat(z - j);
  const k = (a: number, b: number) => (tekrar ? karma(((a % tekrar) + tekrar) % tekrar, ((b % tekrar) + tekrar) % tekrar) : karma(a, b));
  const a = k(i, j), b = k(i + 1, j), c = k(i, j + 1), d = k(i + 1, j + 1);
  return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
}
/** zemin lekeleri için yumuşak gürültü: 6 m ve 23 m ölçekli iki kat (0–1) */
export function yumusakGurultu(x: number, z: number): number {
  return degerGurultusu(x / 6, z / 6) * 0.55 + degerGurultusu(x / 23 + 31.7, z / 23 - 11.3) * 0.45;
}

export interface ZeminYolu { noktalar: [number, number][]; yari: number }

/** Zemin dokusu ve pikselleri: çimen rengini altındaki zeminden alır, yolda çimen bitmez */
export interface Zemin {
  doku: THREE.Texture;
  /** kenardaki piksel sayısı ve bölge boyu */
  n: number; boyut: number;
  /** RGBA, yollar dahil (null: tarayıcı dışı) */
  renk: Uint8ClampedArray | null;
  /** yol katmanının örtücülüğü (RGBA'nın A'sı) */
  yol: Uint8ClampedArray | null;
}

/** Bölgenin zemin dokusu. cozunurluk: kenardaki piksel sayısı (480 m'lik bölgede 1024 ≈ 47 cm/piksel) */
export function zeminDokusu(a: AraziVerisi, mevsim: Mevsim, yollar: ZeminYolu[], cozunurluk: number): Zemin {
  /* tarayıcı dışında (birim testleri) tuval yok: düz doku */
  if (typeof document === "undefined") return { doku: new THREE.DataTexture(new Uint8Array([180, 160, 110, 255]), 1, 1), n: 1, boyut: a.boyut, renk: null, yol: null };
  const n = cozunurluk, s = a.boyut / 2, olcek = n / a.boyut;
  const cv = document.createElement("canvas"); cv.width = cv.height = n;
  const c = cv.getContext("2d")!;
  const im = c.createImageData(n, n), rgb: [number, number, number] = [0, 0, 0], top: [number, number, number] = [0, 0, 0];
  /* örtü haritası uydudan (10 m'lik kareler): sınırları kıvrılsın ve yumuşasın diye örnek noktası gürültüyle kaydırılır,
     sınıfı farklı komşu noktaların renkleri karışır */
  const YAKIN: [number, number][] = [[0, 0], [2.2, 0.6], [-0.6, 2.2], [-2.2, -0.6], [0.6, -2.2]];
  const sinifler = new Uint8Array(YAKIN.length);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -s + ((i + 0.5) / n) * a.boyut, z = -s + ((j + 0.5) / n) * a.boyut;
    const wx = x + (degerGurultusu(x / 9, z / 9) - 0.5) * 7, wz = z + (degerGurultusu(x / 9 + 17.3, z / 9 - 5.1) - 0.5) * 7;
    let ayni = true;
    for (let q = 0; q < YAKIN.length; q++) { sinifler[q] = a.ortuSinifi(wx + YAKIN[q][0], wz + YAKIN[q][1]); if (sinifler[q] !== sinifler[0]) ayni = false; }
    const egim = a.egim(x, z), su = a.suUzakligi(x, z);
    if (ayni) zeminRengi({ sinif: sinifler[0], egim, su, yol: 99, x, z }, mevsim, rgb, yumusakGurultu);
    else {
      top[0] = top[1] = top[2] = 0;
      for (let q = 0; q < YAKIN.length; q++) {
        zeminRengi({ sinif: sinifler[q], egim, su, yol: 99, x, z }, mevsim, rgb, yumusakGurultu);
        top[0] += rgb[0]; top[1] += rgb[1]; top[2] += rgb[2];
      }
      rgb[0] = top[0] / YAKIN.length; rgb[1] = top[1] / YAKIN.length; rgb[2] = top[2] / YAKIN.length;
    }
    const k = (j * n + i) * 4;
    im.data[k] = rgb[0] * 255; im.data[k + 1] = rgb[1] * 255; im.data[k + 2] = rgb[2] * 255; im.data[k + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  /* yollar: kenar (omuz) ve orta; çizgiler yumuşak kenarlı */
  let yolPiksel: Uint8ClampedArray | null = null;
  if (yollar.length && mevsim !== "kis") {
    const yolKatmani = document.createElement("canvas"); yolKatmani.width = yolKatmani.height = n;
    const y = yolKatmani.getContext("2d")!;
    y.lineCap = "round"; y.lineJoin = "round";
    const ciz = (renk: string, en: (yari: number) => number) => {
      y.strokeStyle = renk;
      for (const yol of yollar) {
        y.lineWidth = Math.max(1, en(yol.yari) * olcek);
        y.beginPath();
        yol.noktalar.forEach(([px, pz], i) => { const X = (px + s) * olcek, Z = (pz + s) * olcek; if (i) y.lineTo(X, Z); else y.moveTo(X, Z); });
        y.stroke();
      }
    };
    const hslStr = (h: number, sat: number, l: number) => `hsl(${h * 360}, ${sat * 100}%, ${l * 100}%)`;
    ciz(hslStr(0.1, 0.28, 0.54), (yari) => 2 * (yari + 0.8));
    ciz(hslStr(0.085, 0.3, 0.47), (yari) => 2 * yari);
    /* tekerlek izleri: ortanın iki yanında biraz koyu */
    ciz(hslStr(0.08, 0.28, 0.42), (yari) => Math.min(0.5, yari * 0.25));
    c.save(); c.filter = `blur(${Math.max(0.5, olcek * 0.35).toFixed(2)}px)`; c.globalAlpha = 0.92; c.drawImage(yolKatmani, 0, 0); c.restore();
    yolPiksel = y.getImageData(0, 0, n, n).data;
  }
  const renk = c.getImageData(0, 0, n, n).data;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return { doku: t, n, boyut: a.boyut, renk, yol: yolPiksel };
}

/** Tekrarlanan ayrıntı dokusu (gri, ortalama 0,5): ince çimen ve toprak tanesi */
export function detayDokusu(): THREE.DataTexture {
  const n = 256, d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    /* dönen gürültü: 32 ve 8 hücrelik katlar, üstüne ince tane */
    const g = degerGurultusu(i / 8, j / 8, 32) * 0.45 + degerGurultusu(i / 2, j / 2, 128) * 0.35 + karma(i * 7 + 3, j * 13 + 5) * 0.2;
    const v = Math.round(Math.max(0, Math.min(1, g)) * 255), k = (j * n + i) * 4;
    d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/** Boyalı zeminin malzemesi: renk dokusu ve iki ölçekte ayrıntı. boyut: dokunun kapladığı kenar (m) */
export function zeminMalzemesi(doku: THREE.Texture, detay: THREE.Texture, boyut: number): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ map: doku, roughness: 0.95 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.detayDoku = { value: detay };
    sh.uniforms.detayOlcek = { value: boyut };
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform sampler2D detayDoku;\nuniform float detayOlcek;\nvoid main() {")
      .replace("#include <map_fragment>", `#include <map_fragment>
        {
          vec2 dunya = vMapUv * detayOlcek;
          float d1 = texture2D(detayDoku, dunya / 1.6).r, d2 = texture2D(detayDoku, dunya / 9.0 + vec2(0.37, 0.71)).r;
          diffuseColor.rgb *= 0.78 + 0.44 * (d1 * 0.55 + d2 * 0.45);
        }`);
  };
  m.customProgramCacheKey = () => "boyali-zemin";
  return m;
}
