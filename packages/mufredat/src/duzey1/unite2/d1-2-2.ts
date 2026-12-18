/* Ders 2.2 · Sola-sağa dön */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_2: DuzeyBirDersi = {
  "kimlik": "d1-2-2",
  "no": "2.2",
  "ad": "Sola-sağa dön",
  "hedef": "Robi’nin baktığı yöne göre sağı ve solu bulmak, dönüşleri programın sırasına katmak.",
  "mebKod": "RK1.2.1, BTY.5.6.3",
  "hikaye": [
    "Kovayı doldurdum ama değirmenle çeşme arasında ağaçlar var.",
    "Dosdoğru gidemem; nerede döneceğimi bana sen söyle."
  ],
  "kavram": [
    "“Sağa dön” ve “sola dön” blokları Robi’yi bulunduğu karede çevirir, onu bir kare ileri götürmez.",
    "Sağ ve sol, Robi’nin baktığı yöne göredir, ekranınkine göre değil. Robi sana doğru bakıyorsa onun sağı senin solundur."
  ],
  "biliyor": "Fabrika depolarındaki taşıyıcı robotlar da yönü kendine göre hesaplar; yerdeki çizgileri ve işaretleri okuyarak döner.",
  "etkinlik": [
    "**Arkası dönük arkadaş (10 dk).** Öğrenciler ikişer olur; biri sırtı tahtaya, öbürü karşısına geçer.",
    "Karşıdaki öğrenci “sağına dön, iki adım at” gibi komutlarla arkadaşını sınıftaki bir sıraya götürür.",
    "Kural: komut, komutu verenin değil yürüyenin sağına göre verilir. Her yanlış dönüşte rol değişir."
  ],
  "ogretmen": [
    "Öğrencilerin çoğu ekranın sağına göre düşünür. 4. sahnede Robi aşağı bakarken sorulan soru bunu yakalar; yanlış cevapta “Robi’nin yerine geç, kolunu kaldır” deyin.",
    "Dönüş bloğu Robi’yi ilerletmez. “Döndü ama yürümedi” şaşkınlığı normaldir, 2. sahnede kendiliğinden ortaya çıkar."
  ],
  "gorseller": [
    "agac",
    "kardan-adam",
    "karli-mahalle-zemin",
    "degirmen-kucuk",
    "blok-donus",
    "robi-4-yon"
  ],
  "kod": {
    "eylem": "eylem",
    "fonk": {},
    "soru": "Kodda sagaDon() kaç kez geçiyor?",
    "secenekler": [
      "1",
      "2",
      "3"
    ],
    "dogru": 1,
    "aciklama": "Her “sağa dön” bloğu kodda bir sagaDon(); satırıdır."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "İlk dönüş",
      "yonerge": "Yol köşede aşağı iniyor. Robi köşede sağa dönüyor, izle.",
      "haritalar": [
        [
          "######",
          "#R   #",
          "#### #",
          "####H#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I3rI2",
      "enAz": 3
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Sola kıvrılan yol",
      "yonerge": "Bu yol yukarı kıvrılıyor. Eksik dönüş bloğunu ekle.",
      "ipucu": "Robi sağa bakıyor; yukarısı onun solu.",
      "haritalar": [
        [
          "#####",
          "###H#",
          "### #",
          "#R  #",
          "#####"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I2lI2",
      "enAz": 3,
      "baslangic": "I2I2"
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Dönünce yürü",
      "yonerge": "Robi döndü ama yürümedi. Eksik bloğu ekle.",
      "ipucu": "Dönmek bir kare gitmek değildir.",
      "haritalar": [
        [
          "####",
          "#R #",
          "## #",
          "## #",
          "##H#",
          "####"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "irI3",
      "enAz": 3,
      "baslangic": "ir"
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Robi’nin sağı",
      "yonerge": "Robi aşağı bakıyor, değirmen onun hangi yanında? Önce soruyu cevapla, sonra programı yaz.",
      "ipucu": "Robi’nin yerinde olsan sağ kolun hangi yanı gösterirdi?",
      "haritalar": [
        [
          "######",
          "#H  R#",
          "######"
        ]
      ],
      "yon": 2,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "rI3",
      "enAz": 2,
      "onSoru": {
        "soru": "Robi aşağı bakıyor. Onun sağı ekranda hangi yanda?",
        "secenekler": [
          "Ekranın sol yanında",
          "Ekranın sağ yanında"
        ],
        "dogru": 0,
        "aciklama": "Robi sana doğru bakıyor; onun sağı senin solun."
      }
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Ters dönüş",
      "yonerge": "Bu programda bir dönüş ters. Çalıştır, hangisi olduğunu bul.",
      "ipucu": "Her dönüşten sonra Robi’nin yüzü nereye bakıyor, parmağınla takip et.",
      "haritalar": [
        [
          "#######",
          "#R  ###",
          "### ###",
          "###  H#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I2rI2lI2",
      "enAz": 5,
      "baslangic": "I2lI2lI2"
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "İki ağaç arası",
      "yonerge": "Değirmene giden yol iki ağacın arasından geçiyor. Programı sen kur.",
      "ipucu": "Yolu parçalara böl: düz git, dön, düz git.",
      "haritalar": [
        [
          "#######",
          "#R  ###",
          "### ###",
          "### ###",
          "###  H#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I2rI3lI2",
      "enAz": 5
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Yukarı kıvrım",
      "yonerge": "Bu kez yol önce yukarı, sonra tekrar sağa gidiyor.",
      "ipucu": "Yukarısı Robi’nin solu, sonra eski yönüne dönmesi gerek.",
      "haritalar": [
        [
          "#########",
          "####   H#",
          "#### ####",
          "#R   ####",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I3lI2rI3",
      "enAz": 5
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Ağacın çevresi",
      "yonerge": "Robi yukarı bakıyor. Ağacın çevresinden dolaşıp değirmene var.",
      "ipucu": "İki kez aynı yöne dönmen gerekecek.",
      "haritalar": [
        [
          "#####",
          "#   #",
          "# # #",
          "#R#H#",
          "#####"
        ]
      ],
      "yon": 0,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I2rI2rI2",
      "enAz": 5
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Kardan adam",
      "yonerge": "Karlı mahallede yolun ortasında bir kardan adam var. Onu yıkmadan çevresinden dolaş.",
      "ipucu": "Üstünden ya da altından geçebilirsin.",
      "haritalar": [
        [
          "#######",
          "##   ##",
          "#R O H#",
          "##   ##",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "ilirI2rili",
      "enAz": 9,
      "not": "Engel `O` karlı mahallede kardan adam olarak çizilir."
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Eksik dönüş",
      "yonerge": "Bu program bir ağaca çarpıyor. Eksik bloğu bul ve ekle.",
      "ipucu": "Çarptığı yerden önce ne yapması gerekiyordu?",
      "haritalar": [
        [
          "########",
          "####  H#",
          "#### ###",
          "#R   ###",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I3lI2rI2",
      "enAz": 5,
      "baslangic": "I3I2rI2"
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Sekiz blok",
      "yonerge": "Dolambaçlı yoldan değirmene ulaş. En fazla 8 blokla yapabilir misin?",
      "ipucu": "Robi yukarı bakıyor; önce doğru yöne dön.",
      "haritalar": [
        [
          "######",
          "#H####",
          "# ####",
          "#    #",
          "#### #",
          "##R  #",
          "######"
        ]
      ],
      "yon": 0,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "rI2lI2lI3rI2",
      "enAz": 8
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Her blok bir satır oldu.",
      "kaynak": 11
    }
  ]
};
