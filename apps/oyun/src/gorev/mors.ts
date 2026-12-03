/* Mors cevabını okur: oyuncunun LED'inin yanık kaldığı süreler (ms) kısa ya da uzun sayılır.
   Kısa: en kısa yanmanın 2 katından az; uzun: en az 2 katı. Usta uzun ışığı kısanın 3 katı tutar. */
export const MORS_K = "-.-";
/** ustanın gönderdiği ışık süreleri (ms) */
export const MORS_NOKTA = 350, MORS_CIZGI = 1050, MORS_ARA = 350;
/** bu kadar kısa yanmalar (tuş titremesi) sayılmaz */
const EN_KISA = 60;

export function morsOku(sureler: number[]): string {
  const s = sureler.filter((x) => x >= EN_KISA);
  if (!s.length) return "";
  const birim = Math.min(...s);
  return s.map((x) => (x >= birim * 2 ? "-" : ".")).join("");
}

export function morsDegerlendir(sureler: number[], beklenen = MORS_K): { dogru: boolean; okunan: string } {
  const okunan = morsOku(sureler);
  return { dogru: okunan === beklenen, okunan };
}

/** bir harfin ustanın feneriyle yanık/sönük dizisi: [yanik mı, süre ms][] */
export function morsIsiklari(harf = MORS_K): [boolean, number][] {
  const d: [boolean, number][] = [];
  [...harf].forEach((c, i) => { if (i) d.push([false, MORS_ARA]); d.push([true, c === "-" ? MORS_CIZGI : MORS_NOKTA]); });
  return d;
}
