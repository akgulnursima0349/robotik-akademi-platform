/* Parça kitaplığı: her parçanın bacakları ve elektrik modeli. Çizimleri laboratuvar arayüzündedir. */
import { satirKaydir, type Delik } from "./tahta";

export type ParcaTuru = "led-kirmizi" | "led-sari" | "led-yesil" | "r220" | "r1k" | "r10k" | "buton" | "pot" | "ldr" | "dht11" | "buzzer" | "rgb" | "servo" | "hcsr04" | "lcd" | "ir" | "su" | "l298n" | "dc-motor" | "pil";

/** parça örneği: tahtadaki yeri ve oyuncunun değiştirebildiği durumu */
export interface ParcaOrnegi {
  id: string;
  tur: ParcaTuru;
  /** ilk bacağın deliği */
  konum: Delik;
  /** 1: ilk bacak solda (LED'de anot, uzun bacak) */
  yon: 1 | -1;
  /** buton basılı mı, potansiyometre kaçta (0–1); mesafe sensöründe önündeki engelin uzaklığı (0–1: 2–200 cm) */
  basili?: boolean;
  ayar?: number;
}

/** çözücünün anladığı devre elemanları; bacaklar düğüm adıyla */
export type Eleman =
  | { t: "R"; a: string; b: string; r: number; parca?: string }
  | { t: "LED"; anot: string; katot: string; vf: number; rs: number; parca: string };

export interface Ortam { sicaklik: number; nem: number; /** ışık (lüks): karanlık 0, oda 100, güneş 10000 */ isik: number }

export interface ParcaTanimi {
  ad: string;
  /** bacak sayısı ve adları (soldan sağa) */
  bacakAdlari: string[];
  /** bacakların ilk bacağa göre konumu: [sütun farkı, satır farkı] */
  bacaklar: [number, number][];
  /** bacakların bağlandığı düğümlerden elemanlar */
  elektrik(n: string[], p: ParcaOrnegi, o: Ortam): Eleman[];
  /** tahtaya yalnız bu satırlara takılabilir (buton ortadaki boşluğun üstüne oturur) */
  satirlar?: string[];
}

const direnc = (r: number, ad: string): ParcaTanimi => ({ ad, bacakAdlari: ["1", "2"], bacaklar: [[0, 0], [4, 0]], elektrik: (n, p) => [{ t: "R", a: n[0], b: n[1], r, parca: p.id }] });
const led = (ad: string, vf: number): ParcaTanimi => ({
  ad, bacakAdlari: ["anot (+, uzun)", "katot (−, kısa)"], bacaklar: [[0, 0], [1, 0]],
  elektrik: (n, p) => [{ t: "LED", anot: p.yon === 1 ? n[0] : n[1], katot: p.yon === 1 ? n[1] : n[0], vf, rs: 25, parca: p.id }]
});

/** LDR direnci ışığa göre: karanlıkta ~500 kΩ, odada ~10 kΩ, güneşte ~400 Ω */
export function ldrDirenci(lux: number): number { return Math.min(5e5, Math.max(200, 1e4 * Math.pow(Math.max(lux, 0.01) / 100, -0.7))); }

export const PARCA_TANIMLARI: Record<ParcaTuru, ParcaTanimi> = {
  "led-kirmizi": led("Kırmızı LED", 1.9),
  "led-sari": led("Sarı LED", 2.0),
  "led-yesil": led("Yeşil LED", 2.1),
  r220: direnc(220, "220 Ω direnç"),
  r1k: direnc(1000, "1 kΩ direnç"),
  r10k: direnc(10000, "10 kΩ direnç"),
  /* dört bacaklı buton ortadaki boşluğun üstüne oturur: sol bacaklar her zaman bağlı, sağ bacaklar her zaman bağlı; basınca sol ile sağ birleşir */
  buton: {
    ad: "Buton", bacakAdlari: ["sol üst", "sağ üst", "sol alt", "sağ alt"], bacaklar: [[0, 0], [2, 0], [0, 1], [2, 1]], satirlar: ["e"],
    elektrik: (n, p) => [
      { t: "R", a: n[0], b: n[2], r: 0.01 }, { t: "R", a: n[1], b: n[3], r: 0.01 },
      ...(p.basili ? [{ t: "R" as const, a: n[0], b: n[1], r: 0.05, parca: p.id }] : [])
    ]
  },
  pot: {
    ad: "Potansiyometre (10 kΩ)", bacakAdlari: ["1", "orta", "3"], bacaklar: [[0, 0], [1, 0], [2, 0]],
    elektrik: (n, p) => { const a = Math.min(1, Math.max(0, p.ayar ?? 0.5)); return [{ t: "R", a: n[0], b: n[1], r: 10000 * a + 1, parca: p.id }, { t: "R", a: n[1], b: n[2], r: 10000 * (1 - a) + 1, parca: p.id }]; }
  },
  ldr: { ad: "LDR (ışık sensörü)", bacakAdlari: ["1", "2"], bacaklar: [[0, 0], [2, 0]], elektrik: (n, p, o) => [{ t: "R", a: n[0], b: n[1], r: ldrDirenci(o.isik), parca: p.id }] },
  /* DHT11 modülü: DATA, VCC, GND; okumayı kitaplık yapar, devreye yük bindirmez */
  dht11: { ad: "DHT11 sensörü", bacakAdlari: ["DATA", "VCC", "GND"], bacaklar: [[0, 0], [1, 0], [2, 0]], elektrik: (n, p) => [{ t: "R", a: n[1], b: n[2], r: 20000, parca: p.id }] },
  /* pasif buzzer: bobin direnci */
  buzzer: { ad: "Pasif buzzer", bacakAdlari: ["+", "−"], bacaklar: [[0, 0], [2, 0]], elektrik: (n, p) => [{ t: "R", a: n[0], b: n[1], r: 42, parca: p.id }] },
  /* ortak katotlu RGB LED: dört bacak R, ortak − (en uzun), G, B; içinde katotları birleşik üç LED var */
  rgb: {
    ad: "RGB LED (ortak katot)", bacakAdlari: ["R (kırmızı)", "− ortak (en uzun)", "G (yeşil)", "B (mavi)"], bacaklar: [[0, 0], [1, 0], [2, 0], [3, 0]],
    elektrik: (n, p) => RGB_KANALLARI.map(([k, bacak, vf]) => ({ t: "LED" as const, anot: n[bacak], katot: n[1], vf, rs: 25, parca: `${p.id}#${k}` }))
  },
  /* SG90 servo: turuncu sinyal, kırmızı +5V, kahverengi GND; motor 5V'tan akım çeker, açıyı sinyaldeki darbe söyler (kitaplık) */
  /* HC-SR04: VCC, Trig, Echo, GND; yaklaşık 15 mA çeker. Ölçümü kart yapar (pulseIn) */
  hcsr04: { ad: "HC-SR04 mesafe sensörü", bacakAdlari: ["VCC", "Trig", "Echo", "GND"], bacaklar: [[0, 0], [1, 0], [2, 0], [3, 0]], elektrik: (n, p) => [{ t: "R", a: n[0], b: n[3], r: 330, parca: p.id }] },
  /* 16×2 LCD, arkasında I2C modülü: GND, VCC, SDA, SCL; arka ışık ~25 mA */
  lcd: { ad: "LCD ekran 16×2 (I2C)", bacakAdlari: ["GND", "VCC", "SDA", "SCL"], bacaklar: [[0, 0], [1, 0], [2, 0], [3, 0]], satirlar: ["j"], elektrik: (n, p) => [{ t: "R", a: n[1], b: n[0], r: 200, parca: p.id }] },
  /* VS1838B kızılötesi alıcı: OUT, GND, VCC; kumandanın tuşunu kitaplık çözer */
  ir: { ad: "Kızılötesi alıcı (VS1838B)", bacakAdlari: ["OUT", "GND", "VCC"], bacaklar: [[0, 0], [1, 0], [2, 0]], elektrik: (n, p) => [{ t: "R", a: n[2], b: n[1], r: 5000, parca: p.id }] },
  /* su seviyesi sensörü modülü: S (sinyal), + , −; su yükseldikçe S'deki gerilim artar (suya batan iletken izler) */
  su: {
    ad: "Su seviyesi sensörü", bacakAdlari: ["S (sinyal)", "+", "−"], bacaklar: [[0, 0], [1, 0], [2, 0]],
    elektrik: (n, p) => { const a = Math.min(1, Math.max(0, p.ayar ?? 0.3)), seviye = 0.08 + a * 0.62; return [{ t: "R", a: n[1], b: n[0], r: 10000 * (1 - seviye) + 50, parca: p.id }, { t: "R", a: n[0], b: n[2], r: 10000 * seviye + 50, parca: p.id }]; }
  },
  /* L298N motor sürücü modülü: mantık girişleri (ENA, IN1, IN2) yüksek empedanslı, 100 kΩ ile GND'ye. Motoru döndürmek motorDurumu'nun işi */
  l298n: {
    ad: "Motor sürücü (L298N)", bacakAdlari: ["ENA (hız)", "IN1", "IN2", "VS (motor gücü +)", "GND", "OUT1", "OUT2"],
    bacaklar: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]],
    elektrik: (n, p) => [0, 1, 2].map((i) => ({ t: "R" as const, a: n[i], b: n[4], r: 100000, parca: p.id }))
  },
  /* pervaneli DC motor ve 4 × AA pil yuvası devre çözümüne girmez; motor modeli (motor.ts) bağlantılarına bakar */
  "dc-motor": { ad: "DC motor (pervaneli)", bacakAdlari: ["+", "−"], bacaklar: [[0, 0], [2, 0]], elektrik: () => [] },
  pil: { ad: "Pil yuvası (4 × AA, 6 V)", bacakAdlari: ["+ (kırmızı)", "− (siyah)"], bacaklar: [[0, 0], [1, 0]], elektrik: () => [] },
  servo: { ad: "Servo motor (SG90)", bacakAdlari: ["sinyal (turuncu)", "+5V (kırmızı)", "GND (kahverengi)"], bacaklar: [[0, 0], [1, 0], [2, 0]], elektrik: (n, p) => [{ t: "R", a: n[1], b: n[2], r: 800, parca: p.id }] }
};

/** RGB LED'in kanalları: ad, anot bacağı, eşik gerilimi (kırmızı düşük, yeşil ve mavi yüksek), 220 Ω ile tam parlaklıktaki akım (A).
    Kanalların parlaklığı kendi tam akımına göre ölçülür: üçü de 255 olunca göze beyaz görünür. */
export const RGB_KANALLARI: [string, number, number, number][] = [["r", 0, 1.9, 0.0114], ["g", 2, 2.9, 0.0078], ["b", 3, 2.9, 0.0078]];

/** parçanın bacaklarının delikleri (tahtanın dışına taşarsa null) */
export function bacakDelikleri(p: ParcaOrnegi): (Delik | null)[] {
  return PARCA_TANIMLARI[p.tur].bacaklar.map(([ds, dy]) => {
    const satir = dy ? satirKaydir(p.konum.satir, dy) : p.konum.satir;
    return satir ? { sutun: p.konum.sutun + ds, satir } : null;
  });
}
/** mesafe sensörünün kaydırıcısı (0–1) → engelin uzaklığı (cm) */
export const engelUzakligi = (ayar: number | undefined) => Math.round(2 + Math.min(1, Math.max(0, ayar ?? 0.5)) * 198);
/** kumandanın tuşları ve NEC komutları (kitlerdeki 17 tuşlu HX1838 kumandası; IRremote 4: decodedIRData.command) */
export const KUMANDA_TUSLARI: [string, number][] = [["1", 0x45], ["2", 0x46], ["3", 0x47], ["4", 0x44], ["5", 0x40], ["6", 0x43], ["7", 0x07], ["8", 0x15], ["9", 0x09], ["*", 0x16], ["0", 0x19], ["#", 0x0d], ["▲", 0x18], ["◀", 0x08], ["OK", 0x1c], ["▶", 0x5a], ["▼", 0x52]];
export const ledMi = (t: ParcaTuru) => t.startsWith("led-");
/** ışık veren parçalar: tek renkli LED ve RGB LED (kanalları ayrı LED sayılır: "<id>#r" …) */
export const isikliMi = (t: ParcaTuru) => ledMi(t) || t === "rgb";
