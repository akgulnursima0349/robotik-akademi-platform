/* Düzey I görsel dosyaları: public/gorsel/duzey1 altındaki her .webp katalogdaki bir görseldir ve eksik listesinde yoktur. */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DUZEY1_GORSELLERI, EKSIK_GORSELLER } from "@sra/mufredat/duzey1";

const klasor = join(__dirname, "../public/gorsel/duzey1");
const dosyalar = existsSync(klasor) ? readdirSync(klasor).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)) : [];

describe("Düzey I görsel dosyaları", () => {
  it("her dosya katalogda ve eksik listesinde değil", () => {
    expect(dosyalar.length).toBeGreaterThan(0);
    const katalog = new Set(DUZEY1_GORSELLERI.map((g) => g.ad));
    for (const ad of dosyalar) {
      expect(katalog.has(ad), ad).toBe(true);
      expect(EKSIK_GORSELLER.includes(ad), ad).toBe(false);
    }
  });
});
