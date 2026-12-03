/* Görev dosyalarında başlangıç bloklarını kısa yazmak için yardımcılar (Blockly JSON). */
export type Blok = { type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; next?: unknown; x?: number; y?: number; extraState?: unknown };
export function zincir(bloklar: Blok[]): Blok | undefined {
  let ilk: Blok | undefined;
  for (let i = bloklar.length - 1; i >= 0; i--) { const b = { ...bloklar[i] }; if (ilk) b.next = { block: ilk }; ilk = b; }
  return ilk;
}
export const sayi = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
export const surekli = (govde: Blok[]): Blok => ({ type: "kontrol_surekli", inputs: govde.length ? { GOVDE: { block: zincir(govde) } } : {} });
export function program(bas: "ard_baslangic" | "mbot_baslangic", bloklar: Blok[]): object {
  return { blocks: { languageVersion: 0, blocks: [{ type: bas, x: 24, y: 24, ...(bloklar.length ? { next: { block: zincir(bloklar) } } : {}) }] } };
}
