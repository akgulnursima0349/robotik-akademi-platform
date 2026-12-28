import { describe, expect, it } from "vitest";
import { OO_BOLGELER } from "@sra/mufredat/okul-oncesi";
import { sesListesi } from "../src/ses-listesi";

describe("seslendirme listesi", () => {
  const l = sesListesi();
  it("kimlikler tekil, metinler dolu", () => {
    expect(new Set(l.map((s) => s.kimlik)).size).toBe(l.length);
    for (const s of l) expect(s.metin.trim().length, s.kimlik).toBeGreaterThan(1);
  });
  it("her bölümün yönergesi ve yardımı, her bölgenin hikâyesi listede", () => {
    const k = new Set(l.map((s) => s.kimlik));
    for (const b of OO_BOLGELER) {
      expect(k.has(b.ses.hikaye) && k.has(b.ses.sevinc)).toBe(true);
      for (const s of b.bolumler) expect(k.has(s.ses.yonerge) && k.has(s.ses.yardim), s.kimlik).toBe(true);
    }
  });
});
