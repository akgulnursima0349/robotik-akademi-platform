import { describe, expect, it } from "vitest";
import { GOREVLER } from "@sra/robot-motoru";
import { BOLUMLER, DUNYALAR } from "@sra/robot-motoru";
import { blokSay, bul, calistir, DONGU_SINIRI, kisaYazim, pythona, yildizHesapla, type Blok } from "../src/model";

const coz = kisaYazim;

describe("blok modeli", () => {
  it("blok sayısı iç içe tekrarı sayar", () => {
    expect(blokSay(coz("4(3(i)r)"))).toBe(4);
    expect(blokSay(coz("iiri"))).toBe(4);
  });
  it("Python çevirisi", () => {
    expect(pythona(coz("i2(ir)"))).toBe("ileri()\nfor i in range(2):\n    ileri()\n    saga_don()\n");
    expect(pythona(coz("2(l3(i))"))).toBe("for i in range(2):\n    sola_don()\n    for i in range(3):\n        ileri()\n");
  });
  it("boş tekrar Python'da pass olur ve çalışınca hiçbir şey yapmaz", () => {
    const p = coz("3()");
    expect(pythona(p)).toBe("for i in range(3):\n    pass\n");
    expect(calistir(p, ["####", "#R.#", "####"], 1).sim.iz.length).toBe(1);
  });
  it("bul: iç içe blok bulunur", () => {
    const p = coz("i2(ir)");
    const ic = (p[1] as Extract<Blok, { tur: "tekrar" }>).ic[1];
    expect(bul(p, ic.id)?.i).toBe(1);
    expect(bul(p, "yok")).toBeNull();
  });
  it("her iz karesinin bloğu bilinir (oynatırken vurgu için)", () => {
    const p = coz("2(i)");
    const r = calistir(p, ["#####", "#R..#", "#####"], 1);
    expect(r.bloklar.length).toBe(r.sim.iz.length);
    expect(r.bloklar.slice(1).every((b) => b === (p[0] as Extract<Blok, { tur: "tekrar" }>).ic[0].id)).toBe(true);
  });
  it("ağaca çarpınca durur", () => {
    const r = calistir(coz("iii"), ["#####", "#R.##", "#####"], 1);
    expect(r.durdu).toBe("carpma");
  });
  it("yıldızlar", () => {
    expect(yildizHesapla(true, 4, 4)).toBe(3);
    expect(yildizHesapla(true, 6, 4)).toBe(2);
    expect(yildizHesapla(true, 7, 4)).toBe(1);
    expect(yildizHesapla(false, 2, 4)).toBe(0);
  });
});

describe("eğer ve bitene kadar", () => {
  it("kısa yazım eğer ve bitene kadar bloklarını okur", () => {
    const p = coz("*(?k(r)i)");
    expect(p[0].tur).toBe("kadar");
    expect(blokSay(p)).toBe(4);
    expect(pythona(p)).toBe("while havuc_var():\n    if not onu_acik():\n        saga_don()\n    ileri()\n");
    expect(pythona(coz("?s(r)?l(l)?a(i)"))).toBe("if sagi_acik():\n    saga_don()\nif solu_acik():\n    sola_don()\nif onu_acik():\n    ileri()\n");
  });
  it("eğer: koşul doğruysa içindekiler çalışır", () => {
    const h = ["#####", "#R.##", "##.##", "#####"];
    expect(calistir(coz("i?k(r)i"), h, 1).durdu).toBeNull();
    expect(calistir(coz("i?a(r)i"), h, 1).durdu).toBe("carpma"); // önü kapalı: dönmez, çarpar
  });
  it("hiç ilerlemeyen döngü sınırda durur", () => {
    const r = calistir(coz("*(?k(r))"), ["#####", "#R..#", "#####"], 1);
    expect(r.durdu).toBe("cok_adim");
    expect(DONGU_SINIRI).toBeGreaterThan(50);
  });
});

describe("bölümler", () => {
  it("25 bölüm, kimlikler benzersiz; dünya 1-2 okul öncesi, 3-6 ilkokul", () => {
    expect(BOLUMLER.length).toBe(25);
    expect(new Set(BOLUMLER.map((b) => b.kimlik)).size).toBe(25);
    expect(DUNYALAR.map((d) => d.seviye)).toEqual(["okul-oncesi", "okul-oncesi", "ilkokul", "ilkokul", "ilkokul", "ilkokul"]);
    for (const d of DUNYALAR) expect(BOLUMLER.filter((b) => b.dunya === d.no).map((b) => b.sira)).toEqual(BOLUMLER.filter((b) => b.dunya === d.no).map((_, i) => i + 1));
  });
  for (const b of BOLUMLER) {
    it(`${b.kimlik} ${b.ad}: en kısa çözüm bütün havuçları toplar ve 3 yıldız alır`, () => {
      const p = coz(b.cozum);
      const r = calistir(p, b.harita, b.yon);
      expect(r.durdu).toBeNull();
      expect(r.sim.izgara.kalanKar()).toBe(0);
      expect(blokSay(p)).toBe(b.enAz);
      expect(yildizHesapla(true, blokSay(p), b.enAz)).toBe(3);
      if (!b.palet.includes("tekrar")) expect(b.cozum).not.toMatch(/\(/);
      if (!b.palet.includes("eger")) expect(b.cozum).not.toMatch(/\?/);
      if (!b.palet.includes("kadar")) expect(b.cozum).not.toMatch(/\*/);
      if (b.baslangic) {
        const h = calistir(coz(b.baslangic), b.harita, b.yon);
        expect(h.durdu !== null || h.sim.izgara.kalanKar() > 0).toBe(true); // hatalı program bölümü bitirmez
      }
    });
  }
  it("yönergeler kısa (sesli okunacak)", () => {
    for (const b of BOLUMLER) expect(b.yonerge.split(/[.!?]/).filter((x) => x.trim()).length).toBeLessThanOrEqual(2);
  });
  it("Lab ile aynı motor", () => { expect(GOREVLER.length).toBeGreaterThan(0); });
});
