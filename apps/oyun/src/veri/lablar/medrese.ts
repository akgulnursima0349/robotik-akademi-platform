import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Gök Medrese'nin çini atölyesi: RGB LED ile renk karıştırma (analogWrite, PWM) */
export const MEDRESE: LabTanimi = {
  id: "medrese",
  baslik: "Çini ışığı",
  dosya: "cini_isigi.ino",
  gorev: "Usta, panodaki eksik çinilerin rengini ışıkla deniyor. RGB LED'le Gök Medrese'nin üç rengini sırayla göster: firuze, lacivert ve beyaz.",
  tur: "devre",
  tepsi: [{ tur: "rgb", adet: 1 }, { tur: "r220", adet: 3 }],
  not: ["RGB LED: üç LED tek kubbede.", "En uzun bacak ortak −: GND'ye.", "R, G, B bacakları 220 Ω ile ~ pinlerine", "(PWM: 3, 5, 6, 9, 10, 11).", "analogWrite(pin, 0–255): o rengin miktarı.", "Firuze: az kırmızı, çok yeşil, çok mavi."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_pwm_yaz", "ard_bekle", "math_number"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [surekli([
      { type: "ard_pwm_yaz", fields: { PIN: "9" }, inputs: { DEGER: sayi(255) } },
      { type: "ard_pwm_yaz", fields: { PIN: "10" }, inputs: { DEGER: sayi(0) } },
      { type: "ard_pwm_yaz", fields: { PIN: "11" }, inputs: { DEGER: sayi(0) } },
      { type: "ard_bekle", inputs: { SURE: sayi(1500) } }
    ])])
  },
  adimlar: [
    { ad: "RGB LED'i bağla: ortak bacak GND'ye, renk bacakları 220 Ω ile ~ pinlerine", ipucu: "En uzun bacak (ikinci) GND'ye. R bacağını 220 Ω ile 9'a, G'yi 10'a, B'yi 11'e bağla. Hazır program yalnız kırmızıyı yakıyor: yükleyip dene.", olcutler: [{ t: "bagli", a: { parca: "rgb", bacak: 1 }, b: { pin: "GND" } }, { t: "seri", parca: "r220" }] },
    { ad: "Firuze: az kırmızı, çok yeşil, çok mavi", ipucu: "Üç rengin miktarını 0–255 arası ver: kırmızı 20, yeşil 230, mavi 210 gibi.", olcutler: [{ t: "renk", hedef: [0.1, 1, 0.92], sure: 600, ad: "firuze" }] },
    { ad: "Lacivert: çok mavi, çok az kırmızı ve yeşil", ipucu: "Bir bekleme bloğundan sonra ikinci rengi ver: kırmızı 15, yeşil 30, mavi 180 gibi.", olcutler: [{ t: "renk", hedef: [0.1, 0.18, 1], sure: 600, ad: "lacivert" }] },
    { ad: "Beyaz: üç renk birden, tam", ipucu: "Üç renk de 255 olunca göz beyaz görür. Sonra program başa dönüp firuzeyle sürsün.", olcutler: [{ t: "renk", hedef: [1, 1, 1], sure: 600, ad: "beyaz" }] }
  ],
  basari: [{ t: "renk", hedef: [0.1, 1, 0.92], sure: 600 }, { t: "renk", hedef: [0.1, 0.18, 1], sure: 600 }, { t: "renk", hedef: [1, 1, 1], sure: 600 }],
  sonuc: { baslik: "Renkler tuttu!", metin: "analogWrite pini çok hızlı açıp kapatır (PWM); ne kadar uzun açık kalırsa o renk o kadar parlak görünür. Üç rengin miktarını değiştirerek binlerce renk elde edersin.", dugme: "Renkleri panoya ver" },
  cozum: [
    "const int KIRMIZI = 9;", "const int YESIL = 10;", "const int MAVI = 11;", "",
    "void renk(int r, int g, int b) {", "  analogWrite(KIRMIZI, r);", "  analogWrite(YESIL, g);", "  analogWrite(MAVI, b);", "}", "",
    "void setup() {", "  pinMode(KIRMIZI, OUTPUT);", "  pinMode(YESIL, OUTPUT);", "  pinMode(MAVI, OUTPUT);", "}", "",
    "void loop() {", "  renk(20, 230, 210);", "  delay(1500);", "  renk(15, 30, 180);", "  delay(1500);", "  renk(255, 255, 255);", "  delay(1500);", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [
      { id: "rgb", tur: "rgb", konum: { satir: "c", sutun: 3 }, yon: 1 },
      { id: "r1", tur: "r220", konum: { satir: "d", sutun: 8 }, yon: 1 }, { id: "r2", tur: "r220", konum: { satir: "d", sutun: 13 }, yon: 1 }, { id: "r3", tur: "r220", konum: { satir: "h", sutun: 8 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { satir: "a", sutun: 4 } } },
      { id: "k2", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "a", sutun: 8 } } }, { id: "k3", a: { tur: "delik", delik: { satir: "a", sutun: 12 } }, b: { tur: "delik", delik: { satir: "b", sutun: 3 } } },
      { id: "k4", a: { tur: "pin", pin: "10" }, b: { tur: "delik", delik: { satir: "a", sutun: 13 } } }, { id: "k5", a: { tur: "delik", delik: { satir: "a", sutun: 17 } }, b: { tur: "delik", delik: { satir: "b", sutun: 5 } } },
      { id: "k6", a: { tur: "pin", pin: "11" }, b: { tur: "delik", delik: { satir: "j", sutun: 8 } } }, { id: "k7", a: { tur: "delik", delik: { satir: "j", sutun: 12 } }, b: { tur: "delik", delik: { satir: "b", sutun: 6 } } }
    ]
  }
};
