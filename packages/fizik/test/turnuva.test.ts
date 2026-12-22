import { describe, expect, it } from "vitest";
import { type SumoBeyni, type SumoOyuncu } from "@sra/robot-motoru";
import { fizikliRauntDilimli, fizikliRauntOyna } from "../src/sumo/raunt";
import { fizikliSumoMaci, fizikliSumoTurnuvasi } from "../src/sumo/turnuva";

const duran: SumoBeyni = () => [0, 0];
const boga: SumoBeyni = (g) => (g.kenar[0] || g.kenar[1] ? [-255, -255] : [255, 255]);
const avci: SumoBeyni = (g) => {
  if (g.kenar[0] || g.kenar[1]) return [-255, -255];
  const [sy, so, o, sgo, sgy] = g.rakip;
  if (o || (so && sgo)) return [255, 255];
  if (so || sy) return [-150, 150];
  if (sgo || sgy) return [150, -150];
  return [140, -140];
};

describe("Fizikli sumo maçı ve turnuvası", () => {
  it("dilimli hesap tek seferlik hesapla bit bit aynı", async () => {
    const a = await fizikliRauntOyna([avci, boga], "yan", 4), b = await fizikliRauntDilimli([avci, boga], "yan", 4, 10, [{}, {}], 1);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
  });
  it("maç en fazla üç raunt, iki raundu alan kazanır", async () => {
    const m = await fizikliSumoMaci(avci, duran, 2);
    expect(m.kazanan).toBe(0);
    expect(m.raunt).toEqual([2, 0]);
    expect(m.rauntlar.map((r) => r.dizilis)).toEqual(["karsi", "yan"]);
  });
  it("turnuva: herkes herkesle; önce verilen oyuncunun maçları hesaplanır, sonuç sıradan bağımsız", async () => {
    const o: SumoOyuncu[] = [{ kimlik: "d", ad: "Duran", beyin: duran }, { kimlik: "a", ad: "Avcı", beyin: avci }, { kimlik: "b", ad: "Boğa", beyin: boga }];
    const sira: number[] = [], ilerleme: number[] = [];
    const t1 = await fizikliSumoTurnuvasi(o, 1, { once: 2, macBitti: (i) => sira.push(i), ilerleme: (b) => ilerleme.push(b) });
    expect(sira).toEqual([1, 2, 0]);
    expect(ilerleme.at(-1)).toBe(9);
    const t2 = await fizikliSumoTurnuvasi(o);
    expect(t1.tablo).toEqual(t2.tablo);
    expect(t1.tablo[0].kimlik).toBe("a");
    expect(t1.tablo.reduce((s, r) => s + r.o, 0)).toBe(6);
  });
});
