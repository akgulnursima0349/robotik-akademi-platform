import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

const yaz = (satir: string, sutun: number, metin: string) => ({ type: "ard_lcd_yaz", fields: { SATIR: satir, SUTUN: sutun }, inputs: { DEGER: { shadow: { type: "text", fields: { TEXT: metin } } } } });

/** Divriği Ulu Camii ve Darüşşifası: batı taç kapısının yanındaki ziyaretçi panosu; mesafe, ışık, buton ve LCD bir arada */
export const PANO: LabTanimi = {
  id: "pano",
  baslik: "Kapı panosu",
  dosya: "kapi_panosu.ino",
  gorev: "Batı taç kapısının yanına ziyaretçiler için bir pano kuruyoruz. Kimse yokken \"Hos geldiniz\" yazsın, gelen ziyaretçileri saysın, ikindi güneşi kapıya vurunca \"Golge vakti\" desin, butona basınca caminin yapılış yılını göstersin.",
  tur: "devre",
  tepsi: [{ tur: "lcd", adet: 1 }, { tur: "hcsr04", adet: 1 }, { tur: "ldr", adet: 1 }, { tur: "r10k", adet: 1 }, { tur: "buton", adet: 1 }],
  ortam: { sicaklik: 22, nem: 35, isik: 150 },
  ortamDugmesi: [{ id: "ogle", etiket: "Öğle: kapı gölgede", ortam: { isik: 150 } }, { id: "ikindi", etiket: "İkindi: güneş batı kapısında", ortam: { isik: 20000 } }],
  not: ["LCD (I2C): GND, VCC 5V, SDA → A4, SCL → A5.", "Adres 0x27; 16 sütun, 2 satır.", "LCD Türkçe harf bilmez: ş→s, ğ→g, ı→i.", "Ziyaretçi = sensörün önüne gelen engel.", "Sayaç bir kez artsın: \"yakında mı\" diye", "bir değişken tut, uzaklaşınca sıfırla."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_oku", "ard_seviye", "ard_analog_oku", "ard_mesafe", "ard_lcd_yaz", "ard_lcd_temizle", "ard_bekle", "controls_if", "logic_compare", "logic_operation", "logic_negate", "math_number", "math_arithmetic", "text", "DEGISKENLER"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_pin_mod", fields: { PIN: "2", MOD: "INPUT_PULLUP" } },
      surekli([{ type: "ard_lcd_temizle" }, yaz("0", 0, "Hos geldiniz"), { type: "ard_bekle", inputs: { SURE: sayi(200) } }])
    ])
  },
  adimlar: [
    { ad: "LCD'yi bağla ve \"Hos geldiniz\" yazdır", ipucu: "LCD tahtanın en alt sırasına oturur. GND'yi GND'ye, VCC'yi 5V'a, SDA'yı A4'e, SCL'yi A5'e bağla. Hazır program ekrana yazıyor: yükle.", olcutler: [{ t: "lcd", metin: "hos geldiniz", sure: 400 }] },
    { ad: "Ziyaretçileri say: biri yaklaşınca sayı bir artsın", ipucu: "Mesafe sensörü: VCC 5V, Trig 9, Echo 10, GND. Bir değişken (ziyaretci) tut; uzaklık 50 cm'den az olunca ve \"yakında\" 0 iken ziyaretciyi 1 artır, yakında'yı 1 yap. Uzaklık 80'den büyük olunca yakında'yı 0 yap. 2. satıra \"Ziyaretci:\" ve sayıyı yaz. Engeli iki kez yaklaştırıp uzaklaştır.", olcutler: [{ t: "sayac" }] },
    { ad: "İkindi güneşi kapıya vurunca \"Golge vakti\" yaz", ipucu: "LDR'yi 10 kΩ ile A0'a bağla (5V → LDR → A0 → 10 kΩ → GND). Güneşte değer 800'ü geçer. \"eğer analog A0 > 800 ise\" ekrana Golge vakti yaz. Pencere düğmesiyle öğle ve ikindiyi değiştir.", olcutler: [{ t: "lcd-kosullu", kosul: { ortam: "ikindi" }, metin: "golge", sure: 600 }, { t: "lcd-kosullu", kosul: { ortam: "ogle" }, metin: "hos geldiniz", sure: 600 }] },
    { ad: "Butona basılıyken yapılış yılını göster", ipucu: "Buton 2. pine (INPUT_PULLUP), öbür bacağı GND'ye. Basılıyken (LOW) ekrana \"Ulu Cami 1228\" yaz. Önce buton, sonra güneş, en son ziyaretçi sayfası: sıra önemli.", olcutler: [{ t: "lcd-kosullu", kosul: { buton: "basili" }, metin: "1228", sure: 500 }] }
  ],
  basari: [{ t: "sayac" }, { t: "lcd-kosullu", kosul: { ortam: "ikindi" }, metin: "golge", sure: 600 }, { t: "lcd-kosullu", kosul: { ortam: "ogle" }, metin: "hos geldiniz", sure: 600 }, { t: "lcd-kosullu", kosul: { buton: "basili" }, metin: "1228", sure: 500 }],
  sonuc: { baslik: "Pano hazır!", metin: "Dört sensörün söylediğini sırayla dinleyen bir program yazdın: önce buton, sonra güneş, sonra ziyaretçi. Buna durum makinesi denir; robotlar da kararlarını böyle verir.", dugme: "Panoyu kapının yanına as" },
  cozum: [
    "#include <Wire.h>", "#include <LiquidCrystal_I2C.h>", "", "LiquidCrystal_I2C lcd(0x27, 16, 2);", "const int TRIG = 9;", "const int ECHO = 10;", "const int BUTON = 2;", "int ziyaretci = 0;", "bool yakinda = false;", "",
    "long mesafeOlc() {", "  digitalWrite(TRIG, LOW);", "  delayMicroseconds(2);", "  digitalWrite(TRIG, HIGH);", "  delayMicroseconds(10);", "  digitalWrite(TRIG, LOW);", "  return pulseIn(ECHO, HIGH, 30000) * 0.034 / 2;", "}", "",
    "void setup() {", "  lcd.init();", "  lcd.backlight();", "  pinMode(TRIG, OUTPUT);", "  pinMode(ECHO, INPUT);", "  pinMode(BUTON, INPUT_PULLUP);", "}", "",
    "void loop() {", "  long uzaklik = mesafeOlc();", "  if (uzaklik > 0 && uzaklik < 50 && !yakinda) {", "    yakinda = true;", "    ziyaretci++;", "  }", "  if (uzaklik > 80 || uzaklik == 0) yakinda = false;", "",
    "  lcd.clear();", "  if (digitalRead(BUTON) == LOW) {", "    lcd.setCursor(0, 0);", "    lcd.print(\"Ulu Cami 1228\");", "    lcd.setCursor(0, 1);", "    lcd.print(\"UNESCO 1985\");",
    "  } else if (analogRead(A0) > 800) {", "    lcd.setCursor(0, 0);", "    lcd.print(\"Golge vakti!\");", "    lcd.setCursor(0, 1);", "    lcd.print(\"Bati kapiya bak\");",
    "  } else {", "    lcd.setCursor(0, 0);", "    lcd.print(\"Hos geldiniz\");", "    lcd.setCursor(0, 1);", "    lcd.print(\"Ziyaretci: \");", "    lcd.print(ziyaretci);", "  }", "  delay(200);", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [
      { id: "sensor", tur: "hcsr04", konum: { satir: "c", sutun: 0 }, yon: 1, ayar: 0.5 },
      { id: "ldr", tur: "ldr", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r10k", konum: { satir: "d", sutun: 7 }, yon: 1 },
      { id: "buton", tur: "buton", konum: { satir: "e", sutun: 15 }, yon: 1 },
      { id: "lcd", tur: "lcd", konum: { satir: "j", sutun: 6 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 0 } } }, { id: "k2", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "a", sutun: 1 } } },
      { id: "k3", a: { tur: "pin", pin: "10" }, b: { tur: "delik", delik: { satir: "a", sutun: 2 } } }, { id: "k4", a: { tur: "delik", delik: { satir: "a", sutun: 3 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k5", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } }, { id: "k6", a: { tur: "pin", pin: "A0" }, b: { tur: "delik", delik: { satir: "a", sutun: 7 } } },
      { id: "k7", a: { tur: "delik", delik: { satir: "a", sutun: 11 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k8", a: { tur: "pin", pin: "2" }, b: { tur: "delik", delik: { satir: "a", sutun: 15 } } }, { id: "k9", a: { tur: "delik", delik: { satir: "a", sutun: 17 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k10", a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { satir: "f", sutun: 6 } } }, { id: "k11", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "f", sutun: 7 } } },
      { id: "k12", a: { tur: "pin", pin: "A4" }, b: { tur: "delik", delik: { satir: "f", sutun: 8 } } }, { id: "k13", a: { tur: "pin", pin: "A5" }, b: { tur: "delik", delik: { satir: "f", sutun: 9 } } }
    ]
  }
};
