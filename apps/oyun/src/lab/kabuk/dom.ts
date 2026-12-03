/* Laboratuvar arayüzünün küçük DOM ve SVG yardımcıları */
const NS = "http://www.w3.org/2000/svg";
export function s<K extends keyof SVGElementTagNameMap>(etiket: K, oz: Record<string, string | number> = {}, ...cocuk: (Node | string)[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, etiket);
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, String(v));
  for (const c of cocuk) e.append(c);
  return e;
}
export function h<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", oz: Record<string, string> = {}, ...cocuk: (Node | string | null | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket); if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
  for (const c of cocuk) if (c !== null && c !== false) e.append(c);
  return e;
}
export const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
