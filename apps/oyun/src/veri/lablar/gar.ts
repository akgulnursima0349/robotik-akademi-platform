import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Sivas Garı'nın hemzemin geçidi: tren gelince bariyer (servo) iner, iki kırmızı lamba sırayla yanıp söner */
export const GAR: LabTanimi = {
  id: "gar",
  baslik: "Hemzemin geçit",
  dosya: "hemzemin_gecit.ino",
  gorev: "Geçidin bariyeri bozuk. Rayın üstündeki algılayıcı (buton) tren gelince basılır. Tren gelince bariyer insin ve iki kırmızı lamba sırayla yanıp sönsün; tren geçince bariyer kalksın, lambalar sönsün. Treni getirmek için, program çalışırken breadboard'daki butona fareyle basılı tut; bırakınca tren geçmiş olur.",
  tur: "devre",
  tepsi: [{ tur: "servo", adet: 1 }, { tur: "buton", adet: 1 }, { tur: "led-kirmizi", adet: 2 }, { tur: "r220", adet: 2 }],
  not: ["Servo kolu 0–180° döner:", "0° yatay (bariyer kapalı), 90° dik (açık).", "Servo.h: bariyer.attach(9); bariyer.write(0);", "millis(): kart açıldığından beri geçen ms.", "delay beklerken kart butonu okuyamaz;", "millis ile beklemeden zamanı ölç."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_dijital_oku", "ard_seviye", "ard_servo_yaz", "ard_millis", "ard_bekle", "controls_if", "logic_compare", "logic_operation", "math_number", "math_arithmetic"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_pin_mod", fields: { PIN: "2", MOD: "INPUT_PULLUP" } },
      { type: "ard_servo_yaz", fields: { PIN: "9" }, inputs: { ACI: sayi(90) } },
      surekli([
        {
          type: "controls_if",
          inputs: {
            IF0: { block: { type: "logic_compare", fields: { OP: "EQ" }, inputs: { A: { block: { type: "ard_dijital_oku", fields: { PIN: "2" } } }, B: { block: { type: "ard_seviye", fields: { DEGER: "LOW" } } } } } },
            DO0: { block: { type: "ard_servo_yaz", fields: { PIN: "9" }, inputs: { ACI: sayi(0) } } }
          }
        }
      ])
    ])
  },
  adimlar: [
    { ad: "Servoyu bağla: turuncu sinyal bir pine, kırmızı 5V'a, kahverengi GND'ye", ipucu: "Servonun üç kablosu var. Turuncu (sinyal) 9. pine, kırmızı 5V'a, kahverengi GND'ye gider. Servo kitaplığı her dijital pinden sürer.", olcutler: [{ t: "bagli", a: { parca: "servo", bacak: 0 }, b: { pin: "dijital" } }, { t: "bagli", a: { parca: "servo", bacak: 1 }, b: { pin: "5V" } }, { t: "bagli", a: { parca: "servo", bacak: 2 }, b: { pin: "GND" } }] },
    { ad: "Algılayıcıyı (butonu) ve iki lambayı (LED, 220 Ω) bağla", ipucu: "Buton: bir bacak 2. pine, öbürü GND'ye (INPUT_PULLUP). Her LED kendi pinine: pin → uzun bacak, kısa bacak → 220 Ω → GND.", olcutler: [{ t: "parca", tur: "buton" }, { t: "seri", parca: "r220" }] },
    { ad: "Tren yokken bariyer açık dursun (90°)", ipucu: "Hazır program tren gelince bariyeri indiriyor ama tren geçince kaldırmıyor. \"eğer\" bloğuna \"değilse\" ekle: buton basılı değilken servoyu 90 dereceye getir.", olcutler: [{ t: "servo-butonla", buton: "birakik", aci: [80, 100], sure: 800 }] },
    { ad: "Tren gelince bariyer insin, lambalar sırayla yanıp sönsün", ipucu: "Treni getirmek için butonu basılı tut. Butona basılıyken: servo 0°, bir lamba yanarken öbürü sönsün ve yarım saniyede bir yer değiştirsinler. millis() ile son değişimin zamanını tut: millis() − son ≥ 500 olunca lambaları değiştir.", olcutler: [{ t: "servo-butonla", buton: "basili", aci: [0, 10], sure: 800 }, { t: "sirali-kirpma", buton: "basili", sure: 1200 }] }
  ],
  basari: [{ t: "servo-butonla", buton: "birakik", aci: [80, 100], sure: 800 }, { t: "servo-butonla", buton: "basili", aci: [0, 10], sure: 800 }, { t: "sirali-kirpma", buton: "basili", sure: 1200 }],
  sonuc: { baslik: "Geçit çalışıyor!", metin: "Tren gelince bariyer iniyor, lambalar sırayla yanıp sönüyor. millis ile kart beklemeden zamanı ölçtüğü için butonu hep okuyabiliyor: bariyer hiç gecikmiyor.", dugme: "Düzeneği geçide tak" },
  cozum: [
    "#include <Servo.h>", "", "Servo bariyer;", "const int ALGILAYICI = 2;", "const int LAMBA1 = 7;", "const int LAMBA2 = 8;", "unsigned long son = 0;", "bool sira = false;", "",
    "void setup() {", "  pinMode(ALGILAYICI, INPUT_PULLUP);", "  pinMode(LAMBA1, OUTPUT);", "  pinMode(LAMBA2, OUTPUT);", "  bariyer.attach(9);", "  bariyer.write(90);", "}", "",
    "void loop() {", "  if (digitalRead(ALGILAYICI) == LOW) {", "    bariyer.write(0);", "    if (millis() - son >= 500) {", "      son = millis();", "      sira = !sira;", "    }",
    "    digitalWrite(LAMBA1, sira ? HIGH : LOW);", "    digitalWrite(LAMBA2, sira ? LOW : HIGH);", "  } else {", "    bariyer.write(90);", "    digitalWrite(LAMBA1, LOW);", "    digitalWrite(LAMBA2, LOW);", "  }", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [
      { id: "led1", tur: "led-kirmizi", konum: { satir: "c", sutun: 2 }, yon: 1 }, { id: "r1", tur: "r220", konum: { satir: "d", sutun: 3 }, yon: 1 },
      { id: "led2", tur: "led-kirmizi", konum: { satir: "c", sutun: 8 }, yon: 1 }, { id: "r2", tur: "r220", konum: { satir: "d", sutun: 9 }, yon: 1 },
      { id: "buton", tur: "buton", konum: { satir: "e", sutun: 15 }, yon: 1 },
      { id: "servo", tur: "servo", konum: { satir: "g", sutun: 1 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "7" }, b: { tur: "delik", delik: { satir: "a", sutun: 2 } } }, { id: "k2", a: { tur: "delik", delik: { satir: "a", sutun: 7 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k3", a: { tur: "pin", pin: "8" }, b: { tur: "delik", delik: { satir: "a", sutun: 8 } } }, { id: "k4", a: { tur: "delik", delik: { satir: "a", sutun: 13 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k5", a: { tur: "pin", pin: "2" }, b: { tur: "delik", delik: { satir: "a", sutun: 15 } } }, { id: "k6", a: { tur: "delik", delik: { satir: "a", sutun: 17 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k7", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "j", sutun: 1 } } }, { id: "k8", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "j", sutun: 2 } } },
      { id: "k9", a: { tur: "pin", pin: "GND" }, b: { tur: "delik", delik: { satir: "j", sutun: 3 } } }
    ]
  }
};
