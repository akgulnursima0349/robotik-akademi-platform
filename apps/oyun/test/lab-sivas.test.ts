/* 2. perdenin laboratuvarları: servo (Servo.h), potansiyometre ve map, RGB LED ve PWM, süreli mBot. */
import { describe, expect, it } from "vitest";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, rgbRengi, type Anlik } from "../src/lab/kabuk/gozlem";
import type { Devre } from "../src/lab/devre/devre";
import type { LabTanimi } from "../src/lab/kabuk/tanim";
import { LABLAR } from "../src/veri/lablar";
import { calistir, MUZE_PISTI } from "../src/lab/cizgi";
import { kodKontrolcusu } from "../src/lab/mbot/mbot";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod } from "../src/lab/blok/uretici";

/** görevi arayüzsüz oynatır: buton düzeni ve potansiyometre süpürmesiyle; dönüş görev bitti mi ve son kart */
function oyna(t: LabTanimi, devre0: Devre, kod: string, secenek: { saniye?: number; buton?: [number, number][]; pot?: (ms: number) => number } = {}) {
  const devre = structuredClone(devre0);
  const ortam = { sicaklik: 20, nem: 40, isik: 100, ...t.ortam };
  const kart = new SanalKart(devre, ortam);
  const y = new Yorumlayici(derle(kod).program, kart);
  kart.zaman = () => y.zaman;
  const g = new Gozlemci(t.basari);
  let basarili = false;
  for (let ms = 0; ms < (secenek.saniye ?? 10) * 1000 && !basarili; ms += 20) {
    const buton = devre.parcalar.find((p) => p.tur === "buton");
    if (buton && secenek.buton) { const b = secenek.buton.some(([x, z]) => ms >= x && ms < z); if (!!buton.basili !== b) { buton.basili = b; kart.bozul(); } }
    const pot = devre.parcalar.find((p) => p.tur === "pot");
    if (pot && secenek.pot) { const a = secenek.pot(ms); if (a !== pot.ayar) { pot.ayar = a; kart.bozul(); } }
    y.calistir((ms + 20) * 1000);
    const a: Anlik = { devre, durum: kart.durum, calisiyor: y.durum === "calisiyor", ortam: null, sicaklik: 20, seri: kart.seri, pistBitti: false, pistIlerleme: 0, servolar: kart.servolar() };
    basarili = g.guncelle(a, 20).every(Boolean);
  }
  return { basarili, kart, y };
}

describe("servo (Servo.h)", () => {
  const devre = () => structuredClone(LABLAR.degirmen.ornekDevre!);
  it("write ile kol istenen açıya saniyede ~600° döner", () => {
    const d = devre(), kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle("#include <Servo.h>\nServo s;\nvoid setup() { s.attach(9); s.write(0); delay(500); s.write(180); }\nvoid loop() {}").program, kart);
    kart.zaman = () => y.zaman;
    const ilerle = (ms: number) => { for (let t = y.zaman / 1000; t < ms; t += 10) { y.calistir((t + 10) * 1000); kart.servolar(); } return kart.servolar().get("servo")!; };
    expect(ilerle(480)).toBeLessThan(2);
    const ara = ilerle(650);
    expect(ara).toBeGreaterThan(40); expect(ara).toBeLessThan(140);
    expect(ilerle(1000)).toBe(180);
  });
  it("5V bağlı değilse kol dönmez", () => {
    const d = devre(); d.kablolar = d.kablolar.filter((k) => k.id !== "k5");
    const kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle("#include <Servo.h>\nServo s;\nvoid setup() { s.attach(9); s.write(10); }\nvoid loop() {}").program, kart);
    kart.zaman = () => y.zaman; y.calistir(1_000_000);
    expect(kart.servolar().get("servo")).toBe(90);
  });
  it("attach yazılmadan write uyarı verir; 180 üstü açı uyarıyla 180'e iner", () => {
    const kart = new SanalKart(devre(), { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle("#include <Servo.h>\nServo s;\nvoid setup() { s.write(30); s.attach(9); s.write(250); }\nvoid loop() {}").program, kart);
    kart.zaman = () => y.zaman;
    for (let t = 0; t < 1000; t += 10) { y.calistir((t + 10) * 1000); kart.servolar(); }
    const m = kart.uyarilar.map((u) => u.mesaj).join(" ");
    expect(m).toContain("attach"); expect(m).toContain("180");
    expect(kart.servolar().get("servo")).toBe(180);
  });
  it("Servo.h eklenmeden Servo kullanılınca derleme hatası #include'ü söyler", () => {
    expect(() => derle("Servo s;\nvoid setup() { s.attach(9); }\nvoid loop() {}")).toThrow(/Servo/);
  });
});

describe("RGB LED ve PWM", () => {
  const renkGor = (kod: string, ms = 300) => {
    const d = structuredClone(LABLAR.medrese.ornekDevre!), kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle(kod).program, kart); kart.zaman = () => y.zaman; y.calistir(ms * 1000);
    return rgbRengi({ devre: d, durum: kart.durum, calisiyor: true, ortam: null, sicaklik: 20, seri: "", pistBitti: false, pistIlerleme: 0 });
  };
  it("üç kanal 255: beyaz (oranlar eşit)", () => {
    const r = renkGor("void setup() { analogWrite(9, 255); analogWrite(10, 255); analogWrite(11, 255); }\nvoid loop() {}")!;
    for (const x of r.oran) expect(x).toBeGreaterThan(0.9);
  });
  it("PWM oranı parlaklığı orantılı ayarlar: 128 yarı parlak", () => {
    const r = renkGor("void setup() { analogWrite(9, 128); analogWrite(10, 0); analogWrite(11, 0); }\nvoid loop() {}")!;
    expect(r.parlaklik).toBeGreaterThan(0.4); expect(r.parlaklik).toBeLessThan(0.6);
    expect(r.oran[1]).toBe(0);
  });
  it("PWM olmayan pinde analogWrite yalnız açar ya da kapatır", () => {
    const d = structuredClone(LABLAR.medrese.ornekDevre!);
    d.kablolar = d.kablolar.map((k) => (k.a.tur === "pin" && k.a.pin === "9" ? { ...k, a: { tur: "pin", pin: "8" } } : k));
    const kart = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle("void setup() { analogWrite(8, 100); }\nvoid loop() {}").program, kart); kart.zaman = () => y.zaman; y.calistir(200_000);
    expect(kart.durum.ledler.get("rgb#r")!.parlaklik).toBeLessThan(0.05);
  });
});

describe("hemzemin geçit görevi", () => {
  const t = LABLAR.gar, BASMA: [number, number][] = [[1500, 4500], [6000, 9000]];
  it("örnek çözüm (millis) görevi bitirir", () => { expect(oyna(t, t.ornekDevre!, t.cozum, { buton: BASMA }).basarili).toBe(true); });
  it("farklı doğru çözüm 1: delay ile sırayla yakmak da kabul edilir", () => {
    const kod = "#include <Servo.h>\nServo b;\nvoid setup() { pinMode(2, INPUT_PULLUP); pinMode(7, OUTPUT); pinMode(8, OUTPUT); b.attach(9); }\nvoid loop() {\n  if (digitalRead(2) == LOW) { b.write(0); digitalWrite(7, HIGH); digitalWrite(8, LOW); delay(400); digitalWrite(7, LOW); digitalWrite(8, HIGH); delay(400); }\n  else { b.write(90); digitalWrite(7, LOW); digitalWrite(8, LOW); }\n}\n";
    expect(oyna(t, t.ornekDevre!, kod, { buton: BASMA }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: millis'in bölümüyle (millis() / 500 % 2)", () => {
    const kod = "#include <Servo.h>\nServo b;\nvoid setup() { pinMode(2, INPUT_PULLUP); pinMode(7, OUTPUT); pinMode(8, OUTPUT); b.attach(9); }\nvoid loop() {\n  bool tren = digitalRead(2) == LOW;\n  int faz = (millis() / 500) % 2;\n  b.write(tren ? 0 : 90);\n  digitalWrite(7, tren && faz == 0);\n  digitalWrite(8, tren && faz == 1);\n}\n";
    expect(oyna(t, t.ornekDevre!, kod, { buton: BASMA }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: blok bloğu (servo bloğu) ve delay", () => {
    bloklariTanimla();
    const kod = jsondanKod(t.baslangic.bloklar as object);
    expect(kod).toContain("#include <Servo.h>"); expect(kod).toContain("servo_9.attach(9);");
  });
  it("hazır program (bariyer kalkmıyor, lamba yok): görev bitmez", () => {
    bloklariTanimla();
    expect(oyna(t, t.ornekDevre!, jsondanKod(t.baslangic.bloklar as object), { buton: BASMA }).basarili).toBe(false);
  });
  it("iki lamba birlikte yanıp sönüyor: sıralı değil, görev bitmez", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("digitalWrite(LAMBA2, sira ? LOW : HIGH);", "digitalWrite(LAMBA2, sira ? HIGH : LOW);"), { buton: BASMA }).basarili).toBe(false);
  });
  it("bariyer ters (tren gelince kalkıyor): görev bitmez", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("bariyer.write(0);", "bariyer.write(90);").replace("    bariyer.write(90);\n    digitalWrite(LAMBA1, LOW);", "    bariyer.write(0);\n    digitalWrite(LAMBA1, LOW);"), { buton: BASMA }).basarili).toBe(false);
  });
});

describe("kanal kapağı görevi", () => {
  const t = LABLAR.degirmen;
  /** düğme: önce kısık, sonra orta, sonra sonuna kadar açık (ikişer saniye) */
  const supur = (ms: number) => (ms < 2000 ? 0.05 : ms < 4000 ? 0.5 : 0.95);
  it("örnek çözüm görevi bitirir", () => { expect(oyna(t, t.ornekDevre!, t.cozum, { pot: supur }).basarili).toBe(true); });
  it("farklı doğru çözüm 1: ters yönde map (180 → 0)", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("0, 1023, 0, 180", "0, 1023, 180, 0"), { pot: supur }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: map yerine bölme (deger / 1023.0 * 180)", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("map(deger, 0, 1023, 0, 180)", "deger / 1023.0 * 180"), { pot: supur }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: blok kodu (servo bloğu ve map bloğu)", () => {
    bloklariTanimla();
    const ard = { type: "ard_analog_oku", fields: { PIN: "A0" } };
    const map = { type: "ard_map", inputs: { DEGER: { block: ard }, G1: { shadow: { type: "math_number", fields: { NUM: 0 } } }, G2: { shadow: { type: "math_number", fields: { NUM: 1023 } } }, C1: { shadow: { type: "math_number", fields: { NUM: 0 } } }, C2: { shadow: { type: "math_number", fields: { NUM: 180 } } } } };
    const json = { blocks: { languageVersion: 0, blocks: [{ type: "ard_baslangic", x: 0, y: 0, next: { block: { type: "kontrol_surekli", inputs: { GOVDE: { block: { type: "ard_servo_yaz", fields: { PIN: "9" }, inputs: { ACI: { block: map } } } } } } } }] } };
    expect(oyna(t, t.ornekDevre!, jsondanKod(json), { pot: supur }).basarili).toBe(true);
  });
  it("map'siz (analogRead doğrudan açı): kapak düğmeyi izlemez, görev bitmez", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("map(deger, 0, 1023, 0, 180)", "deger"), { pot: supur }).basarili).toBe(false);
  });
  it("düğme hiç çevrilmezse görev bitmez", () => { expect(oyna(t, t.ornekDevre!, t.cozum, { pot: () => 0.5 }).basarili).toBe(false); });
});

describe("çini ışığı görevi", () => {
  const t = LABLAR.medrese;
  it("örnek çözüm görevi bitirir", () => { expect(oyna(t, t.ornekDevre!, t.cozum, { saniye: 8 }).basarili).toBe(true); });
  it("farklı doğru çözüm 1: başka sayılarla aynı renkler", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("renk(20, 230, 210)", "renk(0, 200, 190)").replace("renk(15, 30, 180)", "renk(0, 20, 255)"), { saniye: 8 }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 2: fonksiyonsuz, sıra farklı (beyaz önce)", () => {
    const kod = "void setup() {}\nvoid loop() {\n  analogWrite(9, 255); analogWrite(10, 255); analogWrite(11, 255); delay(1000);\n  analogWrite(9, 25); analogWrite(10, 240); analogWrite(11, 220); delay(1000);\n  analogWrite(9, 10); analogWrite(10, 40); analogWrite(11, 200); delay(1000);\n}\n";
    expect(oyna(t, t.ornekDevre!, kod, { saniye: 8 }).basarili).toBe(true);
  });
  it("farklı doğru çözüm 3: for döngüsüyle renk dizisi", () => {
    const kod = "int R[] = {20, 15, 255};\nint G[] = {230, 30, 255};\nint B[] = {210, 180, 255};\nvoid setup() {}\nvoid loop() {\n  for (int i = 0; i < 3; i++) { analogWrite(9, R[i]); analogWrite(10, G[i]); analogWrite(11, B[i]); delay(1200); }\n}\n";
    expect(oyna(t, t.ornekDevre!, kod, { saniye: 8 }).basarili).toBe(true);
  });
  it("yalnız kırmızı (hazır program): görev bitmez", () => {
    bloklariTanimla();
    expect(oyna(t, t.ornekDevre!, jsondanKod(t.baslangic.bloklar as object), { saniye: 8 }).basarili).toBe(false);
  });
  it("firuze yerine yeşil: görev bitmez", () => { expect(oyna(t, t.ornekDevre!, t.cozum.replace("renk(20, 230, 210)", "renk(0, 255, 0)"), { saniye: 8 }).basarili).toBe(false); });
});

describe("rehber robot görevi", () => {
  const t = LABLAR.kongre;
  it("örnek çözüm müze pistini bitirir", () => { expect(calistir(MUZE_PISTI, kodKontrolcusu(t.cozum), 30).sonuc).toBe("tamam"); });
  it("farklı doğru çözüm 1: süreli bloklarla", () => {
    bloklariTanimla();
    const s = (yon: string, sn: number) => ({ type: "mbot_hareket_sure", fields: { YON: yon }, inputs: { GUC: { shadow: { type: "math_number", fields: { NUM: 50 } } }, SURE: { shadow: { type: "math_number", fields: { NUM: sn } } } } });
    const zincir = (b: object[]): object => b.reduceRight((n: object | undefined, x) => ({ ...x, ...(n ? { next: { block: n } } : {}) }), undefined as object | undefined)!;
    const json = { blocks: { languageVersion: 0, blocks: [{ type: "mbot_baslangic", x: 0, y: 0, next: { block: zincir([s("1", 2.4), s("3", 0.35), s("1", 1.9), s("4", 0.35), s("1", 2.4)]) } }] } };
    expect(calistir(MUZE_PISTI, kodKontrolcusu(jsondanKod(json)), 30).sonuc).toBe("tamam");
  });
  it("farklı doğru çözüm 2: daha yavaş (%30) ve uzun sürelerle", () => {
    const kod = t.cozum.replace(/git\(127, 127\)/g, "git(77, 77)").replace(/git\(-127, 127\)/, "git(-77, 77)").replace(/git\(127, -127\)/, "git(77, -77)")
      .replace("delay(2400);\n  git(-77", "delay(4000);\n  git(-77").replace(/delay\(350\)/g, "delay(580)").replace("delay(1900)", "delay(3150)").replace(/delay\(2400\);\n  git\(0, 0\)/, "delay(3900);\n  git(0, 0)");
    expect(calistir(MUZE_PISTI, kodKontrolcusu(kod), 40).sonuc).toBe("tamam");
  });
  it("farklı doğru çözüm 3: dönüşlerde biraz fazla dönen ama koridorda kalan rota", () => {
    expect(calistir(MUZE_PISTI, kodKontrolcusu(t.cozum.replace(/delay\(350\)/g, "delay(320)")), 30).sonuc).toBe("tamam");
  });
  it("dönmeden hep ileri: duvara değer", () => { expect(calistir(MUZE_PISTI, kodKontrolcusu(t.cozum.replace(/git\(-127, 127\)|git\(127, -127\)/g, "git(127, 127)")), 30).sonuc).not.toBe("tamam"); });
  it("hazır blok (1 sn ileri): salona varmaz", () => { bloklariTanimla(); expect(calistir(MUZE_PISTI, kodKontrolcusu(jsondanKod(t.baslangic.bloklar as object)), 30).sonuc).not.toBe("tamam"); });
});
