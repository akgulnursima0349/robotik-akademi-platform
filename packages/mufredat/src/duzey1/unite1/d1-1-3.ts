/* Ders 1.3 · Problemi tanımla: girdi, işlem, çıktı */
import type { DuzeyBirDersi } from "../tipler";

export const D1_1_3: DuzeyBirDersi = {
  "kimlik": "d1-1-3",
  "no": "1.3",
  "ad": "Problemi tanımla: girdi, işlem, çıktı",
  "hedef": "Günlük bir problemi girdi, işlem ve çıktı olarak ayırıp yazmak.",
  "mebKod": "RK1.1.3",
  "hikaye": [
    "Değirmenci Dede un çuvallarını karıştırıyor: “Hangi çuval kimin, kaç tane, nasıl bileyim?”",
    "Bir problemi çözmeden önce onu parçalarına ayırmalıyım. Neyle başlıyorum, ne yapıyorum, sonunda ne çıkıyor?"
  ],
  "kavram": [
    "Her işin bir **girdisi** (başta elimizde olan), bir **işlemi** (onunla yaptığımız) ve bir **çıktısı** (sonunda elde ettiğimiz) vardır.",
    "Değirmende buğday girdi, öğütmek işlem, un çıktıdır. Bilgisayarlar da böyle çalışır: klavyeden bilgi girer, işlemci işler, ekrana sonuç çıkar."
  ],
  "biliyor": "Kızılırmak kıyısındaki su değirmenleri suyun gücüyle döner; buğdayı öğüten taşları hareket ettiren, nehrin akışıdır.",
  "etkinlik": [
    "**Kutu oyunu (10 dk).** Öğretmen bir kutunun arkasına geçer ve gizli bir kural seçer (örneğin “sayıyı ikiyle çarp”).",
    "Öğrenciler kutuya bir sayı söyler (girdi), öğretmen kurala göre bir sayı söyler (çıktı). Tahtaya girdi-çıktı tablosu yazılır.",
    "Sınıf gizli kuralı (işlem) bulmaya çalışır. İkinci turda bir öğrenci kutunun arkasına geçer."
  ],
  "ogretmen": [
    "Öğrenciler işlemi bir nesneyle karıştırabilir (“çaydanlık” işlem mi?). Kartlarda işlem her zaman bir eylemdir: kaynatmak, öğütmek, ovalamak.",
    "6. sahnedeki çuval sayma problemi, 2.6 Sayaç dersinin hikâyesidir; o derste bu sahneye geri dönün."
  ],
  "gorseller": [
    "degirmen-kesit",
    "kutular-gic",
    "kart-is"
  ],
  "sahneler": [
    {
      "tur": "kart",
      "no": 1,
      "rol": "gosteri",
      "ad": "Değirmen",
      "yonerge": "Değirmeni izle: buğday giriyor, taşlar öğütüyor, un çıkıyor. Her parça kendi kutusuna gidiyor.",
      "veri": {
        "tur": "ayir",
        "onGosteri": [
          "Buğday değirmene giriyor: girdi.",
          "Taşlar buğdayı öğütüyor: işlem.",
          "Un çuvala doluyor: çıktı."
        ],
        "kendiliginden": true,
        "kutular": [
          {
            "kimlik": "girdi",
            "ad": "Girdi",
            "simge": "kutu-girdi"
          },
          {
            "kimlik": "islem",
            "ad": "İşlem",
            "simge": "kutu-islem"
          },
          {
            "kimlik": "cikti",
            "ad": "Çıktı",
            "simge": "kutu-cikti"
          }
        ],
        "kartlar": [
          {
            "ad": "Buğday",
            "simge": "kart-bugday",
            "kutu": "girdi",
            "neden": "Değirmene ilk giren şey."
          },
          {
            "ad": "Öğütmek",
            "simge": "kart-ogutmek",
            "kutu": "islem",
            "neden": "Taşların yaptığı iş."
          },
          {
            "ad": "Un",
            "simge": "kart-un",
            "kutu": "cikti",
            "neden": "Sonunda elde edilen."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 2,
      "rol": "rehberli",
      "ad": "Çay demleme",
      "yonerge": "Çay demlemenin parçalarını doğru kutulara sürükle.",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "girdi",
            "ad": "Girdi",
            "simge": "kutu-girdi"
          },
          {
            "kimlik": "islem",
            "ad": "İşlem",
            "simge": "kutu-islem"
          },
          {
            "kimlik": "cikti",
            "ad": "Çıktı",
            "simge": "kutu-cikti"
          }
        ],
        "kartlar": [
          {
            "ad": "Su ve çay yaprağı",
            "simge": "kart-cay-yapragi",
            "kutu": "girdi",
            "neden": "İşe başlarken elimizde olanlar."
          },
          {
            "ad": "Kaynatıp demlemek",
            "simge": "kart-demlemek",
            "kutu": "islem",
            "neden": "Onlarla yaptığımız iş."
          },
          {
            "ad": "Bir bardak çay",
            "simge": "kart-bardak-cay",
            "kutu": "cikti",
            "neden": "Sonunda elde ettiğimiz."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 3,
      "rol": "rehberli",
      "ad": "El yıkama",
      "yonerge": "El yıkamada beş parça var. Bir kutuda birden çok kart olabilir.",
      "ipucu": "İşten çıkan her şey çıktıdır, istemediğimiz şeyler de.",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "girdi",
            "ad": "Girdi",
            "simge": "kutu-girdi"
          },
          {
            "kimlik": "islem",
            "ad": "İşlem",
            "simge": "kutu-islem"
          },
          {
            "kimlik": "cikti",
            "ad": "Çıktı",
            "simge": "kutu-cikti"
          }
        ],
        "kartlar": [
          {
            "ad": "Kirli eller",
            "simge": "kart-kirli-el",
            "kutu": "girdi",
            "neden": "Başta elimizde olan."
          },
          {
            "ad": "Su ve sabun",
            "simge": "kart-sabun",
            "kutu": "girdi",
            "neden": "İş için gerekenler de girdidir."
          },
          {
            "ad": "Ovalamak ve durulamak",
            "simge": "kart-ovalamak",
            "kutu": "islem",
            "neden": "Yaptığımız iş."
          },
          {
            "ad": "Temiz eller",
            "simge": "kart-temiz-el",
            "kutu": "cikti",
            "neden": "İstediğimiz sonuç."
          },
          {
            "ad": "Köpüklü kirli su",
            "simge": "kart-kirli-su",
            "kutu": "cikti",
            "neden": "İşten çıkan öteki şey de çıktıdır."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 4,
      "rol": "serbest",
      "ad": "Eksik kutu",
      "yonerge": "Her işte bir kutu boş. Doğru kartı seç.",
      "veri": {
        "tur": "doldur",
        "satirlar": [
          {
            "ad": "Fırın",
            "girdi": "Hamur",
            "islem": null,
            "cikti": "Ekmek",
            "secenekler": [
              "Pişirmek",
              "Un",
              "Yemek"
            ],
            "dogru": "Pişirmek"
          },
          {
            "ad": "Hesap makinesi",
            "girdi": "3, 4 ve + tuşu",
            "islem": "Toplamak",
            "cikti": null,
            "secenekler": [
              "7",
              "34",
              "12"
            ],
            "dogru": "7"
          },
          {
            "ad": "Portakal sıkacağı",
            "girdi": null,
            "islem": "Sıkmak",
            "cikti": "Portakal suyu",
            "secenekler": [
              "Portakal",
              "Bardak",
              "Su"
            ],
            "dogru": "Portakal"
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 5,
      "rol": "hata",
      "ad": "Yer değiştirenler",
      "yonerge": "Bu kutularda iki kart yer değiştirmiş. Bul ve düzelt.",
      "ipucu": "Değirmene un mu girer, buğday mı?",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "girdi",
            "ad": "Girdi",
            "simge": "kutu-girdi"
          },
          {
            "kimlik": "islem",
            "ad": "İşlem",
            "simge": "kutu-islem"
          },
          {
            "kimlik": "cikti",
            "ad": "Çıktı",
            "simge": "kutu-cikti"
          }
        ],
        "kartlar": [
          {
            "ad": "Buğday",
            "simge": "kart-bugday",
            "kutu": "girdi",
            "neden": "İlk giren."
          },
          {
            "ad": "Öğütmek",
            "simge": "kart-ogutmek",
            "kutu": "islem",
            "neden": "Yapılan iş."
          },
          {
            "ad": "Un",
            "simge": "kart-un",
            "kutu": "cikti",
            "neden": "Sonuç."
          }
        ],
        "yerlesik": [
          {
            "kart": "Un",
            "kutu": "girdi"
          },
          {
            "kart": "Öğütmek",
            "kutu": "islem"
          },
          {
            "kart": "Buğday",
            "kutu": "cikti"
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 6,
      "rol": "meydan",
      "ad": "Dede’nin problemi",
      "yonerge": "Dede kaç çuval un çıktığını bilmek istiyor. Problemi sen yaz: her kutu için doğru kartı seç.",
      "ipucu": "Bu problemi 2.6 Sayaç dersinde Robi ile çözeceksin.",
      "veri": {
        "tur": "doldur",
        "satirlar": [
          {
            "ad": "Çuvalları saymak",
            "girdi": null,
            "islem": null,
            "cikti": null,
            "secenekler": {
              "girdi": [
                "Değirmenden çıkan çuvallar",
                "Tarladaki buğday",
                "Değirmencinin şapkası"
              ],
              "islem": [
                "Her çuvalı görünce sayıyı bir artırmak",
                "Çuvalları öğütmek",
                "Çuvalları boyamak"
              ],
              "cikti": [
                "Toplam çuval sayısı",
                "Bir kilo un",
                "Yeni bir değirmen"
              ]
            },
            "dogru": {
              "girdi": "Değirmenden çıkan çuvallar",
              "islem": "Her çuvalı görünce sayıyı bir artırmak",
              "cikti": "Toplam çuval sayısı"
            }
          }
        ]
      }
    }
  ]
};
