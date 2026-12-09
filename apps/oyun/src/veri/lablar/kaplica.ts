import type { LabTanimi } from "../../lab/kabuk/tanim";

/** Kangal, Balıklı Kaplıca: suyun sıcaklık günlüğü; dizi, for ve ortalama */
export const KAPLICA: LabTanimi = {
  id: "kaplica",
  baslik: "Kaplıcanın sıcaklık günlüğü",
  dosya: "sicaklik_gunlugu.ino",
  gorev: "Kaplıcanın balıkları ancak 35 °C çevresindeki suda yaşar. Su sıcaklığı hafifçe inip çıkıyor; tek bir ölçüm yanıltabilir. DHT11 ile her saniye bir ölçüm al, on ölçümü bir dizide tut ve ortalamalarını seri ekrana yaz.",
  tur: "devre",
  tepsi: [{ tur: "dht11", adet: 1 }],
  seriEkran: true,
  ortam: { sicaklik: 35, nem: 70, isik: 100 },
  ortamDalga: { sicaklik: [35, 1.2, 7.3] },
  not: ["DHT11: DATA → 2, VCC → 5V, GND → GND.", "float olcumler[10];  // on kutulu dizi", "olcumler[0] ilk kutu, olcumler[9] son kutu.", "for (int i = 0; i < 10; i++) { … }", "Ortalama = toplam / 10"],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_dht_oku", "ard_seri_baslat", "ard_seri_yaz", "ard_bekle", "controls_repeat_ext", "math_number", "math_arithmetic", "DEGISKENLER"],
  baslangic: {
    kip: "metin", bloklar: null,
    kod: [
      "#include <DHT.h>", "", "DHT dht(2, DHT11);", "float olcumler[10];", "",
      "void setup() {", "  Serial.begin(9600);", "  dht.begin();", "}", "",
      "void loop() {", "  for (int i = 0; i < 10; i++) {", "    olcumler[i] = dht.readTemperature();", "    Serial.println(olcumler[i]);", "    delay(1000);", "  }",
      "  // on ölçümün toplamını bul, ortalamayı yaz:", "  // Serial.print(\"Ortalama: \");", "}", ""
    ].join("\n")
  },
  adimlar: [
    { ad: "Sensörü bağla, ölçümleri seri ekrana yaz", ipucu: "DATA 2. pine, VCC 5V'a, GND GND'ye. Hazır program on ölçümü diziye koyup yazıyor; yükle ve sayıların değiştiğini gör.", olcutler: [{ t: "bagli", a: { parca: "dht11", bacak: 0 }, b: { pin: "2" } }, { t: "seri-sicaklik" }] },
    { ad: "On ölçümün ortalamasını yaz", ipucu: "for döngüsünden sonra bir toplam değişkeni kur (float toplam = 0;), ikinci bir for ile dizinin on kutusunu topla. Sonra Serial.print(\"Ortalama: \"); Serial.println(toplam / 10); yaz.", olcutler: [{ t: "ortalama" }] }
  ],
  basari: [{ t: "ortalama" }],
  sonuc: { baslik: "Günlük tutuluyor!", metin: "On ölçümü bir dizide saklayıp ortalamasını aldın. Tek ölçüm inip çıksa da ortalama suyun gerçek sıcaklığını söyler.", dugme: "Günlüğü havuzun panosuna bağla" },
  cozum: [
    "#include <DHT.h>", "", "DHT dht(2, DHT11);", "float olcumler[10];", "",
    "void setup() {", "  Serial.begin(9600);", "  dht.begin();", "}", "",
    "void loop() {", "  for (int i = 0; i < 10; i++) {", "    olcumler[i] = dht.readTemperature();", "    Serial.println(olcumler[i]);", "    delay(1000);", "  }",
    "  float toplam = 0;", "  for (int i = 0; i < 10; i++) {", "    toplam = toplam + olcumler[i];", "  }",
    "  Serial.print(\"Ortalama: \");", "  Serial.println(toplam / 10);", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [{ id: "dht", tur: "dht11", konum: { satir: "c", sutun: 3 }, yon: 1 }],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "2" }, b: { tur: "delik", delik: { satir: "a", sutun: 3 } } }, { id: "k2", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 4 } } },
      { id: "k3", a: { tur: "delik", delik: { satir: "a", sutun: 5 } }, b: { tur: "pin", pin: "GND" } }
    ]
  }
};
