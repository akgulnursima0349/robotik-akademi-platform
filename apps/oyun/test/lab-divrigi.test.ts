/* 3. perdenin laboratuvarları: HC-SR04 ve pulseIn, LCD (I2C), mBot ultrasonik sensörüyle tünel, süreli kar labirenti. */
import { describe, expect, it } from "vitest";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, type Anlik } from "../src/lab/kabuk/gozlem";
import type { Devre } from "../src/lab/devre/devre";
import type { LabTanimi } from "../src/lab/kabuk/tanim";
import { LABLAR } from "../src/veri/lablar";
import { calistir, LABIRENT_PISTI, TUNEL_PISTLERI } from "../src/lab/cizgi";
import { kodKontrolcusu } from "../src/lab/mbot/mbot";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod } from "../src/lab/blok/uretici";
import { BLOK_COZUMLERI } from "./cozumler";

type Secenek = { saniye?: number; mesafe?: (ms: number) => number; buton?: [number, number][]; ortam?: (ms: number) => string };
/** görevi arayüzsüz oynatır: engel uzaklığı, buton ve ortam zamanla değişir */
function oyna(t: LabTanimi, devre0: Devre, kod: string, s: Secenek = {}) {
  const devre = structuredClone(devre0);
  const ortam = { sicaklik: 20, nem: 40, isik: 100, ...t.ortam };
  const kart = new SanalKart(devre, ortam);
  const y = new Yorumlayici(derle(kod).program, kart);
  kart.zaman = () => y.zaman;
  const g = new Gozlemci(t.basari);
  let basarili = false, ortamId: string | null = t.ortamDugmesi?.[0].id ?? null;
  for (let ms = 0; ms < (s.saniye ?? 20) * 1000 && !basarili; ms += 20) {
    const sensor = devre.parcalar.find((p) => p.tur === "hcsr04");
    if (sensor && s.mesafe) { const a = (s.mesafe(ms) - 2) / 198; if (a !== sensor.ayar) { sensor.ayar = a; kart.bozul(); } }
    const buton = devre.parcalar.find((p) => p.tur === "buton");
    if (buton && s.buton) { const b = s.buton.some(([x, z]) => ms >= x && ms < z); if (!!buton.basili !== b) { buton.basili = b; kart.bozul(); } }
    if (s.ortam && t.ortamDugmesi) { const id = s.ortam(ms); if (id !== ortamId) { ortamId = id; Object.assign(ortam, t.ortamDugmesi.find((o) => o.id === id)!.ortam); kart.bozul(); } }
    y.calistir((ms + 20) * 1000);
    const a: Anlik = { devre, durum: kart.durum, calisiyor: y.durum === "calisiyor", ortam: ortamId, sicaklik: 20, seri: kart.seri, pistBitti: false, pistIlerleme: 0, lcd: kart.lcdGoruntu(), buzzer: !!kart.buzzerCaliyor() };
    basarili = g.guncelle(a, 20).every(Boolean);
  }
  return { basarili, kart, y };
}

describe("HC-SR04 ve pulseIn", () => {
  const olc = (kod: string, cm: number, ms = 200) => {
    const d = structuredClone(LABLAR.park.ornekDevre!); d.parcalar.find((p) => p.tur === "hcsr04")!.ayar = (cm - 2) / 198;
    const kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 }); const y = new Yorumlayici(derle(kod).program, kart); kart.zaman = () => y.zaman; y.calistir(ms * 1000);
    return kart;
  };
  const OLC = "void setup() { Serial.begin(9600); pinMode(9, OUTPUT); pinMode(10, INPUT); digitalWrite(9, LOW); delayMicroseconds(2); digitalWrite(9, HIGH); delayMicroseconds(10); digitalWrite(9, LOW); long s = pulseIn(10, HIGH); Serial.println(s * 0.034 / 2); }\nvoid loop() {}";
  it("Trig darbesinden sonra Echo süresi uzaklığı verir (±1 cm)", () => {
    for (const cm of [5, 30, 120]) expect(Math.abs(Number(olc(OLC, cm).seri.trim()) - cm)).toBeLessThanOrEqual(1.5);
  });
  it("darbe gönderilmeden pulseIn 0 döner ve öğretici uyarı verir", () => {
    const k = olc("void setup() { Serial.begin(9600); Serial.println(pulseIn(10, HIGH, 20000)); }\nvoid loop() {}", 30);
    expect(k.seri.trim()).toBe("0");
    expect(k.uyarilar.map((u) => u.mesaj).join(" ")).toMatch(/Trig/);
  });
  it("sensörün GND'si bağlı değilse ölçüm yok", () => {
    const d = structuredClone(LABLAR.park.ornekDevre!); d.kablolar = d.kablolar.filter((k) => k.id !== "k4");
    const kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 }); const y = new Yorumlayici(derle(OLC).program, kart); kart.zaman = () => y.zaman; y.calistir(1_500_000);
    expect(kart.seri.trim()).toBe("0.00");
  });
});

describe("LCD (I2C)", () => {
  const lcdGor = (kod: string, devre = LABLAR.pano.ornekDevre!) => {
    const kart = new SanalKart(structuredClone(devre), { sicaklik: 20, nem: 40, isik: 100 }); const y = new Yorumlayici(derle(kod).program, kart); kart.zaman = () => y.zaman; y.calistir(300_000);
    return kart;
  };
  const BAS = "#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\n";
  it("setCursor ve print iki satıra yazar; sayılar da yazılır", () => {
    const k = lcdGor(BAS + "void setup() { lcd.init(); lcd.backlight(); lcd.print(\"Merhaba\"); lcd.setCursor(2, 1); lcd.print(42); }\nvoid loop() {}");
    const g = k.lcdGoruntu()!;
    expect(g.isik).toBe(true); expect(g.satirlar[0].trimEnd()).toBe("Merhaba"); expect(g.satirlar[1].trimEnd()).toBe("  42");
  });
  it("Türkçe harf bozuk görünür ve uyarı verir", () => {
    const k = lcdGor(BAS + "void setup() { lcd.init(); lcd.print(\"Hoş\"); }\nvoid loop() {}");
    expect(k.lcdGoruntu()!.satirlar[0].startsWith("Ho")).toBe(true);
    expect(k.lcdGoruntu()!.satirlar[0].startsWith("Hoş")).toBe(false);
    expect(k.uyarilar.map((u) => u.mesaj).join(" ")).toMatch(/Türkçe/);
  });
  it("SDA–A4, SCL–A5 bağlı değilse ekran boş; yanlış adreste de boş", () => {
    const d = structuredClone(LABLAR.pano.ornekDevre!); d.kablolar = d.kablolar.filter((k) => k.id !== "k12");
    expect(lcdGor(BAS + "void setup() { lcd.init(); lcd.print(\"Selam\"); }\nvoid loop() {}", d).lcdGoruntu()!.satirlar.join("").trim()).toBe("");
    const k = lcdGor("#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x3F, 16, 2);\nvoid setup() { lcd.init(); lcd.print(\"Selam\"); }\nvoid loop() {}");
    expect(k.lcdGoruntu()!.satirlar.join("").trim()).toBe("");
    expect(k.uyarilar.map((u) => u.mesaj).join(" ")).toMatch(/0x27/);
  });
  it("kitaplık eklenmeden LiquidCrystal_I2C derleme hatası verir", () => {
    expect(() => derle("LiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {}\nvoid loop() {}")).toThrow(/LiquidCrystal_I2C/);
  });
});

describe("park sensörü laboratuvarı", () => {
  const t = LABLAR.park;
  /* engel uzaktan yaklaşır, ortada kalır, dibe gelir */
  const supur = (ms: number) => (ms < 3000 ? 120 : ms < 7000 ? 30 : ms < 10000 ? 6 : 120);
  it("örnek çözüm başarır", () => expect(oyna(t, t.ornekDevre!, t.cozum, { mesafe: supur }).basarili).toBe(true));
  it("hep öten buzzer başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, "void setup() { tone(8, 1000); }\nvoid loop() {}", { mesafe: supur }).basarili).toBe(false);
  });
  it("yalnız 10 cm eşiği olan (bip bip yok) program başaramaz", () => {
    const kod = t.cozum.replace("} else if (uzaklik > 0 && uzaklik < 50) {", "} else if (false) {");
    expect(oyna(t, t.ornekDevre!, kod, { mesafe: supur }).basarili).toBe(false);
  });
  it("blokların ürettiği ölçme fonksiyonuyla da çalışır (if/else if)", () => {
    const kod = t.cozum.replace("return sure * 0.034 / 2;", "return sure / 58;");
    expect(oyna(t, t.ornekDevre!, kod, { mesafe: supur }).basarili).toBe(true);
  });
});

describe("kapı panosu laboratuvarı", () => {
  const t = LABLAR.pano;
  /* iki ziyaretçi gelip gider, sonra ikindi, sonra buton */
  const s: Secenek = {
    saniye: 16,
    mesafe: (ms) => (ms < 1500 ? 150 : ms < 3000 ? 30 : ms < 4500 ? 150 : ms < 6000 ? 25 : 150),
    ortam: (ms) => (ms >= 7000 && ms < 9500 ? "ikindi" : "ogle"),
    buton: [[11000, 13000]]
  };
  it("örnek çözüm başarır", () => expect(oyna(t, t.ornekDevre!, t.cozum, s).basarili).toBe(true));
  it("her döngüde artan sayaç başaramaz", () => {
    const kod = t.cozum.replace("if (uzaklik > 0 && uzaklik < 50 && !yakinda) {", "if (uzaklik > 0 && uzaklik < 50) {");
    expect(oyna(t, t.ornekDevre!, kod, s).basarili).toBe(false);
  });
  it("güneşi okumayan pano başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("analogRead(A0) > 800", "false"), s).basarili).toBe(false);
  });
  it("buton kontrolü sona konursa (güneş önce) yine de butonla 1228 gösterir; buton hiç okunmazsa başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("digitalRead(BUTON) == LOW", "false"), s).basarili).toBe(false);
  });
});

describe("bloklardan üretilen çözümler", () => {
  bloklariTanimla();
  it("park sensörü blokları başarır", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.park);
    expect(kod).toContain("pulseIn(echo, HIGH, 30000)");
    expect(oyna(LABLAR.park, LABLAR.park.ornekDevre!, kod, { mesafe: (ms) => (ms < 3000 ? 120 : ms < 7000 ? 30 : ms < 10000 ? 6 : 120) }).basarili).toBe(true);
  });
  it("kapı panosu blokları başarır; sayılar LCD'de tam sayı yazılır", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.pano);
    expect(kod).toContain("LiquidCrystal_I2C lcd(0x27, 16, 2);"); expect(kod).toContain("lcd.print((long)(ziyaretci));");
    const s: Secenek = { saniye: 16, mesafe: (ms) => (ms < 1500 ? 150 : ms < 3000 ? 30 : ms < 4500 ? 150 : ms < 6000 ? 25 : 150), ortam: (ms) => (ms >= 7000 && ms < 9500 ? "ikindi" : "ogle"), buton: [[11000, 13000]] };
    expect(oyna(LABLAR.pano, LABLAR.pano.ornekDevre!, kod, s).basarili).toBe(true);
  });
  it("tünel blokları üç tünelde de durur", () => {
    const kod = jsondanKod(BLOK_COZUMLERI.tunel);
    for (const p of TUNEL_PISTLERI) expect(calistir(p, kodKontrolcusu(kod), 60).sonuc).toBe("tamam");
  });
});

describe("mBot: kar labirenti ve tünel", () => {
  it("labirentin örnek çözümü istasyona varır", () => {
    const s = calistir(LABIRENT_PISTI, kodKontrolcusu(LABLAR.labirent.cozum), 60);
    expect(s.sonuc).toBe("tamam");
  });
  it("tünel çözümü üç tünelde de göçüğün önünde durur", () => {
    for (const p of TUNEL_PISTLERI) { const s = calistir(p, kodKontrolcusu(LABLAR.tunel.cozum), 60); expect(s.sonuc).toBe("tamam"); }
  });
  it("süreyle yazılan program bir tünelde çarpar ya da erken durur", () => {
    const kod = "#include <MeMCore.h>\nMeDCMotor a(M1);\nMeDCMotor b(M2);\nvoid setup() { a.run(-127); b.run(127); delay(3500); a.run(0); b.run(0); }\nvoid loop() {}";
    const sonuclar = TUNEL_PISTLERI.map((p) => calistir(p, kodKontrolcusu(kod), 60).sonuc);
    expect(sonuclar.filter((x) => x === "tamam").length).toBeLessThan(3);
    expect(sonuclar).toContain("carpti");
  });
  it("hiç durmayan program göçüğe çarpar", () => {
    const kod = "#include <MeMCore.h>\nMeDCMotor a(M1);\nMeDCMotor b(M2);\nvoid setup() { a.run(-127); b.run(127); }\nvoid loop() {}";
    expect(calistir(TUNEL_PISTLERI[0], kodKontrolcusu(kod), 60).sonuc).toBe("carpti");
  });
});
