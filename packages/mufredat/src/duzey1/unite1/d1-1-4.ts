/* Ders 1.4 · Akış şeması ve test */
import type { DuzeyBirDersi } from "../tipler";

export const D1_1_4: DuzeyBirDersi = {
  "kimlik": "d1-1-4",
  "no": "1.4",
  "ad": "Akış şeması ve test",
  "hedef": "Basit bir işi akış şemasıyla çizmek; şemayı adım adım deneyerek hatayı bulmak.",
  "mebKod": "RK1.1.4",
  "hikaye": [
    "Köprüyü geçmek istiyorum ama köprü bazen kayıyor.",
    "Hemen yürümeli miyim, önce bakmalı mıyım? Planımı bir şemaya çizelim."
  ],
  "kavram": [
    "**Akış şeması**, bir işin adımlarını şekillerle ve oklarla gösterir. Oval başlangıç ve bitiş, dikdörtgen yapılacak iş, elmas ise sorudur.",
    "Elmastan iki ok çıkar: “evet” ve “hayır”. Şemayı **test etmek** için onu adım adım, parmağınla oku izleyerek uygularsın; takıldığın yer hatanın yeridir."
  ],
  "biliyor": "Uçak pilotları kalkıştan önce akış şemasına benzeyen kontrol listeleriyle her adımı tek tek doğrular.",
  "etkinlik": [
    "**Sabah çantası (10 dk).** Her öğrenci kâğıda “sabah çantamı hazırlamak” için bir akış şeması çizer; en az bir elmas olmalı (“Bugün beden eğitimi var mı?”).",
    "Şemalar ikili gruplarda değiş tokuş edilir. Arkadaş şemayı harfiyen uygular, sesli okuyarak.",
    "Takılınan yer (eksik ok, cevapsız soru) işaretlenir ve şemanın sahibi düzeltir."
  ],
  "ogretmen": [
    "Öğrenciler elmasın iki çıkışından birini unutur. 4. sahne iki çıkışı da doldurmadan bitmez.",
    "6. sahnede şema “çalıştırılır”: Robi her kutuda durur ve öğrenci bir sonraki kutuyu seçer. Bu, ünite 2’deki “adım adım çalıştır” düğmesinin kâğıt hâlidir."
  ],
  "gorseller": [
    "akis-sembolleri",
    "kopru-nehir",
    "robi-akis-semasi"
  ],
  "sahneler": [
    {
      "tur": "kart",
      "no": 1,
      "rol": "gosteri",
      "ad": "Şekillerin dili",
      "yonerge": "Robi şemadaki şekilleri tanıtıyor. Sonra her şekli anlamının kutusuna sürükle.",
      "veri": {
        "tur": "ayir",
        "onGosteri": [
          "Oval: başla ya da bitir.",
          "Dikdörtgen: yapılacak bir iş.",
          "Elmas: bir soru; cevabı evet ya da hayır.",
          "Ok: sıradaki adıma git."
        ],
        "kutular": [
          {
            "kimlik": "uc",
            "ad": "Başla / Bitir",
            "simge": "sembol-oval-kutu"
          },
          {
            "kimlik": "is",
            "ad": "Yapılacak iş",
            "simge": "sembol-dikdortgen-kutu"
          },
          {
            "kimlik": "soru",
            "ad": "Soru (karar)",
            "simge": "sembol-elmas-kutu"
          },
          {
            "kimlik": "ok",
            "ad": "Sıradaki adım",
            "simge": "sembol-ok-kutu"
          }
        ],
        "kartlar": [
          {
            "ad": "Oval",
            "simge": "sembol-oval",
            "kutu": "uc",
            "neden": "Şema ovalle başlar ve biter."
          },
          {
            "ad": "Dikdörtgen",
            "simge": "sembol-dikdortgen",
            "kutu": "is",
            "neden": "İçine bir iş yazılır."
          },
          {
            "ad": "Elmas",
            "simge": "sembol-elmas",
            "kutu": "soru",
            "neden": "İçine bir soru yazılır."
          },
          {
            "ad": "Ok",
            "simge": "sembol-ok",
            "kutu": "ok",
            "neden": "Adımları birbirine bağlar."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 2,
      "rol": "rehberli",
      "ad": "Değirmene git",
      "yonerge": "Üç adımı şemadaki boş kutulara doğru sırayla yerleştir.",
      "ipucu": "Önce hangisi olmalı?",
      "veri": {
        "tur": "akis",
        "kip": "yerlestir",
        "dugumler": [
          {
            "kimlik": "b",
            "tur": "uc",
            "yazi": "Başla"
          },
          {
            "kimlik": "a1",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a2",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a3",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "s",
            "tur": "uc",
            "yazi": "Bitir"
          }
        ],
        "oklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "a2"
          ],
          [
            "a2",
            "a3"
          ],
          [
            "a3",
            "s"
          ]
        ],
        "kartlar": [
          "Köprüye yürü",
          "Köprüyü geç",
          "Değirmene gir"
        ],
        "dogru": {
          "a1": "Köprüye yürü",
          "a2": "Köprüyü geç",
          "a3": "Değirmene gir"
        }
      }
    },
    {
      "tur": "kart",
      "no": 3,
      "rol": "rehberli",
      "ad": "Kovayı doldur",
      "yonerge": "Beş adımı doğru sıraya koy.",
      "ipucu": "Musluğu açmadan önce kova nerede olmalı?",
      "veri": {
        "tur": "akis",
        "kip": "yerlestir",
        "dugumler": [
          {
            "kimlik": "b",
            "tur": "uc",
            "yazi": "Başla"
          },
          {
            "kimlik": "a1",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a2",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a3",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a4",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "a5",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "s",
            "tur": "uc",
            "yazi": "Bitir"
          }
        ],
        "oklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "a2"
          ],
          [
            "a2",
            "a3"
          ],
          [
            "a3",
            "a4"
          ],
          [
            "a4",
            "a5"
          ],
          [
            "a5",
            "s"
          ]
        ],
        "kartlar": [
          "Çeşmeye git",
          "Kovayı musluğun altına koy",
          "Musluğu aç",
          "Musluğu kapat",
          "Değirmene dön"
        ],
        "dogru": {
          "a1": "Çeşmeye git",
          "a2": "Kovayı musluğun altına koy",
          "a3": "Musluğu aç",
          "a4": "Musluğu kapat",
          "a5": "Değirmene dön"
        }
      }
    },
    {
      "tur": "kart",
      "no": 4,
      "rol": "serbest",
      "ad": "Köprü sağlam mı?",
      "yonerge": "Robi köprüye gelince bakmalı. Elmasa doğru soruyu koy, evet ve hayır yollarını doldur.",
      "ipucu": "Hayır yolu tekrar soruya dönüyor: Robi bekleyip yeniden bakar.",
      "veri": {
        "tur": "akis",
        "kip": "yerlestir",
        "dugumler": [
          {
            "kimlik": "b",
            "tur": "uc",
            "yazi": "Başla"
          },
          {
            "kimlik": "a1",
            "tur": "is",
            "yazi": "Köprüye yürü"
          },
          {
            "kimlik": "k",
            "tur": "karar",
            "yazi": null
          },
          {
            "kimlik": "e",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "h",
            "tur": "is",
            "yazi": null
          },
          {
            "kimlik": "s",
            "tur": "uc",
            "yazi": "Bitir"
          }
        ],
        "oklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "k"
          ],
          [
            "k",
            "e",
            "evet"
          ],
          [
            "k",
            "h",
            "hayır"
          ],
          [
            "h",
            "k"
          ],
          [
            "e",
            "s"
          ]
        ],
        "kartlar": [
          "Köprü sağlam mı?",
          "Hava güneşli mi?",
          "Köprüyü geç",
          "Biraz bekle"
        ],
        "dogru": {
          "k": "Köprü sağlam mı?",
          "e": "Köprüyü geç",
          "h": "Biraz bekle"
        }
      }
    },
    {
      "tur": "kart",
      "no": 5,
      "rol": "hata",
      "ad": "Ters ok",
      "yonerge": "Bu şemada iki ok ters bağlanmış: Robi köprü kayarken geçiyor! Okları düzelt.",
      "ipucu": "Elmastan çıkan oklara bak: “evet” nereye gidiyor?",
      "veri": {
        "tur": "akis",
        "kip": "duzelt",
        "dugumler": [
          {
            "kimlik": "b",
            "tur": "uc",
            "yazi": "Başla"
          },
          {
            "kimlik": "a1",
            "tur": "is",
            "yazi": "Köprüye yürü"
          },
          {
            "kimlik": "k",
            "tur": "karar",
            "yazi": "Köprü sağlam mı?"
          },
          {
            "kimlik": "e",
            "tur": "is",
            "yazi": "Köprüyü geç"
          },
          {
            "kimlik": "h",
            "tur": "is",
            "yazi": "Biraz bekle"
          },
          {
            "kimlik": "s",
            "tur": "uc",
            "yazi": "Bitir"
          }
        ],
        "oklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "k"
          ],
          [
            "k",
            "h",
            "evet"
          ],
          [
            "k",
            "e",
            "hayır"
          ],
          [
            "h",
            "k"
          ],
          [
            "e",
            "s"
          ]
        ],
        "dogruOklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "k"
          ],
          [
            "k",
            "e",
            "evet"
          ],
          [
            "k",
            "h",
            "hayır"
          ],
          [
            "h",
            "k"
          ],
          [
            "e",
            "s"
          ]
        ]
      }
    },
    {
      "tur": "kart",
      "no": 6,
      "rol": "meydan",
      "ad": "Şemayı çalıştır",
      "yonerge": "Şemayı iki kez çalıştır. Robi her kutuda duruyor; bir sonraki kutuyu sen seç.",
      "ipucu": "Elmasa gelince senaryoya bak: köprü şimdi sağlam mı?",
      "veri": {
        "tur": "akis",
        "kip": "calistir",
        "dugumler": [
          {
            "kimlik": "b",
            "tur": "uc",
            "yazi": "Başla"
          },
          {
            "kimlik": "a1",
            "tur": "is",
            "yazi": "Köprüye yürü"
          },
          {
            "kimlik": "k",
            "tur": "karar",
            "yazi": "Köprü sağlam mı?"
          },
          {
            "kimlik": "e",
            "tur": "is",
            "yazi": "Köprüyü geç"
          },
          {
            "kimlik": "h",
            "tur": "is",
            "yazi": "Biraz bekle"
          },
          {
            "kimlik": "s",
            "tur": "uc",
            "yazi": "Bitir"
          }
        ],
        "oklar": [
          [
            "b",
            "a1"
          ],
          [
            "a1",
            "k"
          ],
          [
            "k",
            "e",
            "evet"
          ],
          [
            "k",
            "h",
            "hayır"
          ],
          [
            "h",
            "k"
          ],
          [
            "e",
            "s"
          ]
        ],
        "senaryolar": [
          {
            "ad": "Güneşli gün: köprü sağlam",
            "cevaplar": [
              "evet"
            ],
            "yol": [
              "b",
              "a1",
              "k",
              "e",
              "s"
            ]
          },
          {
            "ad": "Yağmurlu gün: köprü önce kaygan, sonra kuruyor",
            "cevaplar": [
              "hayır",
              "hayır",
              "evet"
            ],
            "yol": [
              "b",
              "a1",
              "k",
              "h",
              "k",
              "h",
              "k",
              "e",
              "s"
            ]
          }
        ]
      }
    }
  ]
};
