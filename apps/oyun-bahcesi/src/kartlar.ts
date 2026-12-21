/* Sıralama kartlarının kodla çizilmiş resimleri (Bölge 1: Sabah, Fide, Karabaş'ın kemiği).
   Hazır resim dosyası gelene kadar bunlar gösterilir; her kart birbirinden açıkça ayrılır.
   Tuval 160 × 120; kalın lacivert çizgi, yumuşak renkler. Yazı yok: okul öncesi oyunu yazısızdır. */

const M = "#17144a";
const svg = (ic: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" aria-hidden="true" focusable="false">${ic}</svg>`;
const yol = (d: string, f = "none", w = 3, s = M) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const daire = (x: number, y: number, r: number, f: string, w = 3, s = M) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const elips = (x: number, y: number, rx: number, ry: number, f: string, w = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${M}" stroke-width="${w}"/>`;
const kutu = (x: number, y: number, en: number, boy: number, f: string, r = 6, w = 3) => `<rect x="${x}" y="${y}" width="${en}" height="${boy}" rx="${r}" fill="${f}" stroke="${M}" stroke-width="${w}"/>`;

const TEN = "#f6c9a4", SAC = "#5b3a24", KOPEK = "#d08a4e", KOPEK_A = "#fbe3cc", TOPRAK = "#8a5a3b";

/** çocuğun yüzü: gözler açık ya da kapalı */
function cocuk(x: number, y: number, uykulu = false, r = 18) {
  return daire(x, y, r, TEN) + yol(`M${x - r} ${y - 4} C${x - r + 2} ${y - r - 6} ${x + r - 2} ${y - r - 6} ${x + r} ${y - 4} C${x + 6} ${y - 10} ${x - 6} ${y - 10} ${x - r} ${y - 4} Z`, SAC, 2.5)
    + (uykulu ? yol(`M${x - 9} ${y + 2} q4 3 8 0 M${x + 2} ${y + 2} q4 3 8 0`, "none", 2.5) : daire(x - 6, y + 2, 2.4, M, 0) + daire(x + 6, y + 2, 2.4, M, 0))
    + yol(`M${x - 5} ${y + 9} q5 5 10 0`, "none", 2.5) + daire(x - 11, y + 7, 3, "#f2a08f", 0) + daire(x + 11, y + 7, 3, "#f2a08f", 0);
}
/** Karabaş: yandan, sağa bakar; agiz: ağızda kemik */
function kopek(x: number, y: number, agiz = false, yuruyor = false) {
  const ayak = yuruyor ? [[-22, -8], [-10, 8], [10, -8], [22, 8]] : [[-22, 0], [-12, 0], [12, 0], [22, 0]];
  let s = ayak.map(([dx, a]) => yol(`M${x + dx} ${y + 10} L${x + dx + a / 2} ${y + 30}`, "none", 7, M) + yol(`M${x + dx} ${y + 10} L${x + dx + a / 2} ${y + 30}`, "none", 4, KOPEK)).join("");
  s += yol(`M${x - 34} ${y - 4} q-14 -16 -6 -24`, "none", 5) + elips(x, y, 36, 18, KOPEK) + elips(x - 6, y + 4, 16, 9, KOPEK_A, 0);
  s += daire(x + 38, y - 16, 17, KOPEK) + yol(`M${x + 28} ${y - 28} q-10 6 -6 24 q8 -2 12 -14 Z`, "#a8622e", 2.5)
    + elips(x + 52, y - 10, 9, 7, KOPEK_A, 2.5) + daire(x + 59, y - 13, 3.5, M, 0) + daire(x + 41, y - 20, 2.6, M, 0);
  if (agiz) s += kemik(x + 58, y - 1, 0.8);
  return s;
}
function kemik(x: number, y: number, o = 1) {
  const u = 18 * o, r = 5 * o;
  return yol(`M${x - u} ${y} L${x + u} ${y}`, "none", 7 * o + 3) + yol(`M${x - u} ${y} L${x + u} ${y}`, "none", 7 * o, "#fff")
    + daire(x - u, y - r, r, "#fff", 2.5) + daire(x - u, y + r, r, "#fff", 2.5) + daire(x + u, y - r, r, "#fff", 2.5) + daire(x + u, y + r, r, "#fff", 2.5);
}
function kulube(x: number, y: number) {
  return yol(`M${x - 30} ${y - 10} L${x} ${y - 36} L${x + 30} ${y - 10} Z`, "#e0574f") + kutu(x - 26, y - 10, 52, 40, "#f5d581", 3)
    + yol(`M${x - 11} ${y + 30} L${x - 11} ${y + 10} A11 11 0 0 1 ${x + 11} ${y + 10} L${x + 11} ${y + 30} Z`, "#5b3a24", 2.5);
}
const cimen = `<rect x="0" y="100" width="160" height="20" fill="#cfe8b8"/>`;
const domatesBitki = (x: number, y: number, meyve: boolean, boy = 40) =>
  yol(`M${x} ${y} L${x} ${y - boy}`, "none", 4, "#3f8f4f") + yol(`M${x} ${y - boy * .45} q-16 -4 -20 -16 q14 0 20 12 M${x} ${y - boy * .7} q16 -4 20 -16 q-14 0 -20 12`, "#7cc6a8", 2.5)
  + (meyve ? daire(x - 12, y - boy * .3, 7, "#e0574f", 2.5) + daire(x + 12, y - boy * .55, 7, "#e0574f", 2.5) + daire(x - 6, y - boy * .85, 6, "#e0574f", 2.5) : "");

export const SIRALAMA_RESIMLERI: Record<string, string> = {
  /* Sabah */
  "b1/sira-uyan": svg(
    kutu(96, 10, 50, 38, "#cfe3ff", 4) + yol("M121 10 L121 48 M96 29 L146 29", "none", 2.5) + daire(112, 20, 6, "#f5d581", 2)
    + kutu(10, 70, 140, 26, "#c3caf4", 6) + kutu(10, 56, 10, 50, "#a8774f", 3) + kutu(18, 62, 34, 14, "#fff", 6)
    + yol("M40 74 L150 74", "none", 0) + kutu(46, 66, 100, 22, "#f8cfc4", 8) + cocuk(46, 48, true)
    + yol("M30 60 L18 40 M62 60 L74 40", "none", 5, M) + yol("M30 60 L18 40 M62 60 L74 40", "none", 2.5, TEN)
    + yol("M70 24 l8 -6 M74 32 l10 -2", "none", 2.5, "#e0b84f")),
  "b1/sira-yika": svg(
    kutu(20, 70, 120, 32, "#e8eaf3", 10) + elips(80, 74, 48, 8, "#cfe3ff", 2.5) + yol("M128 70 L128 34 L108 34 L108 42", "none", 6, "#9aa0ad")
    + yol("M108 46 L106 64 M112 46 L112 66", "none", 2.5, "#5f8fb8") + cocuk(62, 44, false, 17)
    + yol("M48 64 L58 54 M76 64 L68 56", "none", 7, M) + yol("M48 64 L58 54 M76 64 L68 56", "none", 4, TEN)
    + daire(44, 32, 4, "#fff", 2) + daire(78, 28, 5, "#fff", 2) + daire(82, 40, 3, "#fff", 2) + daire(50, 22, 3, "#fff", 2)),
  "b1/sira-kahvalti": svg(
    kutu(14, 70, 132, 12, "#d9b48f", 4) + yol("M30 82 L30 110 M130 82 L130 110", "none", 5, "#a8774f")
    + elips(64, 64, 26, 7, "#fff", 2.5) + elips(64, 61, 12, 7, "#fff", 2) + daire(64, 61, 5, "#f5d581", 2)
    + yol("M100 40 L104 66 L120 66 L124 40 Z", "#f2a08f", 2.5) + yol("M102 46 L122 46", "none", 2, "#c8413a")
    + yol("M108 34 q-4 -8 2 -14 M116 34 q-4 -8 2 -14", "none", 2.5, "#b9b4aa")
    + yol("M18 66 q4 -22 26 -18 q8 2 6 18 Z", "#e8c08a", 2.5) + yol("M24 58 l8 -4 M30 62 l8 -4", "none", 2, "#c59152")),
  /* Fide */
  "b1/sira-fide": svg(
    cimen + elips(70, 100, 36, 9, TOPRAK, 2.5) + elips(70, 98, 16, 5, "#5b3a24", 0)
    + domatesBitki(70, 98, false, 22) + yol("M112 40 L96 78", "none", 6, "#a8774f") + yol("M92 74 L100 92 L108 82 Z", "#9aa0ad", 2.5)
    + yol("M118 30 q10 0 12 10 q-2 10 -12 10 q-8 -10 0 -20 Z", TEN, 2.5)),
  "b1/sira-sula": svg(
    cimen + elips(60, 100, 30, 8, TOPRAK, 2.5) + domatesBitki(60, 98, false, 46)
    + kutu(96, 30, 44, 34, "#7cc6a8", 8) + yol("M96 40 L66 22", "none", 6, "#5aa587") + yol("M116 30 q0 -18 20 -14", "none", 3.5)
    + yol("M64 26 L60 40 M70 26 L68 44 M58 24 L52 38", "none", 2.5, "#5f8fb8")),
  "b1/sira-topla": svg(
    cimen + elips(48, 100, 28, 8, TOPRAK, 2.5) + domatesBitki(48, 98, true, 60)
    + yol("M92 70 L100 104 L146 104 L154 70 Z", "#e8c08a", 3) + yol("M98 70 q25 -30 50 0", "none", 3.5)
    + daire(110, 68, 9, "#e0574f", 2.5) + daire(128, 66, 9, "#e0574f", 2.5) + daire(120, 58, 8, "#e0574f", 2.5)),
  /* Karabaş'ın kemiği */
  "b1/sira-karabas-gor": svg(
    cimen + kopek(52, 70) + kemik(128, 96) + yol("M118 40 l4 -10 M128 38 l0 -12 M138 40 l-4 -10", "none", 3, "#e0b84f")
    + `<path d="M98 56 Q112 66 120 84" fill="none" stroke="#9aa0ad" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/>`),
  "b1/sira-karabas-al": svg(cimen + kopek(64, 68, true)),
  "b1/sira-karabas-gotur": svg(cimen + `<g transform="translate(10 20) scale(.8)">${kopek(40, 70, true, true)}</g>` + kulube(130, 70) + yol("M86 112 l10 0 M100 112 l10 0", "none", 3, "#9aa0ad"))
};
