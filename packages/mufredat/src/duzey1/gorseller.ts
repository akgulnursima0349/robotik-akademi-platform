/* Düzey I görsel kataloğu: ders spec’lerindeki “Görseller” tablolarından. Dosyası gelen görselin adı
   eksik-gorseller.ts listesinden çıkarılır; o zamana kadar sahne düz renkli hücre ya da yazılı kartla çalışır. */

export interface DuzeyBirGorseli { ad: string; aciklama: string; dersler: string[] }

export const DUZEY1_GORSELLERI: readonly DuzeyBirGorseli[] = [
  {
    "ad": "robi-kesit",
    "aciklama": "Robi’nin kesit çizimi; göz (kamera), işlemci kartı ve tekerlek motoru ayrı katmanlarda, yanabilir",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-robot-supurge",
    "aciklama": "Nesne kartı: robot süpürge",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-camasir-makinesi",
    "aciklama": "Nesne kartı: çamaşır makinesi",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-oyuncak-araba",
    "aciklama": "Nesne kartı: kumandalı oyuncak araba",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-otomatik-kapi",
    "aciklama": "Nesne kartı: otomatik kapı",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-el-feneri",
    "aciklama": "Nesne kartı: el feneri",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-sanayi-kolu",
    "aciklama": "Nesne kartı: sanayi robot kolu",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "simge-algilayici",
    "aciklama": "Algılayıcı simgesi",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "simge-islemci",
    "aciklama": "İşlemci simgesi",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "simge-motor",
    "aciklama": "Hareket parçası simgesi",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "kart-kamera",
    "aciklama": "Parça kartları: kamera, mesafe, ışık, işlemci, tekerlek motoru, servo motor (6 kart)",
    "dersler": [
      "d1-1-1"
    ]
  },
  {
    "ad": "ilaclama-robotu",
    "aciklama": "Olay animasyonu: tarlada ilaçlama robotu ve arı kovanı (3 kare)",
    "dersler": [
      "d1-1-2"
    ]
  },
  {
    "ad": "atolye-sahnesi",
    "aciklama": "Atölye resmi; 3 gizli tehlike ayrı katmanda işaretli (açık lehim makinesi, su birikintisi yanında uzatma kablosu, ezilmiş pil)",
    "dersler": [
      "d1-1-2"
    ]
  },
  {
    "ad": "kart-durum",
    "aciklama": "Durum kartları: ıslak elle priz, pil kutusu, sıcak lehim, kabloyu çekerek fiş çıkarma, dönen tekerleğe parmak, öğretmene sormak, pilin kutup işaretine bakmak, işi bitince fişi çekmek (8 kart)",
    "dersler": [
      "d1-1-2"
    ]
  },
  {
    "ad": "ari-kovan",
    "aciklama": "Arı ve kovan çizimi",
    "dersler": [
      "d1-1-2"
    ]
  },
  {
    "ad": "degirmen-kesit",
    "aciklama": "Değirmen kesiti: buğday girer, taşlar öğütür, un çıkar (animasyon 3 kare)",
    "dersler": [
      "d1-1-3"
    ]
  },
  {
    "ad": "kutular-gic",
    "aciklama": "Girdi, işlem ve çıktı kutuları (3 renk, Pamuk paletinden)",
    "dersler": [
      "d1-1-3"
    ]
  },
  {
    "ad": "kart-is",
    "aciklama": "Günlük iş kartları: çay demleme, el yıkama, portakal sıkma, ekmek pişirme (her biri 3-5 küçük kart)",
    "dersler": [
      "d1-1-3"
    ]
  },
  {
    "ad": "akis-sembolleri",
    "aciklama": "Akış şeması sembolleri: oval, dikdörtgen, elmas, ok (Pamuk renkleriyle)",
    "dersler": [
      "d1-1-4"
    ]
  },
  {
    "ad": "kopru-nehir",
    "aciklama": "Köprü ve nehir sahnesi; köprü sağlam ve kaygan hâli",
    "dersler": [
      "d1-1-4"
    ]
  },
  {
    "ad": "robi-akis-semasi",
    "aciklama": "Robi’nin köprü akış şeması (planda istenen görsel; 4. sahnedeki doğru şemanın çizimi)",
    "dersler": [
      "d1-1-4"
    ]
  },
  {
    "ad": "izgara-alani",
    "aciklama": "Izgara oyun alanı zemini (Pamuk zemin, ince ızgara çizgisi)",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "cesme",
    "aciklama": "Taş çeşme (varış hücresi)",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "kova",
    "aciklama": "Boş kova (toplanacak nesne)",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "su-hucresi",
    "aciklama": "Nehir suyu hücresi, yan yana döşenebilir",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "blok-ileri",
    "aciklama": "“İleri git” bloğu ve sayılı hâli “ileri git N”",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "robi-yuruyor",
    "aciklama": "Robi yürüme pozu (4 yön)",
    "dersler": [
      "d1-2-1"
    ]
  },
  {
    "ad": "agac",
    "aciklama": "Ağaç (engel hücresi), 2 çeşit",
    "dersler": [
      "d1-2-2"
    ]
  },
  {
    "ad": "kardan-adam",
    "aciklama": "Kardan adam (karlı mahalle engeli)",
    "dersler": [
      "d1-2-2"
    ]
  },
  {
    "ad": "karli-mahalle-zemin",
    "aciklama": "Karlı mahalle zemini",
    "dersler": [
      "d1-2-2",
      "d1-2-4"
    ]
  },
  {
    "ad": "degirmen-kucuk",
    "aciklama": "Değirmen, varış hücresi boyunda",
    "dersler": [
      "d1-2-2"
    ]
  },
  {
    "ad": "blok-donus",
    "aciklama": "“Sola dön” ve “sağa dön” blokları, dönme oku simgeleriyle",
    "dersler": [
      "d1-2-2"
    ]
  },
  {
    "ad": "robi-4-yon",
    "aciklama": "Robi 4 yöne bakan poz",
    "dersler": [
      "d1-2-2"
    ]
  },
  {
    "ad": "tarla-sirasi",
    "aciklama": "Sürülmüş tarla zemini",
    "dersler": [
      "d1-2-3"
    ]
  },
  {
    "ad": "fide-cukuru",
    "aciklama": "Fide çukuru (hedef hücre)",
    "dersler": [
      "d1-2-3"
    ]
  },
  {
    "ad": "fide",
    "aciklama": "Dikilmiş fide, büyüme animasyonu 3 kare",
    "dersler": [
      "d1-2-3",
      "d1-4-4"
    ]
  },
  {
    "ad": "blok-tekrar",
    "aciklama": "Nane renkli “tekrarla” bloğu (#A9DCC6), sayı kutusuyla",
    "dersler": [
      "d1-2-3"
    ]
  },
  {
    "ad": "blok-fide-dik",
    "aciklama": "“Fide dik” eylem bloğu",
    "dersler": [
      "d1-2-3"
    ]
  },
  {
    "ad": "kar-hucresi",
    "aciklama": "Karlı yol hücresi ve temizlenmiş hâli",
    "dersler": [
      "d1-2-4"
    ]
  },
  {
    "ad": "bina",
    "aciklama": "Mahalle evleri, 3 çeşit (engel hücresi)",
    "dersler": [
      "d1-2-4"
    ]
  },
  {
    "ad": "robi-kurek",
    "aciklama": "Kar küreyen Robi pozu",
    "dersler": [
      "d1-2-4"
    ]
  },
  {
    "ad": "iz-temiz-yol",
    "aciklama": "Temizlenmiş yol izi",
    "dersler": [
      "d1-2-4"
    ]
  },
  {
    "ad": "nehir-kiyisi-zemin",
    "aciklama": "Nehir kıyısı oyun alanı zemini",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "tas",
    "aciklama": "Sel taşı (engel `O`), 3 çeşit",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "kopru",
    "aciklama": "Köprü açık ve kapalı hâli (`K`)",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "degirmen",
    "aciklama": "Değirmen varış hücresi (renkli sahne ekranındaki çizimle aynı)",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "blok-eger",
    "aciklama": "Eğer bloğu ve 4 koşul seçeneği",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "blok-kadar",
    "aciklama": "“Değirmene varana kadar tekrarla” bloğu",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "blok-bekle",
    "aciklama": "“Bekle” bloğu",
    "dersler": [
      "d1-2-5"
    ]
  },
  {
    "ad": "degirmen-ici",
    "aciklama": "Değirmen içi oyun alanı zemini",
    "dersler": [
      "d1-2-6"
    ]
  },
  {
    "ad": "cuval-un",
    "aciklama": "Un çuvalı (`.`)",
    "dersler": [
      "d1-2-6"
    ]
  },
  {
    "ad": "cuval-bulgur",
    "aciklama": "Bulgur çuvalı (`B`)",
    "dersler": [
      "d1-2-6"
    ]
  },
  {
    "ad": "degisken-kutusu",
    "aciklama": "Sahnenin köşesindeki değişken kutusu: ad ve sayı",
    "dersler": [
      "d1-2-6"
    ]
  },
  {
    "ad": "blok-degisken",
    "aciklama": "Turuncu değişken blokları: “yap”, “artır”, “... iken tekrarla”",
    "dersler": [
      "d1-2-6"
    ]
  },
  {
    "ad": "koy-meydani-aksam",
    "aciklama": "Köy meydanı, akşam zemini",
    "dersler": [
      "d1-2-7"
    ]
  },
  {
    "ad": "fener",
    "aciklama": "Fener, sönük ve yanık hâli (`.`)",
    "dersler": [
      "d1-2-7",
      "d1-4-1"
    ]
  },
  {
    "ad": "fener-dizisi",
    "aciklama": "Meydanı çevreleyen fener ipi süsü",
    "dersler": [
      "d1-2-7"
    ]
  },
  {
    "ad": "blok-olaylar",
    "aciklama": "Sarı olay blokları (#F5D581): bayrak, boşluk tuşu, 4 ok tuşu, suya değince",
    "dersler": [
      "d1-2-7"
    ]
  },
  {
    "ad": "blok-bak",
    "aciklama": "“Yönüne bak” bloğu, 4 yön seçeneği",
    "dersler": [
      "d1-2-7"
    ]
  },
  {
    "ad": "robi-fener",
    "aciklama": "Feneri yakan Robi pozu",
    "dersler": [
      "d1-2-7"
    ]
  },
  {
    "ad": "degirmen-catisi",
    "aciklama": "Değirmen çatısı oyun alanı (eğimli kiremit sıraları)",
    "dersler": [
      "d1-2-8"
    ]
  },
  {
    "ad": "kiremit",
    "aciklama": "Kırık ve onarılmış kiremit (`.`)",
    "dersler": [
      "d1-2-8"
    ]
  },
  {
    "ad": "blok-kendi",
    "aciklama": "Mor kendi blok rengi; tanım şapkası ve kullanım bloğu",
    "dersler": [
      "d1-2-8"
    ]
  },
  {
    "ad": "blok-girdi",
    "aciklama": "Girdi yuvası ve “girdi kez tekrarla” bloğu",
    "dersler": [
      "d1-2-8"
    ]
  },
  {
    "ad": "rozet-unite2",
    "aciklama": "Ünite 2 sonu rozeti: “Blok Ustası”",
    "dersler": [
      "d1-2-8"
    ]
  },
  {
    "ad": "uno-foto",
    "aciklama": "Arduino Uno fotoğrafı; USB girişi, güç girişi, dijital pinler, analog pinler, güç pinleri ve L ışığı etiketli",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "uno-pin-haritasi",
    "aciklama": "Uno pin haritası: dijital (lavanta), analog (nane), güç (şeftali) renk grupları",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "breadboard-ici",
    "aciklama": "Breadboard'un içi: sütun şeritleri ve güç rayları şeffaf çizimle",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "usb-kablo",
    "aciklama": "USB A–B kablosu, bilgisayar ve Uno ucu",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-13",
    "aciklama": "Ayırma kartının simgesi: “13”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-2",
    "aciklama": "Ayırma kartının simgesi: “2”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-a0",
    "aciklama": "Ayırma kartının simgesi: “A0”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-a3",
    "aciklama": "Ayırma kartının simgesi: “A3”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-5v",
    "aciklama": "Ayırma kartının simgesi: “5V”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "pin-gnd",
    "aciklama": "Ayırma kartının simgesi: “GND”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "delik-c8",
    "aciklama": "Ayırma kartının simgesi: “c8”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "delik-e8",
    "aciklama": "Ayırma kartının simgesi: “e8”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "delik-f8",
    "aciklama": "Ayırma kartının simgesi: “f8”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "delik-a9",
    "aciklama": "Ayırma kartının simgesi: “a9”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "delik-j8",
    "aciklama": "Ayırma kartının simgesi: “j8”",
    "dersler": [
      "d1-3-1"
    ]
  },
  {
    "ad": "led-foto",
    "aciklama": "Kırmızı, sarı, yeşil LED fotoğrafı; uzun ve kısa bacak etiketli",
    "dersler": [
      "d1-3-2"
    ]
  },
  {
    "ad": "led-sembol",
    "aciklama": "LED devre sembolü: üçgen ve çizgi, ışık okları; anot ve katot",
    "dersler": [
      "d1-3-2"
    ]
  },
  {
    "ad": "direnc-foto",
    "aciklama": "220 Ω direnç fotoğrafı ve renk halkaları (kırmızı, kırmızı, kahverengi)",
    "dersler": [
      "d1-3-2"
    ]
  },
  {
    "ad": "led-yerlesim",
    "aciklama": "LED ve direncin breadboard yerleşimi: 13. pin → LED → direnç → GND",
    "dersler": [
      "d1-3-2"
    ]
  },
  {
    "ad": "buton-foto",
    "aciklama": "4 bacaklı buton fotoğrafı ve içinin şeffaf çizimi: karşılıklı bacaklar bağlı",
    "dersler": [
      "d1-3-3"
    ]
  },
  {
    "ad": "buton-sembol",
    "aciklama": "Buton devre sembolü: açık ve basılı hâlleri",
    "dersler": [
      "d1-3-3"
    ]
  },
  {
    "ad": "buton-yerlesim",
    "aciklama": "Butonun breadboard'da oyuğun üstüne yerleşimi: 2. pin ve GND kabloları",
    "dersler": [
      "d1-3-3"
    ]
  },
  {
    "ad": "pullup-cizim",
    "aciklama": "İç direnç çizimi: bırakıkken pin 5V'a (HIGH), basılıyken GND'ye (LOW) bağlı",
    "dersler": [
      "d1-3-3"
    ]
  },
  {
    "ad": "buzzer-foto",
    "aciklama": "Pasif buzzer fotoğrafı; + bacak işaretli",
    "dersler": [
      "d1-3-4"
    ]
  },
  {
    "ad": "buzzer-sembol",
    "aciklama": "Buzzer devre sembolü",
    "dersler": [
      "d1-3-4"
    ]
  },
  {
    "ad": "nota-merdiveni",
    "aciklama": "Nota merdiveni: do'dan la'ya basamaklar ve frekansları (262, 294, 330, 392, 440 Hz)",
    "dersler": [
      "d1-3-4"
    ]
  },
  {
    "ad": "buzzer-yerlesim",
    "aciklama": "Buzzer'ın breadboard yerleşimi: 8. pin ve GND",
    "dersler": [
      "d1-3-4"
    ]
  },
  {
    "ad": "ldr-foto",
    "aciklama": "LDR fotoğrafı: dalgalı yüzeyli küçük disk",
    "dersler": [
      "d1-3-5"
    ]
  },
  {
    "ad": "ldr-sembol",
    "aciklama": "LDR devre sembolü: direnç ve gelen ışık okları",
    "dersler": [
      "d1-3-5"
    ]
  },
  {
    "ad": "ldr-yerlesim",
    "aciklama": "LDR ve 10 kΩ direncin yerleşimi: 5V → LDR → A0 → 10 kΩ → GND",
    "dersler": [
      "d1-3-5"
    ]
  },
  {
    "ad": "seri-ekran",
    "aciklama": "Seri ekran görüntüsü: alt alta akan ışık değerleri",
    "dersler": [
      "d1-3-5"
    ]
  },
  {
    "ad": "hcsr04-foto",
    "aciklama": "HC-SR04 fotoğrafı; VCC, Trig, Echo, GND bacakları etiketli",
    "dersler": [
      "d1-3-6"
    ]
  },
  {
    "ad": "hcsr04-yanki",
    "aciklama": "Ses dalgasının engelden yansıyıp geri gelişi (çizim)",
    "dersler": [
      "d1-3-6"
    ]
  },
  {
    "ad": "hcsr04-yerlesim",
    "aciklama": "HC-SR04 breadboard yerleşimi: 5V, 7. pin (Trig), 8. pin (Echo), GND",
    "dersler": [
      "d1-3-6"
    ]
  },
  {
    "ad": "cetvel-tablosu",
    "aciklama": "Cetvel karşılaştırma tablosu şablonu: gerçek uzaklık / sensörün ölçtüğü",
    "dersler": [
      "d1-3-6"
    ]
  },
  {
    "ad": "servo-foto",
    "aciklama": "SG90 servo fotoğrafı; turuncu, kırmızı, kahverengi kablolar ve kol",
    "dersler": [
      "d1-3-7"
    ]
  },
  {
    "ad": "servo-aci",
    "aciklama": "Servo kolu 0, 90 ve 180 derecede (üst görünüş, iletki üstünde)",
    "dersler": [
      "d1-3-7"
    ]
  },
  {
    "ad": "servo-yerlesim",
    "aciklama": "Servonun breadboard yerleşimi: sinyal 9. pin, + 5V, − GND",
    "dersler": [
      "d1-3-7"
    ]
  },
  {
    "ad": "kanal-kapagi",
    "aciklama": "Değirmen kanal kapağı çizimi: servo kolu kapağı kaldırıyor",
    "dersler": [
      "d1-3-7"
    ]
  },
  {
    "ad": "dcmotor-foto",
    "aciklama": "Pervaneli DC motor fotoğrafı ve iki kablosu",
    "dersler": [
      "d1-3-8"
    ]
  },
  {
    "ad": "l298n-foto",
    "aciklama": "L298N motor sürücü fotoğrafı; ENA, IN1, IN2, VS, GND, OUT1, OUT2 uçları etiketli",
    "dersler": [
      "d1-3-8"
    ]
  },
  {
    "ad": "pil-yuvasi",
    "aciklama": "4 × AA pil yuvası, kırmızı (+) ve siyah (−) kablo",
    "dersler": [
      "d1-3-8"
    ]
  },
  {
    "ad": "motor-yerlesim",
    "aciklama": "Motor devresi: pil → sürücü → motor, kart → sürücü sinyal kabloları, ortak GND vurgulu",
    "dersler": [
      "d1-3-8"
    ]
  },
  {
    "ad": "su-sensoru-foto",
    "aciklama": "Su seviyesi sensörü fotoğrafı; S, +, − uçları ve suya giren çizgili kısım",
    "dersler": [
      "d1-3-9"
    ]
  },
  {
    "ad": "girdi-islem-cikis",
    "aciklama": "Girdi → işlem → çıkış şeması: sensör, Arduino, motor simgeleri",
    "dersler": [
      "d1-3-9"
    ]
  },
  {
    "ad": "kanal-kapagi-sensor",
    "aciklama": "Değirmen kanalı: su sensörü ve servo kapak birlikte",
    "dersler": [
      "d1-3-9"
    ]
  },
  {
    "ad": "dongu-disi",
    "aciklama": "Sürekli tekrarla'nın dışında ve içinde eğer bloğu karşılaştırması",
    "dersler": [
      "d1-3-9"
    ]
  },
  {
    "ad": "dedektif-robi",
    "aciklama": "Dedektif şapkalı, büyüteçli Robi",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "dedektif-sirasi",
    "aciklama": "Dedektif sırası afişi: belirti → devre → program → tek değişiklik → dene",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "led-bacaklari",
    "aciklama": "LED'in uzun (+) ve kısa (−) bacağı yakın plan",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "gevsek-kablo",
    "aciklama": "Breadboard deliğine tam girmemiş kablo yakın plan",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "led-ters",
    "aciklama": "Ayırma kartının simgesi: “LED ters takılmış”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "direnc-yok",
    "aciklama": "Ayırma kartının simgesi: “Direnç unutulmuş”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "kablo-yanlis",
    "aciklama": "Ayırma kartının simgesi: “Kablo yanlış pine takılmış”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "kablo-gevsek",
    "aciklama": "Ayırma kartının simgesi: “Kablo deliğe tam oturmamış”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "bekle-yok",
    "aciklama": "Ayırma kartının simgesi: “Bekleme bloğu eksik”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "esik-ters",
    "aciklama": "Ayırma kartının simgesi: “Büyüktür yerine küçüktür seçilmiş”",
    "dersler": [
      "d1-3-10"
    ]
  },
  {
    "ad": "proje-plani-sablonu",
    "aciklama": "Proje planı şablonu: amaç, malzeme, akış şeması, test planı, iş bölümü kutuları",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "rubrik-karti",
    "aciklama": "Rubrik kartı: dört ölçüt, üç düzey (yıldızlarla)",
    "dersler": [
      "d1-4-1",
      "d1-4-10"
    ]
  },
  {
    "ad": "muhtar-meydan",
    "aciklama": "Muhtar köy meydanında, arkada şenlik hazırlığı",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "sorun-kartlari",
    "aciklama": "Altı sorun kartı: ahır, köprü, sera, değirmen, kanal, kümes",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "hedef",
    "aciklama": "Ayırma kartının simgesi: “Traktör yaklaşınca uyarı versin”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "servo",
    "aciklama": "Ayırma kartının simgesi: “Servo motor”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "ldr",
    "aciklama": "Ayırma kartının simgesi: “Işık sensörü (LDR)”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "el",
    "aciklama": "Ayırma kartının simgesi: “Elimi uzaklaştırınca ses kesilmeli”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "kisiler",
    "aciklama": "Ayırma kartının simgesi: “Elif devreyi kurar, Can programı yazar”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "hcsr04",
    "aciklama": "Ayırma kartının simgesi: “HC-SR04 mesafe sensörü”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "buzzer",
    "aciklama": "Ayırma kartının simgesi: “Buzzer”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "breadboard",
    "aciklama": "Ayırma kartının simgesi: “Parçaları breadboard'a takar”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "kablo",
    "aciklama": "Ayırma kartının simgesi: “Kabloları şemayla karşılaştırır”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "blok",
    "aciklama": "Ayırma kartının simgesi: “Blokları yerleştirir”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "tablo",
    "aciklama": "Ayırma kartının simgesi: “Test tablosunu doldurur”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "defter",
    "aciklama": "Ayırma kartının simgesi: “Hata günlüğünü tutar”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "mikrofon",
    "aciklama": "Ayırma kartının simgesi: “Şenlikte projeyi anlatır”",
    "dersler": [
      "d1-4-1"
    ]
  },
  {
    "ad": "kopru-iki-yon",
    "aciklama": "Tek şeritli köprü, iki yanda bekleyen traktör ve araba",
    "dersler": [
      "d1-4-2"
    ]
  },
  {
    "ad": "trafik-isigi-proje-karti",
    "aciklama": "Trafik ışığı proje kartı: amaç, malzeme, akış şeması küçük resmi",
    "dersler": [
      "d1-4-2"
    ]
  },
  {
    "ad": "isik-zaman-cizelgesi",
    "aciklama": "Zaman çizelgesi: kırmızı, yeşil, sarı çubukları sürelerle",
    "dersler": [
      "d1-4-2"
    ]
  },
  {
    "ad": "yaya-butonu",
    "aciklama": "Yaya butonu ve bekleyen çocuk çizimi",
    "dersler": [
      "d1-4-2"
    ]
  },
  {
    "ad": "ahir-traktor",
    "aciklama": "Ahıra geri giren traktör, arkasında duvar",
    "dersler": [
      "d1-4-3"
    ]
  },
  {
    "ad": "mesafe-bolgeleri",
    "aciklama": "Mesafe bölgeleri çizimi: yeşil (40 cm+), sarı (20-40), kırmızı (20 altı)",
    "dersler": [
      "d1-4-3"
    ]
  },
  {
    "ad": "park-sensoru-proje-karti",
    "aciklama": "Park sensörü proje kartı",
    "dersler": [
      "d1-4-3"
    ]
  },
  {
    "ad": "kosul-sirasi",
    "aciklama": "İki elek çizimi: büyük delikli elek önce gelirse küçük taşlar da geçer",
    "dersler": [
      "d1-4-3"
    ]
  },
  {
    "ad": "sera-ici",
    "aciklama": "Sera içi: fide sıraları, tavanda açılan pencere, köşede lamba",
    "dersler": [
      "d1-4-4"
    ]
  },
  {
    "ad": "acilan-pencere",
    "aciklama": "Servoyla açılan sera penceresi: 0°, 45°, 90° konumları",
    "dersler": [
      "d1-4-4"
    ]
  },
  {
    "ad": "sera-proje-karti",
    "aciklama": "Akıllı sera proje kartı",
    "dersler": [
      "d1-4-4"
    ]
  },
  {
    "ad": "cizgi-pisti",
    "aciklama": "Çizgi pisti (depodaki 3B model): düz, kavisli ve masa pistleri",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "cizgi-sensoru-foto",
    "aciklama": "mBot'un altındaki çizgi sensörü fotoğrafı ve iki ışık noktası",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "cizgi-sensoru-sembol",
    "aciklama": "Dört durum kartı: iki daire (sol, sağ) siyah ya da beyaz",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "un-robotu",
    "aciklama": "Değirmenden meydana un çuvalı taşıyan mBot",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "durum-ikisi-siyah",
    "aciklama": "Durum kartı: robot çizginin üstünde, iki sensör siyah",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "durum-sol-siyah",
    "aciklama": "Durum kartı: çizgi solda, yalnız sol sensör siyah",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "durum-sag-siyah",
    "aciklama": "Durum kartı: çizgi sağda, yalnız sağ sensör siyah",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "durum-ikisi-beyaz",
    "aciklama": "Durum kartı: robot çizginin dışında, iki sensör beyaz",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "kavis-sol",
    "aciklama": "Sola kıvrılan çizgi ve sol sensörün çizgiye değdiği an",
    "dersler": [
      "d1-4-5"
    ]
  },
  {
    "ad": "keskin-viraj",
    "aciklama": "Keskin virajlı pist ve virajda iki sensörü de beyazda kalan robot",
    "dersler": [
      "d1-4-6"
    ]
  },
  {
    "ad": "duraklar-pisti",
    "aciklama": "Üç boşluklu (duraklı) çizgi ve köy tabelaları: Yukarıköy, Ortaköy, Aşağıköy",
    "dersler": [
      "d1-4-6"
    ]
  },
  {
    "ad": "hafiza-baloncugu",
    "aciklama": "Robot düşünce balonu: \"En son sola döndüm\"",
    "dersler": [
      "d1-4-6"
    ]
  },
  {
    "ad": "sayac-parmak",
    "aciklama": "Parmakla sayan robot çizimi: 1, 2, 3",
    "dersler": [
      "d1-4-6"
    ]
  },
  {
    "ad": "labirent",
    "aciklama": "Labirent pisti (depodaki 3B model), yukarıdan",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "tunel-kuzu",
    "aciklama": "Taş tünelin içinde bekleyen kuzu",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "mesafe-sensoru-mbot",
    "aciklama": "mBot'un önündeki mesafe sensörü ve duvara giden ses dalgası",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "duvar-onde",
    "aciklama": "Durum kartı: önde duvar, sağ açık",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "duvar-onde-sag-kapali",
    "aciklama": "Durum kartı: önde ve sağda duvar, sol açık",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "yol-acik",
    "aciklama": "Durum kartı: önü açık koridor",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "cikmaz-sokak",
    "aciklama": "Durum kartı: üç yanı kapalı çıkmaz sokak",
    "dersler": [
      "d1-4-7"
    ]
  },
  {
    "ad": "sumo-ringi",
    "aciklama": "Sumo ringi (depodaki 3B model): siyah daire, beyaz kenar şeridi",
    "dersler": [
      "d1-4-8"
    ]
  },
  {
    "ad": "senlik-bayraklari",
    "aciklama": "Köy meydanında şenlik bayrakları",
    "dersler": [
      "d1-4-8"
    ]
  },
  {
    "ad": "sumo-kenar",
    "aciklama": "Durum kartı: robotun çizgi sensörü beyaz kenarın üstünde",
    "dersler": [
      "d1-4-8"
    ]
  },
  {
    "ad": "sumo-rakip-onde",
    "aciklama": "Durum kartı: rakip robot mesafe sensörünün önünde",
    "dersler": [
      "d1-4-8"
    ]
  },
  {
    "ad": "sumo-bos",
    "aciklama": "Durum kartı: ring boş görünüyor, rakip yanda",
    "dersler": [
      "d1-4-8"
    ]
  },
  {
    "ad": "bos-proje-karti",
    "aciklama": "Boş proje kartı: grup adı, makinenin adı, amaç, fotoğraf kutusu",
    "dersler": [
      "d1-4-9"
    ]
  },
  {
    "ad": "kontrol-listesi",
    "aciklama": "Kontrol listesi: işaret kutuları olan kâğıt",
    "dersler": [
      "d1-4-9"
    ]
  },
  {
    "ad": "hata-gunlugu",
    "aciklama": "Hata günlüğü sayfası: sorun, denediğim, çözüm sütunları",
    "dersler": [
      "d1-4-9"
    ]
  },
  {
    "ad": "parca-parca",
    "aciklama": "Üç adımlı resim: önce LED, sonra sensör, sonra servo eklenen devre",
    "dersler": [
      "d1-4-9"
    ]
  },
  {
    "ad": "meydan-senligi",
    "aciklama": "Köy meydanında şenlik: bayraklar, masalarda makineler",
    "dersler": [
      "d1-4-10"
    ]
  },
  {
    "ad": "kursu",
    "aciklama": "Sunum kürsüsü ve Robi sunucu",
    "dersler": [
      "d1-4-10"
    ]
  },
  {
    "ad": "sunum-karti",
    "aciklama": "Sunum kartı: sorun, çözüm, nasıl çalışıyor, test sonucu kutuları",
    "dersler": [
      "d1-4-10"
    ]
  },
  {
    "ad": "turnuva-tablosu",
    "aciklama": "Turnuva tablosu: gruplar, maçlar, puanlar",
    "dersler": [
      "d1-4-10"
    ]
  },
  {
    "ad": "duzey-1-rozeti",
    "aciklama": "Düzey I rozeti",
    "dersler": [
      "d1-4-10"
    ]
  },
  {
    "ad": "duzey-1-belgesi",
    "aciklama": "Düzey I belgesi: öğrencinin adı, tamamlanan üniteler, Robi imzası",
    "dersler": [
      "d1-4-10"
    ]
  }
];

export const duzeyBirGorseliVarMi = (ad: string) => DUZEY1_GORSELLERI.some((g) => g.ad === ad);
