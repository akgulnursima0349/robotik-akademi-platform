import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EKRANSIZ_DERSLER, FARE_KARTLARI } from "../src/okul-oncesi";

const SESLER = resolve(import.meta.dirname, "../../../kurslar/fare/data/voice-lines.js");

describe("Okul öncesi · öğretmen verisi", () => {
  it("fare oyununun 15 seviyesi için ders kartı var", () => {
    expect(FARE_KARTLARI.map((k) => k.seviye)).toEqual([...Array(15).keys()].map((i) => i + 1));
    for (const k of FARE_KARTLARI) {
      expect(k.gozlem.length, `seviye ${k.seviye}`).toBeGreaterThan(0);
      expect(k.sesler[0]).toBe(`lv${k.seviye}_intro`);
      expect(k.giris.length).toBeGreaterThan(10);
    }
  });

  it.skipIf(!existsSync(SESLER))("kartlardaki ses kimlikleri fare oyununda var", () => {
    const metin = readFileSync(SESLER, "utf8");
    for (const k of FARE_KARTLARI) for (const s of k.sesler) expect(metin, s).toMatch(new RegExp(`\\b${s}\\s*:`));
  });

  it("7 ekransız ders, her biri 10 dakika", () => {
    expect(EKRANSIZ_DERSLER.map((d) => d.oncesi)).toEqual([1, 2, 3, 4, 5, 6, "final"]);
    for (const d of EKRANSIZ_DERSLER) {
      expect(d.akis.reduce((t, a) => t + a.dk, 0), `ders ${d.no}`).toBe(d.sure);
      expect(d.sure).toBe(10);
      expect(d.gozlem.length).toBeGreaterThan(0);
      expect(d.basilacak.length).toBeGreaterThan(0);
      expect(d.cumleler.length).toBeGreaterThan(0);
    }
  });
});
