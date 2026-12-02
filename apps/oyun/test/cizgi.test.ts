import { describe, expect, it } from "vitest";
import { calistir, MASA_PISTI, YAYLA_PISTI, ORNEK_COZUM, pistUzunlugu, type Kural } from "../src/lab/cizgi";

const ozet = (r: ReturnType<typeof calistir>) => JSON.stringify({ sonuc: r.sonuc, ilerleme: +r.ilerleme.toFixed(2), sure: +r.sure.toFixed(1), sonKural: r.sonKural, gozler: r.gozler });
describe("çizgi izleme", () => {
  it("pist uzunlukları", () => { console.log("masa", pistUzunlugu(MASA_PISTI).toFixed(0), "yayla", pistUzunlugu(YAYLA_PISTI).toFixed(0)); });
  it("örnek çözüm masa pistini bitirir", () => { const r = calistir(MASA_PISTI, ORNEK_COZUM); console.log("masa", ozet(r)); expect(r.sonuc).toBe("tamam"); });
  it("örnek çözüm yayla pistini bitirir", () => { const r = calistir(YAYLA_PISTI, ORNEK_COZUM); console.log("yayla", ozet(r)); expect(r.sonuc).toBe("tamam"); });
  for (const hiz of [30, 40, 60]) it(`hız ${hiz} geçer`, () => { const r = calistir(MASA_PISTI, ORNEK_COZUM.map((k) => ({ ...k, hiz }))); console.log(hiz, ozet(r)); expect(r.sonuc).toBe("tamam"); });
  for (const hiz of [70, 85, 100]) it(`hız ${hiz} virajda çıkar`, () => { const r = calistir(MASA_PISTI, ORNEK_COZUM.map((k) => ({ ...k, hiz }))); expect(r.sonuc).toBe("cikti"); });
  for (const hiz of [30, 50, 70]) it(`yayla hız ${hiz} geçer`, () => { expect(calistir(YAYLA_PISTI, ORNEK_COZUM.map((k) => ({ ...k, hiz }))).sonuc).toBe("tamam"); });
  it("ters dönüşler çıkar", () => {
    const p: Kural[] = ORNEK_COZUM.map((k) => ({ ...k, hareket: k.hareket === "saga" ? "sola" : k.hareket === "sola" ? "saga" : k.hareket }));
    const r = calistir(MASA_PISTI, p); console.log("ters", ozet(r)); expect(r.sonuc).toBe("cikti");
  });
  it("beyaz-beyaz kuralı yoksa kesikte durur", () => { const r = calistir(MASA_PISTI, ORNEK_COZUM.slice(0, 3)); console.log("kesik", ozet(r)); expect(r.sonuc).toBe("kural-yok"); expect(r.ilerleme).toBeGreaterThan(0.4); });
  it("yalnız ileri kuralı ilk virajda takılır", () => { const r = calistir(MASA_PISTI, ORNEK_COZUM.slice(0, 1)); console.log("tek", ozet(r)); expect(r.sonuc).toBe("kural-yok"); expect(r.ilerleme).toBeLessThan(0.3); });
});
