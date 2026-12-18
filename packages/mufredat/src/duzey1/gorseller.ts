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
      "d1-2-3"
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
      "d1-2-7"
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
  }
];

export const duzeyBirGorseliVarMi = (ad: string) => DUZEY1_GORSELLERI.some((g) => g.ad === ad);
