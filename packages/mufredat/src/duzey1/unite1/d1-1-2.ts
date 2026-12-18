/* Ders 1.2 · Robotlar ve biz: güvenlik ve etik */
import type { DuzeyBirDersi } from "../tipler";

export const D1_1_2: DuzeyBirDersi = {
  "kimlik": "d1-1-2",
  "no": "1.2",
  "ad": "Robotlar ve biz: güvenlik ve etik",
  "hedef": "Robot ve devre ile çalışırken güvenlik kurallarını uygulamak; bir robotun neyi yapması doğru, neyi yanlış ayırt etmek.",
  "mebKod": "RK1.1.2",
  "hikaye": [
    "Köyün ilaçlama robotu tarlayı ilaçlıyor ama arı kovanlarının çok yakınından geçiyor.",
    "Robot her şeyi yapabilir mi? Yapmalı mı? Bunu kim karar vermeli?"
  ],
  "kavram": [
    "Robotlar ve devreler elektrikle, sıcak parçalarla ve dönen motorlarla çalışır. **Güvenlik kuralları** bizi ve çevremizdekileri korur.",
    "Bir robotun bir şeyi yapabilmesi, onu yapması gerektiği anlamına gelmez. İnsanlara, hayvanlara ya da doğaya zarar verebilecek kararları **insanlar** verir; robotu da buna göre programlarız."
  ],
  "biliyor": "Bazı tarım robotları arıları ve kuşları algıladığında ilaçlamayı kendiliğinden durduracak şekilde programlanır.",
  "etkinlik": [
    "**Atölye kurallarımız (10 dk).** Sınıf 3-4 kişilik gruplara ayrılır; her grup ilaçlama robotu olayını tartışır: kim haklı, ne yapılmalıydı?",
    "Gruplar atölye için birer güvenlik kuralı önerir. Kurallar tahtada toplanır, en önemli 5 tanesi oylanır.",
    "Seçilen kurallar “Atölye kurallarımız” posterine yazılır ve atölye duvarına asılır. Ekrandaki 6. sahnede öğrencinin seçtiği kurallar da bu postere eklenebilir."
  ],
  "ogretmen": [
    "Etik soruların (4. sahne) tek doğru cevabı olduğu izlenimini vermeyin; sahne, kararın insanda kalması gereken durumları ayırmayı ister. Gerekçeyi konuşmak, doğru cevaptan önemli.",
    "5. sahnedeki atölye resmindeki tehlikeler, ünite 3’te gerçek devre kurarken uyulacak kurallarla aynıdır; ünite 3’ün ilk dersinde bu resme geri dönülür."
  ],
  "gorseller": [
    "ilaclama-robotu",
    "atolye-sahnesi",
    "kart-durum",
    "ari-kovan"
  ],
  "sahneler": [
    {
      "tur": "kart",
      "no": 1,
      "rol": "gosteri",
      "ad": "İlaçlama robotu",
      "yonerge": "Olayı izle. Sonunda bir soru var: robot ne yapmalıydı?",
      "veri": {
        "tur": "sec",
        "onGosteri": [
          "Robot tarlayı sıra sıra ilaçlıyor.",
          "Arı kovanlarının yanına geliyor ve hiç durmadan devam ediyor.",
          "Arılar havalanıyor."
        ],
        "sorular": [
          {
            "soru": "Robot ne yapmalıydı?",
            "secenekler": [
              {
                "yazi": "Arıları algılayınca ilaçlamayı durdurmalıydı"
              },
              {
                "yazi": "Hızlanıp işi bir an önce bitirmeliydi"
              },
              {
                "yazi": "Hiçbir şey; o yalnızca bir makine"
              }
            ],
            "dogru": 0,
            "aciklama": "Robotu programlayan insanlar, arıları korumayı da programa yazmalıydı."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 2,
      "rol": "rehberli",
      "ad": "Güvenli mi?",
      "yonerge": "Her durumu doğru kutuya sürükle.",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "guvenli",
            "ad": "Güvenli",
            "simge": "tik-rozeti"
          },
          {
            "kimlik": "degil",
            "ad": "Güvenli değil",
            "simge": "uyari-rozeti"
          }
        ],
        "kartlar": [
          {
            "ad": "Islak elle prize dokunmak",
            "simge": "kart-durum-priz",
            "kutu": "degil",
            "neden": "Su elektriği iletir; çarpılabilirsin."
          },
          {
            "ad": "Pil kutusunun kapağını kapalı tutmak",
            "simge": "kart-durum-pil",
            "kutu": "guvenli",
            "neden": "Piller yerinden çıkmaz, kısa devre olmaz."
          },
          {
            "ad": "Fişi kablosundan çekerek çıkarmak",
            "simge": "kart-durum-kablo",
            "kutu": "degil",
            "neden": "Kablo içten kopabilir; fişi başından tutarak çıkar."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 3,
      "rol": "rehberli",
      "ad": "Atölyede",
      "yonerge": "Altı durum daha var. Hepsini doğru kutuya yerleştir.",
      "veri": {
        "tur": "ayir",
        "kutular": [
          {
            "kimlik": "guvenli",
            "ad": "Güvenli",
            "simge": "tik-rozeti"
          },
          {
            "kimlik": "degil",
            "ad": "Güvenli değil",
            "simge": "uyari-rozeti"
          }
        ],
        "kartlar": [
          {
            "ad": "Sıcak lehim ucuna dokunmak",
            "simge": "kart-durum-lehim",
            "kutu": "degil",
            "neden": "Lehim ucu çok sıcaktır, eli yakar."
          },
          {
            "ad": "Dönen tekerleğe parmak sokmak",
            "simge": "kart-durum-teker",
            "kutu": "degil",
            "neden": "Motor parmağı sıkıştırabilir; önce robotu kapat."
          },
          {
            "ad": "Yeni bir aleti kullanmadan önce öğretmene sormak",
            "simge": "kart-durum-sor",
            "kutu": "guvenli",
            "neden": "Bilmediğin aleti öğrenerek kullanırsın."
          },
          {
            "ad": "Pili takarken artı ve eksi işaretine bakmak",
            "simge": "kart-durum-kutup",
            "kutu": "guvenli",
            "neden": "Ters takılan pil devreyi ısıtabilir."
          },
          {
            "ad": "İş bitince fişi çekmek",
            "simge": "kart-durum-fis",
            "kutu": "guvenli",
            "neden": "Açık unutulan cihaz ısınabilir."
          },
          {
            "ad": "Islak elle prize dokunmak",
            "simge": "kart-durum-priz",
            "kutu": "degil",
            "neden": "Su elektriği iletir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 4,
      "rol": "serbest",
      "ad": "Kim karar vermeli?",
      "yonerge": "Her durum için karar robotun mu olmalı, insanın mı?",
      "veri": {
        "tur": "sec",
        "sorular": [
          {
            "soru": "Robot süpürge önündeki halıya çıksın mı?",
            "secenekler": [
              {
                "yazi": "Robot karar verebilir"
              },
              {
                "yazi": "İnsan karar vermeli"
              }
            ],
            "dogru": 0,
            "aciklama": "Kimseye zarar vermeyen küçük bir iş; robot algılayıcısıyla karar verebilir."
          },
          {
            "soru": "İlaçlama robotu arı kovanının yanında ilaçlasın mı?",
            "secenekler": [
              {
                "yazi": "Robot karar verebilir"
              },
              {
                "yazi": "İnsan karar vermeli"
              }
            ],
            "dogru": 1,
            "aciklama": "Doğaya zarar verebilecek bir karar; kuralı insan koyar."
          },
          {
            "soru": "Bir hastaya hangi ilaç verilsin?",
            "secenekler": [
              {
                "yazi": "Robot karar verebilir"
              },
              {
                "yazi": "İnsan karar vermeli"
              }
            ],
            "dogru": 1,
            "aciklama": "İnsan sağlığıyla ilgili kararı doktor verir; robot yalnız yardım eder."
          },
          {
            "soru": "Fabrikadaki robot kol bir sonraki vidayı ne zaman taksın?",
            "secenekler": [
              {
                "yazi": "Robot karar verebilir"
              },
              {
                "yazi": "İnsan karar vermeli"
              }
            ],
            "dogru": 0,
            "aciklama": "İnsanların belirlediği bir işin adımı; robot zamanlamayı kendi yapabilir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 5,
      "rol": "hata",
      "ad": "Atölyede üç tehlike",
      "yonerge": "Bu atölyede üç tehlike saklı. Her birine dokun.",
      "ipucu": "Sıcak, ıslak ya da bozuk bir şey ara.",
      "veri": {
        "tur": "bul",
        "resim": "atolye-sahnesi",
        "sirasiz": true,
        "sorular": [
          {
            "parca": "lehim",
            "soru": "Açık bırakılmış lehim makinesi",
            "aciklama": "Sıcak lehim makinesi kullanılmadığında kapatılıp yerine konur."
          },
          {
            "parca": "kablo",
            "soru": "Su birikintisinin yanındaki uzatma kablosu",
            "aciklama": "Su ve elektrik bir araya gelmemeli."
          },
          {
            "parca": "pil",
            "soru": "Ezilmiş, akmış pil",
            "aciklama": "Bozuk pile çıplak elle dokunulmaz; öğretmene haber verilir."
          }
        ]
      }
    },
    {
      "tur": "kart",
      "no": 6,
      "rol": "meydan",
      "ad": "Sınıf kuralı",
      "yonerge": "Atölye posteri için en doğru üç kuralı seç, sonra önem sırasına diz.",
      "ipucu": "İki kural tehlikeli; onları seçme.",
      "veri": {
        "tur": "coklu-sec",
        "secenekler": [
          "Robot çalışırken parçalarına dokunmayız",
          "Bilmediğimiz aleti öğretmene sorarız",
          "İş bitince fişi çekeriz",
          "Robotu çalışırken tamir ederiz",
          "Pil kapağını dişimizle açarız"
        ],
        "dogrular": [
          0,
          1,
          2
        ],
        "siralaSonra": true,
        "cikti": "poster"
      }
    }
  ]
};
