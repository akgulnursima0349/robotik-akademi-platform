import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Değirmenin kanal kapağı: potansiyometreyle ayarlanan servo (analogRead, map) */
export const DEGIRMEN: LabTanimi = {
  id: "degirmen",
  baslik: "Kanal kapağı",
  dosya: "kanal_kapagi.ino",
  gorev: "Değirmenin kanal kapağını bir düğmeyle ayarlanır yap: potansiyometreyi çevirdikçe kapak (servo) da aynı oranda açılsın. Çok su çarkı zorlar, az su döndürmez.",
  tur: "devre",
  tepsi: [{ tur: "pot", adet: 1 }, { tur: "servo", adet: 1 }],
  not: ["Potansiyometre bir gerilim bölücüdür:", "uçlar 5V ve GND'ye, orta bacak A0'a.", "analogRead(A0): 0–1023 arası bir sayı.", "map(deger, 0, 1023, 0, 180) açıya çevirir.", "Kapak: 0° kapalı, 180° sonuna kadar açık.", "Düğmeyi sürükleyerek çevir."],
  seriEkran: true,
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_analog_oku", "ard_map", "ard_servo_yaz", "ard_seri_baslat", "ard_seri_yaz", "ard_bekle", "math_number", "math_arithmetic"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
      surekli([
        { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_analog_oku", fields: { PIN: "A0" } } } } },
        { type: "ard_bekle", inputs: { SURE: sayi(200) } }
      ])
    ])
  },
  adimlar: [
    { ad: "Potansiyometreyi bağla: uçlar 5V ve GND'ye, orta bacak A0'a", ipucu: "Potansiyometrenin üç bacağı var. Kenardakiler 5V ile GND'ye, ortadaki A0'a gider. Orta bacak, düğmeyi çevirdikçe 0 ile 5 V arasında bir gerilim verir.", olcutler: [{ t: "bagli", a: { parca: "pot", bacak: 1 }, b: { pin: "A0" } }] },
    { ad: "Yükle: düğmeyi çevirince seri ekrandaki sayı değişsin", ipucu: "Hazır program A0'ı okuyup seri ekrana yazıyor. Düğmeyi çevir: sayı 0 ile 1023 arasında değişmeli.", olcutler: [{ t: "seri-sayi" }] },
    { ad: "Servoyu bağla: turuncu bir pine, kırmızı 5V'a, kahverengi GND'ye", ipucu: "Servonun turuncu kablosu sinyaldir: 9. pine bağla. Kırmızı 5V'a, kahverengi GND'ye.", olcutler: [{ t: "bagli", a: { parca: "servo", bacak: 0 }, b: { pin: "dijital" } }, { t: "bagli", a: { parca: "servo", bacak: 1 }, b: { pin: "5V" } }, { t: "bagli", a: { parca: "servo", bacak: 2 }, b: { pin: "GND" } }] },
    { ad: "Kapak düğmeyi izlesin: kısık, orta ve sonuna kadar açık dene", ipucu: "\"servo pin 9 açısını … yap\" bloğuna \"… değerini 0 – 1023 aralığından 0 – 180 aralığına çevir\" bloğunu, onun içine de \"analog pin A0\" bloğunu koy. Sonra düğmeyi en sola, ortaya ve en sağa çevir.", olcutler: [{ t: "pot-servo", sure: 400 }] }
  ],
  basari: [{ t: "pot-servo", sure: 400 }],
  sonuc: { baslik: "Kapak düğmeyi izliyor!", metin: "analogRead düğmenin konumunu 0–1023 arası bir sayıya, map da bu sayıyı 0–180 dereceye çeviriyor. Düğmeyi ne kadar çevirirsen kapak o kadar açılıyor.", dugme: "Düzeneği kanala tak" },
  cozum: [
    "#include <Servo.h>", "", "Servo kapak;", "",
    "void setup() {", "  Serial.begin(9600);", "  kapak.attach(9);", "}", "",
    "void loop() {", "  int deger = analogRead(A0);", "  int aci = map(deger, 0, 1023, 0, 180);", "  kapak.write(aci);", "  Serial.println(aci);", "  delay(20);", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [{ id: "pot", tur: "pot", konum: { satir: "c", sutun: 3 }, yon: 1, ayar: 0.5 }, { id: "servo", tur: "servo", konum: { satir: "c", sutun: 10 }, yon: 1 }],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 3 } } }, { id: "k2", a: { tur: "pin", pin: "A0" }, b: { tur: "delik", delik: { satir: "a", sutun: 4 } } },
      { id: "k3", a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } },
      { id: "k4", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "a", sutun: 10 } } }, { id: "k5", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 11 } } },
      { id: "k6", a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { satir: "a", sutun: 12 } } }
    ]
  }
};
