import "./kurulum";
import { describe, expect, it } from "vitest";
import { KURAL_KODLARI, kuralKos, LABIRENT_GOREVLERI, type KuralAdi } from "@sra/robot-motoru";
import { labirentCalistir } from "../src";

/** Ders deneylerindeki kural adımları (TS) ile Lab'daki Python örnek çözümü aynı yoldan gider.
    Süreler karşılaştırılmaz: ders deneyleri hücre hücre motorla, Lab gerçek fizikle zamanlanır. Süre dolarsa iki iz
    farklı yerde kesilir; ortak başlangıçları aynı olmalı. */
const iz = (k: { iz: { x: number; y: number; yon: number; olay: string }[] }) => k.iz.filter((s) => s.olay !== "sure" && s.olay !== "cok_adim").map(({ x, y, yon, olay }) => ({ x, y, yon, olay }));
const ortak = <T>(a: T[], b: T[], kesik: boolean) => (kesik ? [a.slice(0, Math.min(a.length, b.length)), b.slice(0, Math.min(a.length, b.length))] : [a, b]);
const durumlar: [KuralAdi, string][] = [["sag-el", "lb-sag-el"], ["sag-el", "lb-meb"], ["sol-el", "lb-hangi-el"], ["hafiza", "lb-ada"], ["sag-el", "lb-ada"]];

describe("labirent kuralları: TS karşılığı = Python", () => {
  for (const [kural, gorev] of durumlar) {
    it(`${kural} · ${gorev}`, () => {
      const g = LABIRENT_GOREVLERI.find((x) => x.kimlik === gorev)!;
      const py = labirentCalistir(g, KURAL_KODLARI[kural]);
      g.haritalar.forEach((h, i) => {
        const ts = kuralKos(h, kural, { sureSiniri: g.sureSiniri });
        const [a, b] = ortak(iz(ts.sim), iz(py.simler[i]), !!ts.sim.durdu || !!py.simler[i].durdu);
        expect(a.length).toBeGreaterThan(5);
        expect(a).toEqual(b);
      });
    });
  }
});
