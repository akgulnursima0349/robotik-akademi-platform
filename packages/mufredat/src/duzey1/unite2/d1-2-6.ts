/* Ders 2.6 · Sayaç */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_6: DuzeyBirDersi = {
  "kimlik": "d1-2-6",
  "no": "2.6",
  "ad": "Sayaç",
  "hedef": "Bir değişkende sayı tutmak, her işte bir artırmak ve sayıya göre durmak.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Değirmenci Dede bugün kaç çuval un çıktığını yine unuttu.",
    "Ben sayarım! Her çuvalı alınca kutudaki sayıyı bir artıracağım."
  ],
  "kavram": [
    "**Değişken**, adı olan bir kutudur; içinde bir sayı saklar. “un” kutusu kaç çuval aldığımızı tutar.",
    "Kutuya bir sayı koyabilir (“un’u 0 yap”) ya da sayıyı artırabilirsin (“un’u 1 artır”). İşe başlamadan önce kutuyu sıfırlamayı unutma: içinde dünden kalan bir sayı olabilir."
  ],
  "biliyor": "Oyunlardaki puan, can ve süre de birer değişkendir; oyun her saniye onları günceller.",
  "etkinlik": [
    "**Fasulye kutusu (10 dk).** Masada bir kutu ve bir avuç fasulye, tahtada “kutudaki fasulye: 0” yazısı.",
    "Bir öğrenci kutuya fasulye attıkça başka bir öğrenci tahtadaki sayıyı siler ve bir fazlasını yazar.",
    "Sonra öğretmen kutuyu boşaltmadan yeni oyunu başlatır: sayı 0’dan mı başlamalı? Sınıf “önce sıfırla” kuralını kendisi bulur."
  ],
  "ogretmen": [
    "Değişkeni sıfırlamamak en sık hata. 4. sahnede kutu dünden kalma 7 ile açılır; sıfırlamayan programın sonucu yanlış çıkar.",
    "6. sahneden itibaren “... iken tekrarla” bloğu gelir ve sahne bu bloğu ister. Öğrenci “5 kez tekrarla” yazarsa da Robi doğru durur ama sahne geçilmez; nedenini sorun: çuval sayısı bilinmeseydi ne olurdu?"
  ],
  "gorseller": [
    "degirmen-ici",
    "cuval-un",
    "cuval-bulgur",
    "degisken-kutusu",
    "blok-degisken"
  ],
  "eylemAdi": "çuval al",
  "kod": {
    "eylem": "cuvalAl",
    "fonk": {},
    "soru": "Kodda un = un + 1 satırı ne yapıyor?",
    "secenekler": [
      "un kutusundaki sayıyı bir artırıyor",
      "Bir çuval daha alıyor",
      "un’u 1 yapıyor"
    ],
    "dogru": 0,
    "aciklama": "“un’u 1 artır” bloğunun yazı hâlidir: kutudaki sayıya 1 eklenir."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Robi sayıyor",
      "yonerge": "Robi her çuvalı alınca kutudaki sayıyı bir artırıyor. Köşedeki kutuyu izle.",
      "haritalar": [
        [
          "######",
          "#R...#",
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
        "degisken-ata",
        "degisken-artir"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 3
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0]3(ie[un+1])",
      "enAz": 5,
      "degiskenler": [
        "un"
      ],
      "yeniBlok": [
        "degisken-ata",
        "degisken-artir"
      ]
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Sayı artmıyor",
      "yonerge": "Robi çuvalları alıyor ama kutu hep 0. Eksik bloğu ekle.",
      "ipucu": "Çuvalı aldıktan hemen sonra ne olmalı?",
      "haritalar": [
        [
          "#######",
          "#R....#",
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
        "degisken-ata",
        "degisken-artir"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 4
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0]4(ie[un+1])",
      "enAz": 5,
      "baslangic": "[un=0]4(ie)",
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Sayılan çuval nerede?",
      "yonerge": "Kutu 5 diyor ama çuvallar yerinde duruyor. Eksiği bul.",
      "ipucu": "Robi saymayı unutmamış, başka bir şeyi unutmuş.",
      "haritalar": [
        [
          "########",
          "#R.....#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "degisken-ata",
        "degisken-artir"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 5
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0]5(ie[un+1])",
      "enAz": 5,
      "baslangic": "[un=0]5(i[un+1])",
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Dünden kalan",
      "yonerge": "Kutuda dünden kalan 7 yazıyor. Çuvalları al ve doğru say.",
      "ipucu": "Saymaya başlamadan kutuyu ne yapmalısın?",
      "haritalar": [
        [
          "###########",
          "#R . . . .#",
          "###########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "degisken-ata",
        "degisken-artir"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 4
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0]4(iie[un+1])",
      "enAz": 6,
      "degiskenler": [
        "un"
      ],
      "baslangicDegerleri": {
        "un": 7
      }
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Bir fazla",
      "yonerge": "Beş çuval var ama kutu 6 diyor. Hatayı bul.",
      "ipucu": "Kutu kaçtan başlıyor?",
      "haritalar": [
        [
          "########",
          "#R.....#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "degisken-ata",
        "degisken-artir"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 5
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0]5(ie[un+1])",
      "enAz": 5,
      "baslangic": "[un=1]5(ie[un+1])",
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Beşte dur",
      "yonerge": "Dede yalnız 5 çuval istiyor. Yeni blok: “un 5’ten küçük olduğu sürece tekrarla”.",
      "ipucu": "Robi her turda önce kutuya bakar.",
      "haritalar": [
        [
          "###########",
          "#R........#",
          "###########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "degisken-ata",
        "degisken-artir",
        "iken"
      ],
      "hedef": {
        "eylemSayisi": 5,
        "degiskenler": {
          "un": 5
        },
        "gerekenBloklar": [
          "iken"
        ]
      },
      "toplama": "eylem",
      "cozum": "[un=0]~[un<5](ie[un+1])",
      "enAz": 5,
      "degiskenler": [
        "un"
      ],
      "yeniBlok": [
        "iken"
      ]
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Seyrek çuvallar",
      "yonerge": "Çuvallar birer kare arayla. Dört tanesi yeter.",
      "ipucu": "Tekrarın içinde kaç kez ileri gitmen gerekiyor?",
      "haritalar": [
        [
          "#################",
          "#R . . . . . . .#",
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
        "degisken-ata",
        "degisken-artir",
        "iken"
      ],
      "hedef": {
        "eylemSayisi": 4,
        "degiskenler": {
          "un": 4
        },
        "gerekenBloklar": [
          "iken"
        ]
      },
      "toplama": "eylem",
      "cozum": "[un=0]~[un<4](iie[un+1])",
      "enAz": 6,
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Köşeli depo",
      "yonerge": "Depo köşeden dönüyor. Altı çuval al ve dur.",
      "ipucu": "2.5’teki eğer bloğu burada da işe yarar.",
      "haritalar": [
        [
          "######",
          "#R...#",
          "####.#",
          "####.#",
          "####.#",
          "####.#",
          "####.#",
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
        "degisken-ata",
        "degisken-artir",
        "iken",
        "eger"
      ],
      "hedef": {
        "eylemSayisi": 6,
        "degiskenler": {
          "un": 6
        },
        "gerekenBloklar": [
          "iken"
        ]
      },
      "toplama": "eylem",
      "cozum": "[un=0]~[un<6](?k(r)ie[un+1])",
      "enAz": 7,
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "İki sayaç",
      "yonerge": "Üst sırada un, alt sırada bulgur var. İkisini ayrı kutularda say.",
      "ipucu": "İki kutuyu da sıfırla; her sırada kendi kutusunu artır.",
      "haritalar": [
        [
          "#######",
          "##R...#",
          "#BBBB #",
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
        "degisken-ata",
        "degisken-artir",
        "iken"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 3,
          "bulgur": 4
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0][bulgur=0]3(ie[un+1])rir4(ie[bulgur+1])",
      "enAz": 13,
      "degiskenler": [
        "un",
        "bulgur"
      ]
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Yanlış kutu",
      "yonerge": "Bulgur kutusu 0, un kutusu 7 diyor. Bir blok yanlış kutuyu artırıyor.",
      "ipucu": "Alt sıradaki çuvallar hangi kutuya sayılmalı?",
      "haritalar": [
        [
          "#######",
          "##R...#",
          "#BBBB #",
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
        "degisken-ata",
        "degisken-artir",
        "iken"
      ],
      "hedef": {
        "topla": true,
        "degiskenler": {
          "un": 3,
          "bulgur": 4
        }
      },
      "toplama": "eylem",
      "cozum": "[un=0][bulgur=0]3(ie[un+1])rir4(ie[bulgur+1])",
      "enAz": 13,
      "baslangic": "[un=0][bulgur=0]3(ie[un+1])rir4(ie[un+1])",
      "degiskenler": [
        "un",
        "bulgur"
      ]
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Tam on çuval",
      "yonerge": "Depoda 14 çuval var; Dede tam 10 istiyor, fazlası yok. En fazla 7 blokla yapabilir misin?",
      "ipucu": "Köşede dönmeyi ve 10’da durmayı aynı döngüde düşün.",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#######.#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eylem",
        "degisken-ata",
        "degisken-artir",
        "iken",
        "eger"
      ],
      "hedef": {
        "eylemSayisi": 10,
        "degiskenler": {
          "un": 10
        },
        "gerekenBloklar": [
          "iken"
        ]
      },
      "toplama": "eylem",
      "cozum": "[un=0]~[un<10](?k(r)ie[un+1])",
      "enAz": 7,
      "degiskenler": [
        "un"
      ]
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Değişken “int un = 0;” diye kuruluyor.",
      "kaynak": 11
    }
  ]
};
