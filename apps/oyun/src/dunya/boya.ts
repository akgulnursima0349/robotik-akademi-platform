/* Arazinin rengi: arazi örtüsü, eğim, suya ve yola yakınlıkla. Boyalı zemin dokusu (zeminDokusu.ts) ve harita bu paleti kullanır. */
import { ORTU, konumGurultusu } from "./arazi";

export type Mevsim = "sonbahar" | "kis";
export interface BoyaGirdisi {
  sinif: number;
  /** 0 düz, 1 = 45° */
  egim: number;
  /** suya işaretli uzaklık (metre) */
  su: number;
  /** yola uzaklık (metre) */
  yol: number;
  x: number;
  z: number;
}

/** HSL → doğrusal RGB değil, sRGB (çizimde vertexColors sRGB'den çevrilir) */
function hsl(h: number, s: number, l: number, cik: [number, number, number]) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h * 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  cik[0] = f(0); cik[1] = f(8); cik[2] = f(4);
}

/** sRGB renk (0–1) döndürür. gurultu (0–1): varsayılan konuma bağlı benek; boyalı zemin yumuşak gürültü verir */
export function zeminRengi(g: BoyaGirdisi, mevsim: Mevsim, cik: [number, number, number] = [0, 0, 0], gurultu: (x: number, z: number) => number = konumGurultusu): [number, number, number] {
  const r = gurultu(g.x, g.z) * 0.5, r2 = gurultu(g.x * 0.13 + 7, g.z * 0.13 - 3);
  if (mevsim === "kis") {
    if (g.egim > 0.9) hsl(0.6, 0.06, 0.62 + r * 0.06, cik);
    else hsl(0.6, 0.18, 0.9 + r * 0.05, cik);
    return cik;
  }
  /* yol */
  if (g.yol < 1.4) { hsl(0.085, 0.3, 0.47 + r * 0.04, cik); return cik; }
  if (g.yol < 2.2) { hsl(0.1, 0.28, 0.52 + r * 0.05, cik); return cik; }
  /* nehir yatağı ve kıyı kumu */
  if (g.su < 0) { hsl(0.1, 0.22, 0.36 + r * 0.04, cik); return cik; }
  if (g.su < 1.8) { hsl(0.11, 0.3, 0.6 + r * 0.05, cik); return cik; }
  /* dik yamaç: kaya */
  if (g.egim > 0.85) { hsl(0.07, 0.16, 0.5 + r * 0.08, cik); return cik; }
  if (g.egim > 0.6 && r > 0.4) { hsl(0.08, 0.2, 0.52 + r * 0.06, cik); return cik; }
  switch (g.sinif) {
    case ORTU.agac: hsl(0.17, 0.32, 0.36 + r * 0.05, cik); break;
    case ORTU.cali: hsl(0.15, 0.3, 0.44 + r * 0.05, cik); break;
    case ORTU.sulak: hsl(0.22, 0.32, 0.4 + r * 0.05, cik); break;
    case ORTU.ciplak: hsl(0.09, 0.22, 0.6 + r * 0.06, cik); break;
    case ORTU.tarla: {
      /* tarlalar: sürülmüş toprak ve anız şeritleri (dünya koordinatına bağlı, büyük parçalar) */
      const parca = Math.floor(g.x / 34) + Math.floor(g.z / 26) * 3;
      if (((parca % 3) + 3) % 3 === 0) hsl(0.08, 0.3, 0.5 + r * 0.04, cik);
      else hsl(0.12, 0.42, 0.62 + r * 0.05, cik);
      break;
    }
    default: {
      /* bozkır ve çayır: saman sarısıyla soluk yeşil arası; kıyıya yakın daha yeşil */
      const yesil = g.su < 14 ? 1 - g.su / 14 : 0;
      hsl(0.13 + yesil * 0.07 + r2 * 0.02, 0.36 + yesil * 0.06, 0.56 - yesil * 0.08 + r * 0.05, cik);
    }
  }
  return cik;
}
