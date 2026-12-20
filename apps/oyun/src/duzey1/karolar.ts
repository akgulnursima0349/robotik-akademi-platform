/* Ünite 2 haritalarının karoları: her ders kendi hikâyesinin nesneleriyle çizilir (köy, karlı mahalle, tarla, nehir kıyısı,
   değirmen içi, akşam meydanı, değirmen çatısı). Karolar kodla çizilmiş küçük SVG'lerdir (40 × 40); Pamuk renkleri.
   Hedef karolarının "önce" ve "sonra" hâli vardır: Robi işi yapınca (kova alındı, fide dikildi, fener yandı…) sonrası görünür. */

const M = "#17144a";
const svg = (ic: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true">${ic}</svg>`;
const c = (x: number, y: number, r: number, f: string, s = M, w = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const r = (x: number, y: number, w: number, h: number, f: string, rx = 3, s = M, sw = 1.6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const p = (d: string, f: string, s = M, w = 1.6) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

const K = {
  agac: svg(r(17, 24, 6, 12, "#a8774f", 2) + c(20, 17, 12, "#7cc6a8") + c(14, 14, 4, "#a9dcc6", "none") + c(25, 20, 2, "#f2a08f", "none")),
  bina: svg(p("M6 18 L20 7 L34 18 Z", "#e0574f") + r(9, 18, 22, 17, "#f8cfc4", 2) + r(17, 25, 6, 10, "#a8774f", 1) + r(11, 21, 5, 5, "#c3caf4", 1, M, 1.2) + r(25, 21, 4, 4, "#c3caf4", 1, M, 1.2)),
  kardanAdam: svg(c(20, 27, 9, "#fff") + c(20, 14, 6.5, "#fff") + c(18, 13, .9, M, "none") + c(22.5, 13, .9, M, "none") + p("M20 15 L25 16 L20 16.5 Z", "#f2a08f", "#e07b5f", 1) + p("M13 20 L27 20 L27 22.5 L13 22.5 Z", "#e0574f", M, 1.2)),
  tas: svg(p("M7 30 C5 20 12 10 21 11 C31 12 36 22 33 30 Z", "#b9b4aa") + p("M14 18 C17 16 20 17 22 19", "none", "#8d877c", 1.4)),
  cesme: svg(c(20, 24, 13, "#c9c4ba") + c(20, 24, 9, "#9ccbe8", "#5f8fb8", 1.2) + r(18, 8, 4, 14, "#c9c4ba", 1.5) + p("M20 8 C26 8 27 14 26 18", "none", "#5f8fb8", 1.6)),
  kova: svg(p("M11 15 L29 15 L26 33 L14 33 Z", "#c3caf4") + p("M11 15 C11 6 29 6 29 15", "none", M, 1.6) + p("M12 19 L28 19", "none", "#5563c1", 1.4)),
  fideCukuru: svg(`<ellipse cx="20" cy="22" rx="11" ry="7" fill="#6b4a33" stroke="${M}" stroke-width="1.4"/><ellipse cx="20" cy="21" rx="7" ry="3.5" fill="#4d3424"/>`),
  fide: svg(`<ellipse cx="20" cy="28" rx="10" ry="5" fill="#6b4a33" stroke="${M}" stroke-width="1.4"/>` + p("M20 28 L20 14", "none", "#3fae6a", 2.2) + p("M20 19 C14 18 11 13 12 10 C17 10 20 14 20 19 Z", "#7cc6a8") + p("M20 16 C25 15 28 10 27 7 C22 7 20 11 20 16 Z", "#a9dcc6")),
  karYigini: svg(p("M5 30 C6 20 14 16 20 18 C26 14 35 19 35 30 Z", "#fff") + p("M12 24 C15 22 18 22 20 23", "none", "#c3caf4", 1.4) + p("M24 22 C27 21 29 22 31 24", "none", "#c3caf4", 1.4)),
  temizYol: svg(r(6, 8, 12, 10, "#d5d2cb", 2, "#b9b4aa", 1) + r(21, 8, 13, 10, "#d5d2cb", 2, "#b9b4aa", 1) + r(6, 21, 16, 11, "#d5d2cb", 2, "#b9b4aa", 1) + r(25, 21, 9, 11, "#d5d2cb", 2, "#b9b4aa", 1)),
  cuvalUn: svg(p("M11 16 C8 26 9 34 20 34 C31 34 32 26 29 16 Z", "#fff") + p("M13 16 L27 16 L24 10 L16 10 Z", "#fff") + p("M14 13 L26 13", "none", "#a8774f", 2) + c(20, 25, 3, "#f5d581", "#d8a93a", 1)),
  cuvalBulgur: svg(p("M11 16 C8 26 9 34 20 34 C31 34 32 26 29 16 Z", "#e8d3a8") + p("M13 16 L27 16 L24 10 L16 10 Z", "#e8d3a8") + p("M14 13 L26 13", "none", "#a8774f", 2) + c(17, 25, 1.4, "#a8774f", "none") + c(22, 27, 1.4, "#a8774f", "none") + c(20, 22, 1.4, "#a8774f", "none")),
  bosCuvalYeri: svg(`<ellipse cx="20" cy="30" rx="9" ry="3" fill="#000" opacity=".08"/>`),
  fenerSonuk: svg(r(18, 16, 4, 20, "#5d5a80", 1) + r(13, 6, 14, 12, "#d9d6e8", 2) + p("M12 6 L28 6 L20 2 Z", "#5d5a80")),
  fenerYanik: svg(c(20, 12, 13, "#f5d581", "none", 0).replace("<circle", "<circle opacity=\".45\"") + r(18, 16, 4, 20, "#5d5a80", 1) + r(13, 6, 14, 12, "#f5d581", 2) + p("M12 6 L28 6 L20 2 Z", "#5d5a80") + c(20, 12, 2.5, "#fff", "none")),
  kiremitKirik: svg(p("M8 12 L32 12 L30 30 L10 30 Z", "#e07b5f") + p("M17 12 L21 19 L18 23 L23 30", "none", M, 1.8) + p("M8 18 L32 18", "none", "#c8613f", 1.2)),
  kiremitTamam: svg(p("M8 12 L32 12 L30 30 L10 30 Z", "#f2a08f") + p("M8 18 L32 18", "none", "#e07b5f", 1.2) + p("M9 24 L31 24", "none", "#e07b5f", 1.2)),
  baca: svg(r(13, 8, 14, 26, "#c8613f", 2) + r(11, 6, 18, 5, "#8d4a33", 1.5) + p("M16 4 C14 0 20 0 18 -3", "none", "#b9b4aa", 1.4)),
  duvar: svg(r(3, 6, 16, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(21, 6, 16, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(3, 17, 9, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(14, 17, 16, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(32, 17, 5, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(3, 28, 16, 9, "#d9b48f", 1.5, "#a8774f", 1) + r(21, 28, 16, 9, "#d9b48f", 1.5, "#a8774f", 1)),
  degirmen: svg(r(10, 14, 20, 22, "#f8cfc4", 2) + p("M8 15 L20 5 L32 15 Z", "#c8613f") + r(17, 26, 6, 10, "#a8774f", 1) + c(32, 26, 7, "#d9b48f") + p("M32 19 L32 33 M25 26 L39 26", "none", "#a8774f", 1.4)),
  bayrak: svg(p("M13 6 L13 34", "none", M, 2.2) + p("M14 7 L30 12 L14 18 Z", "#7cc6a8")),
  su: svg(p("M4 15 C9 11 13 19 18 15 C23 11 27 19 32 15 C35 13 37 14 38 15", "none", "#fff", 1.8) + p("M2 27 C7 23 11 31 16 27 C21 23 25 31 30 27 C33 25 35 26 36 27", "none", "#fff", 1.8))
};

type Karo = { once: string; sonra?: string };
/** ders → harita harfi → karo; tanımsız harf düz renkli kalır */
const TEMALAR: Record<string, { zemin: string; karolar: Record<string, Karo> }> = {
  "d1-2-1": { zemin: "koy", karolar: { "#": { once: K.agac }, ".": { once: K.kova, sonra: K.bosCuvalYeri }, H: { once: K.cesme }, W: { once: K.su } } },
  "d1-2-2": { zemin: "kar", karolar: { "#": { once: K.agac }, O: { once: K.kardanAdam }, H: { once: K.degirmen } } },
  "d1-2-3": { zemin: "tarla", karolar: { "#": { once: K.agac }, ".": { once: K.fideCukuru, sonra: K.fide } } },
  "d1-2-4": { zemin: "kar", karolar: { "#": { once: K.bina }, ".": { once: K.karYigini, sonra: K.temizYol } } },
  "d1-2-5": { zemin: "nehir", karolar: { "#": { once: K.agac }, O: { once: K.tas }, H: { once: K.degirmen }, W: { once: K.su } } },
  "d1-2-6": { zemin: "degirmen", karolar: { "#": { once: K.duvar }, ".": { once: K.cuvalUn, sonra: K.bosCuvalYeri }, B: { once: K.cuvalBulgur, sonra: K.bosCuvalYeri } } },
  "d1-2-7": { zemin: "meydan", karolar: { "#": { once: K.bina }, ".": { once: K.fenerSonuk, sonra: K.fenerYanik }, W: { once: K.su } } },
  "d1-2-8": { zemin: "cati", karolar: { "#": { once: K.baca }, ".": { once: K.kiremitKirik, sonra: K.kiremitTamam } } }
};

export const TEMALI_DERSLER = Object.keys(TEMALAR);
export function karoTemasi(ders: string | undefined) { return ders ? TEMALAR[ders] ?? null : null; }
