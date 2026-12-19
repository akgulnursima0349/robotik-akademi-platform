/* Ders 2.5 · Değirmene giden yol */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_5: DuzeyBirDersi = {
  "kimlik": "d1-2-5",
  "no": "2.5",
  "ad": "Değirmene giden yol",
  "hedef": "“Eğer ... ise” bloğuyla duruma göre farklı komut çalıştırmak; aynı programın farklı yollarda çalıştığını görmek.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Dün gece sel taşları yola savurdu, taşlar her sabah başka yerde.",
    "Ezbere yürüyemem. Önüme bakıp karar vermeyi öğretir misin?"
  ],
  "kavram": [
    "**Eğer** bloğu bir soru sorar: “Önün kapalı mı?” Cevap evetse içindeki bloklar çalışır, hayırsa atlanır.",
    "Robi’nin önünü, sağını ve solunu gören algılayıcıları var. Eğer bloğunu bir tekrarın içine koyarsan Robi her adımda yeniden bakar ve yol değişse de doğru gider."
  ],
  "biliyor": "Robot süpürgeler odayı ezberlemez; önüne bir şey çıkınca dönmeyi bir “eğer” kuralıyla yapar.",
  "etkinlik": [
    "**Eğer kartları (10 dk).** Öğretmen kural kartlarını tahtaya asar: “Eğer kırmızı kart kalkarsa otur”, “Eğer mavi kart kalkarsa el çırp”.",
    "Öğretmen rastgele kart kaldırır; sınıf kurala göre hareket eder. Hiçbir kural uymuyorsa kimse kıpırdamaz.",
    "Son turda öğrenciler kendi kuralını yazar ve sınıfa okur. Tartışma: kartlar her seferinde başka sırada geldiği hâlde kurallar neden hep işe yaradı?"
  ],
  "ogretmen": [
    "Bu dersin sahneleri birden çok haritayla sınanır: program her haritada çalışmazsa sahne geçilmez. Öğrenci “bir yolda oldu” derse öbür yolu açtırın.",
    "“Önü kapalıysa” ve “önü açıksa” en çok karıştırılan çift (5. sahne). Eğer bloğunun soru olduğunu, yüksek sesle okuyarak vurgulayın.",
    "9. sahnedeki köprü belli bir süre sonra açılır. “Bekle” bloğu bir an bekler; Robi köprü açılana kadar döngüyle bekler."
  ],
  "gorseller": [
    "nehir-kiyisi-zemin",
    "tas",
    "kopru",
    "degirmen",
    "blok-eger",
    "blok-kadar",
    "blok-bekle"
  ],
  "kod": {
    "eylem": "eylem",
    "fonk": {},
    "soru": "Koddaki if satırları ne zaman çalışır?",
    "secenekler": [
      "Parantezdeki soru doğruysa",
      "Her zaman",
      "Robi değirmene varınca"
    ],
    "dogru": 0,
    "aciklama": "if, eğer bloğunun yazı hâlidir; içindekiler yalnız koşul doğruysa çalışır."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Taş var!",
      "yonerge": "Robi her adımda önüne bakıyor: önü kapalıysa sağa dönüyor, sonra yürüyor. İzle.",
      "haritalar": [
        [
          "#######",
          "#R   O#",
          "#### ##",
          "#### ##",
          "####H##",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "6(?k(r)i)",
      "enAz": 4,
      "yeniBlok": [
        "eger"
      ]
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Ne yapmalı?",
      "yonerge": "Eğer bloğu var ama içi boş. Önü kapalıysa Robi ne yapmalı?",
      "ipucu": "Taşı geçmek için yol nereye dönüyor?",
      "haritalar": [
        [
          "######",
          "#R  O#",
          "### ##",
          "### ##",
          "### ##",
          "###H##",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "6(?k(r)i)",
      "enAz": 4,
      "baslangic": "6(?k())"
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Yürümeyi unutma",
      "yonerge": "Robi bakıyor, dönüyor ama hiç yürümüyor. Eksik bloğu ekle.",
      "ipucu": "Eğer bloğunun dışında da bir iş var.",
      "haritalar": [
        [
          "########",
          "#R    O#",
          "##### ##",
          "#####H##",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "6(?k(r)i)",
      "enAz": 4,
      "baslangic": "6(?k(r))"
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "İki yol, bir program",
      "yonerge": "Bu sahnede iki yol var. Programın ikisinde de çalışmalı.",
      "ipucu": "Ezbere değil, önüne bakarak yürü.",
      "haritalar": [
        [
          "#######",
          "#R   O#",
          "#### ##",
          "#### ##",
          "####H##",
          "#######"
        ],
        [
          "####",
          "#RO#",
          "# ##",
          "# ##",
          "# ##",
          "# ##",
          "# ##",
          "#H##",
          "####"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "6(?k(r)i)",
      "enAz": 4
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Ters soru",
      "yonerge": "Robi ilk adımda duvara dönüyor. Eğer bloğundaki soru yanlış.",
      "ipucu": "Robi ne zaman dönmeli: önü açıkken mi, kapalıyken mi?",
      "haritalar": [
        [
          "#######",
          "#R   O#",
          "#### ##",
          "#### ##",
          "####H##",
          "#######"
        ],
        [
          "####",
          "#RO#",
          "# ##",
          "# ##",
          "# ##",
          "# ##",
          "# ##",
          "#H##",
          "####"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "6(?k(r)i)",
      "enAz": 4,
      "baslangic": "6(?a(r)i)"
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Değirmene kadar",
      "yonerge": "Yollar farklı uzunlukta. Yeni blok: “değirmene varana kadar tekrarla”.",
      "ipucu": "Kaç adım olduğunu saymana gerek yok.",
      "haritalar": [
        [
          "######",
          "#R  O#",
          "### ##",
          "#H  ##",
          "###O##",
          "######"
        ],
        [
          "########",
          "#R    O#",
          "##### ##",
          "##### ##",
          "###H  ##",
          "#####O##",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(r)i)",
      "enAz": 4,
      "yeniBlok": [
        "kadar"
      ]
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Sola kıvrılan yollar",
      "yonerge": "Bu yollar hep sola kıvrılıyor.",
      "ipucu": "Hangi dönüşü kullanacaksın?",
      "haritalar": [
        [
          "######",
          "###H##",
          "### ##",
          "### ##",
          "#R  O#",
          "######"
        ],
        [
          "#######",
          "#######",
          "####O##",
          "##H  ##",
          "#### ##",
          "#R   O#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(l)i)",
      "enAz": 4
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Sağ mı sol mu?",
      "yonerge": "Yol bazen sağa bazen sola dönüyor. Robi hangi yanın açık olduğuna baksın.",
      "ipucu": "Önü kapalıysa: sağı açıksa sağa, solu açıksa sola.",
      "haritalar": [
        [
          "#######",
          "#R  O##",
          "### ###",
          "###  H#",
          "###O###",
          "#######"
        ],
        [
          "########",
          "#####H##",
          "###O# ##",
          "###   O#",
          "### ####",
          "#R  O###",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(?s(r)?l(l))i)",
      "enAz": 7
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Köprü kapalı",
      "yonerge": "Köprü kapalıyken geçilmez. Kapalıysa beklesin, açılınca geçsin.",
      "ipucu": "Robi yalnız önü açıkken yürümeli.",
      "haritalar": [
        [
          "#######",
          "###W###",
          "#R K H#",
          "###W###",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar",
        "bekle"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(b)?a(i))",
      "enAz": 5,
      "kopruAcilma": 5,
      "yeniBlok": [
        "bekle"
      ]
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Karışan yanlar",
      "yonerge": "Robi ilk köşede yanlış yana dönüyor. İki dönüş yer değiştirmiş.",
      "ipucu": "Sağı açıksa hangi yana dönmeli?",
      "haritalar": [
        [
          "#######",
          "#R  O##",
          "### ###",
          "###  H#",
          "###O###",
          "#######"
        ],
        [
          "########",
          "#####H##",
          "###O# ##",
          "###   O#",
          "### ####",
          "#R  O###",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(?s(r)?l(l))i)",
      "enAz": 7,
      "baslangic": "*(?k(?s(l)?l(r))i)"
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Her yolda",
      "yonerge": "Üç yol var, birinde köprü. Hepsinde çalışan programı en fazla 9 blokla yazabilir misin?",
      "ipucu": "8. ve 9. sahnedeki fikirleri birleştir.",
      "haritalar": [
        [
          "#######",
          "#R  O##",
          "### ###",
          "###  H#",
          "###O###",
          "#######"
        ],
        [
          "########",
          "#####H##",
          "###O# ##",
          "###   O#",
          "### ####",
          "#R  O###",
          "########"
        ],
        [
          "#######",
          "#R  O##",
          "### ###",
          "WWWKWWW",
          "### ###",
          "###H###",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "eger",
        "kadar",
        "bekle"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "*(?k(?s(r)?l(l)b)?a(i))",
      "enAz": 9,
      "kopruAcilma": 6
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Eğer bloğu “if”, varana kadar tekrarla “while” oldu.",
      "kaynak": 11
    }
  ]
};
