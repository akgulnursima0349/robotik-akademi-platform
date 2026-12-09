/* Parçalar, aksesuarlar ve Sivas kartları. Kartlardaki bilgiler kaynaklarıyla birlikte yazılır. */
import type { AksesuarTanimi, KartTanimi, ParcaTanimi } from "../envanter/envanter";

export const PARCALAR: ParcaTanimi[] = [
  { id: "arduino-uno", ad: "Arduino Uno", tur: "kart", aciklama: "Programı çalıştıran beyin. Dijital pinleri 0–13, analog girişleri A0–A5.", robotaTakilir: false },
  { id: "breadboard", ad: "Breadboard", tur: "arac", aciklama: "Lehim yapmadan devre kurulan delikli tahta. Aynı sıradaki beş delik birbirine bağlıdır.", robotaTakilir: false },
  { id: "jumper", ad: "Jumper kablo", tur: "arac", aciklama: "Arduino ile breadboard arasında bağlantı kurar.", robotaTakilir: false },
  { id: "led-kirmizi", ad: "Kırmızı LED", tur: "bilesen", aciklama: "Işık yayan diyot. Uzun bacağı artı (anot), kısa bacağı eksi (katot).", robotaTakilir: false },
  { id: "direnc-220", ad: "220 Ω direnç", tur: "bilesen", aciklama: "LED'den geçen akımı sınırlar; LED yanmaz, bozulmaz.", robotaTakilir: false },
  { id: "direnc-10k", ad: "10 kΩ direnç", tur: "bilesen", aciklama: "Büyük direnç. LED'in yanında kullanılırsa ışık çok sönük kalır.", robotaTakilir: false },
  { id: "buton", ad: "Buton", tur: "bilesen", aciklama: "Basınca iki bacağını birleştirir. INPUT_PULLUP ile kullanılınca basılıyken LOW okunur.", robotaTakilir: false },
  { id: "ldr", ad: "LDR (ışık sensörü)", tur: "sensor", aciklama: "Işık alınca direnci düşer. 10 kΩ ile gerilim bölücü kurup analogRead ile okunur.", robotaTakilir: false },
  { id: "led-sari", ad: "Sarı LED", tur: "bilesen", aciklama: "Sarı ışık yayan diyot. Uzun bacağı artı, kısa bacağı eksi.", robotaTakilir: false },
  { id: "dht11", ad: "DHT11 sıcaklık ve nem sensörü", tur: "sensor", aciklama: "Sıcaklığı (0–50 °C) ve nemi ölçer. Bacakları DATA, VCC, GND.", robotaTakilir: false },
  { id: "cizgi-sensoru", ad: "Çizgi izleme sensörü", tur: "sensor", aciklama: "İki göz: altındaki zeminin siyah mı beyaz mı olduğunu görür.", robotaTakilir: true },
  { id: "mbot", ad: "mBot", tur: "robot", aciklama: "İki motorlu eğitim robotu. Sumo turnuvasında senin robotun olacak.", robotaTakilir: true },
  { id: "servo", ad: "Servo motor (SG90)", tur: "bilesen", aciklama: "Kolu 0 ile 180 derece arasında istenen açıya döner. Turuncu sinyal, kırmızı 5V, kahverengi GND.", robotaTakilir: true },
  { id: "potansiyometre", ad: "Potansiyometre (10 kΩ)", tur: "bilesen", aciklama: "Çevrilen düğme. Orta bacağı 0 ile 5 V arası bir gerilim verir; analogRead ile okunur.", robotaTakilir: false },
  { id: "rgb-led", ad: "RGB LED", tur: "bilesen", aciklama: "Tek kubbede kırmızı, yeşil ve mavi LED. analogWrite ile karıştırılınca binlerce renk verir.", robotaTakilir: true },
  { id: "tekerlek", ad: "Tekerlek takımı", tur: "robot", aciklama: "mBot için yedek tekerlekler ve lastikler. Sumo robotunda tutunmayı artırır.", robotaTakilir: true },
  { id: "buzzer", ad: "Buzzer", tur: "bilesen", aciklama: "tone(pin, frekans) ile öter. Frekans büyüdükçe ses incelir.", robotaTakilir: false },
  { id: "mesafe-sensoru", ad: "Mesafe sensörü (HC-SR04)", tur: "sensor", aciklama: "Ses dalgası gönderip yankısını dinler; pulseIn ile ölçülen süreden uzaklık hesaplanır. Sumo robotu rakibini bununla görür.", robotaTakilir: true },
  { id: "lcd-ekran", ad: "LCD ekran 16×2 (I2C)", tur: "bilesen", aciklama: "İki satır, on altı sütun. Dört kabloyla bağlanır: GND, VCC, SDA (A4), SCL (A5).", robotaTakilir: true },
  { id: "su-sensoru", ad: "Su seviye sensörü", tur: "sensor", aciklama: "Suya batan çizgiler arasındaki iletkenliği ölçer; su yükseldikçe analogRead değeri büyür. Bacakları S, +, −.", robotaTakilir: false },
  { id: "kizilotesi", ad: "Kızılötesi alıcı ve kumanda", tur: "sensor", aciklama: "Kumandanın her tuşu ayrı bir kod gönderir; alıcı (OUT, GND, VCC) bu kodu IRremote kitaplığıyla okur.", robotaTakilir: false }
];

export const AKSESUARLAR: AksesuarTanimi[] = [
  { id: "gozluk", ad: "Gözlük", yer: "yuz", aciklama: "Sandıktan çıktı. Çalışma masasında küçük parçaları görmeye yarar." },
  { id: "el-feneri", ad: "El feneri", yer: "el", aciklama: "Kendi kurduğun LED devresi. Karanlık ormanda yolu aydınlatır." },
  { id: "bere", ad: "Bere", yer: "bas", aciklama: "Yün bere. Yaylada üşümeni yavaşlatır." },
  { id: "atki", ad: "Atkı", yer: "boyun", aciklama: "Yün atkı. Bereyle birlikte takınca soğuk neredeyse işlemez." },
  { id: "madalya", ad: "Şampiyonluk madalyası", yer: "boyun", aciklama: "Sivas Robot Sumo Turnuvası'nın birincilik madalyası. Robotun üç maçı da kazandı." }
];

export const KARTLAR: KartTanimi[] = [
  {
    id: "kizilirmak", ad: "Kızılırmak", bolge: "Kızılırmak kıyısı",
    metin: "Türkiye'nin en uzun nehri. Sivas'ın İmranlı ilçesinde Kızıldağ'ın yamaçlarından doğar, 1355 km yol alıp Samsun'da Bafra Burnu'ndan Karadeniz'e dökülür. Adını doğduğu yerdeki kırmızı topraktan alır.",
    kaynak: "https://www.ntv.com.tr/turkiye/kizilirmakin-seviyesinde-ani-artis,G9ca-sqtHECwrKp11JX6lA"
  },
  {
    id: "kangal", ad: "Kangal çoban köpeği", bolge: "Kangal",
    metin: "Adını Sivas'ın Kangal ilçesinden alan, sürüleri koruyan güçlü ve sadık çoban köpeği. Sivas'ın dünyada tanınan değerlerinden biridir.",
    kaynak: "https://www.sozcu.com.tr/paylasilamayan-kopek-kangal-wp1977290"
  },
  {
    id: "koy-evleri", ad: "Toprak damlı köy evleri", bolge: "Kangal",
    metin: "Sivas köylerinde eski evlerin damı düzdür ve toprakla örtülür. Kalın taş ya da kerpiç duvarlar evi kışın sıcak, yazın serin tutar. Damdaki toprak, yağmurdan sonra taş bir silindirle (loğ taşı) sıkıştırılır.",
    kaynak: "https://www.haberler.com/guncel/kuraklik-eski-pusat-koyu-nu-yeniden-gundeme-getirdi-19827539-haberi/"
  },
  {
    id: "egri-kopru", ad: "Eğri Köprü", bolge: "Eğri Köprü",
    metin: "Sivas'ın yaklaşık 3 km güneydoğusunda, Kızılırmak'ın üstündeki kesme taş köprü. 18 sivri kemeri var; yaklaşık 180 metre uzunluğunda. Selçuklu döneminde yapıldığı düşünülür. Ortasından kıvrılıp yön değiştirdiği için \"Eğri\" denir.",
    kaynak: "https://kureansiklopedi.com/detay/egri-kopru-sivas-d4b25"
  },
  {
    id: "hafik-golu", ad: "Hafik Gölü ve Pılır Höyük", bolge: "Hafik Gölü",
    metin: "Hafik Gölü, kayaların suyla erimesiyle oluşan karstik bir göldür; halk arasında \"Büyük Göl\" de denir. Kıyısındaki Pılır Höyük'te yapılan araştırmalar, binlerce yıl önce insanların suya çakılan ahşap kazıkların üstüne evler kurduğunu gösterdi. Bu \"göl evleri\" Türkiye'de bilinen tek örnektir.",
    kaynak: "https://kureansiklopedi.com/detay/hafik-golu-5d8f6"
  },
  {
    id: "divrigi-ulu-camii", ad: "Divriği Ulu Camii ve Darüşşifası", bolge: "Divriği",
    metin: "Mengücekli Ahmet Şah ve eşi Turan Melek 1228'de yaptırdı; mimarı Ahlatlı Hürrem Şah'tır. Taş kapılarındaki işçilikle 1985'te UNESCO Dünya Mirası Listesi'ne Türkiye'den giren ilk eser oldu.",
    kaynak: "https://whc.unesco.org/en/list/358"
  },
  {
    id: "sivas-gari", ad: "Sivas Garı", bolge: "Sivas Garı",
    metin: "1930'da açıldı; taş binası 1934'te tamamlandı. Ankara–Kars demiryolunun üstündedir. Bugün Ankara'ya hızlı tren, Divriği'ye bölgesel tren buradan kalkar.",
    kaynak: "https://en.wikipedia.org/wiki/Sivas_railway_station"
  },
  {
    id: "degirmen", ad: "Su değirmenleri", bolge: "Mısmılırmak",
    metin: "Akan su ahşap bir çarkı, çark da iki büyük taşı döndürür; buğday taşların arasında un olur. Sivas'ın köylerinde yüz elli yıllık su değirmenleri hâlâ çalışıyor; Hafik'in Şahin köyündeki gibi.",
    kaynak: "https://www.iscihaber.net/gundem/150-yillik-degirmende-geleneksel-uretim/11402"
  },
  {
    id: "gok-medrese", ad: "Gök Medrese", bolge: "Sivas merkez",
    metin: "1271'de Anadolu Selçuklu veziri Sahip Ata Fahreddin Ali yaptırdı; asıl adı Sahibiye Medresesi'dir. \"Gök\" adını firuze renkli çinilerinden alır. Taç kapısının iki yanında yivli tuğla minareler yükselir.",
    kaynak: "https://islamansiklopedisi.org.tr/gokmedrese--sivas"
  },
  {
    id: "kongre-binasi", ad: "Kongre Binası", bolge: "Sivas merkez",
    metin: "1892'de lise (idadi) olarak yapıldı. 4–11 Eylül 1919'da Sivas Kongresi bu binada toplandı. 1990'dan beri Atatürk Kongre ve Etnografya Müzesi olarak ziyaret ediliyor.",
    kaynak: "https://ktb.gov.tr/EN-103987/sivas---congress-hall-ataturk-and-ethnographical-museum.html"
  },
  {
    id: "demiryolu", ad: "Sivas–Erzurum demiryolu", bolge: "Sivas Garı",
    metin: "Sivas–Erzurum hattının yapımına Cumhuriyet'in onuncu yılında, 29 Ekim 1933'te başlandı; hattın tamamı 16 Ağustos 1937'de işletmeye açıldı. Divriği treni bugün de bu hattan gider.",
    kaynak: "https://www.sozcu.com.tr/cumhuriyetin-garlari-hala-yolcu-agirliyor-wp7844878"
  },
  {
    id: "cifte-minareli", ad: "Çifte Minareli Medrese", bolge: "Sivas merkez",
    metin: "Gök Medrese'yle aynı yıl, 1271'de yapıldı; İlhanlı veziri Şemseddin Cüveyni yaptırdı. İkisi aynı yıllarda, birbirine yakın yükseldi; iki devlet adamının yarışı olarak anlatılır.",
    kaynak: "https://www.archnet.org/sites/2083"
  },
  {
    id: "yildiz-dagi", ad: "Yıldız Dağı", bolge: "Karlı yayla",
    metin: "Sivas merkezine 58 km uzaklıkta, 2552 m yüksekliğinde. Gabro kayalardan oluşan dağın eteklerindeki kayak merkezi 2014–2015 kışından beri açık.",
    kaynak: "https://kureansiklopedi.com/tr/detay/yildiz-dagi-kayak-merkezi-f2ce7"
  },
  {
    id: "tac-kapi-golgesi", ad: "Taç kapıdaki gölge", bolge: "Divriği",
    metin: "Mayıs ile eylül arasında ikindi vakti güneş batı taç kapısının oymalarına vurur ve kapıda 4 metrelik, kitap okuyan bir insanı andıran gölge belirir. Taşın biçimi ışığı yönetir.",
    kaynak: "https://www.dha.com.tr/foto-galeri/tarihin-tasla-yazilmis-saheserinde-golge-turizmi-2936980"
  },
  {
    id: "darussifa", ad: "Darüşşifa", bolge: "Divriği",
    metin: "Caminin güneyine bitişik hastane; Ahmet Şah'ın eşi Melike Turan Melek yaptırdı. Ortasında, üstü ışık alan fenerli bir kubbeyle örtülü havuz vardır. Cami ile hastane aynı mimarın, Ahlatlı Hürrem Şah'ın elinden çıktı.",
    kaynak: "https://whc.unesco.org/en/list/358"
  },
  {
    id: "cevher-yolu", ad: "Cevherin yolu", bolge: "Divriği madeni",
    metin: "Divriği'de Türkiye'nin en büyük demir yataklarından biri var. Çıkan cevher trenle Karabük ve İskenderun'daki demir-çelik fabrikalarına gider; rayların, köprülerin demiri buradan çıkar.",
    kaynak: "https://acikbilim.yok.gov.tr/handle/20.500.12812/468746"
  },
  {
    id: "divrigi-madeni", ad: "Divriği demir madeni", bolge: "Karlı yayla",
    metin: "1937'de bulundu, 19 Mayıs 1938'de işletilmeye başlandı. Cumhuriyetin ilk yıllarından beri Türkiye'nin demir-çelik sanayisine cevher veriyor.",
    kaynak: "https://acikbilim.yok.gov.tr/handle/20.500.12812/608690"
  },
  {
    id: "gokpinar-golu", ad: "Gökpınar Gölü", bolge: "Gürün",
    metin: "Gürün'e 10, Sivas'a 146 km uzakta. Dibindeki kayaların arasından kaynayan suyla beslenen karstik bir göl; suyu yaz kış 10–11 °C olduğu için en soğuk kışta bile yüzeyi donmaz. Küçük Göl'den çıkan su alabalık havuzlarına akar.",
    kaynak: "https://kureansiklopedi.com/tr/detay/gokpinar-golu-7013a"
  },
  {
    id: "balikli-kaplica", ad: "Balıklı Kaplıca", bolge: "Kangal",
    metin: "Kangal'a 13 km uzakta. Kaplıcanın suyu bütün yıl 35 ± 0,5 °C; sıcaklığı ve içindeki tuzlar mevsimle pek değişmez. Bu sıcak suda iki küçük balık türü yaşar: Garra rufa ve Cyprinion macrostomus.",
    kaynak: "https://sivas.ktb.gov.tr/Eklenti/135212,kangal-balikli-kaplicapdf.pdf"
  },
  {
    id: "asik-veysel", ad: "Âşık Veysel", bolge: "Şarkışla, Sivrialan",
    metin: "Halk ozanı Veysel Şatıroğlu 1894 güzünde Sivrialan köyünde doğdu, 21 Mart 1973'te yine burada öldü. Çocukken çiçek hastalığından gözlerini kaybetti; bağlamasıyla Anadolu'yu dolaştı. Köydeki evi 1982'de müze olarak açıldı; sazı bugün orada sergileniyor.",
    kaynak: "https://ataturkansiklopedisi.gov.tr/bilgi/asik-veysel-satiroglu-1894-1973/"
  }
];

/** oyundaki üç boyutlu modellerin, yazı tiplerinin ve seslerin lisansları (Hakkında ekranı) */
export const LISANSLAR: { ad: string; sahibi: string; lisans: string; adres: string }[] = [
  { ad: "Müzik (Hüseyni ve Uşşak makamlarında özgün besteler) ve bütün sesler: bağlama, kaval ve bendir sentezi", sahibi: "Sivas Robotik Akademi (kendi betiğimizle üretildi)", lisans: "Projenin lisansı", adres: "https://github.com/akgulnursima0349/robotik-akademi-platform" },
  { ad: "Kahraman, Selim Hoca, çoban, Karabaş, koyunlar, kavak, söğüt ve ötekiler", sahibi: "Sivas Robotik Akademi (kendi betiğimizle üretildi)", lisans: "Projenin lisansı", adres: "https://github.com/akgulnursima0349/robotik-akademi-platform" },
  { ad: "Ultimate Nature Pack", sahibi: "Quaternius", lisans: "CC0 1.0", adres: "https://quaternius.com/packs/ultimatenature.html" },
  { ad: "Survival Pack", sahibi: "Quaternius", lisans: "CC0 1.0", adres: "https://quaternius.com/packs/survival.html" },
  { ad: "Ultimate RPG Pack", sahibi: "Quaternius", lisans: "CC0 1.0", adres: "https://quaternius.com/packs/ultimaterpg.html" },
  { ad: "Medieval Village Pack", sahibi: "Quaternius", lisans: "CC0 1.0", adres: "https://quaternius.com/packs/medievalvillage.html" },
  { ad: "Baloo 2, Lexend, JetBrains Mono, Caveat", sahibi: "Fontsource", lisans: "SIL Open Font License 1.1", adres: "https://fontsource.org" },
  { ad: "three.js", sahibi: "three.js yazarları", lisans: "MIT", adres: "https://threejs.org" },
  { ad: "Blockly", sahibi: "Google ve Raspberry Pi Vakfı", lisans: "Apache 2.0", adres: "https://github.com/RaspberryPiFoundation/blockly" },
  { ad: "Arazi yükseklikleri: Copernicus WorldDEM-30 kullanılarak üretilmiştir", sahibi: "© DLR e.V. 2010–2014 ve © Airbus Defence and Space GmbH 2014–2018, Avrupa Birliği Copernicus programı", lisans: "Copernicus DEM GLO-30 lisansı (ücretsiz, kaynak gösterilerek)", adres: "https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model" },
  { ad: "Arazi örtüsü: ESA WorldCover 10 m 2021 v200", sahibi: "© ESA WorldCover projesi / Copernicus Sentinel verisi (2021)", lisans: "CC BY 4.0", adres: "https://esa-worldcover.org" },
  { ad: "Nehir, demiryolu ve yollar", sahibi: "© OpenStreetMap katkıcıları", lisans: "ODbL 1.0", adres: "https://www.openstreetmap.org/copyright" }
];
