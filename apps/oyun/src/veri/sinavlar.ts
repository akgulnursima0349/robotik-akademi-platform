/* Laboratuvarlardan sonraki küçük sınavlar ve yan görevlerin soruları. Her yanıtın açıklaması var; yanlış yanıt öğretir. */
import type { SinavTanimi } from "../gorev/sinav";

export const SINAVLAR: Record<string, SinavTanimi> = {
  fener: {
    id: "fener", baslik: "Fener: küçük sınav",
    sorular: [
      { id: "fener-1", metin: "LED'in uzun bacağı hangisidir?", secenekler: ["Eksi (katot)", "Artı (anot)", "İkisi aynıdır"], dogru: 1,
        aciklama: "Uzun bacak artı (anot) uçtur; pinden gelen akım buradan girer. Kısa bacak eksidir, GND tarafına bağlanır." },
      { id: "fener-2", metin: "LED'in yanına neden 220 Ω direnç koyarız?", secenekler: ["LED daha parlak yansın diye", "Akımı sınırlayıp LED'i korumak için", "Kablo yetmediği için"], dogru: 1,
        aciklama: "Direnç akımı sınırlar. Dirençsiz LED'den çok akım geçer, LED yanıp bozulabilir." },
      { id: "fener-3", metin: "Bu kod ne yapar?", kod: "pinMode(13, OUTPUT);\ndigitalWrite(13, HIGH);", secenekler: ["13. pinin değerini okur", "13. pinden 5 V verir, pine bağlı LED yanar", "13. pini kapatır"], dogru: 1,
        aciklama: "pinMode pini çıkış yapar; digitalWrite(13, HIGH) pine 5 V verir ve bağlı LED yanar. LOW yazsaydık sönerdi." }
    ]
  },
  mors: {
    id: "mors", baslik: "Mors feneri: küçük sınav",
    sorular: [
      { id: "mors-1", metin: "INPUT_PULLUP ile kullanılan bir butona basınca digitalRead ne okur?", secenekler: ["HIGH", "LOW", "1023"], dogru: 1,
        aciklama: "INPUT_PULLUP pini içeriden 5 V'a bağlar; buton bırakıkken HIGH okunur. Basınca buton pini GND'ye bağlar ve LOW okunur." },
      { id: "mors-2", metin: "Buton bırakıldığında LED ne olur?", kod: "if (digitalRead(2) == LOW) {\n  digitalWrite(13, HIGH);\n} else {\n  digitalWrite(13, LOW);\n}", secenekler: ["Yanar", "Söner", "Yanıp söner"], dogru: 1,
        aciklama: "Bırakıkken pin HIGH okunur, koşul yanlış olur ve else kısmı çalışır: LED söner." },
      { id: "mors-3", metin: "Mors alfabesinde K harfi nasıl gönderilir?", secenekler: ["kısa, uzun, kısa", "uzun, kısa, uzun", "uzun, uzun, uzun"], dogru: 1,
        aciklama: "K harfi uzun-kısa-uzundur (– · –). Uzun ışık, kısanın yaklaşık üç katı sürer." }
    ]
  },
  sicaklik: {
    id: "sicaklik", baslik: "Don uyarısı: küçük sınav",
    sorular: [
      { id: "sicaklik-1", metin: "DHT11 sensörü neleri ölçer?", secenekler: ["Işık ve ses", "Sıcaklık ve nem", "Uzaklık"], dogru: 1,
        aciklama: "DHT11 havanın sıcaklığını ve nemini ölçer, sonucu DATA bacağından sayı olarak gönderir." },
      { id: "sicaklik-2", metin: "Seri ekran ne işe yarar?", secenekler: ["Kartın gönderdiği değerleri görmemizi sağlar", "Kartı şarj eder", "LED'i yakar"], dogru: 0,
        aciklama: "Serial.println ile gönderilen değerler seri ekranda görünür. Sensörün ne ölçtüğünü böyle kontrol ederiz." },
      { id: "sicaklik-3", metin: "Ölçülen sıcaklık 5 °C ise LED ne yapar?", kod: "if (sicaklik < 0) {\n  digitalWrite(13, HIGH);\n} else {\n  digitalWrite(13, LOW);\n}", secenekler: ["Yanar", "Söner", "Seri ekrana yazar"], dogru: 1,
        aciklama: "5 < 0 yanlıştır; else kısmı çalışır ve LED söner. LED yalnız sıcaklık sıfırın altındayken yanar." }
    ]
  },
  iskele: {
    id: "iskele", baslik: "İskele feneri: küçük sınav",
    sorular: [
      { id: "iskele-1", metin: "LDR'nin üstüne ışık düşünce direnci ne olur?", secenekler: ["Artar", "Azalır", "Değişmez"], dogru: 1,
        aciklama: "LDR ışık alınca direnci düşer, karanlıkta artar. Bu yüzden ışık sensörü olarak kullanılır." },
      { id: "iskele-2", metin: "analogRead(A0) hangi aralıkta bir sayı verir?", secenekler: ["Yalnız 0 ya da 1", "0 ile 1023 arasında", "0 ile 100 arasında"], dogru: 1,
        aciklama: "Arduino Uno, A0'daki 0–5 V gerilimi 0 ile 1023 arasında bir sayıya çevirir." },
      { id: "iskele-3", metin: "Eşiği 300'den 600'e çıkarırsak fener ne zaman yanar?", kod: "int isik = analogRead(A0);\nif (isik < 300) {\n  digitalWrite(13, HIGH);\n} else {\n  digitalWrite(13, LOW);\n}", secenekler: ["Daha erken, hava tam kararmadan", "Daha geç, gece yarısı", "Hiç yanmaz"], dogru: 0,
        aciklama: "Akşam A0'ın değeri yavaş yavaş düşer. Eşik 600 olunca değer 600'ün altına daha erken iner; fener hava tam kararmadan yanar." }
    ]
  },
  /* yan görev: Eğri Köprü'nün kemerleri */
  kemerler: {
    id: "kemerler", baslik: "Kemerleri say",
    sorular: [
      { id: "kemerler-1", metin: "Eğri Köprü'nün kaç kemeri var? Kıyıdan köprüye bakıp say.", secenekler: ["12", "18", "24"], dogru: 1,
        aciklama: "Eğri Köprü'de 18 sivri kemer var. Kemerlerin yüksekliği ve açıklığı birbirinden farklı; nehir yatağının eğimine göre yapılmış." }
    ]
  }
};
