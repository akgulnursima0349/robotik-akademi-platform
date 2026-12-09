import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Divriği demir madeni: cevher vagonunun park sensörü (HC-SR04, buzzer, kırmızı LED) */
export const PARK: LabTanimi = {
  id: "park",
  baslik: "Vagon park sensörü",
  dosya: "park_sensoru.ino",
  gorev: "Galerinin sonunda göçük var; dolu vagon raylarda yaklaşırken madenci önünü göremiyor. Vagona arabalardaki gibi bir park sensörü yap: göçük uzaktayken sus, yaklaştıkça bip sıklaşsın, 10 cm'de sürekli ötsün ve kırmızı lamba yansın.",
  tur: "devre",
  tepsi: [{ tur: "hcsr04", adet: 1 }, { tur: "buzzer", adet: 1 }, { tur: "led-kirmizi", adet: 1 }, { tur: "r220", adet: 1 }],
  seriEkran: true,
  not: ["HC-SR04: VCC 5V, GND, Trig ve Echo pine.", "Trig'e 10 µs darbe → ses gider, çarpar, döner.", "Echo, ses dönene kadar HIGH kalır: pulseIn.", "Ses 0,034 cm/µs; yol gidiş dönüş:", "uzaklık = süre × 0,034 / 2", "Engeli sürükleyerek uzaklığı değiştir."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_mesafe", "ard_seri_baslat", "ard_seri_yaz", "ard_ton", "ard_ton_dur", "ard_bekle", "controls_if", "logic_compare", "logic_operation", "math_number", "math_arithmetic", "DEGISKENLER"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
      surekli([
        { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_mesafe", fields: { TRIG: "9", ECHO: "10" } } } } },
        { type: "ard_bekle", inputs: { SURE: sayi(200) } }
      ])
    ])
  },
  adimlar: [
    { ad: "Sensörü bağla: VCC 5V'a, GND GND'ye, Trig 9'a, Echo 10'a", ipucu: "HC-SR04'ün dört bacağı soldan: VCC, Trig, Echo, GND. Her bacağın sütununa bir kablo çek.", olcutler: [{ t: "bagli", a: { parca: "hcsr04", bacak: 0 }, b: { pin: "5V" } }, { t: "bagli", a: { parca: "hcsr04", bacak: 3 }, b: { pin: "GND" } }, { t: "bagli", a: { parca: "hcsr04", bacak: 1 }, b: { pin: "dijital" } }, { t: "bagli", a: { parca: "hcsr04", bacak: 2 }, b: { pin: "dijital" } }] },
    { ad: "Uzaklığı ölç: seri ekrana yazdır", ipucu: "Hazır program uzaklığı seri ekrana yazıyor. Yükle, sonra sensörün önündeki engeli yukarı aşağı sürükle: sayı değişiyor mu?", olcutler: [{ t: "seri-sayi" }] },
    { ad: "Buzzer ve lamba: 10 cm'de sürekli öt, uzakta sus", ipucu: "Buzzer'ın + bacağı 8. pine, − bacağı GND'ye; LED 7. pine 220 Ω ile. \"eğer uzaklık < 10 ise\" buzzer'da sürekli ses ve lamba; \"değilse\" sustur ve söndür.", olcutler: [{ t: "parca", tur: "buzzer" }, { t: "seri", parca: "r220" }] },
    { ad: "Arada bip bip: yaklaştıkça sıklaşsın", ipucu: "Uzaklık 10 ile 50 cm arasındaysa kısa bir bip çal (100 ms), sonra uzaklık × 10 milisaniye bekle: engel yaklaştıkça bekleme kısalır, bipler sıklaşır.", olcutler: [{ t: "park", sure: 800 }] }
  ],
  basari: [{ t: "park", sure: 800 }],
  sonuc: { baslik: "Park sensörü çalışıyor!", metin: "Ses çarpıp dönene kadar geçen süreyi ölçtün ve uzaklığa çevirdin. Yarasalar ve yunuslar da yolunu böyle bulur; madenci de artık vagonu göçüğe çarpmadan durduracak.", dugme: "Sensörü vagona tak" },
  cozum: [
    "const int TRIG = 9;", "const int ECHO = 10;", "const int BUZZER = 8;", "const int LAMBA = 7;", "",
    "long mesafeOlc() {", "  digitalWrite(TRIG, LOW);", "  delayMicroseconds(2);", "  digitalWrite(TRIG, HIGH);", "  delayMicroseconds(10);", "  digitalWrite(TRIG, LOW);",
    "  long sure = pulseIn(ECHO, HIGH, 30000);", "  return sure * 0.034 / 2;", "}", "",
    "void setup() {", "  pinMode(TRIG, OUTPUT);", "  pinMode(ECHO, INPUT);", "  pinMode(LAMBA, OUTPUT);", "  Serial.begin(9600);", "}", "",
    "void loop() {", "  long uzaklik = mesafeOlc();", "  Serial.println(uzaklik);",
    "  if (uzaklik > 0 && uzaklik <= 10) {", "    tone(BUZZER, 1000);", "    digitalWrite(LAMBA, HIGH);", "    delay(100);",
    "  } else if (uzaklik > 0 && uzaklik < 50) {", "    tone(BUZZER, 1000, 100);", "    digitalWrite(LAMBA, HIGH);", "    delay(uzaklik * 10);", "    digitalWrite(LAMBA, LOW);", "    delay(uzaklik * 10);",
    "  } else {", "    noTone(BUZZER);", "    digitalWrite(LAMBA, LOW);", "    delay(100);", "  }", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [
      { id: "sensor", tur: "hcsr04", konum: { satir: "c", sutun: 0 }, yon: 1, ayar: 0.5 },
      { id: "buzzer", tur: "buzzer", konum: { satir: "c", sutun: 6 }, yon: 1 },
      { id: "led", tur: "led-kirmizi", konum: { satir: "c", sutun: 11 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 12 }, yon: 1 }
    ],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 0 } } }, { id: "k2", a: { tur: "pin", pin: "9" }, b: { tur: "delik", delik: { satir: "a", sutun: 1 } } },
      { id: "k3", a: { tur: "pin", pin: "10" }, b: { tur: "delik", delik: { satir: "a", sutun: 2 } } }, { id: "k4", a: { tur: "delik", delik: { satir: "a", sutun: 3 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k5", a: { tur: "pin", pin: "8" }, b: { tur: "delik", delik: { satir: "a", sutun: 6 } } }, { id: "k6", a: { tur: "delik", delik: { satir: "a", sutun: 8 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k7", a: { tur: "pin", pin: "7" }, b: { tur: "delik", delik: { satir: "a", sutun: 11 } } }, { id: "k8", a: { tur: "delik", delik: { satir: "a", sutun: 16 } }, b: { tur: "pin", pin: "GND" } }
    ]
  }
};
