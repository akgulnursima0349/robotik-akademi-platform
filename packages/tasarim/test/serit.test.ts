// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { platformSeridi, SON_YER_ANAHTARI, sonYeriOku, sonYeriYaz } from "../src/serit";

describe("platform şeridi", () => {
  beforeEach(() => localStorage.clear());
  it("geri bağlantısı atölyeye, logo portala gider; ders adı ve yeri görünür", () => {
    const s = platformSeridi({ kok: "../", atolyeAdresi: "#atolye/arduino", atolye: "Arduino", baslik: "LED ve direnç", konum: "Işık ve düğme · 1/3" });
    expect(s.querySelector("#sra-serit-geri")?.getAttribute("href")).toBe("../#atolye/arduino");
    expect(s.querySelector(".sra-serit__logo")?.getAttribute("href")).toBe("../");
    expect(s.textContent).toContain("LED ve direnç");
    expect(s.textContent).toContain("Işık ve düğme · 1/3");
  });
  it("sonAdres verilince son kalınan yer yazılır; verilmezse yazılmaz", () => {
    platformSeridi({ kok: "../", atolyeAdresi: "#atolye/kodla-oyna", atolye: "Kodla Oyna" });
    expect(sonYeriOku()).toBeNull();
    platformSeridi({ kok: "../", atolyeAdresi: "#atolye/cpp", atolye: "C++", baslik: "Merhaba, C++", sonAdres: "oyun/cpp.html#merhaba" });
    expect(sonYeriOku()).toMatchObject({ adres: "oyun/cpp.html#merhaba", ad: "Merhaba, C++", atolye: "C++" });
  });
  it("bozuk ya da dış adresli kayıt okunmaz", () => {
    localStorage.setItem(SON_YER_ANAHTARI, "{bozuk");
    expect(sonYeriOku()).toBeNull();
    sonYeriYaz({ adres: "javascript:alert(1)", ad: "x", atolye: "y" });
    expect(sonYeriOku()).toBeNull();
    sonYeriYaz({ adres: "https://ornek.com", ad: "x", atolye: "y" });
    expect(sonYeriOku()).toBeNull();
  });
});
