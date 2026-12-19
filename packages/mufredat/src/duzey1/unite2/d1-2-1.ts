/* Ders 2.1 · İleri git */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_1: DuzeyBirDersi = {
  "kimlik": "d1-2-1",
  "no": "2.1",
  "ad": "İleri git",
  "hedef": "Komutları sırayla dizip programı başlatmak; sıranın ve adım sayısının sonucu değiştirdiğini görmek.",
  "mebKod": "RK1.2.1, BTY.5.6.3",
  "hikaye": [
    "Değirmenin kuyusu kurudu, Dede’nin hamuru suya muhtaç.",
    "Çeşme yolun ucunda. Bana kaç adım atacağımı söyler misin?"
  ],
  "kavram": [
    "Robi bir şeyi kendi kendine bilmez; ona ne yapacağını bloklarla söyleriz. Blokları alt alta dizdiğimiz bu listeye **program** denir.",
    "Robi programı yukarıdan aşağı, sırayla yapar. Bir “ileri git” bloğu bir kare demektir. Aynı işi tek blokla yapmak için bloğun içindeki sayıyı değiştirebilirsin: “ileri git 5”."
  ],
  "biliyor": "Fabrikalardaki robot kollar da tıpkı Robi gibi kendilerine verilen adımları sırayla yapar; tek fark, saniyede yüzlerce adım atmalarıdır.",
  "etkinlik": [
    "**Öğretmen robot (10 dk).** Öğretmen kapıdan uzakta durur. Sınıf yalnız “bir adım ileri” komutunu kullanabilir.",
    "Önce sınıf kaç adım gerektiğini tahmin eder ve tahtaya o kadar çizgi çizilir; sonra komutlar tek tek okunur ve öğretmen harfiyen uygular.",
    "İkinci turda tahtaya “5 adım ileri” yazılır: aynı iş tek komutla. Kapıya çarpan ya da eksik kalan denemede sınıf, nerede yanlış saydığını bulur."
  ],
  "ogretmen": [
    "En sık yanılgı: öğrenci başladığı kareyi de sayar ve bir adım fazla yazar. 5. sahnedeki hata avı tam bunu ister; çözdürmeden önce “Robi’nin durduğu kare sayılır mı?” diye sorun.",
    "“İleri git 5” bloğu blok sayısını düşürür; yıldız sayısı blok sayısına bağlı olduğu için öğrenciler 11. sahnede bunu kendileri keşfetsin, önceden söylemeyin."
  ],
  "gorseller": [
    "izgara-alani",
    "cesme",
    "kova",
    "su-hucresi",
    "blok-ileri",
    "robi-yuruyor"
  ],
  "kod": {
    "eylem": "eylem",
    "fonk": {},
    "soru": "Bu kodda ileriGit’in yanındaki sayı neyi söylüyor?",
    "secenekler": [
      "Robi’nin kaç kare gideceğini",
      "Robi’nin hızını",
      "Kaç kova toplanacağını"
    ],
    "dogru": 0,
    "aciklama": "Parantez içindeki sayı, bloktaki sayı kutusunun aynısıdır: kaç kare ileri gidileceği."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "İki adım",
      "yonerge": "Robi çeşmeye iki adım uzakta. Programı izle, Robi her blokta bir kare gidiyor.",
      "haritalar": [
        [
          "#####",
          "#R H#",
          "#####"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "ii",
      "enAz": 2
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Üç adım",
      "yonerge": "Çeşme bu kez üç adım uzakta. Programa eksik bloğu ekle ve başlat.",
      "ipucu": "Bloğu en alta bırak: Robi en son onu yapar.",
      "haritalar": [
        [
          "######",
          "#R  H#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "iii",
      "enAz": 3,
      "baslangic": "ii"
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Dört adım",
      "yonerge": "Dört kare var. Bir blok eksik, onu bul ve ekle.",
      "ipucu": "Kareleri parmağınla say, Robi’nin durduğu kareyi sayma.",
      "haritalar": [
        [
          "#######",
          "#R   H#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "iiii",
      "enAz": 4,
      "baslangic": "iii"
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Sayı kutusu",
      "yonerge": "Yeni blok: “ileri git” bloğunun sayısını değiştirebilirsin. Çeşmeye tek blokla git.",
      "ipucu": "Sayı kutusuna dokun ve kaç kare olduğunu yaz.",
      "haritalar": [
        [
          "########",
          "#R    H#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I5",
      "enAz": 1,
      "yeniBlok": [
        "ileriN"
      ]
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Bir adım fazla",
      "yonerge": "Bu program Robi’yi suya düşürüyor. Çalıştır, nerede durduğuna bak ve düzelt.",
      "ipucu": "Robi’nin başladığı kare sayılmaz.",
      "haritalar": [
        [
          "#########",
          "#R   HWW#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I4",
      "enAz": 1,
      "baslangic": "I5"
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Üç kova",
      "yonerge": "Yolda üç boş kova var. Hepsini topla ve çeşmeye var.",
      "ipucu": "Robi bir kovanın üstünden geçince onu alır.",
      "haritalar": [
        [
          "#########",
          "#R. . .H#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "topla": true,
        "ulas": true
      },
      "toplama": "otomatik",
      "cozum": "I6",
      "enAz": 1
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Geri dönüş yolu",
      "yonerge": "Robi bu kez sola bakıyor. Kovaları al ve çeşmeye git.",
      "ipucu": "Robi’nin yüzü hangi yöne dönükse “ileri” o yöndür.",
      "haritalar": [
        [
          "#########",
          "#H. .. R#",
          "#########"
        ]
      ],
      "yon": 3,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "topla": true,
        "ulas": true
      },
      "toplama": "otomatik",
      "cozum": "I6",
      "enAz": 1
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Bayrakta dur",
      "yonerge": "Bayrağın hemen arkası nehir. Robi bayrakta tam dursun.",
      "ipucu": "Bayrağa kadar kareleri say, fazlası Robi’yi ıslatır.",
      "haritalar": [
        [
          "###",
          "#R#",
          "# #",
          "# #",
          "# #",
          "#H#",
          "#W#",
          "#W#",
          "###"
        ]
      ],
      "yon": 2,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "ulas": true
      },
      "toplama": "yok",
      "cozum": "I4",
      "enAz": 1
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Uzun yol",
      "yonerge": "Dört kova ve bir bayrak. Hepsini al, bayrakta dur.",
      "ipucu": "Tek blokla da olur, birkaç blokla da.",
      "haritalar": [
        [
          "############",
          "#R.  . . .HW",
          "############"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "topla": true,
        "ulas": true
      },
      "toplama": "otomatik",
      "cozum": "I9",
      "enAz": 1
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Kalabalık program",
      "yonerge": "Bu programda bir şey fazla ve Robi suya düşüyor. Düzelt.",
      "ipucu": "Programdaki adımları topla: kaç ediyor, kaç olmalı?",
      "haritalar": [
        [
          "##########",
          "#R . . HW#",
          "##########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "topla": true,
        "ulas": true
      },
      "toplama": "otomatik",
      "cozum": "I6",
      "enAz": 1,
      "baslangic": "iI3iii"
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "En kısa program",
      "yonerge": "Altı adım, dört kova. Bunu en az blokla yapabilir misin?",
      "ipucu": "Kaç blok kullandığın sağ üstte yazıyor.",
      "haritalar": [
        [
          "#########",
          "#R.. ..H#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN"
      ],
      "hedef": {
        "topla": true,
        "ulas": true
      },
      "toplama": "otomatik",
      "cozum": "I6",
      "enAz": 1
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli; ileride programları böyle yazacaksın. Oku ve soruyu cevapla.",
      "kaynak": 11
    }
  ]
};
