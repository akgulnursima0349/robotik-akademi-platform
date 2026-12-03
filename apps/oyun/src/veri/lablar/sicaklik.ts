import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Kulübede bilim insanının masası: DHT11 ile don uyarısı */
export const SICAKLIK: LabTanimi = {
  id: "sicaklik",
  baslik: "Don uyarısı",
  dosya: "don_uyarisi.ino",
  gorev: "Dışarısı ne kadar soğuk? DHT11 sensörüyle ölç; hava donluysa uyarı LED'i yansın. Ne giyeceğine ölçerek karar ver.",
  tur: "devre",
  tepsi: [{ tur: "dht11", adet: 1 }, { tur: "led-kirmizi", adet: 2 }, { tur: "r220", adet: 1 }],
  not: ["DHT11: sıcaklığı ve nemi ölçer,", "sonucu DATA bacağından sayı olarak", "gönderir. VCC → 5V, GND → GND.", "Seri ekrana yaz: değeri ekranda", "gösterir. Eğer: koşula göre", "karar verir."],
  ortam: { sicaklik: -12, nem: 74, isik: 100 },
  ortamDugmesi: [
    { id: "disari", etiket: "Pencere açık: dışarısı ölçülüyor", ortam: { sicaklik: -12, nem: 74 } },
    { id: "iceri", etiket: "Pencere kapalı: içerisi ölçülüyor", ortam: { sicaklik: 18, nem: 41 } }
  ],
  seriEkran: true,
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "ard_seri_baslat", "ard_seri_yaz", "ard_dht_oku", "controls_if", "logic_compare", "math_number"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("ard_baslangic", [
      { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
      surekli([
        { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_dht_oku", fields: { PIN: "2", NE: "readTemperature" } } } } },
        { type: "ard_bekle", inputs: { SURE: sayi(1000) } }
      ])
    ])
  },
  adimlar: [
    { ad: "DHT11'i breadboard'a tak", ipucu: "Tepsideki mavi DHT11 sensörünü breadboard'a bırak. Üç bacağı soldan sağa DATA, VCC ve GND'dir.", olcutler: [{ t: "parca", tur: "dht11" }] },
    { ad: "Sensörü bağla: DATA → D2, VCC → 5V, GND → GND", ipucu: "VCC bacağının sütunundan 5V'a, GND bacağının sütunundan GND'ye kablo çek. DATA bacağı ölçümü gönderir: onu D2'ye bağla (bloktaki pinle aynı olmalı).", olcutler: [{ t: "bagli", a: { parca: "dht11", bacak: 0 }, b: { pin: "dijital" } }, { t: "bagli", a: { parca: "dht11", bacak: 1 }, b: { pin: "5V" } }, { t: "bagli", a: { parca: "dht11", bacak: 2 }, b: { pin: "GND" } }] },
    { ad: "Yükle: seri ekranda sıcaklığı oku", ipucu: "Hazır program sıcaklığı her saniye seri ekrana yazar. Karta yükle'ye bas; seri ekranda 'nan' görürsen sensörün bağlantısını kontrol et.", olcutler: [{ t: "seri-sicaklik" }] },
    { ad: "Uyarı LED'ini 220 Ω ile bir pine bağla", ipucu: "Fenerdeki gibi: pin → LED'in uzun bacağı, kısa bacak → 220 Ω direnç → GND. GND pinleri azsa − rayını kullan: bir kez GND'ye bağla, sonra raydan dağıt.", olcutler: [{ t: "seri", parca: "r220" }] },
    { ad: "Dışarısı donuyorsa LED yansın", ipucu: "\"Eğer\" bloğuna \"DHT11 sıcaklığı < 0\" koşulunu koy: doğruysa LED'in pinini YÜKSEK, değilse DÜŞÜK yap. LED'in pinini başta ÇIKIŞ yapmayı unutma.", olcutler: [{ t: "led-ortamda", ortam: "disari", durum: "yanik", sure: 1500 }] },
    { ad: "Pencereyi kapat: içeride LED sönsün", ipucu: "Seri ekranın yanındaki pencere düğmesiyle pencereyi kapat. İçerisi sıcak; koşulun doğruysa LED söner.", olcutler: [{ t: "led-ortamda", ortam: "iceri", durum: "sonuk", sure: 1500 }] }
  ],
  basari: [{ t: "seri-sicaklik" }, { t: "led-ortamda", ortam: "disari", durum: "yanik", sure: 1500 }, { t: "led-ortamda", ortam: "iceri", durum: "sonuk", sure: 1500 }],
  sonuc: { baslik: "Ölçtün ve karar verdin!", metin: "Dışarısı −12 °C: LED yandı, don uyarısı verdi. İçerisi 18 °C: LED söndü. Sensör DATA bacağından ölçümü sayı olarak gönderir; Arduino \"eğer\" ile karar verir.", dugme: "Bere ve atkıyı al" },
  cozum: "#include <DHT.h>\n\nDHT dht(2, DHT11);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  float sicaklik = dht.readTemperature();\n  Serial.println(sicaklik);\n  if (sicaklik < 0) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(1000);\n}\n"
};
