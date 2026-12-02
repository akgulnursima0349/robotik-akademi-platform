import { describe, expect, it } from "vitest";
import { devreDegerlendir, koduOku, BASLANGIC_KODU, type Devre } from "../src/lab/devre";

const dogru: Devre = {
  parcalar: [{ ad: "led", sol: { sutun: 5, satir: "c" }, yon: 1 }, { ad: "r220", sol: { sutun: 6, satir: "b" }, yon: 1 }],
  kablolar: [
    { a: { tur: "pin", pin: "13" }, b: { tur: "delik", delik: { sutun: 5, satir: "a" } } },
    { a: { tur: "delik", delik: { sutun: 10, satir: "a" } }, b: { tur: "delik", delik: { sutun: 10, satir: "-" } } },
    { a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { sutun: 1, satir: "-" } } }
  ]
};
describe("devre", () => {
  it("pin → LED → direnç → − rayı → GND yanar", () => { expect(devreDegerlendir(dogru, "13")).toEqual({ durum: "yanar", pin: "13", direnc: "r220" }); });
  it("ters LED", () => { const d = structuredClone(dogru); d.parcalar[0].yon = -1; expect(devreDegerlendir(d, "13")).toMatchObject({ kod: "ters" }); });
  it("direnç yok", () => { const d = structuredClone(dogru); d.parcalar.pop(); d.kablolar[1] = { a: { tur: "delik", delik: { sutun: 6, satir: "a" } }, b: { tur: "delik", delik: { sutun: 6, satir: "-" } } }; expect(devreDegerlendir(d, "13")).toMatchObject({ kod: "direncsiz" }); });
  it("yanlış pin", () => { expect(devreDegerlendir(dogru, "8")).toMatchObject({ kod: "pin-farkli", kabloPini: "13" }); });
  it("GND kablosu yok", () => { const d = structuredClone(dogru); d.kablolar.pop(); expect(devreDegerlendir(d, "13")).toMatchObject({ kod: "acik" }); });
  it("10 kΩ ile de yanar ama direnç bildirilir", () => { const d = structuredClone(dogru); d.parcalar[1].ad = "r10k"; expect(devreDegerlendir(d, "13")).toMatchObject({ durum: "yanar", direnc: "r10k" }); });
  it("kısa devre", () => { const d = structuredClone(dogru); d.kablolar.push({ a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { sutun: 2, satir: "-" } } }); expect(devreDegerlendir(d, "13")).toMatchObject({ kod: "kisa" }); });
});
describe("kod", () => {
  const k = (p: string) => BASLANGIC_KODU.replaceAll("__", p);
  it("doğru kod", () => { expect(koduOku(k("13"))).toEqual({ durum: "tamam", pin: "13", isik: "surekli" }); });
  it("boşluk doldurulmamış", () => { expect(koduOku(BASLANGIC_KODU)).toMatchObject({ durum: "hata", satir: 3 }); });
  it("noktalı virgül eksik", () => { expect(koduOku(k("13").replace("HIGH);", "HIGH)"))).toMatchObject({ durum: "hata", satir: 7 }); });
  it("büyük-küçük harf", () => { expect(koduOku(k("13").replace("digitalWrite", "digitalwrite"))).toMatchObject({ durum: "hata", satir: 7 }); });
  it("OUTPUT yok → sönük", () => { expect(koduOku(k("13").replace(/  pinMode.*\n/, ""))).toMatchObject({ durum: "tamam", isik: "sonuk" }); });
  it("yanıp sönme ve değişken", () => {
    const m = "int led = 9;\nvoid setup() {\n  pinMode(led, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(led, HIGH);\n  delay(300);\n  digitalWrite(led, LOW);\n  delay(300);\n}\n";
    expect(koduOku(m)).toEqual({ durum: "tamam", pin: "9", isik: "yanip-soner", sure: 600 });
  });
  it("pinMode başka pine yazılmış → sönük", () => { expect(koduOku(k("13").replace("digitalWrite(13", "digitalWrite(12"))).toMatchObject({ durum: "tamam", pin: "12", isik: "sonuk" }); });
});

import { sensorDegerlendir, sensorKoduOku, SENSOR_KODU } from "../src/lab/devre";
describe("DHT11 devresi", () => {
  const d = (ek: Devre["kablolar"] = []): Devre => ({
    parcalar: [{ ad: "dht11", sol: { sutun: 3, satir: "c" }, yon: 1 }],
    kablolar: [
      { a: { tur: "pin", pin: "2" }, b: { tur: "delik", delik: { sutun: 3, satir: "a" } } },
      { a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { sutun: 4, satir: "a" } } },
      { a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { sutun: 5, satir: "a" } } },
      ...ek
    ]
  });
  it("doğru bağlantı", () => { expect(sensorDegerlendir(d(), "2")).toEqual({ durum: "tamam", dataPini: "2" }); });
  it("DATA farklı pinde", () => { expect(sensorDegerlendir(d(), "4")).toMatchObject({ kod: "data-farkli", dataPini: "2" }); });
  it("VCC-GND ters", () => {
    const x = d(); x.kablolar[1].a = { tur: "pin", pin: "GND" }; x.kablolar[2].a = { tur: "pin", pin: "5V" };
    expect(sensorDegerlendir(x, "2")).toMatchObject({ kod: "ters-besleme" });
  });
  it("GND eksik", () => { const x = d(); x.kablolar.pop(); expect(sensorDegerlendir(x, "2")).toMatchObject({ kod: "gnd-yok" }); });
});
describe("sensör kodu", () => {
  const k = (pin: string, op: string) => SENSOR_KODU.replace("dht(__", `dht(${pin}`).replace("sicaklik __ 0", `sicaklik ${op} 0`);
  it("boşluk", () => { expect(sensorKoduOku(SENSOR_KODU)).toMatchObject({ durum: "hata", satir: 3 }); });
  it("doğru kod: soğukta yanar, sıcakta söner", () => {
    const r = sensorKoduOku(k("2", "<")); if (r.durum !== "tamam") throw new Error(r.mesaj);
    expect([r.dataPini, r.baud, r.yazilan, r.ledPini, r.ledCikis, r.bekleme]).toEqual(["2", 9600, "sicaklik", "13", true, 1000]);
    expect(r.led(-12, 70)).toBe("HIGH"); expect(r.led(18, 40)).toBe("LOW");
  });
  it("ters koşul", () => { const r = sensorKoduOku(k("2", ">")); if (r.durum !== "tamam") throw 0; expect(r.led(-12, 70)).toBe("LOW"); expect(r.led(18, 40)).toBe("HIGH"); });
  it("Serial.begin yok", () => { const r = sensorKoduOku(k("2", "<").replace("  Serial.begin(9600);\n", "")); expect(r).toMatchObject({ durum: "tamam", baud: null }); });
  it("noktalı virgül", () => { expect(sensorKoduOku(k("2", "<").replace("dht.begin();", "dht.begin()"))).toMatchObject({ durum: "hata", satir: 7 }); });
  it("DHT22", () => { expect(sensorKoduOku(k("2", "<").replace("DHT11)", "DHT22)"))).toMatchObject({ durum: "hata" }); });
});
