import { describe, expect, it } from "vitest";
import { derle, Yorumlayici, type Kart } from "../src/lab/arduino/yorumlayici";
import { DerlemeHatasi } from "../src/lab/arduino/hata";
import type { Deger, KitaplikNesnesi } from "../src/lab/arduino/deger";

/** Deneme kartı: pin olaylarını ve seri çıktıyı kaydeder, girdileri verilen işlevlerden okur */
function kart(girdi: { dijital?: (pin: number, t: number) => number; analog?: (pin: number, t: number) => number; sicaklik?: number; nem?: number } = {}) {
  const k = {
    zaman: () => 0,
    seri: "",
    baud: 0,
    pinler: new Map<number, number>(),
    modlar: new Map<number, number>(),
    olaylar: [] as { t: number; pin: number; v: number }[],
    uyarilar: [] as string[],
    sesler: [] as { pin: number; f: number }[]
  };
  const api: Kart = {
    pinMode: (p, m) => { k.modlar.set(p, m); },
    digitalWrite: (p, v) => { k.pinler.set(p, v); k.olaylar.push({ t: k.zaman(), pin: p, v }); },
    digitalRead: (p) => (girdi.dijital ? girdi.dijital(p, k.zaman()) : k.modlar.get(p) === 2 ? 1 : 0),
    analogWrite: (p, v) => { k.pinler.set(p, v); k.olaylar.push({ t: k.zaman(), pin: p, v }); },
    analogRead: (p) => (girdi.analog ? girdi.analog(p, k.zaman()) : 0),
    tone: (pin, f) => { k.sesler.push({ pin, f }); },
    noTone: () => {},
    seriBaslat: (b) => { k.baud = b; },
    seriYaz: (m) => { k.seri += m; },
    nesne: (sinif): KitaplikNesnesi => ({
      sinif,
      metot: (ad): Deger | void => {
        if (sinif === "DHT" && ad === "readTemperature") return { t: "float", v: girdi.sicaklik ?? 21 };
        if (sinif === "DHT" && ad === "readHumidity") return { t: "float", v: girdi.nem ?? 40 };
      }
    }),
    uyari: (m) => { k.uyarilar.push(m); }
  };
  return { k, api };
}
function calistir(kod: string, ms = 1000, girdi: Parameters<typeof kart>[0] = {}) {
  const { k, api } = kart(girdi);
  const y = new Yorumlayici(derle(kod).program, api);
  k.zaman = () => y.zaman / 1000;
  /* 10 ms adımlarla, gerçek oyundaki gibi */
  for (let t = 10; t <= ms; t += 10) y.calistir(t * 1000);
  return { ...k, y };
}
const hata = (kod: string): DerlemeHatasi => { try { derle(kod); } catch (h) { return h as DerlemeHatasi; } throw new Error("hata bekleniyordu"); };
const P = (govdeSetup: string, govdeLoop = "", ust = "") => `${ust}\nvoid setup() {\n${govdeSetup}\n}\nvoid loop() {\n${govdeLoop}\n}\n`;

describe("Arduino yorumlayıcısı: çalışan programlar", () => {
  it("1 · LED yakar", () => {
    const r = calistir(P("pinMode(13, OUTPUT);", "digitalWrite(13, HIGH);"), 100);
    expect(r.pinler.get(13)).toBe(1);
    expect(r.uyarilar).toEqual([]);
  });
  it("2 · pin numarası değişkende", () => {
    const r = calistir(P("pinMode(ledPin, OUTPUT);", "digitalWrite(ledPin, HIGH);", "int ledPin = 13;"), 100);
    expect(r.pinler.get(13)).toBe(1);
  });
  it("3 · const ve #define", () => {
    const r = calistir(P("pinMode(LED, OUTPUT); pinMode(diger, OUTPUT);", "digitalWrite(LED, HIGH); digitalWrite(diger, HIGH);", "#define LED 12\nconst int diger = LED_BUILTIN;"), 100);
    expect(r.pinler.get(12)).toBe(1); expect(r.pinler.get(13)).toBe(1);
  });
  it("4 · delay ile yanıp söner: 1 saniyede bir", () => {
    const r = calistir(P("pinMode(13, OUTPUT);", "digitalWrite(13, HIGH);\ndelay(500);\ndigitalWrite(13, LOW);\ndelay(500);"), 3000);
    const yanma = r.olaylar.filter((o) => o.v === 1).map((o) => Math.round(o.t));
    expect(yanma.slice(0, 3)).toEqual([0, 1000, 2000]);
  });
  it("5 · millis ile delay'siz yanıp sönme", () => {
    const kod = `const int led = 13;\nunsigned long once = 0;\nint durum = LOW;\nvoid setup() { pinMode(led, OUTPUT); }\nvoid loop() {\n  if (millis() - once >= 250) { once = millis(); durum = !durum; digitalWrite(led, durum); }\n}`;
    const r = calistir(kod, 1100);
    const degisim = r.olaylar.map((o) => Math.round(o.t / 10) * 10);
    expect(degisim.slice(0, 4)).toEqual([250, 500, 750, 1000]);
  });
  it("6 · seri ekrana yazar", () => {
    const r = calistir(P('Serial.begin(9600);\nSerial.println("Merhaba");\nSerial.print("Sayı: ");\nSerial.println(42);'), 100);
    expect(r.seri).toBe("Merhaba\nSayı: 42\n");
    expect(r.baud).toBe(9600);
  });
  it("7 · float iki basamakla yazılır, isteğe göre basamak", () => {
    const r = calistir(P("Serial.begin(9600); float x = 3.14159; Serial.println(x); Serial.println(x, 4); Serial.println(10 / 4); Serial.println(10.0 / 4);"), 50);
    expect(r.seri).toBe("3.14\n3.1416\n2\n2.50\n");
  });
  it("8 · for döngüsü ve toplam", () => {
    const r = calistir(P("Serial.begin(9600); int t = 0; for (int i = 1; i <= 10; i++) { t += i; } Serial.println(t);"), 50);
    expect(r.seri).toBe("55\n");
  });
  it("9 · while ve do-while", () => {
    const r = calistir(P("Serial.begin(9600); int i = 0; while (i < 3) { Serial.print(i); i++; } do { Serial.print('x'); } while (false); Serial.println();"), 50);
    expect(r.seri).toBe("012x\n");
  });
  it("10 · break ve continue", () => {
    const r = calistir(P("Serial.begin(9600); for (int i = 0; i < 10; i++) { if (i == 2) continue; if (i == 5) break; Serial.print(i); } Serial.println();"), 50);
    expect(r.seri).toBe("0134\n");
  });
  it("11 · if / else if / else", () => {
    const kod = P("Serial.begin(9600); for (int s = -5; s <= 25; s += 15) { if (s < 0) Serial.println(\"don\"); else if (s < 20) Serial.println(\"serin\"); else Serial.println(\"sicak\"); }");
    expect(calistir(kod, 50).seri).toBe("don\nserin\nsicak\n");
  });
  it("12 · switch ve düşme", () => {
    const r = calistir(P("Serial.begin(9600); for (int i = 0; i < 4; i++) { switch (i) { case 0: Serial.print('a'); break; case 1: case 2: Serial.print('b'); break; default: Serial.print('c'); } } Serial.println();"), 50);
    expect(r.seri).toBe("abbc\n");
  });
  it("13 · kullanıcı fonksiyonu, parametre ve dönüş", () => {
    const kod = `int kare(int x) { return x * x; }\nfloat ortalama(int a, int b) { return (a + b) / 2.0; }\nvoid setup() { Serial.begin(9600); Serial.println(kare(7)); Serial.println(ortalama(3, 4)); }\nvoid loop() {}`;
    expect(calistir(kod, 50).seri).toBe("49\n3.50\n");
  });
  it("14 · fonksiyon setup'tan sonra tanımlansa da çağrılır (Arduino IDE gibi)", () => {
    const kod = `void setup() { pinMode(13, OUTPUT); yak(13); }\nvoid loop() {}\nvoid yak(int p) { digitalWrite(p, HIGH); }`;
    expect(calistir(kod, 50).pinler.get(13)).toBe(1);
  });
  it("15 · dizi ve döngüyle LED sırası", () => {
    const kod = `int ledler[] = {2, 3, 4};\nvoid setup() { for (int i = 0; i < 3; i++) pinMode(ledler[i], OUTPUT); }\nvoid loop() { for (int i = 0; i < 3; i++) { digitalWrite(ledler[i], HIGH); delay(100); digitalWrite(ledler[i], LOW); } }`;
    const r = calistir(kod, 350);
    expect(r.olaylar.filter((o) => o.v === 1).map((o) => o.pin)).toEqual([2, 3, 4, 2]);
  });
  it("16 · sizeof ile dizi uzunluğu", () => {
    const r = calistir(P("Serial.begin(9600); int d[] = {5, 6, 7, 8}; Serial.println(sizeof(d) / sizeof(d[0]));"), 50);
    expect(r.seri).toBe("4\n");
  });
  it("17 · int 16 bit: 32767 + 1 taşar", () => {
    const r = calistir(P("Serial.begin(9600); int x = 32767; x = x + 1; Serial.println(x); long y = 32767; y++; Serial.println(y);"), 50);
    expect(r.seri).toBe("-32768\n32768\n");
  });
  it("18 · tamsayı bölmesi ve kalan", () => {
    const r = calistir(P("Serial.begin(9600); Serial.println(7 / 2); Serial.println(7 % 3); Serial.println(-7 / 2); Serial.println((float)7 / 2);"), 50);
    expect(r.seri).toBe("3\n1\n-3\n3.50\n");
  });
  it("19 · map ve constrain", () => {
    const r = calistir(P("Serial.begin(9600); Serial.println(map(512, 0, 1023, 0, 255)); Serial.println(constrain(300, 0, 255)); Serial.println(map(0, 0, 1023, 180, 0));"), 50);
    expect(r.seri).toBe("127\n255\n180\n");
  });
  it("20 · analogRead → map → analogWrite (potansiyometre ile parlaklık)", () => {
    const kod = `void setup() { pinMode(9, OUTPUT); }\nvoid loop() { int d = analogRead(A0); analogWrite(9, map(d, 0, 1023, 0, 255)); delay(10); }`;
    const r = calistir(kod, 100, { analog: () => 1023 });
    expect(r.pinler.get(9)).toBe(255);
    expect(r.uyarilar).toEqual([]);
  });
  it("21 · analogRead(0) A0 demek", () => {
    const r = calistir(P("Serial.begin(9600); Serial.println(analogRead(0));"), 50, { analog: (p) => (p === 14 ? 600 : 0) });
    expect(r.seri).toBe("600\n");
  });
  it("22 · buton INPUT_PULLUP ile", () => {
    const kod = `void setup() { pinMode(2, INPUT_PULLUP); pinMode(13, OUTPUT); }\nvoid loop() { if (digitalRead(2) == LOW) digitalWrite(13, HIGH); else digitalWrite(13, LOW); }`;
    const r = calistir(kod, 200, { dijital: (p, t) => (p === 2 && t > 100 ? 0 : 1) });
    expect(r.pinler.get(13)).toBe(1);
    expect(r.olaylar.find((o) => o.v === 1)!.t).toBeGreaterThan(99);
  });
  it("23 · DHT11 ile sıcaklık ve don uyarısı", () => {
    const kod = `#include <DHT.h>\nDHT dht(2, DHT11);\nvoid setup() { Serial.begin(9600); dht.begin(); pinMode(13, OUTPUT); }\nvoid loop() {\n  float s = dht.readTemperature();\n  Serial.println(s);\n  if (s < 0) digitalWrite(13, HIGH); else digitalWrite(13, LOW);\n  delay(1000);\n}`;
    const r = calistir(kod, 2500, { sicaklik: -12 });
    expect(r.seri).toBe("-12.00\n-12.00\n-12.00\n");
    expect(r.pinler.get(13)).toBe(1);
  });
  it("24 · String birleştirme ve metotlar", () => {
    const r = calistir(P('Serial.begin(9600); String a = "Sivas"; String b = a + " " + 58; Serial.println(b); Serial.println(b.length()); Serial.println(String(3.5)); Serial.println(String("12").toInt() + 1);'), 50);
    expect(r.seri).toBe("Sivas 58\n8\n3.50\n13\n");
  });
  it("25 · koşul işleci ?:", () => {
    expect(calistir(P("Serial.begin(9600); int x = 5; Serial.println(x > 3 ? 1 : 0);"), 50).seri).toBe("1\n");
  });
  it("26 · mantık işleçleri && || !", () => {
    expect(calistir(P("Serial.begin(9600); bool a = true, b = false; Serial.print(a && b); Serial.print(a || b); Serial.println(!a);"), 50).seri).toBe("010\n");
  });
  it("27 · bit işlemleri ve ikili yazım", () => {
    expect(calistir(P("Serial.begin(9600); byte x = B1010; Serial.println(x << 1); Serial.println(0xF0 & 0x3C, BIN); Serial.println(255, HEX);"), 50).seri).toBe("20\n110000\nFF\n");
  });
  it("28 · global sayaç loop'ta artar", () => {
    const r = calistir(`int sayac = 0;\nvoid setup() { Serial.begin(9600); }\nvoid loop() { sayac++; Serial.println(sayac); delay(100); }`, 350);
    expect(r.seri).toBe("1\n2\n3\n4\n");
  });
  it("29 · tone ile buzzer", () => {
    const r = calistir(P("tone(8, 440, 200);"), 50);
    expect(r.sesler).toEqual([{ pin: 8, f: 440 }]);
  });
  it("30 · random tohumla tekrarlanabilir ve sınırlar içinde", () => {
    const r = calistir(P("Serial.begin(9600); randomSeed(7); for (int i = 0; i < 20; i++) { long x = random(1, 7); if (x < 1 || x > 6) Serial.print('!'); } Serial.println('.');"), 50);
    expect(r.seri).toBe(".\n");
  });
  it("31 · referans parametre (&)", () => {
    const kod = `void artir(int &x) { x = x + 10; }\nvoid setup() { Serial.begin(9600); int a = 1; artir(a); Serial.println(a); }\nvoid loop() {}`;
    expect(calistir(kod, 50).seri).toBe("11\n");
  });
  it("32 · dizi fonksiyona verilir ve değiştirilir", () => {
    const kod = `void sifirla(int d[], int n) { for (int i = 0; i < n; i++) d[i] = 0; }\nint v[3] = {4, 5, 6};\nvoid setup() { Serial.begin(9600); sifirla(v, 3); Serial.println(v[0] + v[1] + v[2]); }\nvoid loop() {}`;
    expect(calistir(kod, 50).seri).toBe("0\n");
  });
  it("33 · özyineleme (faktöriyel)", () => {
    const kod = `long f(int n) { if (n <= 1) return 1; return n * f(n - 1); }\nvoid setup() { Serial.begin(9600); Serial.println(f(10)); }\nvoid loop() {}`;
    expect(calistir(kod, 50).seri).toBe("3628800\n");
  });
  it("34 · yorumlar ve boş satırlar sorun olmaz", () => {
    const kod = `/* Fener\n   çok satırlı yorum */\n// tek satır\nvoid setup() {\n  pinMode(13, OUTPUT); // LED\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}`;
    expect(calistir(kod, 50).pinler.get(13)).toBe(1);
  });
  it("35 · trafik ışığı: üç LED sırayla", () => {
    const kod = `int k = 10, s = 11, y = 12;\nvoid setup() { pinMode(k, OUTPUT); pinMode(s, OUTPUT); pinMode(y, OUTPUT); }\nvoid loop() {\n  digitalWrite(k, HIGH); delay(3000); digitalWrite(k, LOW);\n  digitalWrite(s, HIGH); delay(1000); digitalWrite(s, LOW);\n  digitalWrite(y, HIGH); delay(3000); digitalWrite(y, LOW);\n}`;
    const r = calistir(kod, 7500);
    expect(r.olaylar.filter((o) => o.v === 1).map((o) => [o.pin, Math.round(o.t / 100) * 100])).toEqual([[10, 0], [11, 3000], [12, 4000], [10, 7000]]);
  });
  it("36 · sonsuz döngü sayfayı dondurmaz: adım bütçesiyle durur", () => {
    const { api } = kart();
    const y = new Yorumlayici(derle(P("while (true) { }")).program, api);
    const t0 = Date.now();
    const adim = y.calistir(1e12, 5000);
    expect(adim).toBe(5000);
    expect(Date.now() - t0).toBeLessThan(500);
    expect(y.durum).toBe("calisiyor");
  });
  it("37 · uzun delay de dondurmaz", () => {
    const { api } = kart();
    const y = new Yorumlayici(derle(P("delay(100000000);")).program, api);
    y.calistir(1e6);
    expect(y.zaman).toBe(1e6);
  });
  it("38 · unsigned long millis taşması güvenli çıkarma", () => {
    expect(calistir(P("Serial.begin(9600); unsigned long a = 4294967290UL; unsigned long b = 5; Serial.println(b - a);"), 50).seri).toBe("11\n");
  });
  it("39 · char ve karakter yazdırma", () => {
    expect(calistir(P("Serial.begin(9600); char c = 'A'; c++; Serial.println(c); Serial.println((int)c);"), 50).seri).toBe("B\n66\n");
  });
  it("40 · sabit fonksiyonlar ve matematik", () => {
    expect(calistir(P("Serial.begin(9600); Serial.println(abs(-5)); Serial.println(max(3, 9)); Serial.println(sqrt(16)); Serial.println(pow(2, 10));"), 50).seri).toBe("5\n9\n4.00\n1024.00\n");
  });
  it("41 · iç içe döngülerde değişken kapsamı", () => {
    expect(calistir(P("Serial.begin(9600); int x = 1; { int x = 2; Serial.print(x); } Serial.println(x);"), 50).seri).toBe("21\n");
  });
  it("42 · fonksiyon prototipi yazılabilir", () => {
    const kod = `void yak(int p);\nvoid setup() { pinMode(5, OUTPUT); yak(5); }\nvoid loop() {}\nvoid yak(int p) { digitalWrite(p, HIGH); }`;
    expect(calistir(kod, 50).pinler.get(5)).toBe(1);
  });
});

describe("Arduino yorumlayıcısı: öğretici hatalar", () => {
  it("noktalı virgül eksik: doğru satır", () => {
    const h = hata("void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}");
    expect(h.satir).toBe(2); expect(h.message).toContain("; eksik");
  });
  it("tanımlanmamış değişken ve öneri", () => {
    const h = hata("int ledPin = 13;\nvoid setup() {\n  pinMode(ledpin, OUTPUT);\n}\nvoid loop() {}");
    expect(h.satir).toBe(3); expect(h.message).toContain('"ledPin" mı');
  });
  it("büyük-küçük harf: digitalwrite", () => {
    const h = hata("void setup() {}\nvoid loop() {\n  digitalwrite(13, HIGH);\n}");
    expect(h.satir).toBe(3); expect(h.message).toContain('"digitalWrite" mı');
  });
  it("loop() yok", () => { expect(hata("void setup() {}").message).toContain("loop()"); });
  it("süslü parantez kapanmamış", () => {
    const h = hata("void setup() {\n  pinMode(13, OUTPUT);\n\nvoid loop() {}");
    expect(h.message).toContain("} eksik"); expect(h.satir).toBe(4);
  });
  it("yanlış argüman sayısı", () => { expect(hata("void setup() { pinMode(13); }\nvoid loop() {}").message).toContain("2 değer alır"); });
  it("DHT için #include eksik", () => { expect(hata("DHT dht(2, DHT11);\nvoid setup() {}\nvoid loop() {}").message).toContain("#include <DHT.h>"); });
  it("bilinmeyen kitaplık", () => { expect(hata("#include <LiquidCrystal.h>\nvoid setup() {}\nvoid loop() {}").message).toContain("oyunda yok"); });
  it("const değiştirilemez", () => { expect(hata("const int a = 1;\nvoid setup() { a = 2; }\nvoid loop() {}").message).toContain("sabit"); });
  it("Türkçe harfli değişken adı", () => { expect(hata("void setup() { int sıcaklık = 0; }\nvoid loop() {}").message).toContain("Türkçe harf"); });
  it("if (…); yaygın hatası", () => { expect(hata("void setup() { if (1 > 0); }\nvoid loop() {}").message).toContain("; olmamalı"); });
  it("metin + sayı çalışırken açıklanır", () => {
    const r = calistir(P('Serial.begin(9600); float s = 3; Serial.println("Sicaklik: " + s);'), 50);
    expect(r.y.durum).toBe("hata"); expect(r.y.hata!.message).toContain("Ayrı ayrı yazdır"); expect(r.y.hata!.satir).toBe(3);
  });
  it("dizi dışına çıkma çalışırken yakalanır", () => {
    const r = calistir(P("int d[3] = {1, 2, 3}; int x = d[3];"), 50);
    expect(r.y.hata!.message).toContain("3. elemanı yok");
  });
  it("sıfıra bölme", () => { expect(calistir(P("int a = 0; int b = 5 / a;"), 50).y.hata!.message).toContain("Sıfıra bölme"); });
  it("pinMode yoksa öğretici uyarı", () => { expect(calistir(P("", "digitalWrite(13, HIGH);"), 50).uyarilar[0]).toContain("pinMode(13, OUTPUT)"); });
  it("PWM olmayan pine analogWrite uyarısı", () => { expect(calistir(P("pinMode(7, OUTPUT); analogWrite(7, 100);"), 50).uyarilar[0]).toContain("PWM değil"); });
  it("if içinde = uyarısı", () => { expect(derle("void setup() { int a = 0; if (a = 5) {} }\nvoid loop() {}").uyarilar[0].mesaj).toContain("=="); });
});
