import { describe, expect, it } from "vitest";
import {
  d1Ayristir, d1BlokSay, d1Calistir, d1Cpp, d1Ileti, d1KisaYaz, D1Sahne, KisaYazimHatasi, type D1Dunya
} from "../src";

const duz = (harita: string[], ek: Partial<D1Dunya> = {}): D1Dunya => ({ haritalar: [harita], yon: 1, hedef: { ulas: true }, toplama: "yok", ...ek });

describe("Düzey I kısa yazım", () => {
  it("blok sayısı spec'teki örneklerle aynı", () => {
    expect(d1BlokSay(d1Ayristir("12(ie)"))).toBe(3);
    expect(d1BlokSay(d1Ayristir("!A(irile)AAAA"))).toBe(10);
    expect(d1BlokSay(d1Ayristir("{bayrak}(8(i)){su}(2(r)){bosluk}(r3(i))"))).toBe(10);
  });
  it("bütün blokları okur ve geri yazar", () => {
    const k = "I5e b@>@<@^@v12(ie)*(?k(b)?a(i))?s(r)?l(l)?[un=5](i)[un=0][un+1]~[un<5](i)!A(p(i))A3B{bayrak}(i){>}(r){su}(l)";
    expect(d1KisaYaz(d1Ayristir(k))).toBe(k.replace(/\s/g, ""));
  });
  it("tanınmayan karakterde açık hata fırlatır", () => {
    expect(() => d1Ayristir("iix")).toThrow(KisaYazimHatasi);
    expect(() => d1Ayristir("3(i")).toThrow(KisaYazimHatasi);
    expect(() => d1Ayristir("i)")).toThrow(KisaYazimHatasi);
    expect(() => d1Ayristir("{uc}(i)")).toThrow(KisaYazimHatasi);
    expect(() => d1Ayristir("?x(i)")).toThrow(KisaYazimHatasi);
  });
});

describe("Düzey I çalıştırma", () => {
  it("ileri git N ve varış", () => {
    expect(d1Calistir(duz(["#######", "#R   H#", "#######"]), "I4").basarili).toBe(true);
    expect(d1Calistir(duz(["#######", "#R   H#", "#######"]), "I3").haritalar[0].sebep).toBe("hedef_eksik");
  });
  it("engele çarpma ve suya düşme", () => {
    expect(d1Calistir(duz(["#####", "#R H#", "#####"]), "iii").haritalar[0].sebep).toBe("carpma");
    expect(d1Calistir(duz(["#####", "#R HW", "#####"]), "iii").haritalar[0].sebep).toBe("su");
    expect(d1Calistir(duz(["#####", "#ROH#", "#####"]), "i").haritalar[0].sebep).toBe("carpma");
  });
  it("eylem yalnız hedefte, bir kez", () => {
    const d = duz(["#####", "#R..#", "#####"], { toplama: "eylem", hedef: { topla: true, eylemSayisi: 2 } });
    expect(d1Calistir(d, "ieie").basarili).toBe(true);
    expect(d1Calistir(d, "e").haritalar[0].sebep).toBe("bos_eylem");
    expect(d1Calistir(d, "iee").haritalar[0].sebep).toBe("bos_eylem");
    const p = duz(["#####", "#P. #", "#####"], { toplama: "eylem", hedef: { topla: true, eylemSayisi: 3 } });
    expect(d1Calistir(p, "eie").haritalar[0].sebep).toBe("eylem_sayisi");
  });
  it("değişken, iken ve koşul", () => {
    const d = duz(["#######", "#R    #", "#######"], { hedef: { degiskenler: { un: 3 } } });
    expect(d1Calistir(d, "[un=0]~[un<3]([un+1])").basarili).toBe(true);
    expect(d1Calistir(d, "[un=0][un+1]").haritalar[0].sebep).toBe("degisken_un");
    expect(d1Calistir(d, "[un=2]?[un=2]([un+1])").basarili).toBe(true);
    expect(d1Ileti("degisken_un")).toBe("Defterdeki sayı yanlış görünüyor.");
  });
  it("gereken blok ve kendi blok", () => {
    const d = duz(["#######", "#R   H#", "#######"], { hedef: { ulas: true, gerekenBloklar: ["tekrar"] } });
    expect(d1Calistir(d, "I4").haritalar[0].sebep).toBe("gereken_blok_yok");
    expect(d1Calistir(d, "4(i)").basarili).toBe(true);
    const k = duz(["#######", "#R   H#", "#######"], { hedef: { ulas: true, kendiBlok: true } });
    expect(d1Calistir(k, "iiii").haritalar[0].sebep).toBe("kendi_blok_yok");
    expect(d1Calistir(k, "!A(ii)AA").basarili).toBe(true);
    expect(d1Calistir(k, "!A(p(i))A4").basarili).toBe(true);
    expect(d1Calistir(k, "B").haritalar[0].sebep).toBe("tanimsiz_blok");
  });
  it("sonsuz döngü adım sınırına takılır", () => {
    const d = duz(["#####", "#R H#", "#####"]);
    expect(d1Calistir(d, "*(l)").haritalar[0].sebep).toBe("cok_adim");
    expect(d1Calistir({ ...d, hedef: { ulas: true } }, "[a=0]~[a<1](b)").haritalar[0].sebep).toBe("cok_adim");
  });
  it("köprü: beklemeyi bilen geçer, beklemeyen suya düşer", () => {
    const d: D1Dunya = { haritalar: [["#######", "###W###", "#R K H#", "###W###", "#######"]], yon: 1, hedef: { ulas: true }, toplama: "yok", kopruAcilma: 5 };
    expect(d1Calistir(d, "*(?k(b)?a(i))").basarili).toBe(true);
    expect(d1Calistir(d, "*(i)").haritalar[0].sebep).toBe("su");
  });
  it("her haritada geçmeli", () => {
    const d: D1Dunya = { haritalar: [["#####", "#R H#", "#####"], ["######", "#R  H#", "######"]], yon: 1, hedef: { ulas: true }, toplama: "yok" };
    const s = d1Calistir(d, "ii");
    expect(s.basarili).toBe(false);
    expect(s.haritalar.map((h) => h.basarili)).toEqual([true, false]);
    expect(d1Calistir(d, "*(i)").basarili).toBe(true);
  });
});

describe("Düzey I olay kipi", () => {
  const d: D1Dunya = { haritalar: [["#########", "#R    HW#", "#########"]], yon: 1, hedef: { ulas: true }, toplama: "yok", olayKipi: true, olaySirasi: ["bayrak", "bosluk", "bosluk"] };
  it("şapkasız blok çalışmaz", () => {
    expect(d1Calistir(d, "iiiii").haritalar[0].sebep).toBe("hedef_eksik");
  });
  it("tekrar eden olay iki kez çalışır", () => {
    expect(d1Calistir(d, "{bayrak}(iii){bosluk}(i)").basarili).toBe(true);
    expect(d1Calistir({ ...d, olaySirasi: ["bayrak", "bosluk"] }, "{bayrak}(iii){bosluk}(i)").basarili).toBe(false);
  });
  it("suya değince Robi suya girmez, su programı çalışır", () => {
    const su: D1Dunya = { ...d, haritalar: [["#######", "#R  W #", "#######"]], hedef: { ulas: false }, olaySirasi: ["bayrak"] };
    const s = d1Calistir(su, "{bayrak}(4(i)){su}(rr)");
    expect(s.haritalar[0].sebep).toBeNull();
    expect(s.haritalar[0].sahne.x).toBe(2); // suya değince döndü, kalan adımı geri attı
    expect(s.haritalar[0].sahne.yon).toBe(3);
    expect(d1Calistir(su, "{bayrak}(4(i))").haritalar[0].sebep).toBe("su");
  });
  it("öğrenci olayları tek tek tetikleyebilir", () => {
    const s = new D1Sahne(d.haritalar[0], d, d1Ayristir("{>}(i){<}(ll)"));
    expect(s.olay(">")).toBeNull();
    expect(s.x).toBe(2);
    expect(s.olay("<")).toBeNull();
    expect(s.yon).toBe(3);
    expect(s.olay("^")).toBeNull();
    expect(s.kareler.at(-1)?.ne).toBe("olay");
  });
});

describe("Düzey I C++ görünümü", () => {
  it("olay yoksa her şey bayragaTiklaninca içinde, sayaçlar i, j", () => {
    expect(d1Cpp("2(3(i)r)e", "fideDik")).toBe(
      "void bayragaTiklaninca() {\n  for (int i = 0; i < 2; i++) {\n    for (int j = 0; j < 3; j++) {\n      ileri();\n    }\n    sagaDon();\n  }\n  fideDik();\n}");
  });
  it("değişken ilk atamada tanımlanır, koşullar ve tanımlar", () => {
    expect(d1Cpp("[un=0][un+1][un=2]~[un<5](i)?[un=5](@<)")).toBe(
      "void bayragaTiklaninca() {\n  int un = 0;\n  un = un + 1;\n  un = 2;\n  while (un < 5) {\n    ileri();\n  }\n  if (un == 5) {\n    yoneBak(BATI);\n  }\n}");
    expect(d1Cpp("!A(p(i))A3", "eylem", { A: "basamakIn" })).toBe(
      "void basamakIn(int adim) {\n  for (int i = 0; i < adim; i++) {\n    ileri();\n  }\n}\n\nvoid bayragaTiklaninca() {\n  basamakIn(3);\n}");
  });
  it("olay şapkaları ayrı void bölümleri", () => {
    expect(d1Cpp("{bayrak}(i){su}(r)")).toBe("void bayragaTiklaninca() {\n  ileri();\n}\n\nvoid suyaDeginince() {\n  sagaDon();\n}");
  });
});
