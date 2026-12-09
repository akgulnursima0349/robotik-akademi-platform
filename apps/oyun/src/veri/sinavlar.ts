/* Laboratuvarlardan sonraki küçük sınavlar ve yan görevlerin soruları. Her yanıtın açıklaması var; yanlış yanıt öğretir. */
import type { SinavTanimi } from "../gorev/sinav";

export const SINAVLAR: Record<string, SinavTanimi> = {
  gar: {
    id: "gar", baslik: "Hemzemin geçit: küçük sınav",
    sorular: [
      { id: "gar-1", metin: "Servonun kolunu 90 dereceye hangi satır getirir?", kod: "Servo bariyer;\n// setup içinde: bariyer.attach(9);", secenekler: ["bariyer.attach(90);", "bariyer.write(90);", "digitalWrite(9, 90);"], dogru: 1,
        aciklama: "attach servonun hangi pine bağlı olduğunu söyler; write kolu istenen açıya (0–180) döndürür." },
      { id: "gar-2", metin: "Kart açıldıktan 3 saniye sonra millis() kaç döndürür?", secenekler: ["3", "3000", "300"], dogru: 1,
        aciklama: "millis() kart açıldığından beri geçen süreyi milisaniye olarak verir: 3 saniye = 3000 ms." },
      { id: "gar-3", metin: "delay(500) çalışırken ne olur?", secenekler: ["Kart beklerken butonu da okur", "Kart yarım saniye boyunca başka hiçbir şey yapmaz; butonu okuyamaz", "Servo kendiliğinden durur"], dogru: 1,
        aciklama: "delay beklerken program ilerlemez. millis ile beklemeden zamanı ölçersek kart bu sırada butonu okumayı sürdürür." }
    ]
  },
  degirmen: {
    id: "degirmen", baslik: "Kanal kapağı: küçük sınav",
    sorular: [
      { id: "degirmen-1", metin: "analogRead(A0) hangi aralıkta bir sayı verir?", secenekler: ["0–255", "0–1023", "0–180"], dogru: 1,
        aciklama: "Arduino Uno analog girişi 0 V'u 0, 5 V'u 1023 olarak okur." },
      { id: "degirmen-2", metin: "map(512, 0, 1023, 0, 180) yaklaşık kaç verir?", secenekler: ["90", "512", "180"], dogru: 0,
        aciklama: "512, 0–1023 aralığının yarısıdır; 0–180 aralığında da yarıya, yaklaşık 90'a karşılık gelir." },
      { id: "degirmen-3", metin: "Potansiyometrenin orta bacağı nereye bağlanır?", secenekler: ["5V'a", "GND'ye", "A0'a"], dogru: 2,
        aciklama: "Kenar bacaklar 5V ile GND'ye; orta bacak, düğmeye göre değişen gerilimi verir ve analog girişe bağlanır." }
    ]
  },
  medrese: {
    id: "medrese", baslik: "Çini ışığı: küçük sınav",
    sorular: [
      { id: "medrese-1", metin: "analogWrite(9, 0) ne yapar?", secenekler: ["9. pindeki rengi tam yakar", "9. pindeki rengi söndürür", "9. pini giriş yapar"], dogru: 1,
        aciklama: "0, pinin hiç açık kalmadığı demektir: o renk söner. 255 tam parlaklıktır." },
      { id: "medrese-2", metin: "Kırmızı ve yeşil tam, mavi kapalıyken RGB LED hangi renkte görünür?", secenekler: ["Mor", "Sarı", "Turkuaz"], dogru: 1,
        aciklama: "Işıkta kırmızı ile yeşil karışınca sarı görünür. Kırmızı ile mavi mor, yeşil ile mavi turkuaz verir." },
      { id: "medrese-3", metin: "analogWrite hangi pinlerde ara değer (örneğin 128) verir?", secenekler: ["Bütün pinlerde", "Yalnız ~ işaretli PWM pinlerinde (3, 5, 6, 9, 10, 11)", "Yalnız A0–A5'te"], dogru: 1,
        aciklama: "PWM pinleri çok hızlı açılıp kapanarak ara değer verir. Öbür pinlerde analogWrite yalnız açar ya da kapatır." }
    ]
  },
  labirent: {
    id: "labirent", baslik: "Kar labirenti: küçük sınav",
    sorular: [
      { id: "labirent-1", metin: "Kar setleri gece yer değiştirdi. Dünkü süreli program bugün ne yapar?", secenekler: ["Yine aynı yoldan geçer", "Yol değiştiği için duvara çarpabilir", "Kendiliğinden yeni yolu bulur"], dogru: 1,
        aciklama: "Süreli program yolu ezbere gider: yol değişince program da değişmeli. Robotun yolu kendi bulması için sensör gerekir." },
      { id: "labirent-2", metin: "Robot saniyede 25 cm gidiyor. 50 cm'lik geçit için kaç saniye ileri gitmeli?", secenekler: ["1", "2", "4"], dogru: 1,
        aciklama: "50 ÷ 25 = 2 saniye." }
    ]
  },
  park: {
    id: "park", baslik: "Park sensörü: küçük sınav",
    sorular: [
      { id: "park-1", metin: "pulseIn 1160 mikrosaniye ölçtü. Engel kaç cm uzakta? (ses 0,034 cm/µs)", kod: "uzaklik = sure * 0.034 / 2;", secenekler: ["Yaklaşık 20 cm", "Yaklaşık 39 cm", "Yaklaşık 116 cm"], dogru: 0,
        aciklama: "1160 × 0,034 = 39,4 cm sesin gidip dönüşü; yarısı, yani yaklaşık 20 cm, engelin uzaklığı." },
      { id: "park-2", metin: "Formülde neden 2'ye bölüyoruz?", secenekler: ["Sensörde iki göz var", "Ses engele gidip geri dönüyor; yolun yarısı uzaklıktır", "Arduino ölçümü iki kez yapar"], dogru: 1,
        aciklama: "Echo'nun HIGH kaldığı süre, sesin gidiş ve dönüş süresidir. Engel bu yolun yarısı kadar uzaktadır." },
      { id: "park-3", metin: "Trig'e darbe göndermeden pulseIn(echo, HIGH) ne döndürür?", secenekler: ["Son ölçülen uzaklığı", "0 (ses hiç gönderilmedi)", "400"], dogru: 1,
        aciklama: "Sensör ancak Trig'e 10 µs'lik darbe gelince ses gönderir. Darbe yoksa yankı da yok: pulseIn bekler ve 0 döner." }
    ]
  },
  tunel: {
    id: "tunel", baslik: "Tünel kâşifi: küçük sınav",
    sorular: [
      { id: "tunel-1", metin: "Hangi program her tünelde göçüğün önünde durur?", secenekler: ["3 saniye ileri git, dur", "Uzaklık 15 cm'den büyükse ileri git, değilse dur", "Tam güçle ileri git"], dogru: 1,
        aciklama: "Süreli program yalnız bir tünel uzunluğuna uyar. Sensörle karar veren program tünel ne kadar uzun olursa olsun durur." },
      { id: "tunel-2", metin: "Robot hızlıyken 15 cm'de durmaya karar verse de göçüğe değiyor. Ne yapılır?", secenekler: ["Gücü düşürmek ya da durma uzaklığını büyütmek", "Sensörü arkaya takmak", "Bekleme süresini artırmak"], dogru: 0,
        aciklama: "Hızlı giden robot durana kadar biraz daha yol alır. Yavaş gitmek ya da daha erken durmak çarpmayı önler." }
    ]
  },
  pano: {
    id: "pano", baslik: "Kapı panosu: küçük sınav",
    sorular: [
      { id: "pano-1", metin: "lcd.setCursor(5, 1); hangi yere yazdırır?", secenekler: ["1. satırın 5. karakterine", "2. satırın 6. karakterine", "5. satıra"], dogru: 1,
        aciklama: "setCursor(sütun, satır): ikisi de 0'dan sayılır. Sütun 5 altıncı karakter, satır 1 ikinci satır." },
      { id: "pano-2", metin: "LCD'ye \"Hoş geldiniz\" yazdırınca ş yerine garip bir işaret çıktı. Neden?", secenekler: ["Kablo gevşek", "LCD'nin karakter tablosunda Türkçe harfler yok", "Yazı çok uzun"], dogru: 1,
        aciklama: "Bu ekranların içindeki hazır harf tablosu İngilizce ve Japonca karakterler içerir; ş, ğ, ı gibi harfler yoktur." },
      { id: "pano-3", metin: "Ziyaretçi her döngüde değil, bir kez sayılsın diye ne yaptın?", secenekler: ["delay'i büyüttüm", "\"yakında mı\" diye bir değişken tuttum; yalnız uzaktan yakına geçince saydım", "Sensörü kapattım"], dogru: 1,
        aciklama: "Bir durumdan ötekine geçişi yakalamak için önceki durumu hatırlamak gerekir. Durum makinelerinin temeli budur." }
    ]
  },
  sumo: {
    id: "sumo", baslik: "Sumo robotu: küçük sınav",
    sorular: [
      { id: "sumo-1", metin: "Programda kenar kuralı neden en üstte?", secenekler: ["Yazması en kolay olduğu için", "Ringden düşen raundu kaybeder; kenarı gören robot önce kendini kurtarmalı", "Kenar sensörü daha hızlı olduğu için"], dogru: 1,
        aciklama: "if–else if sırası bir öncelik listesidir: üstteki koşul doğruysa alttakilere hiç bakılmaz. Düşmemek, saldırmaktan önce gelir." },
      { id: "sumo-2", metin: "Çizgi sensörü \"ikisi siyah\" okumuyorsa robot nerededir?", secenekler: ["Ringin ortasında", "Beyaz kenarın üstünde: en az bir göz ringin dışını görüyor", "Rakibin üstünde"], dogru: 1,
        aciklama: "Ringin içi siyah, kenarı beyaz. Gözlerden biri beyaz görünce robot kenara gelmiştir." },
      { id: "sumo-3", metin: "Ultrasonik sensör 400 cm okuyorsa ne yapmalı?", secenekler: ["Tam güçle ileri git", "Rakip görünmüyor: yerinde dönerek ara", "Dur ve bekle"], dogru: 1,
        aciklama: "Önünde kimse yokken ileri gitmek kenara götürür. Dönerek aramak rakibi sensörün önüne getirir." }
    ]
  },
  "vagon-say": {
    id: "vagon-say", baslik: "Vagonları say",
    sorular: [
      { id: "vagon-say-1", metin: "Bir dizide 6 vagon var, her biri 2 ton cevher taşıyor. Günde 5 dizi çıkıyor. Günde kaç ton cevher çıkar?", secenekler: ["30", "60", "13"], dogru: 1,
        aciklama: "Bir dizi 6 × 2 = 12 ton; 5 dizi 12 × 5 = 60 ton." }
    ]
  },
  "golge-saati": {
    id: "golge-saati", baslik: "Gölgenin saati",
    sorular: [
      { id: "golge-saati-1", metin: "Batı taç kapısındaki gölge ne zaman belirir?", secenekler: ["Kışın sabah erkenden", "Mayıs ile eylül arasında, ikindi vakti", "Her gün öğlen"], dogru: 1,
        aciklama: "Güneş ikindi vakti batıya döner ve yazın yükseldiği açıyla kapının oymalarına vurur; gölge mayıstan eylüle kadar görülür." }
    ]
  },
  kongre: {
    id: "kongre", baslik: "Rehber robot: küçük sınav",
    sorular: [
      { id: "kongre-1", metin: "Robot saniyede 25 cm gidiyorsa 75 cm için kaç saniye gitmeli?", secenekler: ["2", "3", "4"], dogru: 1,
        aciklama: "75 ÷ 25 = 3 saniye. Süreyle hareket ederken yol = hız × süre." },
      { id: "kongre-2", metin: "Robot dönemeçte duvara değiyorsa önce ne denenir?", secenekler: ["Dönme süresini biraz değiştirmek", "Gücü 100 yapmak", "Robotu kapatıp açmak"], dogru: 0,
        aciklama: "Çeyrek tur, dönme süresine bağlıdır. Az dönüyorsa süreyi artır, fazla dönüyorsa azalt; sonra yeniden dene." }
    ]
  },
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
  "tren-saati": {
    id: "tren-saati", baslik: "Tren saatleri",
    sorular: [
      { id: "tren-saati-1", metin: "Panoya göre Divriği treni Sivas'tan 05:06'da kalkıyor, Divriği'ye 08:20'de varıyor. Yolculuk ne kadar sürer?", secenekler: ["2 saat 14 dakika", "3 saat 14 dakika", "3 saat 26 dakika"], dogru: 1,
        aciklama: "05:06'dan 08:06'ya 3 saat, 08:06'dan 08:20'ye 14 dakika: toplam 3 saat 14 dakika." }
    ]
  },
  simetri: {
    id: "simetri", baslik: "Yıldızın simetrisi",
    sorular: [
      { id: "simetri-1", metin: "Sekiz köşeli düzgün bir yıldızın kaç simetri ekseni vardır?", secenekler: ["4", "8", "16"], dogru: 1,
        aciklama: "Her köşeden ve iki köşe arasındaki her girintiden geçen eksenler: toplam 8. Selçuklu çini ve taş desenlerinde bu yıldız çok kullanılır." }
    ]
  },
  kemerler: {
    id: "kemerler", baslik: "Kemerleri say",
    sorular: [
      { id: "kemerler-1", metin: "Eğri Köprü'nün kaç kemeri var? Kıyıdan köprüye bakıp say.", secenekler: ["12", "18", "24"], dogru: 1,
        aciklama: "Eğri Köprü'de 18 sivri kemer var. Kemerlerin yüksekliği ve açıklığı birbirinden farklı; nehir yatağının eğimine göre yapılmış." }
    ]
  }
};
