/* Arazi verisi: yükseklik ızgarası, arazi örtüsü ve suya uzaklık. Çizimden bağımsızdır (birim testlerinde de çalışır).
   Koordinatlar oyun metresi: merkez (0, 0), +x doğu, +z güney. */

/** ESA WorldCover sınıfları */
export const ORTU = { agac: 10, cali: 20, cayir: 30, tarla: 40, yapi: 50, ciplak: 60, kar: 70, su: 80, sulak: 90 } as const;

/** bolge.json'un oyunda kullanılan alanları (araclar/arazi/hazirla.mjs üretir) */
export interface BolgeDosyasi {
  ad: string;
  merkez: [number, number];
  oyunBoyut: number;
  olcek: number;
  dikeyAbartma: number;
  cozunurluk: number;
  ortuCozunurluk: number;
  hMin: number;
  hMax: number;
  ufuk?: { hMin: number; hMax: number; kat: number; cozunurluk: number };
  cizgiler: Record<string, { ad: string | null; noktalar: [number, number][] }[]>;
  suAlanlari: [number, number][][];
}

/** RGBA piksel dizisi (tarayıcıda getImageData, testte pngjs) */
export interface Pikseller { genislik: number; yukseklik: number; veri: Uint8Array | Uint8ClampedArray }

export class AraziVerisi {
  /** ızgara nokta sayısı (bir kenar) */
  readonly N: number;
  /** bölgenin kenar uzunluğu (oyun metresi) */
  readonly boyut: number;
  /** oyun metresi; en alçak nokta 0 */
  readonly h: Float32Array;
  /** suya işaretli uzaklık (oyun metresi, içeride eksi); veri yoksa +∞ */
  readonly su: Float32Array;
  readonly ortuN: number;
  readonly ortu: Uint8Array;
  /** ızgara aralığı */
  readonly adim: number;

  constructor(N: number, boyut: number, h: Float32Array, su: Float32Array, ortuN: number, ortu: Uint8Array) {
    this.N = N; this.boyut = boyut; this.h = h; this.su = su; this.ortuN = ortuN; this.ortu = ortu;
    this.adim = boyut / (N - 1);
  }

  /** bolge.json ve iki görüntüden arazi */
  static coz(b: BolgeDosyasi, yuk: Pikseller, ort: Pikseller): AraziVerisi {
    const N = b.cozunurluk;
    if (yuk.genislik !== N || yuk.yukseklik !== N) throw new Error(`yükseklik haritası ${N}×${N} olmalı`);
    /* gerçek metre → oyun metresi; düşey ölçek abartılır */
    const carpan = ((b.hMax - b.hMin) / 65535) * b.olcek * b.dikeyAbartma;
    const h = new Float32Array(N * N), su = new Float32Array(N * N);
    for (let k = 0; k < N * N; k++) {
      const r = yuk.veri[k * 4], g = yuk.veri[k * 4 + 1], m = yuk.veri[k * 4 + 2];
      h[k] = (r * 256 + g) * carpan;
      su[k] = m === 255 ? Infinity : (m - 128) / 10;
    }
    const M = b.ortuCozunurluk, ortu = new Uint8Array(M * M);
    for (let k = 0; k < M * M; k++) ortu[k] = ort.veri[k * 4];
    return new AraziVerisi(N, b.oyunBoyut, h, su, M, ortu);
  }

  /** bir yükseklik işlevinden arazi (kodla tanımlanan bölgeler, testler) */
  static islevden(boyut: number, N: number, f: (x: number, z: number) => number, ortu: (x: number, z: number) => number = () => ORTU.cayir): AraziVerisi {
    const h = new Float32Array(N * N), su = new Float32Array(N * N).fill(Infinity), o = new Uint8Array(N * N);
    const a = boyut / (N - 1);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -boyut / 2 + i * a, z = -boyut / 2 + j * a;
      h[j * N + i] = f(x, z); o[j * N + i] = ortu(x, z);
    }
    return new AraziVerisi(N, boyut, h, su, N, o);
  }

  /** dünya → ızgara (kesirli) */
  private izgara(x: number, z: number): [number, number] {
    const f = this.N - 1;
    return [Math.max(0, Math.min(f, (x / this.boyut + 0.5) * f)), Math.max(0, Math.min(f, (z / this.boyut + 0.5) * f))];
  }
  private ornekle(d: Float32Array, x: number, z: number): number {
    const [gx, gz] = this.izgara(x, z), N = this.N;
    const i = Math.min(N - 2, Math.floor(gx)), j = Math.min(N - 2, Math.floor(gz)), tx = gx - i, tz = gz - j;
    const a = d[j * N + i], b = d[j * N + i + 1], c = d[(j + 1) * N + i], e = d[(j + 1) * N + i + 1];
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + e * tx) * tz;
  }
  /** zemin yüksekliği (çift doğrusal) */
  yukseklik(x: number, z: number): number { return this.ornekle(this.h, x, z); }
  /** suya işaretli uzaklık */
  suUzakligi(x: number, z: number): number {
    const [gx, gz] = this.izgara(x, z), N = this.N, i = Math.round(gx), j = Math.round(gz);
    const v = this.su[j * N + i];
    return Number.isFinite(v) ? this.ornekle(this.su, x, z) : v;
  }
  /** eğim: yüksekliğin yatay değişimi (0 düz, 1 = 45°) */
  egim(x: number, z: number): number {
    const d = this.adim;
    const gx = (this.yukseklik(x + d, z) - this.yukseklik(x - d, z)) / (2 * d), gz = (this.yukseklik(x, z + d) - this.yukseklik(x, z - d)) / (2 * d);
    return Math.hypot(gx, gz);
  }
  /** arazi örtüsü sınıfı (en yakın hücre) */
  ortuSinifi(x: number, z: number): number {
    const M = this.ortuN;
    const i = Math.max(0, Math.min(M - 1, Math.floor((x / this.boyut + 0.5) * M))), j = Math.max(0, Math.min(M - 1, Math.floor((z / this.boyut + 0.5) * M)));
    return this.ortu[j * M + i];
  }
  /** içeride mi (kenardan pay bırakarak) */
  icinde(x: number, z: number, pay = 0): boolean { const s = this.boyut / 2 - pay; return Math.abs(x) <= s && Math.abs(z) <= s; }

  /* ---------- yerleşim düzenlemeleri: ızgaraya işlenir, çizim ve yürüme aynı yüksekliği görür ---------- */
  /** her ızgara noktasına bir değişiklik uygula */
  duzenle(f: (x: number, z: number, h: number, k: number) => number) {
    const N = this.N, a = this.adim, s = this.boyut / 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; this.h[k] = f(-s + i * a, -s + j * a, this.h[k], k); }
  }
  /** daire içinde düzleştir: merkezde hedef yükseklik, kenara doğru yumuşak geçiş */
  duzlestir(cx: number, cz: number, r: number, gecis = r * 0.6, hedef = this.yukseklik(cx, cz)) {
    this.duzenle((x, z, h) => {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= r + gecis) return h;
      const t = d <= r ? 1 : 1 - yumusak((d - r) / gecis);
      return h + (hedef - h) * t;
    });
  }
  /** bir yol boyunca düzleştir: yolun enine eğimi kalkar, boyuna eğim kalır */
  yolDuzlestir(yol: [number, number][], yari: number, gecis = 3) {
    const uzun = yolUzunluklari(yol);
    const merkezH = (s: number) => this.yukseklik(...yolNoktasi(yol, uzun, s));
    /* yolun boyuna profili: komşu noktaların ortalaması (tümsekler yumuşar) */
    const toplam = uzun[uzun.length - 1], adimS = 2, profil: number[] = [];
    for (let s = 0; s <= toplam; s += adimS) profil.push(merkezH(s));
    const duz = profil.map((_, i) => { let t = 0, n = 0; for (let k = -4; k <= 4; k++) { const v = profil[i + k]; if (v !== undefined) { t += v; n++; } } return t / n; });
    this.duzenle((x, z, h) => {
      const { d, s } = yolaUzaklik(yol, uzun, x, z);
      if (d >= yari + gecis) return h;
      const hedef = duz[Math.min(duz.length - 1, Math.round(s / adimS))];
      const t = d <= yari ? 1 : 1 - yumusak((d - yari) / gecis);
      return h + (hedef - h) * t;
    });
  }
  /** nehir yatağı: su içinde zemin, su yüzünün altına iner; kıyı yumuşar */
  yatakOy(seviye: (x: number, z: number) => number, derinlik = 1.4, kiyi = 4) {
    this.duzenle((x, z, h, k) => {
      const d = this.su[k];
      if (!Number.isFinite(d) || d > kiyi) return h;
      const s = seviye(x, z);
      if (d <= 0) return s - Math.min(derinlik, 0.25 + -d * 0.35);
      /* kıyı: su seviyesinin biraz üstüne doğru yumuşak geçiş */
      const t = yumusak(d / kiyi);
      return Math.min(h, s + 0.25 + (h - s - 0.25) * t);
    });
  }
}

export function yumusak(t: number) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

/* ---------- çizgi yardımcıları ---------- */
export function yolUzunluklari(yol: [number, number][]): number[] {
  const u = [0];
  for (let i = 1; i < yol.length; i++) u.push(u[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
  return u;
}
export function yolNoktasi(yol: [number, number][], uzun: number[], s: number): [number, number] {
  s = Math.max(0, Math.min(uzun[uzun.length - 1], s));
  let i = 1; while (i < uzun.length - 1 && uzun[i] < s) i++;
  const t = (s - uzun[i - 1]) / (uzun[i] - uzun[i - 1] || 1);
  return [yol[i - 1][0] + (yol[i][0] - yol[i - 1][0]) * t, yol[i - 1][1] + (yol[i][1] - yol[i - 1][1]) * t];
}
/** noktanın yola uzaklığı ve yol üzerindeki konumu (baştan uzunluk) */
export function yolaUzaklik(yol: [number, number][], uzun: number[], x: number, z: number): { d: number; s: number } {
  let en = Infinity, s = 0;
  for (let i = 1; i < yol.length; i++) {
    const [x1, z1] = yol[i - 1], [x2, z2] = yol[i], dx = x2 - x1, dz = z2 - z1;
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1)));
    const d = Math.hypot(x - x1 - t * dx, z - z1 - t * dz);
    if (d < en) { en = d; s = uzun[i - 1] + t * (uzun[i] - uzun[i - 1]); }
  }
  return { d: en, s };
}
/** tohumlu sözde rastgele sayı üreteci (aynı tohum → aynı dizi) */
export function rastgele(tohum: number): () => number {
  let t = tohum >>> 0 || 1;
  return () => { t ^= t << 13; t >>>= 0; t ^= t >>> 17; t ^= t << 5; t >>>= 0; return t / 4294967296; };
}
/** konuma bağlı sabit gürültü (0–1) */
export function konumGurultusu(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}
