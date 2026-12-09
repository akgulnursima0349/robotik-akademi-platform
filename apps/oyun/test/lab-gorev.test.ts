/* Laboratuvar görevleri baştan sona, arayüzsüz: devre kurulur, kod yorumlayıcıda çalışır, başarı gözlemle verilir.
   Doğru ama farklı yazılmış programlar da kabul edilmeli. */
import { describe, expect, it } from "vitest";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, type Anlik } from "../src/lab/kabuk/gozlem";
import type { Devre } from "../src/lab/devre/devre";
import type { PinAdi, Satir, Uc } from "../src/lab/devre/tahta";
import type { LabTanimi } from "../src/lab/kabuk/tanim";
import { LABLAR } from "../src/veri/lablar";
import { calistir, MASA_PISTI } from "../src/lab/cizgi";
import { kodKontrolcusu } from "../src/lab/mbot/mbot";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod } from "../src/lab/blok/uretici";
import { BLOK_COZUMLERI } from "./cozumler";

const d = (satir: Satir, sutun: number): Uc => ({ tur: "delik", delik: { satir, sutun } });
const pin = (p: PinAdi): Uc => ({ tur: "pin", pin: p });
let n = 0;
const k = (a: Uc, b: Uc) => ({ id: `k${n++}`, a, b });

/** pin → LED (anot) → 220 Ω → GND */
function fenerDevresi(ledPin: PinAdi = "13"): Devre {
  return {
    parcalar: [{ id: "led", tur: "led-kirmizi", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 }],
    kablolar: [k(pin(ledPin), d("a", 5)), k(d("a", 10), pin("GND"))]
  };
}
function sicaklikDevresi(): Devre {
  const f = fenerDevresi();
  return {
    parcalar: [...f.parcalar, { id: "dht", tur: "dht11", konum: { satir: "c", sutun: 14 }, yon: 1 }],
    kablolar: [...f.kablolar, k(pin("2"), d("a", 14)), k(pin("5V"), d("a", 15)), k(pin("GND"), d("a", 16))]
  };
}

/** buton pin 2 ile GND arasında, LED pin 13'te (INPUT_PULLUP ile kullanılır) */
function morsDevresi(): Devre {
  const f = fenerDevresi();
  return {
    parcalar: [...f.parcalar, { id: "buton", tur: "buton", konum: { satir: "e", sutun: 14 }, yon: 1 }],
    kablolar: [...f.kablolar, k(pin("2"), d("a", 14)), k(d("a", 16), pin("GND"))]
  };
}
/** butona basma düzeni: [başlangıç ms, bitiş ms] aralıklarında basılı (8 saniyelik döngü) */
const BASMA: [number, number][] = [[500, 800], [1500, 2700], [3500, 3700], [4500, 6000]];

/** görevi arayüzsüz oynatır; ortam düğmesi sırayla değiştirilir, buton varsa BASMA düzeniyle basılır. Dönüş: görev bitti mi */
function oyna(t: LabTanimi, devre: Devre, kod: string, saniye = 8): { basarili: boolean; seri: string } {
  const ortam = { sicaklik: 20, nem: 40, isik: 100, ...t.ortam };
  const kart = new SanalKart(devre, ortam);
  const y = new Yorumlayici(derle(kod).program, kart);
  kart.zaman = () => y.zaman;
  const g = new Gozlemci(t.basari);
  let sira = 0, basarili = false;
  for (let ms = 0; ms < saniye * 1000 && !basarili; ms += 20) {
    /* ortam düğmesi süre boyunca sırayla bütün durumlara geçer (ör. pencere açık → kapalı; gündüz → akşam → gece) */
    if (t.ortamDugmesi) {
      const n = t.ortamDugmesi.length, yeni = Math.min(n - 1, Math.floor(ms / ((saniye * 1000) / n)));
      if (yeni !== sira || ms === 0) { sira = yeni; Object.assign(ortam, t.ortamDugmesi[sira].ortam); kart.bozul(); }
    }
    const buton = devre.parcalar.find((p) => p.tur === "buton");
    if (buton) { const b = BASMA.some(([x, z]) => ms >= x && ms < z); if (!!buton.basili !== b) { buton.basili = b; kart.bozul(); } }
    y.calistir((ms + 20) * 1000);
    const a: Anlik = { devre, durum: kart.durum, calisiyor: y.durum === "calisiyor", ortam: t.ortamDugmesi ? t.ortamDugmesi[sira].id : null, sicaklik: ortam.sicaklik, seri: kart.seri, pistBitti: false, pistIlerleme: 0 };
    basarili = g.guncelle(a, 20).every(Boolean);
  }
  return { basarili, seri: kart.seri };
}

/** 5V → LDR → A0 → 10 kΩ → GND; LED pin 13'te */
function iskeleDevresi(ters = false): Devre {
  const f = fenerDevresi();
  return {
    parcalar: [...f.parcalar, { id: "ldr", tur: "ldr", konum: { satir: "c", sutun: 13 }, yon: 1 }, { id: "r10", tur: "r10k", konum: { satir: "d", sutun: 15 }, yon: 1 }],
    kablolar: [...f.kablolar, k(pin(ters ? "GND" : "5V"), d("a", 13)), k(pin("A0"), d("a", 15)), k(d("a", 19), pin(ters ? "5V" : "GND"))]
  };
}

describe("iskele feneri görevi", () => {
  const t = LABLAR.iskele;
  it("örnek çözüm görevi bitirir", () => { expect(oyna(t, iskeleDevresi(), t.cozum, 9).basarili).toBe(true); });
  it("farklı doğru çözüm 1: eşik değişkende, koşul > ile ve ters dallı", () => {
    const kod = "int esik = 400;\nvoid setup() { Serial.begin(9600); pinMode(13, OUTPUT); }\nvoid loop() {\n  int deger = analogRead(A0);\n  Serial.println(deger);\n  if (deger > esik) { digitalWrite(13, LOW); } else { digitalWrite(13, HIGH); }\n  delay(100);\n}\n";
    expect(oyna(t, iskeleDevresi(), kod, 9).basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: gerilim bölücü ters (LDR GND tarafında), koşul ters", () => {
    expect(oyna(t, iskeleDevresi(true), t.cozum.replace("isik < 300", "isik > 700"), 9).basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: map ile yüzdeye çevirip eşik", () => {
    const kod = "void setup() { Serial.begin(9600); pinMode(13, OUTPUT); }\nvoid loop() {\n  int yuzde = map(analogRead(A0), 0, 1023, 0, 100);\n  Serial.println(yuzde);\n  digitalWrite(13, yuzde < 25 ? HIGH : LOW);\n  delay(250);\n}\n";
    expect(oyna(t, iskeleDevresi(), kod, 9).basarili).toBe(true);
  });
  it("blok çözümü de görevi bitirir", () => { bloklariTanimla(); expect(oyna(t, iskeleDevresi(), jsondanKod(BLOK_COZUMLERI.iskele), 9).basarili).toBe(true); });
  it("koşul ters (aydınlıkta yanıyor): görev bitmez", () => { expect(oyna(t, iskeleDevresi(), t.cozum.replace("isik < 300", "isik > 300"), 9).basarili).toBe(false); });
  it("eşik çok yüksek (gündüz de yanıyor): görev bitmez", () => { expect(oyna(t, iskeleDevresi(), t.cozum.replace("isik < 300", "isik < 1000"), 9).basarili).toBe(false); });
  it("seri ekrana yazmayan program: görev bitmez", () => { expect(oyna(t, iskeleDevresi(), t.cozum.replace("  Serial.println(isik);\n", ""), 9).basarili).toBe(false); });
});

describe("Mors feneri görevi", () => {
  const t = LABLAR.mors;
  it("örnek çözüm görevi bitirir", () => { expect(oyna(t, morsDevresi(), t.cozum).basarili).toBe(true); });
  it("farklı doğru çözüm 1: okunan değer değişkende, koşul HIGH ile ve ters dallı", () => {
    const kod = "const int BUTON = 2;\nconst int LED = 13;\nvoid setup() { pinMode(BUTON, INPUT_PULLUP); pinMode(LED, OUTPUT); }\nvoid loop() {\n  int durum = digitalRead(BUTON);\n  if (durum == HIGH) digitalWrite(LED, LOW);\n  else digitalWrite(LED, HIGH);\n}\n";
    expect(oyna(t, morsDevresi(), kod).basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: okunanın tersini doğrudan LED'e yazmak", () => {
    expect(oyna(t, morsDevresi(), "void setup() { pinMode(2, INPUT_PULLUP); pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, !digitalRead(2)); }").basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: kısa bekleme ile (delay 10)", () => {
    expect(oyna(t, morsDevresi(), "void setup() { pinMode(2, INPUT_PULLUP); pinMode(13, OUTPUT); }\nvoid loop() { if (digitalRead(2) == LOW) { digitalWrite(13, HIGH); } else { digitalWrite(13, LOW); } delay(10); }").basarili).toBe(true);
  });
  it("blok çözümü de görevi bitirir", () => { bloklariTanimla(); expect(oyna(t, morsDevresi(), jsondanKod(BLOK_COZUMLERI.mors)).basarili).toBe(true); });
  it("LED hep yanık: buton bırakılınca sönmediği için görev bitmez", () => {
    expect(oyna(t, morsDevresi(), "void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); }").basarili).toBe(false);
  });
  it("koşul ters (HIGH iken yak): görev bitmez", () => { expect(oyna(t, morsDevresi(), t.cozum.replace("== LOW", "== HIGH")).basarili).toBe(false); });
  it("butonsuz devre: görev bitmez", () => { expect(oyna(t, fenerDevresi(), t.cozum).basarili).toBe(false); });
});

describe("fener görevi", () => {
  const t = LABLAR.fener;
  it("örnek çözüm görevi bitirir", () => { expect(oyna(t, fenerDevresi(), t.cozum).basarili).toBe(true); });
  it("farklı doğru çözüm 1: pin bir değişkende", () => {
    expect(oyna(t, fenerDevresi("7"), "int fener = 7;\nvoid setup() { pinMode(fener, OUTPUT); }\nvoid loop() { digitalWrite(fener, HIGH); }").basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: LED_BUILTIN ve #define", () => {
    expect(oyna(t, fenerDevresi("13"), "#define ISIK LED_BUILTIN\nvoid setup() { pinMode(ISIK, OUTPUT); digitalWrite(ISIK, HIGH); }\nvoid loop() { }").basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: setup içinde for ile yakıp loop'ta açık tutma", () => {
    expect(oyna(t, fenerDevresi("12"), "void setup() {\n  for (int p = 12; p <= 12; p++) pinMode(p, OUTPUT);\n}\nvoid loop() {\n  digitalWrite(12, HIGH);\n  delay(100);\n}").basarili).toBe(true);
  });
  it("blok çözümü de görevi bitirir", () => { bloklariTanimla(); expect(oyna(t, fenerDevresi(), jsondanKod(BLOK_COZUMLERI.fener)).basarili).toBe(true); });
  it("kodda yanlış pin: LED yanmaz, görev bitmez", () => { expect(oyna(t, fenerDevresi("13"), "void setup() { pinMode(12, OUTPUT); }\nvoid loop() { digitalWrite(12, HIGH); }").basarili).toBe(false); });
  it("10 kΩ ile çok sönük: görev bitmez", () => {
    const dv = fenerDevresi(); dv.parcalar[1] = { ...dv.parcalar[1], tur: "r10k" };
    expect(oyna(t, dv, t.cozum).basarili).toBe(false);
  });
  it("yanıp sönen fener (500 ms) 1,5 saniye kesintisiz yanmadığı için görevi bitirmez", () => {
    expect(oyna(t, fenerDevresi(), "void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }").basarili).toBe(false);
  });
});

describe("don uyarısı görevi", () => {
  const t = LABLAR.sicaklik;
  it("örnek çözüm görevi bitirir", () => {
    const r = oyna(t, sicaklikDevresi(), t.cozum);
    expect(r.seri).toContain("-12.00");
    expect(r.basarili).toBe(true);
  });
  it("blok çözümü görevi bitirir", () => { bloklariTanimla(); expect(oyna(t, sicaklikDevresi(), jsondanKod(BLOK_COZUMLERI.sicaklik)).basarili).toBe(true); });
  it("farklı doğru çözüm: eşik değişkende, koşul ters yazılmış (sicaklik >= 0 ise söndür)", () => {
    const kod = "#include <DHT.h>\nDHT sensor(2, DHT11);\nconst int esik = 0;\nvoid setup() { Serial.begin(9600); sensor.begin(); pinMode(13, OUTPUT); }\nvoid loop() {\n  float s = sensor.readTemperature();\n  Serial.println(s);\n  if (s >= esik) digitalWrite(13, LOW);\n  else digitalWrite(13, HIGH);\n  delay(500);\n}";
    expect(oyna(t, sicaklikDevresi(), kod).basarili).toBe(true);
  });
  it("koşul ters: görev bitmez", () => { expect(oyna(t, sicaklikDevresi(), t.cozum.replace("sicaklik < 0", "sicaklik > 0")).basarili).toBe(false); });
  it("sensör yanlış bağlı: seri ekranda nan, görev bitmez", () => {
    const dv = sicaklikDevresi(); dv.kablolar = dv.kablolar.filter((x) => !(x.a.tur === "pin" && x.a.pin === "5V"));
    const r = oyna(t, dv, t.cozum);
    expect(r.seri).toContain("nan"); expect(r.basarili).toBe(false);
  });
});

describe("çizgi izleme görevi", () => {
  it("örnek çözüm (elle yazılmış MeMCore kodu) masa pistini bitirir", () => {
    expect(calistir(MASA_PISTI, kodKontrolcusu(LABLAR.cizgi.cozum), 90).sonuc).toBe("tamam");
  });
  it("başlangıç blokları yalnız düz yolu gider", () => {
    bloklariTanimla();
    const s = calistir(MASA_PISTI, kodKontrolcusu(jsondanKod(LABLAR.cizgi.baslangic.bloklar!)), 90);
    expect(s.sonuc).not.toBe("tamam");
    expect(s.ilerleme).toBeGreaterThan(0.1);
  });
  it("bütün görevlerin örnek çözümleri ve başlangıç blokları derlenir", () => {
    bloklariTanimla();
    for (const t of Object.values(LABLAR)) {
      expect(() => derle(t.cozum), t.id).not.toThrow();
      expect(() => derle(t.baslangic.bloklar ? jsondanKod(t.baslangic.bloklar) : t.baslangic.kod), t.id).not.toThrow();
    }
  });
});
