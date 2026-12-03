import { beforeAll, describe, expect, it } from "vitest";
import "blockly/blocks";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod, cAdi } from "../src/lab/blok/uretici";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { calistir, MASA_PISTI, YAYLA_PISTI } from "../src/lab/cizgi";
import { kodKontrolcusu } from "../src/lab/mbot/mbot";
import { BLOK_COZUMLERI } from "./cozumler";

beforeAll(() => bloklariTanimla());

describe("bloklardan kod üretimi", () => {
  it("fener: Arduino başladığında → setup, sürekli tekrarla → loop", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.fener);
    expect(kod).toContain("void setup() {\n  pinMode(13, OUTPUT);\n}");
    expect(kod).toContain("void loop() {\n  digitalWrite(13, HIGH);\n}");
    const k = new SanalKart({ parcalar: [], kablolar: [] }, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle(kod).program, k);
    y.calistir(100000);
    expect(k.surus.get("13")).toEqual({ mod: "cikis", v: 5 });
  });
  it("don uyarısı: DHT kitaplığı, nesne ve begin kendiliğinden eklenir", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.sicaklik);
    expect(kod).toContain("#include <DHT.h>");
    expect(kod).toContain("DHT dht_2(2, DHT11);");
    expect(kod).toContain("  dht_2.begin();");
    expect(kod).toMatch(/if \(dht_2\.readTemperature\(\) < 0\) \{/);
    expect(() => derle(kod)).not.toThrow();
  });
  it("değişkenler float olarak tanımlanır, Türkçe adlar sadeleşir", () => {
    expect(cAdi("sıcaklık değeri")).toBe("sicaklik_degeri");
    expect(cAdi("2x")).toBe("d_2x");
    expect(cAdi("delay")).toBe("delay_");
    const kod = jsondanKod(BLOK_COZUMLERI.degisken);
    expect(kod).toContain("float sayac = 0;");
    expect(kod).toContain("sayac += 1;");
    expect(() => derle(kod)).not.toThrow();
  });
  it("mBot çizgi izleme blokları derlenir ve masa pistini bitirir", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.cizgi);
    expect(kod).toContain("#include <MeMCore.h>");
    expect(kod).toContain("MeLineFollower cizgi_2(2);");
    expect(kod).toContain("void hareket(int yon, int hiz)");
    const s = calistir(MASA_PISTI, kodKontrolcusu(kod), 90);
    expect(s.sonuc).toBe("tamam");
    expect(calistir(YAYLA_PISTI, kodKontrolcusu(kod), 120).sonuc).toBe("tamam");
  });
  it("mBot süreyle hareket: 1 saniye ileri gider ve durur", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.sure);
    const k = kodKontrolcusu(kod);
    const s = calistir(MASA_PISTI, k, 3);
    expect(s.sonuc).not.toBe("hata");
    expect(k.kart.motor.get(10)).toBe(0);
  });
  it("kesik için kural yazılmazsa robot kesikte durur (beyaz-beyaz)", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.cizgiKesiksiz);
    const s = calistir(MASA_PISTI, kodKontrolcusu(kod), 60);
    expect(["durdu", "cikti"]).toContain(s.sonuc);
  });
});
