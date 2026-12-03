import { describe, expect, it } from "vitest";
import { devreCoz, type Devre, type Kablo, type PinSurusu } from "../src/lab/devre/devre";
import type { Ortam, ParcaOrnegi, ParcaTuru } from "../src/lab/devre/parcalar";
import type { PinAdi, Satir, Uc } from "../src/lab/devre/tahta";
import { SanalKart } from "../src/lab/devre/kart";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";

const ORTAM: Ortam = { sicaklik: -12, nem: 70, isik: 100 };
const d = (satir: Satir, sutun: number): Uc => ({ tur: "delik", delik: { satir, sutun } });
const pin = (p: PinAdi): Uc => ({ tur: "pin", pin: p });
let n = 0;
const kablo = (a: Uc, b: Uc): Kablo => ({ id: `k${n++}`, a, b });
const parca = (tur: ParcaTuru, satir: Satir, sutun: number, ek: Partial<ParcaOrnegi> = {}): ParcaOrnegi => ({ id: `${tur}-${n++}`, tur, konum: { satir, sutun }, yon: 1, ...ek });
const cikis = (p: PinAdi, v = 5): [PinAdi, PinSurusu] => [p, { mod: "cikis", v }];

/** pin 13 → LED (anot c5, katot c6) → direnç (d6–d10) → GND */
function fener(direnc: ParcaTuru | null = "r220", ledYon: 1 | -1 = 1): Devre {
  const led = parca("led-kirmizi", "c", 5, { id: "led", yon: ledYon });
  const parcalar = [led], kablolar = [kablo(pin("13"), d("a", 5))];
  if (direnc) { parcalar.push(parca(direnc, "d", 6)); kablolar.push(kablo(d("e", 10), pin("GND"))); }
  else kablolar.push(kablo(d("a", 6), pin("GND")));
  return { parcalar, kablolar };
}

describe("devre benzetimi", () => {
  it("LED + 220 Ω normal parlaklıkta yanar", () => {
    const s = devreCoz(fener(), new Map([cikis("13")]), ORTAM);
    const l = s.ledler.get("led")!;
    expect(l.akim * 1000).toBeCloseTo((5 - 1.9) / 270 * 1000, 0);
    expect(l.parlaklik).toBeGreaterThan(0.8);
    expect(l.yandi).toBe(false);
  });
  it("LED + 10 kΩ çok sönük", () => {
    const l = devreCoz(fener("r10k"), new Map([cikis("13")]), ORTAM).ledler.get("led")!;
    expect(l.parlaklik).toBeLessThan(0.05);
    expect(l.parlaklik).toBeGreaterThan(0);
  });
  it("dirençsiz LED yanar (aşırı akım)", () => {
    expect(devreCoz(fener(null), new Map([cikis("13")]), ORTAM).ledler.get("led")!.yandi).toBe(true);
  });
  it("ters takılan LED iletmez ve ters olduğu anlaşılır", () => {
    const l = devreCoz(fener("r220", -1), new Map([cikis("13")]), ORTAM).ledler.get("led")!;
    expect(l.akim).toBe(0); expect(l.ters).toBe(true);
  });
  it("pin LOW iken LED sönük", () => {
    expect(devreCoz(fener(), new Map([cikis("13", 0)]), ORTAM).ledler.get("led")!.akim).toBe(0);
  });
  it("PWM ortalama gerilimle parlaklık azalır", () => {
    const tam = devreCoz(fener(), new Map([cikis("13", 5)]), ORTAM).ledler.get("led")!.parlaklik;
    const yarim = devreCoz(fener(), new Map([cikis("13", 3.5)]), ORTAM).ledler.get("led")!.parlaklik;
    expect(yarim).toBeLessThan(tam); expect(yarim).toBeGreaterThan(0);
  });
  it("pin doğrudan GND'ye: kısa devre", () => {
    const s = devreCoz({ parcalar: [], kablolar: [kablo(pin("13"), pin("GND"))] }, new Map([cikis("13")]), ORTAM);
    expect(s.kisaDevre).toContain("13");
  });
  it("5V doğrudan GND'ye: kısa devre", () => {
    expect(devreCoz({ parcalar: [], kablolar: [kablo(pin("5V"), d("+", 0)), kablo(d("+", 3), pin("GND"))] }, new Map(), ORTAM).kisaDevre).toContain("5V");
  });
  it("buton ve 10 kΩ pull-down: basınca 5 V, bırakınca 0 V", () => {
    /* buton e3–e5 / f3–f5; sol taraf 5V'a, sağ taraf pin 2'ye ve 10 kΩ ile GND'ye */
    const yap = (basili: boolean): Devre => ({
      parcalar: [parca("buton", "e", 3, { basili }), parca("r10k", "g", 5)],
      kablolar: [kablo(pin("5V"), d("a", 3)), kablo(pin("2"), d("a", 5)), kablo(d("j", 9), pin("GND"))]
    });
    const giris = new Map<PinAdi, PinSurusu>([["2", { mod: "giris" }]]);
    expect(devreCoz(yap(true), giris, ORTAM).gerilim("2")).toBeGreaterThan(4.9);
    expect(devreCoz(yap(false), giris, ORTAM).gerilim("2")).toBeLessThan(0.1);
    expect(devreCoz(yap(false), giris, ORTAM).havada("2")).toBe(false);
  });
  it("buton ve INPUT_PULLUP: basınca 0 V, bırakınca 5 V", () => {
    const yap = (basili: boolean): Devre => ({ parcalar: [parca("buton", "e", 3, { basili })], kablolar: [kablo(pin("2"), d("a", 3)), kablo(d("j", 5), pin("GND"))] });
    const pu = new Map<PinAdi, PinSurusu>([["2", { mod: "pullup" }]]);
    expect(devreCoz(yap(true), pu, ORTAM).gerilim("2")).toBeLessThan(0.1);
    expect(devreCoz(yap(false), pu, ORTAM).gerilim("2")).toBeGreaterThan(4.9);
  });
  it("dirençsiz buton girişi bırakılınca havada kalır", () => {
    const s = devreCoz({ parcalar: [parca("buton", "e", 3)], kablolar: [kablo(pin("5V"), d("a", 3)), kablo(pin("2"), d("a", 5))] }, new Map([["2", { mod: "giris" }]]), ORTAM);
    expect(s.havada("2")).toBe(true);
  });
  it("potansiyometre gerilim bölücü: analog değer konumla", () => {
    const yap = (ayar: number): Devre => ({ parcalar: [parca("pot", "c", 8, { ayar })], kablolar: [kablo(pin("GND"), d("a", 8)), kablo(pin("A0"), d("a", 9)), kablo(pin("5V"), d("a", 10))] });
    for (const a of [0, 0.25, 0.5, 1]) expect(devreCoz(yap(a), new Map(), ORTAM).gerilim("A0")).toBeCloseTo(5 * a, 1);
  });
  it("LDR + 10 kΩ: karanlıkta düşük, aydınlıkta yüksek gerilim", () => {
    /* 5V → LDR → A0 düğümü → 10 kΩ → GND */
    const dv: Devre = { parcalar: [parca("ldr", "c", 2), parca("r10k", "c", 4)], kablolar: [kablo(pin("5V"), d("a", 2)), kablo(pin("A0"), d("a", 4)), kablo(d("a", 8), pin("GND"))] };
    const karanlik = devreCoz(dv, new Map(), { ...ORTAM, isik: 1 }).gerilim("A0");
    const oda = devreCoz(dv, new Map(), { ...ORTAM, isik: 100 }).gerilim("A0");
    const gunes = devreCoz(dv, new Map(), { ...ORTAM, isik: 10000 }).gerilim("A0");
    expect(karanlik).toBeLessThan(0.6); expect(oda).toBeCloseTo(2.5, 0); expect(gunes).toBeGreaterThan(4.5);
  });
});

describe("sanal kart: yorumlayıcı + devre", () => {
  const calistir = (kod: string, devre: Devre, ms: number, ortam = ORTAM) => {
    const k = new SanalKart(devre, ortam);
    const y = new Yorumlayici(derle(kod).program, k);
    k.zaman = () => y.zaman;
    for (let t = 10; t <= ms; t += 10) y.calistir(t * 1000);
    return { k, y };
  };
  const FENER = "void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); }";
  it("fener programı LED'i yakar", () => {
    const { k } = calistir(FENER, fener(), 100);
    expect(k.durum.ledler.get("led")!.parlaklik).toBeGreaterThan(0.8);
  });
  it("pinMode yazılmazsa LED çok sönük yanar (iç pull-up)", () => {
    const { k } = calistir("void setup() {}\nvoid loop() { digitalWrite(13, HIGH); }", fener(), 100);
    const p = k.durum.ledler.get("led")!.parlaklik;
    expect(p).toBeGreaterThan(0); expect(p).toBeLessThan(0.05);
  });
  it("dirençsiz LED yanar ve uyarı verir; yanık LED bir daha yanmaz", () => {
    const { k } = calistir(FENER, fener(null), 100);
    void k.durum; /* masa her karede durumu okur */
    expect(k.yananLedler.has("led")).toBe(true);
    expect(k.uyarilar.some((u) => u.mesaj.includes("LED yandı"))).toBe(true);
    expect(k.durum.ledler.get("led")!.parlaklik).toBe(0);
  });
  it("buton ile LED (INPUT_PULLUP)", () => {
    const dv: Devre = { ...fener(), parcalar: [...fener().parcalar, parca("buton", "e", 14, { id: "btn" })], kablolar: [...fener().kablolar, kablo(pin("2"), d("a", 14)), kablo(d("j", 16), pin("GND"))] };
    const kod = "void setup() { pinMode(2, INPUT_PULLUP); pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, digitalRead(2) == LOW ? HIGH : LOW); delay(5); }";
    const { k, y } = calistir(kod, dv, 50);
    expect(k.durum.ledler.get("led")!.akim).toBe(0);
    dv.parcalar.find((p) => p.id === "btn")!.basili = true; k.bozul();
    y.calistir(100000);
    expect(k.durum.ledler.get("led")!.akim).toBeGreaterThan(0.005);
  });
  it("DHT11 doğru bağlıysa sıcaklığı okur, yanlış bağlıysa nan", () => {
    const kod = "#include <DHT.h>\nDHT dht(2, DHT11);\nvoid setup() { Serial.begin(9600); dht.begin(); }\nvoid loop() { Serial.println(dht.readTemperature()); delay(1000); }";
    const dogru: Devre = { parcalar: [parca("dht11", "c", 3)], kablolar: [kablo(pin("2"), d("a", 3)), kablo(pin("5V"), d("a", 4)), kablo(pin("GND"), d("a", 5))] };
    expect(calistir(kod, dogru, 500).k.seri).toBe("-12.00\n");
    const ters: Devre = { parcalar: [parca("dht11", "c", 3)], kablolar: [kablo(pin("2"), d("a", 4)), kablo(pin("5V"), d("a", 3)), kablo(pin("GND"), d("a", 5))] };
    expect(calistir(kod, ters, 500).k.seri).toBe("nan\n");
  });
  it("seri ekran baud'u uyuşmazsa bozuk karakter", () => {
    const k = new SanalKart({ parcalar: [], kablolar: [] }, ORTAM);
    k.ekranBaud = 9600;
    const y = new Yorumlayici(derle('void setup() { Serial.begin(115200); Serial.println("merhaba"); }\nvoid loop() {}').program, k);
    y.calistir(10000);
    expect(k.seri).not.toContain("merhaba");
  });
  it("potansiyometreyle analogRead", () => {
    const dv: Devre = { parcalar: [parca("pot", "c", 8, { id: "pot", ayar: 0.5 })], kablolar: [kablo(pin("GND"), d("a", 8)), kablo(pin("A0"), d("a", 9)), kablo(pin("5V"), d("a", 10))] };
    const { k } = calistir("void setup() { Serial.begin(9600); Serial.println(analogRead(A0)); }\nvoid loop() {}", dv, 20);
    expect(Number(k.seri.trim())).toBeGreaterThan(500); expect(Number(k.seri.trim())).toBeLessThan(523);
  });
});
