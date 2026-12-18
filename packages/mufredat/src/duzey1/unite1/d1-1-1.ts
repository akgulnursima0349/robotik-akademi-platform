/* Ders 1.1 · Robot nedir? */
import type { DuzeyBirDersi } from "../tipler";

export const D1_1_1: DuzeyBirDersi = {
  "kimlik": "d1-1-1",
  "no": "1.1",
  "ad": "Robot nedir?",
  "hedef": "Bir robotu algılayıcı, işlemci ve hareket parçalarıyla anlatmak; robotu öteki makinelerden ayırmak.",
  "mebKod": "RK1.1.1",
  "hikaye": [
    "Eski değirmende uyandım. Gözlerim açıldı ama nasıl görüyorum?",
    "Kollarımı ne oynatıyor? Hadi içime birlikte bakalım."
  ],
  "kavram": [
    "**Robot**, çevresinden bilgi alan, bu bilgiye göre karar veren ve hareket eden bir makinedir.",
    "Bunun için üç parçası vardır: **algılayıcı** (görür, duyar, hisseder), **işlemci** (karar verir) ve **hareket parçası** (motor gibi, hareket ettirir). Üçünden biri eksikse o makine robot sayılmaz."
  ],
  "biliyor": "“Robot” kelimesi ilk kez 1920’de bir tiyatro oyununda kullanıldı; Çekçe “ağır iş” anlamına gelen bir sözcükten türetildi.",
  "etkinlik": [
    "**İnsan robot (10 dk).** Üç gönüllü öğrenci seçilir: biri göz, biri beyin, biri ayak olur. Gözün gözleri açık, ötekilerin kapalıdır.",
    "Göz yalnız gördüğünü söyler (“önünde sıra var”), beyin yalnız karar verir (“sağa dön”), ayak yalnız beynin dediğini yapar.",
    "Üçlü sınıfın bir köşesindeki hedefe ulaşmaya çalışır. Sonra göz susturulur: robot ne yapabilir? Tartışma, robotun üç parçasına bağlanır."
  ],
  "ogretmen": [
    "3. sahnedeki iki kart sınırdadır: otomatik kapı ve çamaşır makinesi basit robot sayılır. Kapı seni algılar, açılmaya karar verir, motoruyla kayar. Çamaşır makinesi suyun seviyesini ve çamaşırın ağırlığını algılar, ne kadar su alıp ne kadar döneceğine karar verir, motoruyla tamburu döndürür. Öğrenci “o sadece bir makine” diye itiraz ederse üç soruyu birlikte sorun; bu iyi bir tartışmadır.",
    "Kumandalı oyuncak araba hareket eder ama kararı kumandadaki insan verir; bu ayrım ünitenin geri kalanında önemli."
  ],
  "gorseller": [
    "robi-kesit",
    "kart-robot-supurge",
    "kart-camasir-makinesi",
    "kart-oyuncak-araba",
    "kart-otomatik-kapi",
    "kart-el-feneri",
    "kart-sanayi-kolu",
    "simge-algilayici",
    "simge-islemci",
    "simge-motor",
    "kart-kamera"
  ],
  "sahneler": [
    {
      "tur": "kart",
      "no": 1,
      "rol": "gosteri",
      "ad": "Robi’nin içi",
      "yonerge": "Robi’nin içi açılıyor ve üç parçası sırayla yanıyor. Sonra her parçaya dokun, ne işe yaradığını dinle.",
      "veri": {
        "tur": "bul",
        "resim": "robi-kesit",
        "sirasiz": false,
        "onGosteri": [
          "Gözüm bir kamera: etrafımı görüyorum.",
          "Bu kart benim beynim: gördüğüme bakıp karar veriyorum.",
          "Motorlarım tekerleklerimi döndürüyor: hareket ediyorum."
        ],
        "sorular": [
          {
            "parca": "kamera",
            "soru": "Robi’nin gören parçasına dokun.",
            "aciklama": "Kamera bir algılayıcıdır."
          },
          {
            "parca": "islemci",
            "soru": "Karar veren parçaya dokun.",
            "aciklama": "İşlemci kartı Robi’nin beynidir."
          },
          {
            "parca": "motor",
            "soru": "Robi’yi yürüten parçaya dokun.",
            "aciklama": "Motor bir hareket parçasıdır."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 2,
      "rol": "rehberli",
      "ad": "Robot mu?",
      "yonerge": "Her kartı doğru kutuya sürükle. Kural: algılar, karar verir ve hareket ederse robottur.",
      "ipucu": "Kendine sor: kendisi görüyor mu, kendisi karar veriyor mu?",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "robot",
            "ad": "Robot",
            "simge": "robot-rozeti"
          },
          {
            "kimlik": "degil",
            "ad": "Robot değil",
            "simge": "carpi-rozeti"
          }
        ],
        "kartlar": [
          {
            "ad": "Robot süpürge",
            "simge": "kart-robot-supurge",
            "kutu": "robot",
            "neden": "Duvarı algılar, dönmeye karar verir, tekerlekleriyle gider."
          },
          {
            "ad": "El feneri",
            "simge": "kart-el-feneri",
            "kutu": "degil",
            "neden": "Düğmeye basınca yanar; kendi bir şey algılamaz, karar vermez."
          },
          {
            "ad": "Sanayi robot kolu",
            "simge": "kart-sanayi-kolu",
            "kutu": "robot",
            "neden": "Parçayı algılar, nereye koyacağına karar verir, koluyla taşır."
          },
          {
            "ad": "Kumandalı oyuncak araba",
            "simge": "kart-oyuncak-araba",
            "kutu": "degil",
            "neden": "Hareket eder ama kararı kumandadaki insan verir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 3,
      "rol": "rehberli",
      "ad": "Zor kartlar",
      "yonerge": "Altı kart var, ikisi biraz zor. Her kartın neden orada olduğunu da oku.",
      "ipucu": "Üç sorunun üçüne de evet diyorsan robottur.",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "robot",
            "ad": "Robot",
            "simge": "robot-rozeti"
          },
          {
            "kimlik": "degil",
            "ad": "Robot değil",
            "simge": "carpi-rozeti"
          }
        ],
        "kartlar": [
          {
            "ad": "Otomatik kapı",
            "simge": "kart-otomatik-kapi",
            "kutu": "robot",
            "neden": "Seni algılar, açılmaya karar verir, motoruyla kayar: basit bir robottur."
          },
          {
            "ad": "Çamaşır makinesi",
            "simge": "kart-camasir-makinesi",
            "kutu": "robot",
            "neden": "Suyun seviyesini ve çamaşırın ağırlığını algılar, ne kadar su alıp ne kadar döneceğine karar verir, motoruyla tamburu döndürür: basit bir robottur."
          },
          {
            "ad": "Robot süpürge",
            "simge": "kart-robot-supurge",
            "kutu": "robot",
            "neden": "Duvarı algılar, dönmeye karar verir, tekerlekleriyle gider."
          },
          {
            "ad": "El feneri",
            "simge": "kart-el-feneri",
            "kutu": "degil",
            "neden": "Kendi bir şey algılamaz, karar vermez."
          },
          {
            "ad": "Sanayi robot kolu",
            "simge": "kart-sanayi-kolu",
            "kutu": "robot",
            "neden": "Algılar, karar verir, hareket eder."
          },
          {
            "ad": "Kumandalı oyuncak araba",
            "simge": "kart-oyuncak-araba",
            "kutu": "degil",
            "neden": "Kararı kumandadaki insan verir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 4,
      "rol": "serbest",
      "ad": "Parça ne iş yapar?",
      "yonerge": "Her parçayı yaptığı işin kutusuna götür.",
      "ipucu": "Bu parça bilgi mi topluyor, karar mı veriyor, hareket mi ettiriyor?",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "algi",
            "ad": "Algılayıcı: görür, duyar, hisseder",
            "simge": "simge-algilayici"
          },
          {
            "kimlik": "islem",
            "ad": "İşlemci: karar verir",
            "simge": "simge-islemci"
          },
          {
            "kimlik": "hareket",
            "ad": "Hareket parçası: hareket ettirir",
            "simge": "simge-motor"
          }
        ],
        "kartlar": [
          {
            "ad": "Kamera",
            "simge": "kart-kamera",
            "kutu": "algi",
            "neden": "Kamera görüntü toplar; robotun gözüdür."
          },
          {
            "ad": "Mesafe algılayıcısı",
            "simge": "kart-mesafe",
            "kutu": "algi",
            "neden": "Önündeki nesnenin ne kadar uzakta olduğunu ölçer."
          },
          {
            "ad": "Işık algılayıcısı",
            "simge": "kart-isik",
            "kutu": "algi",
            "neden": "Ortamın aydınlık mı karanlık mı olduğunu anlar."
          },
          {
            "ad": "İşlemci kartı",
            "simge": "kart-islemci",
            "kutu": "islem",
            "neden": "Algılayıcılardan gelen bilgiye bakıp ne yapılacağına karar verir."
          },
          {
            "ad": "Tekerlek motoru",
            "simge": "kart-motor",
            "kutu": "hareket",
            "neden": "Tekerlekleri döndürerek robotu yürütür."
          },
          {
            "ad": "Servo motor",
            "simge": "kart-servo",
            "kutu": "hareket",
            "neden": "Robot kolunu istenen açıya çevirir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 5,
      "rol": "hata",
      "ad": "Karışan parçalar",
      "yonerge": "Birisi parçaları yerleştirmiş ama ikisi yanlış kutuda. Onları bul ve doğru kutuya taşı.",
      "ipucu": "Motorlar bir şey algılar mı?",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "algi",
            "ad": "Algılayıcı: görür, duyar, hisseder",
            "simge": "simge-algilayici"
          },
          {
            "kimlik": "islem",
            "ad": "İşlemci: karar verir",
            "simge": "simge-islemci"
          },
          {
            "kimlik": "hareket",
            "ad": "Hareket parçası: hareket ettirir",
            "simge": "simge-motor"
          }
        ],
        "kartlar": [
          {
            "ad": "Kamera",
            "simge": "kart-kamera",
            "kutu": "algi",
            "neden": "Kamera görüntü toplar; robotun gözüdür."
          },
          {
            "ad": "Mesafe algılayıcısı",
            "simge": "kart-mesafe",
            "kutu": "algi",
            "neden": "Önündeki nesnenin ne kadar uzakta olduğunu ölçer."
          },
          {
            "ad": "Işık algılayıcısı",
            "simge": "kart-isik",
            "kutu": "algi",
            "neden": "Ortamın aydınlık mı karanlık mı olduğunu anlar."
          },
          {
            "ad": "İşlemci kartı",
            "simge": "kart-islemci",
            "kutu": "islem",
            "neden": "Algılayıcılardan gelen bilgiye bakıp ne yapılacağına karar verir."
          },
          {
            "ad": "Tekerlek motoru",
            "simge": "kart-motor",
            "kutu": "hareket",
            "neden": "Tekerlekleri döndürerek robotu yürütür."
          },
          {
            "ad": "Servo motor",
            "simge": "kart-servo",
            "kutu": "hareket",
            "neden": "Robot kolunu istenen açıya çevirir."
          }
        ],
        "yerlesik": [
          {
            "kart": "Kamera",
            "kutu": "algi"
          },
          {
            "kart": "Tekerlek motoru",
            "kutu": "algi"
          },
          {
            "kart": "İşlemci kartı",
            "kutu": "islem"
          },
          {
            "kart": "Işık algılayıcısı",
            "kutu": "hareket"
          },
          {
            "kart": "Servo motor",
            "kutu": "hareket"
          },
          {
            "kart": "Mesafe algılayıcısı",
            "kutu": "algi"
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 6,
      "rol": "meydan",
      "ad": "Kendi robotun",
      "yonerge": "Kendi robotunu kur: bir algılayıcı, bir işlemci, bir hareket parçası seç, işini seç ve ona bir ad ver.",
      "ipucu": "Her şey serbest; yalnız üç parçanın üçü de olmalı.",
      "veri": {
        "tur": "kur",
        "kategoriler": [
          {
            "kimlik": "algi",
            "ad": "Algılayıcı",
            "secenekler": [
              "Kamera",
              "Mesafe algılayıcısı",
              "Işık algılayıcısı",
              "Sıcaklık algılayıcısı"
            ]
          },
          {
            "kimlik": "islem",
            "ad": "İşlemci",
            "secenekler": [
              "İşlemci kartı"
            ]
          },
          {
            "kimlik": "hareket",
            "ad": "Hareket parçası",
            "secenekler": [
              "Tekerlekler",
              "Palet",
              "Pervane",
              "Robot kolu"
            ]
          },
          {
            "kimlik": "is",
            "ad": "İşi",
            "secenekler": [
              "Bahçeyi sular",
              "Odayı temizler",
              "Değirmene un taşır",
              "Kar küreler"
            ]
          }
        ],
        "adEnUzun": 12
      }
    }
  ]
};
