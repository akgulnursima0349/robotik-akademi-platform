import { describe, expect, it } from "vitest";
import { ac, birBlokDuzelt, bloklar, calistir, coz, duzenleme, enKisa, ilkYanlisAdim, yaz } from "../src/yol-bul";

describe("Robi ile Yol Bul motoru", () => {
  it("kısa yazımı çözer ve geri yazar", () => {
    expect(coz("2(RRD)")).toEqual([{ tekrar: 2, ic: ["R", "R", "D"] }]);
    expect(coz("3(D)R")).toEqual([{ tekrar: 3, ic: ["D"] }, "R"]);
    expect(yaz(coz("2(D)3(R)L"))).toBe("2(D)3(R)L");
    expect(ac("2(RD)U")).toEqual(["R", "D", "R", "D", "U"]);
    expect(bloklar("3(R)D")).toEqual(["tekrar", "R", "D"]);
    expect(() => coz("5(R)")).toThrow();
    expect(() => coz("2(RRRR)")).toThrow();
    expect(() => coz("X")).toThrow();
  });

  it("doğru program nesneyi toplar ve başarır", () => {
    const r = calistir(["RH ", "#  ", "  F"], "RRDD");
    expect(r.basari).toBe(true);
    expect(r.topladi).toEqual([[1, 0]]);
    expect(r.iz).toHaveLength(5);
  });

  it("hata bölümlerinin başlangıç programları beklenen yerde bozulur", () => {
    expect(calistir(["R  ", "# H", "   "], "RRRD").sebep).toBe("kenar");
    expect(calistir(["####", "    ", "R  H", "####"], "2(R)").sebep).toBe("eksik");
    const su = calistir([" #~  ", "R ~ #", "# ~  ", "  ~ F"], "RRDDDR", [[2, 1]]);
    expect(su.sebep).toBe("su");
    expect(su.durduguAdim).toBe(3);
    expect(calistir(["R####", "  ###", "#  ##", "## F#"], "3(DL)").basari).toBe(false);
    expect(calistir(["R  ##", "##   ", "####F", "#####"], "RRDRDD").sebep).toBe("engel");
  });

  it("taş konmadan suya girilmez", () => {
    const h = ["  ~  ", "R ~ F", "  ~  ", "  ~  "];
    expect(calistir(h, "4(R)").sebep).toBe("su");
    expect(calistir(h, "4(R)", [[2, 1]]).basari).toBe(true);
    expect(enKisa(h)).toBeNull();
    expect(enKisa(h, [[2, 1]])).toBe(4);
  });

  it("adım izle bölümlerinde ilk yanlış adımı bulur", () => {
    const h1 = ["R   F", "     ", "     ", "     "];
    expect(calistir(h1, "RRDRR").sebep).toBe("varis-yok");
    expect(ilkYanlisAdim(h1, "RRDRR")).toBe(3);
    const h2 = ["R ###", "  ###", "    F", "#####"];
    expect(calistir(h2, "DRRRR").sebep).toBe("engel");
    expect(ilkYanlisAdim(h2, "DRRRR")).toBe(3);
    const h3 = ["R # F", "  #  ", "     ", "     "];
    expect(calistir(h3, "DDRRUUUR").sebep).toBe("engel");
    expect(ilkYanlisAdim(h3, "DDRRUUUR")).toBe(5);
    expect(ilkYanlisAdim(h1, "RRRR")).toBeNull();
  });

  it("en kısa yolu bütün nesneleri toplayarak hesaplar", () => {
    expect(enKisa(["RH ", "  H", "   "])).toBe(3);
    expect(enKisa(["R  ", "H #", "  H"])).toBe(4);
    expect(enKisa(["R#H", "   "])).toBe(4);
  });

  it("düzenleme uzaklığı nokta değişimini de sayar", () => {
    expect(duzenleme("3(DL)", "3(DR)")).toBe(1);
    expect(duzenleme("3(D)", "4(R)")).toBe(2);
    expect(duzenleme("2(R)", "3(R)")).toBe(1);
    expect(duzenleme("RRRD", "RRD")).toBe(1);
    expect(duzenleme("URLUULR", "URRUULL")).toBe(2);
  });

  it("yardımın üçüncü basamağı bir bloğu düzeltir", () => {
    const d = coz("RRDDLL");
    expect(yaz(birBlokDuzelt(coz("RRDDRL"), d))).toBe("RRDDLL");
    expect(yaz(birBlokDuzelt(coz("RRRDDLL"), d))).toBe("RRDDLL");
    expect(yaz(birBlokDuzelt(coz("RRDLL"), d))).toBe("RRDDLL");
    expect(yaz(birBlokDuzelt([], d))).toBe("R");
    expect(yaz(birBlokDuzelt(coz("3(D)"), coz("4(R)")))).toBe("4(R)");
  });
});
