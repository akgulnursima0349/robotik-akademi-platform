import { describe, expect, it } from "vitest";
import { ac, bloklar, calistir, duzenleme, enKisa, ilkYanlisAdim, YolHaritasi, type Kare } from "@sra/robot-motoru/yol-bul";
import { OO_BOLGELER, ooBolum, ooSonraki, type OoFinalGorevi, type OoKare, type OoPaletBlogu } from "../src/okul-oncesi";

const IZGARA: Record<string, [number, number]> = { "3×3": [3, 3], "4×3": [4, 3], "4×4": [4, 4], "5×4": [5, 4] };
const cumle = (t: string) => t.trim().split(/(?<=[.!?])\s+/).filter(Boolean).length;

function birlesimler<T>(dizi: T[], k: number): T[][] {
  if (k === 0) return [[]];
  const r: T[][] = [];
  dizi.forEach((x, i) => { for (const d of birlesimler(dizi.slice(i + 1), k - 1)) r.push([x, ...d]); });
  return r;
}
const sirali = (t: OoKare[]) => [...t].map(([x, y]) => `${x},${y}`).sort().join(" ");

interface YolBenzeri { harita: string[]; palet: OoPaletBlogu[]; cozum: string; tepsi?: Partial<Record<OoPaletBlogu, number>>; tekrarZorunlu?: boolean;
  baslangic?: string; baslangicTaslar?: OoKare[]; degisiklik?: number }

function yolDenetle(ad: string, s: YolBenzeri, taslar: Kare[] = []) {
  const h = new YolHaritasi(s.harita);
  expect(calistir(h, s.cozum, taslar).basari, `${ad} çözüm geçiyor`).toBe(true);
  const say: Record<string, number> = {};
  for (const b of bloklar(s.cozum)) { expect(s.palet, `${ad} palet`).toContain(b); say[b] = (say[b] ?? 0) + 1; }
  if (s.tepsi) for (const [k, n] of Object.entries(say)) expect(n, `${ad} tepsi ${k}`).toBeLessThanOrEqual(s.tepsi[k as OoPaletBlogu] ?? 0);
  const en = enKisa(h, taslar);
  expect(ac(s.cozum).length, `${ad} en kısa`).toBe(en);
  if (s.tekrarZorunlu) {
    const oklar = Object.entries(s.tepsi ?? {}).filter(([k]) => k !== "tekrar").reduce((a, [, n]) => a + (n ?? 0), 0);
    expect(en!, `${ad} tepsi tekrarsız çözüme izin vermiyor`).toBeGreaterThan(oklar);
    expect(bloklar(s.cozum), `${ad} tekrar`).toContain("tekrar");
  }
  if (s.baslangic !== undefined) {
    expect(calistir(h, s.baslangic, s.baslangicTaslar ?? taslar).basari, `${ad} başlangıç bozuk`).toBe(false);
    if (s.degisiklik !== undefined) expect(duzenleme(s.baslangic, s.cozum), `${ad} değişiklik`).toBe(s.degisiklik);
  }
}

describe("Okul öncesi · Robi ile Yol Bul verisi", () => {
  it("6 bölge × 13 bölüm, 78 bölüm, final altı görevli", () => {
    expect(OO_BOLGELER).toHaveLength(6);
    expect(OO_BOLGELER.flatMap((b) => b.bolumler)).toHaveLength(78);
    const fin = OO_BOLGELER[5].bolumler[12];
    expect(fin.tur).toBe("final");
    if (fin.tur === "final") expect(fin.gorevler.map((g) => g.dost)).toEqual(OO_BOLGELER.map((b) => b.dost));
    expect(ooBolum("3.4")?.ad).toBe("Tekrar bloğu");
    expect(ooSonraki("1.13")).toBeUndefined();
    expect(ooBolum("2.7")?.ses.yonerge).toBe("b2-7-yonerge");
  });

  for (const b of OO_BOLGELER) {
    describe(`Bölge ${b.no}: ${b.ad}`, () => {
      it("numaralar sıralı, yönerge ve yardım en fazla iki cümle, hikâye iki cümle", () => {
        b.bolumler.forEach((s, i) => {
          expect(s.no).toBe(i + 1);
          expect(cumle(s.yonerge), `${s.kimlik} yönerge`).toBeLessThanOrEqual(2);
          expect(cumle(s.yardim), `${s.kimlik} yardım`).toBeLessThanOrEqual(2);
        });
        expect(b.hikaye).toHaveLength(2);
        expect(new Set(b.gorseller.map((g) => g.ad)).size).toBe(b.gorseller.length);
      });

      for (const s of b.bolumler) {
        it(`${s.kimlik} ${s.ad}`, () => {
          if ((s.tur === "yol" || s.tur === "tas" || s.tur === "adim-izle")) {
            const h = new YolHaritasi(s.harita);
            expect([h.g, h.y], "ızgara").toEqual(IZGARA[b.izgara]);
          }
          switch (s.tur) {
            case "yol": yolDenetle(s.kimlik, s); break;
            case "tas": {
              const h = new YolHaritasi(s.harita);
              expect(s.taslar).toHaveLength(s.tasSayisi);
              for (const [x, y] of s.taslar) expect(s.harita[y][x]).toBe("~");
              yolDenetle(s.kimlik, s, s.taslar);
              /* taş sayısı kadar taşla bulunabilecek en kısa yol çözüm uzunluğunda */
              let en: number | null = null;
              for (let k = 0; k <= s.tasSayisi; k++) for (const c of birlesimler(h.sular, k)) {
                const d = enKisa(h, c);
                if (d !== null && (en === null || d < en)) en = d;
              }
              expect(en).toBe(ac(s.cozum).length);
              if (s.kilitli) {
                const dogru = birlesimler(h.sular, s.tasSayisi).filter((c) => calistir(h, s.cozum, c).basari);
                expect(dogru.map(sirali)).toEqual([sirali(s.taslar)]);
                expect(calistir(h, s.cozum, s.taslar.slice(0, -1)).basari).toBe(false);
                if (s.baslangicTaslar) expect(calistir(h, s.cozum, s.baslangicTaslar).basari).toBe(false);
              }
              break;
            }
            case "adim-izle":
              expect(calistir(s.harita, s.program).basari).toBe(false);
              expect(ilkYanlisAdim(s.harita, s.program)).toBe(s.yanlisAdim);
              break;
            case "sirala": {
              expect([...s.karisik].sort()).toEqual(s.kartlar.map((_, i) => i));
              expect(s.karisik).not.toEqual([...s.karisik].sort());
              break;
            }
            case "ok-sec": for (const y of s.sorular) expect("RLUD").toContain(y); break;
            case "ritim": for (const n of s.sorular) expect(s.secenekler).toContain(n); break;
            case "oruntu": {
              const bos = s.dizi.flatMap((x, i) => (x === null ? [i] : []));
              expect(bos).toHaveLength(s.dogru.length);
              const dolu = s.dizi.filter((x): x is string => x !== null);
              const per = [...Array(dolu.length).keys()].map((p) => p + 1).find((p) => dolu.every((x, i) => x === dolu[i % p]))!;
              expect(per * 2).toBeLessThanOrEqual(dolu.length);
              expect(bos.map((i) => dolu[i % per])).toEqual(s.dogru);
              for (const d of s.dogru) expect(s.secenekler).toContain(d);
              break;
            }
            case "oruntu-hata": {
              const d = [...s.dizi]; d[s.yanlis] = s.dogruDeger;
              const per = [...Array(d.length - 1).keys()].map((p) => p + 1).find((p) => d.every((x, i) => x === d[i % p]))!;
              expect(per * 2).toBeLessThanOrEqual(d.length);
              /* yalnız yanlış kare düzeltilerek desen tamamlanabilir */
              s.dizi.forEach((_, j) => {
                if (j === s.yanlis) return;
                for (const v of s.secenekler) {
                  const e = [...s.dizi]; e[j] = v;
                  if (e.join() !== s.dizi.join()) expect(e.every((x, i) => x === e[i % per])).toBe(false);
                }
              });
              break;
            }
            case "final":
              expect(s.gorevler).toHaveLength(6);
              s.gorevler.forEach((g: OoFinalGorevi, k) => yolDenetle(`${s.kimlik}.${k + 1}`, g, g.taslar ?? []));
              break;
          }
        });
      }
    });
  }

  it("hata bölümlerinin başlangıç programları beklenen sebeple bozulur", () => {
    const sebep = (k: string) => {
      const s = ooBolum(k)!;
      if (s.tur !== "yol" && s.tur !== "tas") throw new Error(k);
      return calistir(s.harita, s.baslangic!, s.tur === "tas" ? s.baslangicTaslar ?? s.taslar : []).sebep;
    };
    expect(sebep("1.10")).toBe("kenar");
    expect(sebep("2.10")).toBe("eksik");
    expect(sebep("3.10")).toBe("eksik");
    expect(sebep("4.10")).toBe("su");
    expect(sebep("5.10")).toBe("engel");
    expect(["6.4", "6.12"].map(sebep)).toEqual(["varis-yok", "varis-yok"]);
    expect(["6.5", "6.6", "6.7", "6.9", "6.10", "6.11"].map(sebep)).toEqual(Array(6).fill("engel"));
    expect(sebep("6.8")).toBe("kenar");
  });
});
