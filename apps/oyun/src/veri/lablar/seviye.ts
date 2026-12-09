import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Gürün, Gökpınar Gölü: alabalık havuzunun su seviyesi lambası (su seviyesi sensörü, üç LED, eşikler) */
export const SEVIYE: LabTanimi = {
  id: "seviye",
  baslik: "Havuzun seviye lambası",
  dosya: "seviye_lambasi.ino",
  gorev: "Alabalık havuzları Gökpınar'ın soğuk kaynak suyuyla dolar. Kanal tıkanırsa su azalır ve balıklar havasız kalır. Havuzun kıyısına bir lamba direği yap: su dolu ise yeşil, azalmışsa sarı, çok azsa kırmızı yansın.",
  tur: "devre",
  tepsi: [{ tur: "su", adet: 1 }, { tur: "led-yesil", adet: 1 }, { tur: "led-sari", adet: 1 }, { tur: "led-kirmizi", adet: 1 }, { tur: "r220", adet: 3 }],
  seriEkran: true,
  not: ["Su sensörü: S → A0, + → 5V, − → GND.", "Su yükseldikçe analogRead büyür.", "Bardaktaki suyu sürükleyerek değiştir.", "if … else if … else: ilk tutan kural çalışır.", "Her LED kendi pinine, 220 Ω ile GND'ye."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_analog_oku", "ard_seri_baslat", "ard_seri_yaz", "ard_bekle", "controls_if", "logic_compare", "logic_operation", "math_number", "DEGISKENLER"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
      surekli([{ type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_analog_oku", fields: { PIN: "A0" } } } } }, { type: "ard_bekle", inputs: { SURE: sayi(200) } }])
    ])
  },
  adimlar: [
    { ad: "Sensörü bağla, seviyeyi seri ekrana yazdır", ipucu: "S bacağı A0'a, + bacağı 5V'a, − bacağı GND'ye. Hazır program okunan değeri yazıyor; bardağın suyunu yukarı aşağı sürükle.", olcutler: [{ t: "bagli", a: { parca: "su", bacak: 0 }, b: { pin: "A0" } }, { t: "seri-sayi" }] },
    { ad: "Üç lambayı bağla", ipucu: "Yeşil 9'a, sarı 10'a, kırmızı 11'e: pin → uzun bacak, kısa bacak → 220 Ω → GND.", olcutler: [{ t: "parca", tur: "led-yesil" }, { t: "parca", tur: "led-sari" }, { t: "parca", tur: "led-kirmizi" }, { t: "seri", parca: "r220" }] },
    { ad: "Dolu: yeşil · azaldı: sarı · çok az: kırmızı", ipucu: "Önce üç lambayı da söndür. Sonra: değer 500'den büyükse yeşil, değilse 300'den büyükse sarı, değilse kırmızı. Bardağı doldurup boşaltarak üçünü de dene.", olcutler: [{ t: "seviye", sure: 600 }] }
  ],
  basari: [{ t: "seviye", sure: 600 }],
  sonuc: { baslik: "Seviye lambası çalışıyor!", metin: "Sensörün okuduğu sayıyı iki eşikle üç duruma ayırdın. Mehmet Amca artık havuza uzaktan bakıp suyun durumunu görecek.", dugme: "Lambayı havuzun kıyısına dik" },
  cozum: [
    "const int YESIL = 9;", "const int SARI = 10;", "const int KIRMIZI = 11;", "",
    "void setup() {", "  pinMode(YESIL, OUTPUT);", "  pinMode(SARI, OUTPUT);", "  pinMode(KIRMIZI, OUTPUT);", "  Serial.begin(9600);", "}", "",
    "void loop() {", "  int seviye = analogRead(A0);", "  Serial.println(seviye);",
    "  digitalWrite(YESIL, LOW);", "  digitalWrite(SARI, LOW);", "  digitalWrite(KIRMIZI, LOW);",
    "  if (seviye > 500) {", "    digitalWrite(YESIL, HIGH);", "  } else if (seviye > 300) {", "    digitalWrite(SARI, HIGH);", "  } else {", "    digitalWrite(KIRMIZI, HIGH);", "  }", "  delay(200);", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [
      { id: "su", tur: "su", konum: { satir: "c", sutun: 0 }, yon: 1, ayar: 0.3 },
      { id: "yesil", tur: "led-yesil", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r1", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 },
      { id: "sari", tur: "led-sari", konum: { satir: "c", sutun: 12 }, yon: 1 }, { id: "r2", tur: "r220", konum: { satir: "d", sutun: 13 }, yon: 1 },
      { id: "kirmizi", tur: "led-kirmizi", konum: { satir: "g", sutun: 5 }, yon: 1 }, { id: "r3", tur: "r220", konum: { satir: "h", sutun: 6 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "A0" }, b: { tur: "delik", delik: { satir: "a", sutun: 0 } } }, { id: "k2", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 1 } } },
      { id: "k3", a: { tur: "delik", delik: { satir: "a", sutun: 2 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k4", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } }, { id: "k5", a: { tur: "delik", delik: { satir: "a", sutun: 10 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k6", a: { tur: "pin", pin: "10" }, b: { tur: "delik", delik: { satir: "a", sutun: 12 } } }, { id: "k7", a: { tur: "delik", delik: { satir: "a", sutun: 17 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k8", a: { tur: "pin", pin: "11" }, b: { tur: "delik", delik: { satir: "j", sutun: 5 } } }, { id: "k9", a: { tur: "delik", delik: { satir: "j", sutun: 10 } }, b: { tur: "pin", pin: "GND" } }
    ]
  }
};
