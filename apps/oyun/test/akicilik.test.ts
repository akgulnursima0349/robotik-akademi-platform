import { describe, expect, it } from "vitest";
import { AkicilikBekcisi } from "../src/cekirdek/akicilik";
import { altKalite, kaliteOner } from "../src/ayar/ayar";

const kosu = (b: AkicilikBekcisi, fps: number, sn: number) => { let d = false; for (let t = 0; t < sn; t += 1 / fps) d = b.olc(1 / fps) || d; return d; };

describe("akıcılık bekçisi", () => {
  it("akıcı oyunda kaliteye dokunmaz", () => { expect(kosu(new AkicilikBekcisi(), 60, 20)).toBe(false); });
  it("kare hızı sürekli düşükse düşürmeyi ister", () => { expect(kosu(new AkicilikBekcisi(), 15, 12)).toBe(true); });
  it("açılıştaki kısa takılmayı saymaz", () => {
    const b = new AkicilikBekcisi();
    expect(kosu(b, 10, 4)).toBe(false);
    expect(kosu(b, 60, 10)).toBe(false);
  });
  it("arada bir uzun kare ortancayı bozmaz", () => {
    const b = new AkicilikBekcisi(); let d = false;
    for (let i = 0; i < 900; i++) d = b.olc(i % 40 === 0 ? 0.2 : 1 / 60) || d;
    expect(d).toBe(false);
  });
  it("sekme arkadan dönünce gelen dev kareyi saymaz", () => { const b = new AkicilikBekcisi(26, 4, 0); expect(b.olc(3)).toBe(false); });
});

describe("kalite önerisi", () => {
  it("ekran kartına bakar", () => {
    expect(kaliteOner({ cekirdek: 8, bellek: 8, ekranKarti: "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))" })).toBe("dusuk");
    expect(kaliteOner({ cekirdek: 8, bellek: 8, ekranKarti: "ANGLE (Intel, Intel(R) HD Graphics 4000 Direct3D11)" })).toBe("dusuk");
    expect(kaliteOner({ cekirdek: 8, bellek: 8, ekranKarti: "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)" })).toBe("orta");
    expect(kaliteOner({ cekirdek: 8, bellek: 16, ekranKarti: "ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 Direct3D11)" })).toBe("yuksek");
  });
  it("bir alt basamak", () => { expect(altKalite("yuksek")).toBe("orta"); expect(altKalite("orta")).toBe("dusuk"); expect(altKalite("dusuk")).toBeNull(); });
});
