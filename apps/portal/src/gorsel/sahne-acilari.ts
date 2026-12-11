/* 3D sahne anlarının kamera açıları: ders sayfasındaki sahne kartı ve sol taraftaki çalışma masası aynı tabloyu kullanır.
   Robot +x yönüne bakar; SiroLine, mBot ve mBot2 merkezde, Kenshin ve RizBot x = 0,09'da durur. */
import type { SahneAni } from "@sra/mufredat";

type Aci = [[number, number, number], [number, number, number]];

/** kamera açıları: [kamera konumu, bakılan nokta] robotun merkezine göre (metre; robot +x yönüne bakar) */
const ACILAR: Record<SahneAni["aci"], Aci> = {
  onden: [[0.34, 0.15, 0.17], [0.1, 0.02, 0]],
  yandan: [[0.09, 0.14, 0.46], [0.09, 0.03, 0]],
  ustten: [[0.1, 0.52, 0.02], [0.09, 0, 0]],
  alttan: [[0.2, 0.3, 0.26], [0.1, 0.04, 0]],
  yakin: [[0.3, 0.09, 0.12], [0.15, 0.01, 0]]
};

/** Kenshin küçük (10 cm) ama bayrakları uzun: kamera biraz daha uzakta ve yukarıda */
const KENSHIN_ACILARI: Partial<typeof ACILAR> = {
  onden: [[0.36, 0.24, 0.26], [0.09, 0.03, 0]],
  yakin: [[0.28, 0.16, 0.18], [0.1, 0.03, 0]],
  yandan: [[0.12, 0.16, 0.4], [0.09, 0.03, 0]]
};

/** RizBot labirent hücresinde: duvarlar kadraja girsin diye biraz uzaktan ve yukarıdan */
const RIZBOT_ACILARI: Partial<typeof ACILAR> = {
  onden: [[0.33, 0.2, 0.22], [0.08, 0.03, 0]],
  ustten: [[0.07, 0.36, 0.12], [0.07, 0, 0]],
  yandan: [[0.1, 0.12, 0.34], [0.09, 0.03, 0]],
  yakin: [[0.24, 0.14, 0.12], [0.12, 0.04, 0]]
};

/** mBot büyük (17 cm) ve yüksek: kamera daha uzakta; robotun ortası x ≈ 0,03 */
const MBOT_ACILARI: Partial<typeof ACILAR> = {
  onden: [[0.36, 0.2, -0.24], [0.04, 0.04, 0]],
  yandan: [[0.04, 0.22, 0.46], [0.03, 0.03, 0]],
  ustten: [[0.06, 0.48, 0.1], [0.04, 0, 0]],
  alttan: [[0.28, 0.3, 0.24], [0.06, 0.06, 0]],
  yakin: [[0.2, 0.17, -0.1], [0.05, 0.05, 0]]
};

/** mBot2 (18 cm, CyberPi üstte): kamera mBot'tan biraz daha uzakta */
const MBOT2_ACILARI: Partial<typeof ACILAR> = {
  onden: [[0.38, 0.22, -0.26], [0.04, 0.045, 0]],
  /* yandan: arkadan çapraz ve alçaktan, motorlar iki yan duvarın arasından görünsün */
  yandan: [[-0.26, 0.14, 0.2], [0.0, 0.035, 0]],
  ustten: [[0.06, 0.5, 0.1], [0.04, 0, 0]],
  alttan: [[0.24, 0.22, 0.17], [0.08, 0.06, 0]],
  yakin: [[0.2, 0.2, -0.08], [0.03, 0.06, 0]]
};

/** robotun ve açının kamerası: [kamera konumu, bakılan nokta] */
export function aciBul(robot: SahneAni["robot"], aci: SahneAni["aci"]): Aci {
  const tablo = robot === "Kenshin" ? KENSHIN_ACILARI : robot === "RizBot" ? RIZBOT_ACILARI : robot === "mBot" ? MBOT_ACILARI : robot === "mBot2" ? MBOT2_ACILARI : undefined;
  return tablo?.[aci] ?? ACILAR[aci];
}
