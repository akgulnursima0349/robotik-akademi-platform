/* Yan bölgelerin laboratuvarları (su seviyesi, sıcaklık günlüğü, kumandalı ezgi) ve turnuvanın sumo robotu. */
import { describe, expect, it } from "vitest";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, ortalamaBul, type Anlik } from "../src/lab/kabuk/gozlem";
import type { Devre } from "../src/lab/devre/devre";
import type { LabTanimi } from "../src/lab/kabuk/tanim";
import { KUMANDA_TUSLARI } from "../src/lab/devre/parcalar";
import { LABLAR } from "../src/veri/lablar";
import { bloklariTanimla } from "../src/lab/blok/bloklar";
import { jsondanKod } from "../src/lab/blok/uretici";
import { mbotSumoBeyni, rakipBeyni, sumoMaciOyna } from "../src/lab/mbot/sumo";

type Secenek = { saniye?: number; su?: (ms: number) => number; tuslar?: [number, string][] };
function oyna(t: LabTanimi, devre0: Devre, kod: string, s: Secenek = {}) {
  const devre = structuredClone(devre0);
  const ortam = { sicaklik: 20, nem: 40, isik: 100, ...t.ortam };
  const kart = new SanalKart(devre, ortam);
  const y = new Yorumlayici(derle(kod).program, kart);
  kart.zaman = () => y.zaman;
  const g = new Gozlemci(t.basari);
  let basarili = false, sonTus: { tus: string; n: number } | null = null;
  for (let ms = 0; ms < (s.saniye ?? 20) * 1000 && !basarili; ms += 20) {
    const su = devre.parcalar.find((p) => p.tur === "su");
    if (su && s.su) { const a = s.su(ms); if (a !== su.ayar) { su.ayar = a; kart.bozul(); } }
    for (const [zaman, tus] of s.tuslar ?? []) if (zaman === ms) { kart.irGonder(KUMANDA_TUSLARI.find(([a]) => a === tus)![1]); sonTus = { tus, n: (sonTus?.n ?? 0) + 1 }; }
    if (t.ortamDalga?.sicaklik) { const [o, a, p] = t.ortamDalga.sicaklik; ortam.sicaklik = o + a * Math.sin((2 * Math.PI * y.zaman) / 1e6 / p); }
    y.calistir((ms + 20) * 1000);
    const a: Anlik = { devre, durum: kart.durum, calisiyor: y.durum === "calisiyor", ortam: null, sicaklik: ortam.sicaklik, seri: kart.seri, pistBitti: false, pistIlerleme: 0, buzzer: !!kart.buzzerCaliyor(), buzzerFrekans: kart.buzzerCaliyor()?.frekans ?? null, sonTus };
    basarili = g.guncelle(a, 20).every(Boolean);
  }
  return { basarili, kart, y };
}
bloklariTanimla();

describe("su seviyesi lambası", () => {
  const t = LABLAR.seviye;
  const supur = (ms: number) => (ms < 2000 ? 0.95 : ms < 4000 ? 0.5 : ms < 6000 ? 0.1 : 0.95);
  it("örnek çözüm başarır", () => expect(oyna(t, t.ornekDevre!, t.cozum, { su: supur, saniye: 8 }).basarili).toBe(true));
  it("eşikleri karışık (sarı ile kırmızı yer değiştirmiş) program başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("digitalWrite(SARI, HIGH);", "digitalWrite(KIRMIZI, HIGH);"), { su: supur, saniye: 8 }).basarili).toBe(false);
  });
  it("lambaları söndürmeyen program (iki lamba birden) başaramaz", () => {
    const kod = t.cozum.replace('  digitalWrite(YESIL, LOW);\n  digitalWrite(SARI, LOW);\n  digitalWrite(KIRMIZI, LOW);\n', "");
    expect(oyna(t, t.ornekDevre!, kod, { su: (ms) => (ms < 2000 ? 0.1 : ms < 4000 ? 0.5 : 0.95), saniye: 8 }).basarili).toBe(false);
  });
  it("su yükseldikçe A0'daki değer büyür", () => {
    const oku = (a: number) => { const d = structuredClone(t.ornekDevre!); d.parcalar.find((p) => p.tur === "su")!.ayar = a; const k = new SanalKart(d, { sicaklik: 20, nem: 40, isik: 100 }); const y = new Yorumlayici(derle("void setup(){Serial.begin(9600);Serial.println(analogRead(A0));}\nvoid loop(){}").program, k); k.zaman = () => y.zaman; y.calistir(100000); return Number(k.seri.trim()); };
    const [az, orta, dolu] = [0.1, 0.5, 0.95].map(oku);
    expect(az).toBeLessThan(300); expect(orta).toBeGreaterThan(300); expect(orta).toBeLessThan(500); expect(dolu).toBeGreaterThan(500);
  });
});

describe("kaplıcanın sıcaklık günlüğü (dizi ve ortalama)", () => {
  const t = LABLAR.kaplica;
  it("örnek çözüm başarır", () => expect(oyna(t, t.ornekDevre!, t.cozum, { saniye: 25 }).basarili).toBe(true));
  it("ortalama yerine son ölçümü yazan başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("Serial.println(toplam / 10);", "Serial.println(olcumler[9]);"), { saniye: 25 }).basarili).toBe(false);
  });
  it("on yerine beşe bölen başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("toplam / 10", "toplam / 5"), { saniye: 25 }).basarili).toBe(false);
  });
  it("başlangıç kodu (ortalamasız) başaramaz", () => expect(oyna(t, t.ornekDevre!, t.baslangic.kod, { saniye: 25 }).basarili).toBe(false));
  it("ortalama satırı ve önündeki ölçümler okunur", () => {
    expect(ortalamaBul("35.00\n36.00\nOrtalama: 35.50\n")).toEqual({ yazilan: 35.5, olcumler: [35, 36] });
  });
});

describe("kızılötesi alıcı ve ezgi kutusu", () => {
  const t = LABLAR.ezgi;
  const hepsi: [number, string][] = ["1", "2", "3", "4", "5", "6", "7"].map((x, i) => [400 + i * 500, x]);
  it("örnek çözüm her tuşa doğru notayı çalar", () => expect(oyna(t, t.ornekDevre!, t.cozum, { tuslar: hepsi, saniye: 6 }).basarili).toBe(true));
  it("bloklardan üretilen başlangıç programı yalnız 1'i çalar", () => {
    const kod = jsondanKod(t.baslangic.bloklar!);
    expect(kod).toContain("IrReceiver.begin(11);"); expect(kod).toContain("IrReceiver.decodedIRData.command");
    expect(oyna(t, t.ornekDevre!, kod, { tuslar: hepsi, saniye: 6 }).basarili).toBe(false);
    const g = new Gozlemci([{ t: "tus-nota", tuslar: ["1"] }]);
    expect(g).toBeTruthy();
  });
  it("notaları kaydırılmış program başaramaz", () => {
    expect(oyna(t, t.ornekDevre!, t.cozum.replace("{262, 294, 330, 349, 392, 440, 494}", "{294, 330, 349, 392, 440, 494, 523}"), { tuslar: hepsi, saniye: 6 }).basarili).toBe(false);
  });
  it("alıcı bağlı değilse tuş gelmez ve uyarı verir", () => {
    const d = structuredClone(t.ornekDevre!); d.kablolar = d.kablolar.filter((k) => k.id !== "k1");
    const r = oyna(t, d, t.cozum, { tuslar: hepsi, saniye: 6 });
    expect(r.basarili).toBe(false); expect(r.kart.uyarilar.map((u) => u.mesaj).join(" ")).toMatch(/OUT/);
  });
  it("IrReceiver bir metot gibi çağrılmazsa ya da üyesi yanlışsa derleme hatası", () => {
    expect(() => derle("#include <IRremote.hpp>\nvoid setup(){ IrReceiver.begin(11); }\nvoid loop(){ int k = IrReceiver.decodedIRData.komut; }")).toThrow(/komut/);
    expect(() => derle("void setup(){ IrReceiver.begin(11); }\nvoid loop(){}")).toThrow(/IrReceiver/);
  });
});

describe("sumo robotu (mBot kodu, mini sumo motoru)", () => {
  const t = LABLAR.sumo;
  const mac = (kod: string, r: "bekleyen" | "arayan" | "kacan" | "saldiran") => sumoMaciOyna(mbotSumoBeyni(kod), () => rakipBeyni(r));
  it("örnek çözüm üç turnuva rakibini de yener", () => {
    for (const r of ["arayan", "kacan", "saldiran"] as const) expect(mac(t.cozum, r).kazanan, r).toBe(0);
  });
  it("kenarı bilmeyen başlangıç programı dönerek arayana karşı ringden düşer", () => {
    const m = mac(jsondanKod(t.baslangic.bloklar!), "arayan");
    expect(m.rauntlar.some((r) => r.kazanan === 1 && r.sebep === "dustu")).toBe(true);
  });
  it("hiç kıpırdamayan program maç kazanamaz", () => {
    const kod = "#include <MeMCore.h>\nvoid setup() {}\nvoid loop() {}";
    expect(mac(kod, "arayan").kazanan).not.toBe(0);
  });
  it("aynı program, aynı rakip: aynı maç (deterministik)", () => {
    expect(mac(t.cozum, "saldiran").raunt).toEqual(mac(t.cozum, "saldiran").raunt);
  });
});

describe("çıkış yapılmış pini okumak", () => {
  it("buton pini OUTPUT yapılırsa uyarı verir, LED butonu izlemez", () => {
    const t = LABLAR.mors;
    const kod = "void setup() {\n  pinMode(2, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    pinMode(13, OUTPUT);\n    digitalWrite(13, HIGH);\n  }\n}\n";
    const r = oyna(t, t.ornekDevre!, kod, { saniye: 2 });
    expect(r.kart.uyarilar.map((u) => u.mesaj).join(" ")).toMatch(/ÇIKIŞ \(OUTPUT\) yaptın ama okuyorsun/);
    expect(oyna(t, t.ornekDevre!, t.cozum, { saniye: 2 }).kart.uyarilar.map((u) => u.mesaj).join(" ")).not.toMatch(/okuyorsun/);
  });
});
