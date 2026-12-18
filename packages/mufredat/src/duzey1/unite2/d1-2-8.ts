/* Ders 2.8 · Kendi bloğunu yap */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_8: DuzeyBirDersi = {
  "kimlik": "d1-2-8",
  "no": "2.8",
  "ad": "Kendi bloğunu yap",
  "hedef": "Sık kullanılan bir blok dizisini adı olan yeni bir bloğa (fonksiyon) çevirip yeniden kullanmak; bloğa girdi vermek.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Değirmenin çatısında dört kiremit kırık.",
    "Her kiremidi onarmak aynı beş hareket. Bu beş hareketi tek bir bloğa koysak?"
  ],
  "kavram": [
    "Birkaç bloğu bir araya toplayıp ona ad verirsen **kendi bloğunu** yapmış olursun. Programda o bloğu kullandığında içindeki bütün bloklar çalışır.",
    "Kendi bloğuna bir **girdi** de ekleyebilirsin: “git ve onar (3)” gibi. Girdi, blok her kullanıldığında farklı bir sayı vermeni sağlar."
  ],
  "biliyor": "Programcılar büyük programları böyle yazar: küçük, adı olan parçalar yapar, sonra o parçaları birleştirir.",
  "etkinlik": [
    "**Tarif kartı (10 dk).** Sınıf el yıkamanın adımlarını tahtaya yazar: musluğu aç, ıslat, sabunla, ovala, durula, kapat, kurula.",
    "Bu adımlar tek bir karta yazılır ve kartın adı konur: “el yıka”.",
    "Sonra öğretmen günün programını okur: “teneffüs, el yıka, yemek, el yıka, resim, el yıka”. Kart olmasa program kaç satır olurdu?"
  ],
  "ogretmen": [
    "Kendi bloğunu tanımlamak onu çalıştırmaz; tanım bir tariftir, kullanmak ayrı bir bloktur. 3. sahnede bloğu üç kez kullanan program bir kiremidi eksik bırakır.",
    "Girdili blokta (6-8) “girdi kez tekrarla” bloğu yalnız kendi bloğunun içinde görünür.",
    "11. sahne kendi bloğu kullanmayı şart koşar; aynı işi tekrar bloklarıyla yapan program geçilmez."
  ],
  "gorseller": [
    "degirmen-catisi",
    "kiremit",
    "blok-kendi",
    "blok-girdi",
    "rozet-unite2"
  ],
  "eylemAdi": "tamir et",
  "kod": {
    "eylem": "tamirEt",
    "fonk": {
      "A": "basamakIn"
    },
    "soru": "Koddaki void basamakIn(int adim) satırı ne yapıyor?",
    "secenekler": [
      "Kendi bloğunu tanımlıyor",
      "Robi’yi hemen yürütüyor",
      "Kiremitleri sayıyor"
    ],
    "dogru": 0,
    "aciklama": "void ile başlayan bölüm, kendi bloğunun tarifidir. Program bu tarifi basamakIn(1) gibi satırlarla kullanır."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Kiremit onar bloğu",
      "yonerge": "Robi beş hareketi “kiremit onar” adlı bir blokta topladı ve dört kez kullanıyor. İzle.",
      "haritalar": [
        [
          "#######",
          "#R ####",
          "##. ###",
          "###. ##",
          "####. #",
          "#####.#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)AAAA",
      "enAz": 10,
      "fonk": {
        "A": "kiremit onar"
      },
      "yeniBlok": [
        "kendi-blok"
      ]
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Tarifte eksik var",
      "yonerge": "Robi yürüyor ama kiremitleri onarmıyor. Bloğun tarifinde ne eksik?",
      "ipucu": "Tarif, son karede ne yapmalı?",
      "haritalar": [
        [
          "#######",
          "#R ####",
          "##. ###",
          "###. ##",
          "####. #",
          "#####.#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)AAAA",
      "enAz": 10,
      "baslangic": "!A(iril)AAAA",
      "fonk": {
        "A": "kiremit onar"
      }
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Bir kiremit kaldı",
      "yonerge": "Tarif doğru ama bir kiremit kırık kaldı. Eksik bloğu ekle.",
      "ipucu": "Kiremit sayısı ile bloğu kaç kez kullandığını karşılaştır.",
      "haritalar": [
        [
          "#######",
          "#R ####",
          "##. ###",
          "###. ##",
          "####. #",
          "#####.#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)AAAA",
      "enAz": 10,
      "baslangic": "!A(irile)AAA",
      "fonk": {
        "A": "kiremit onar"
      }
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Dört yerde",
      "yonerge": "Kiremitler bu kez arada düzlükler olan bir çatıda. Kendi bloğunu dört yerde kullan.",
      "ipucu": "Her basamaktan sonra bir kare düz yürü.",
      "haritalar": [
        [
          "##########",
          "#R #######",
          "##.  #####",
          "####.  ###",
          "######.  #",
          "########.#",
          "##########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)3(Ai)A",
      "enAz": 10,
      "fonk": {
        "A": "kiremit onar"
      }
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Tarifte yanlış dönüş",
      "yonerge": "Robi ilk basamaktan sonra çatıdan çıkıyor. Tarifte bir blok yanlış.",
      "ipucu": "Bir basamak inince Robi tekrar hangi yöne bakmalı?",
      "haritalar": [
        [
          "#######",
          "#R ####",
          "##. ###",
          "###. ##",
          "####. #",
          "#####.#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)AAAA",
      "enAz": 10,
      "baslangic": "!A(irire)AAAA",
      "fonk": {
        "A": "kiremit onar"
      }
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Girdili blok",
      "yonerge": "Kiremitler sırtta farklı uzaklıklarda. Yeni: kendi bloğuna girdi ekle, “git ve onar (sayı)”.",
      "ipucu": "Bloğun içinde “girdi kez tekrarla” kullan.",
      "haritalar": [
        [
          "#############",
          "#R .  ..   .#",
          "#############"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!B(p(i)e)B2B3B1B4",
      "enAz": 8,
      "fonk": {
        "B": "git ve onar"
      },
      "yeniBlok": [
        "girdi"
      ]
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Çatı kenarı",
      "yonerge": "Kiremitler çatının dört köşesinde. Git, onar, sağa dön: bunu bir bloğa koy.",
      "ipucu": "Uzun kenar 3, kısa kenar 2 kare.",
      "haritalar": [
        [
          "######",
          "#P  .#",
          "# ## #",
          "#.  .#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!B(p(i)er)2(B3B2)",
      "enAz": 8,
      "fonk": {
        "B": "git onar dön"
      }
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Salyangoz",
      "yonerge": "Kiremitler içe doğru dönen bir yolda. Her kenar bir öncekinden bir kare kısa.",
      "ipucu": "Blok: git, onar, sola dön. Girdiler 4, 3, 2, 1.",
      "haritalar": [
        [
          "#######",
          "###. .#",
          "###.# #",
          "##### #",
          "#R   .#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!B(p(i)el)B4B3B2B1",
      "enAz": 9,
      "fonk": {
        "B": "git onar sola dön"
      }
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "İki blok birlikte",
      "yonerge": "Çatıda hem basamaklar hem düz sırt var. İki kendi bloğunu birlikte kullan.",
      "ipucu": "Basamakları “kiremit onar”, düz kısmı “git ve onar” ile yap.",
      "haritalar": [
        [
          "##########",
          "#R #######",
          "##. ######",
          "###.  . ##",
          "#######. #",
          "########.#",
          "##########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(irile)!B(p(i)e)AAB3AA",
      "enAz": 15,
      "fonk": {
        "A": "kiremit onar",
        "B": "git ve onar"
      }
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Yanlış girdi",
      "yonerge": "Robi bir kiremidi kaçırıyor. Bloklardan birinin girdisi yanlış.",
      "ipucu": "Kiremitler arasındaki kareleri say.",
      "haritalar": [
        [
          "#############",
          "#R .  ..   .#",
          "#############"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!B(p(i)e)B2B3B1B4",
      "enAz": 8,
      "baslangic": "!B(p(i)e)B2B2B1B4",
      "fonk": {
        "B": "git ve onar"
      }
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Bütün çatı",
      "yonerge": "Çatının basamakları gittikçe genişliyor. Kendi bloğunla en fazla 12 blokta bitirebilir misin?",
      "ipucu": "Bir basamak: biraz düz yürü, sonra in ve onar. Düz kısmın uzunluğu girdi olsun.",
      "haritalar": [
        [
          "#################",
          "#R  #############",
          "###.   ##########",
          "######.    ######",
          "##########.     #",
          "###############.#",
          "#################"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "kendi-blok",
        "girdi"
      ],
      "hedef": {
        "topla": true,
        "kendiBlok": true
      },
      "toplama": "eylem",
      "cozum": "!A(p(i)irile)A1A2A3A4",
      "enAz": 12,
      "fonk": {
        "A": "basamak in"
      }
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Kendi bloğun “void” ile başlayan bir bölüm oldu.",
      "kaynak": 11
    }
  ]
};
