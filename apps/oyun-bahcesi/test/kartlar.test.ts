// @vitest-environment happy-dom
/* Sıralama kartlarının kodla çizilmiş resimleri: Bölge 1'in her sıralama kartının kendi resmi var, resimler birbirinden farklı,
   hazır dosyası olmayan kart yer tutucu yerine çizili resmi gösterir. */
import { describe, expect, it } from "vitest";
import { OO_BOLGELER } from "@sra/mufredat/okul-oncesi";
import { gorsel } from "../src/cizim";
import { SIRALAMA_RESIMLERI } from "../src/kartlar";

const kartlar = OO_BOLGELER.flatMap((b) => b.bolumler.flatMap((x) => (x.tur === "sirala" ? x.kartlar.map((k) => `b${b.no}/${k.gorsel}`) : [])));

describe("sıralama kartları", () => {
  it("her sıralama kartının çizili resmi var ve hepsi farklı", () => {
    expect(kartlar.length).toBe(9);
    for (const k of kartlar) expect(SIRALAMA_RESIMLERI[k], k).toBeTruthy();
    expect(new Set(kartlar.map((k) => SIRALAMA_RESIMLERI[k])).size).toBe(kartlar.length);
  });
  it("hazır dosyası yokken kart çizili resmi gösterir, yazı içermez", () => {
    const e = gorsel(1, "sira-karabas-al");
    expect(e.classList.contains("ob-cizili")).toBe(true);
    expect(e.querySelector("svg")).toBeTruthy();
    expect(e.querySelector("text")).toBeNull();
    expect(gorsel(1, "olmayan-resim").classList.contains("ob-yer-tutucu")).toBe(true);
  });
});
