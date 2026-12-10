/* Arduino Atölyesi: portaldaki dersler oyunun laboratuvarlarına bağlı */
import { describe, expect, it } from "vitest";
import { ARDUINO, ARDUINO_DERSLERI, arduinoKaydiOku, arduinoSonraki } from "@sra/mufredat/arduino";
import { atolyeOzeti, modulIlerlemeleri } from "@sra/mufredat";
import { LABLAR } from "../src/veri/lablar";

describe("Arduino Atölyesi", () => {
  it("her dersin oyunda bir laboratuvarı var; kimlikler tekil", () => {
    for (const d of ARDUINO_DERSLERI) expect(LABLAR[d.kimlik as keyof typeof LABLAR], d.kimlik).toBeTruthy();
    expect(new Set(ARDUINO_DERSLERI.map((d) => d.kimlik)).size).toBe(ARDUINO_DERSLERI.length);
    expect(ARDUINO_DERSLERI.length).toBe(17);
  });
  it("metinler oyunun kişilerinden söz etmiyor; her derste 3 madde var", () => {
    for (const d of ARDUINO_DERSLERI) {
      expect(`${d.gorev} ${d.sonuc.metin}`, d.kimlik).not.toMatch(/Halil|madenci|Mehmet|Mustafa|Fatma|Selim|Karabaş|Osman|Ayşe/);
      expect(d.maddeler.length, d.kimlik).toBe(3);
    }
  });
  it("dersler atölye sayfasında açılır; sıradaki ders", () => {
    expect(ARDUINO.moduller.flatMap((m) => m.dersler).every((d) => d.adres === `oyun/atolye.html#${d.kimlik}` && d.tur === "gorev")).toBe(true);
    expect(arduinoSonraki("fener")?.kimlik).toBe("mors");
    expect(arduinoSonraki("sumo")).toBeNull();
  });
  it("kayıt okunur, bozuk kayıt boş sayılır; ilerleme ve kilitler", () => {
    expect(arduinoKaydiOku("{bozuk").gorevler).toEqual({});
    const k = arduinoKaydiOku(JSON.stringify({ gorevler: { fener: { yildiz: 3 }, mors: { yildiz: 7 } }, programlar: { fener: {} } }));
    expect(k.gorevler).toEqual({ fener: { yildiz: 3 }, mors: { yildiz: 3 } });
    const isik = [...modulIlerlemeleri(ARDUINO, k).values()].find((m) => m.modul.kimlik === "isik")!;
    expect(isik.dersler.map((d) => d.durum)).toEqual(["bitti", "bitti", "acik"]);
    expect(atolyeOzeti(ARDUINO, k).biten).toBe(2);
  });
});
