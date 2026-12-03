import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Hafik Gölü'nde iskelenin masası: LDR ile karanlıkta kendiliğinden yanan iskele feneri */
export const ISKELE: LabTanimi = {
  id: "iskele",
  baslik: "İskele feneri",
  dosya: "iskele_feneri.ino",
  gorev: "Akşam olunca iskelenin feneri kendiliğinden yansın. LDR ile ışığı ölç: karanlıksa LED yansın, aydınlıksa sönsün.",
  tur: "devre",
  tepsi: [{ tur: "ldr", adet: 1 }, { tur: "r10k", adet: 1 }, { tur: "led-sari", adet: 2 }, { tur: "r220", adet: 1 }],
  not: ["LDR ışık alınca direnci düşer.", "5V → LDR → A0 → 10 kΩ → GND:", "aydınlıkta A0 yüksek, karanlıkta", "düşük okunur (0–1023).", "analogRead(A0) bu sayıyı verir.", "Işık düğmesiyle gün ve geceyi dene."],
  ortam: { sicaklik: 9, nem: 60, isik: 10000 },
  ortamDugmesi: [
    { id: "gunduz", etiket: "Gündüz: güneş gölün üstünde", ortam: { isik: 10000 } },
    { id: "aksam", etiket: "Akşam: hava kararıyor", ortam: { isik: 20 } },
    { id: "gece", etiket: "Gece: göl karanlık", ortam: { isik: 1 } }
  ],
  seriEkran: true,
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_analog_oku", "ard_seri_baslat", "ard_seri_yaz", "ard_bekle", "controls_if", "logic_compare", "math_number"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
      surekli([
        { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_analog_oku", fields: { PIN: "A0" } } } } },
        { type: "ard_bekle", inputs: { SURE: sayi(300) } }
      ])
    ])
  },
  adimlar: [
    { ad: "LDR ile 10 kΩ'u gerilim bölücü olarak bağla", ipucu: "LDR'nin bir bacağı 5V'a, öbür bacağı A0'a. Aynı sütundan 10 kΩ direnç GND'ye gider. A0 ikisinin arasındaki gerilimi ölçer.", olcutler: [{ t: "bagli", a: { parca: "ldr", bacak: 0 }, b: { pin: "5V" } }, { t: "bagli", a: { parca: "ldr", bacak: 1 }, b: { pin: "A0" } }, { t: "bagli", a: { parca: "r10k", bacak: 0 }, b: { pin: "A0" } }] },
    { ad: "Yükle: seri ekranda ışığın sayısını oku", ipucu: "Hazır program A0'ın değerini seri ekrana yazar. Işık düğmesine bas: gündüz büyük, gece küçük bir sayı görmelisin.", olcutler: [{ t: "seri-sayi" }] },
    { ad: "Feneri (LED'i) 220 Ω ile bir pine bağla", ipucu: "Fenerdeki gibi: pin → LED'in uzun bacağı, kısa bacak → 220 Ω → GND.", olcutler: [{ t: "seri", parca: "r220" }] },
    { ad: "Karanlıksa LED yansın, aydınlıksa sönsün", ipucu: "\"Eğer\" bloğuna \"analog pin A0 değeri < 300\" koşulunu koy: doğruysa LED'in pinini YÜKSEK, değilse DÜŞÜK yap. Gece ve gündüzü düğmeyle dene.", olcutler: [{ t: "led-ortamda", ortam: "gece", durum: "yanik", sure: 1200 }, { t: "led-ortamda", ortam: "gunduz", durum: "sonuk", sure: 1200 }] }
  ],
  basari: [{ t: "seri-sayi" }, { t: "led-ortamda", ortam: "gece", durum: "yanik", sure: 1200 }, { t: "led-ortamda", ortam: "gunduz", durum: "sonuk", sure: 1200 }],
  sonuc: { baslik: "Fener kendini yakıyor!", metin: "Gündüz LDR'nin direnci düşük: A0 yüksek okunur, LED söner. Gece direnç büyür: A0 düşer, LED yanar. Eşik sayısını değiştirerek fenerin ne zaman yanacağını sen seçersin.", dugme: "Feneri iskeleye as" },
  cozum: "void setup() {\n  Serial.begin(9600);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  int isik = analogRead(A0);\n  Serial.println(isik);\n  if (isik < 300) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(200);\n}\n",
  ornekDevre: {
    parcalar: [
      { id: "led", tur: "led-sari", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 },
      { id: "ldr", tur: "ldr", konum: { satir: "c", sutun: 13 }, yon: 1 }, { id: "r10", tur: "r10k", konum: { satir: "d", sutun: 15 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "13" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } }, { id: "k2", a: { tur: "delik", delik: { satir: "a", sutun: 10 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k3", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 13 } } }, { id: "k4", a: { tur: "pin", pin: "A0" }, b: { tur: "delik", delik: { satir: "a", sutun: 15 } } },
      { id: "k5", a: { tur: "delik", delik: { satir: "a", sutun: 19 } }, b: { tur: "pin", pin: "GND" } }
    ]
  }
};
