/* Ders 2.7 · Olaylar */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_7: DuzeyBirDersi = {
  "kimlik": "d1-2-7",
  "no": "2.7",
  "ad": "Olaylar",
  "hedef": "Programı bir olayla başlatmak: bayrağa tıklanınca, bir tuşa basılınca, Robi suya değince.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Bu akşam köy meydanında şenlik var, fenerleri ben yakacağım.",
    "Ama ne zaman başlayacağımı bilmem gerek: bayrak mı kalkacak, zil mi çalacak?"
  ],
  "kavram": [
    "**Olay**, bir programı başlatan şeydir: bayrağa tıklamak, boşluk tuşuna basmak, Robi’nin suya değmesi. Sarı olay blokları programın tepesine takılır.",
    "Bir olay bloğuna bağlı olmayan bloklar hiç çalışmaz. Her olayın kendi programı olabilir; aynı olay birkaç kez olursa programı da her seferinde baştan çalışır."
  ],
  "biliyor": "Telefonundaki her dokunuş bir olaydır; uygulama o olayı bekleyen programı çalıştırır.",
  "etkinlik": [
    "**Zil çalınca (10 dk).** Öğretmen üç ses belirler: zil, alkış, ıslık. Tahtaya her sesin hareketi yazılır: zil çalınca ayağa kalk, alkış duyunca otur, ıslık duyunca el salla.",
    "Öğretmen sesleri karışık sırayla çıkarır; öğrenciler yalnız duydukları sese ait hareketi yapar.",
    "Tartışma: hiçbir ses gelmezse ne olur? Bir sesin hareketi yazılmamışsa ne olur?"
  ],
  "ogretmen": [
    "Bu derste program olay kipinde çalışır: tepesinde olay bloğu olmayan bloklar çalışmaz. 2. sahne bunu öğretir; öğrenci “programım doğru ama çalışmıyor” derse bloğun tepesine bakın.",
    "Ok tuşu sahnelerinde tuş sırası sahnede verilir; sınama, o sıradaki tuşlara basılmış gibi yapılır. Öğrenci kendi tuşlarıyla da oynayabilir.",
    "9. sahnedeki “suya değince” olayı Robi’yi suya düşmekten korur: Robi suya adım atmaz, olay programı çalışır."
  ],
  "gorseller": [
    "koy-meydani-aksam",
    "fener",
    "fener-dizisi",
    "blok-olaylar",
    "blok-bak",
    "robi-fener"
  ],
  "olayKipi": true,
  "kod": {
    "eylem": "eylem",
    "fonk": {},
    "soru": "Robi suya değince hangi bölüm çalışır?",
    "secenekler": [
      "suyaDeginince içindeki satırlar",
      "bayragaTiklaninca içindeki satırlar",
      "Hiçbiri"
    ],
    "dogru": 0,
    "aciklama": "Her olay bloğu kodda kendi adıyla bir bölüm oldu; olay olunca o bölüm çalışır."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Bayrak kalktı",
      "yonerge": "Bayrağa tıklanınca Robi yürüyor ve geçtiği fenerler yanıyor. İzle.",
      "haritalar": [
        [
          "#######",
          "#R....#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(4(i))",
      "enAz": 3,
      "olaySirasi": [
        "bayrak"
      ],
      "yeniBlok": [
        "olay-bayrak"
      ]
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Başlatan yok",
      "yonerge": "Program doğru ama Robi kıpırdamıyor. Eksik bloğu ekle.",
      "ipucu": "Bloklar hangi olayla başlayacak?",
      "haritalar": [
        [
          "######",
          "#...R#",
          "######"
        ]
      ],
      "yon": 3,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(3(i))",
      "enAz": 3,
      "baslangic": "3(i)",
      "olaySirasi": [
        "bayrak"
      ]
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Boşluk tuşu",
      "yonerge": "Bayrak üst sıradaki fenerleri yakıyor, alttakiler boşluğa basılınca yansın. Eksik bloğu ekle.",
      "ipucu": "Aşağıdaki bloklar havada duruyor, tepelerine bir olay tak.",
      "haritalar": [
        [
          "######",
          "#R...#",
          "####.#",
          "####.#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "olay-bosluk"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(3(i)){bosluk}(r2(i))",
      "enAz": 7,
      "baslangic": "{bayrak}(3(i))r2(i)",
      "olaySirasi": [
        "bayrak",
        "bosluk"
      ],
      "yeniBlok": [
        "olay-bosluk"
      ]
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "İki olay, iki iş",
      "yonerge": "Sıra: bayrak, boşluk, bayrak. Bayrak bir sırayı yaksın, boşluk Robi’yi alt sıraya geçirsin.",
      "ipucu": "Bayrak iki kez kalkıyor, programı iki kez çalışacak.",
      "haritalar": [
        [
          "#######",
          "#R....#",
          "#####.#",
          "#.....#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "olay-bosluk"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(4(i)){bosluk}(r2(i)r)",
      "enAz": 8,
      "olaySirasi": [
        "bayrak",
        "bosluk",
        "bayrak"
      ]
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Yanlış olay",
      "yonerge": "Boşluğa basılınca bir şey olmuyor. Bir olay bloğu yanlış seçilmiş.",
      "ipucu": "Sıradaki ikinci olay hangisi?",
      "haritalar": [
        [
          "######",
          "#R...#",
          "####.#",
          "####.#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "olay-bosluk"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(3(i)){bosluk}(r2(i))",
      "enAz": 7,
      "baslangic": "{bayrak}(3(i)){^}(r2(i))",
      "olaySirasi": [
        "bayrak",
        "bosluk"
      ],
      "not": "Başlangıç programında ikinci olay bloğunun açılır listesinde “yukarı ok” seçili; sırada yukarı ok olmadığı için o program hiç çalışmaz. Öğrenci listeden “boşluk”u seçer."
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Oklarla sür",
      "yonerge": "Yeni bloklar: ok tuşları ve “yönüne bak”. Sağ ve aşağı ok Robi’yi o yöne yürütsün.",
      "ipucu": "Ok tuşu bloğunun içine: o yöne bak, bir kare git.",
      "haritalar": [
        [
          "######",
          "#R####",
          "#.####",
          "#....#",
          "####.#",
          "####.#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-oklar",
        "bak",
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{>}(@>i){v}(@vi)",
      "enAz": 6,
      "olaySirasi": [
        "v",
        "v",
        ">",
        ">",
        ">",
        "v",
        "v"
      ],
      "yeniBlok": [
        "olay-oklar"
      ]
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Dört ok",
      "yonerge": "Bu yol yukarı da kıvrılıyor. Dört okun programını da yaz.",
      "ipucu": "Dört olay bloğu, her birinde iki blok.",
      "haritalar": [
        [
          "#######",
          "#R#...#",
          "#.#.#.#",
          "#...#.#",
          "####..#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-oklar",
        "bak",
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{>}(@>i){<}(@<i){^}(@^i){v}(@vi)",
      "enAz": 12,
      "olaySirasi": [
        "v",
        "v",
        ">",
        ">",
        "^",
        "^",
        ">",
        ">",
        "v",
        "v",
        "v",
        "<"
      ]
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Meydan turu",
      "yonerge": "Uzun bir fener yolu. Okların programı aynı kalsın, yalnız yol uzun.",
      "ipucu": "Bir önceki sahnedeki programı yeniden kur.",
      "haritalar": [
        [
          "########",
          "#R...#.#",
          "####.#.#",
          "##...#.#",
          "##.###.#",
          "##.....#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-oklar",
        "bak",
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{>}(@>i){<}(@<i){^}(@^i){v}(@vi)",
      "enAz": 12,
      "olaySirasi": [
        ">",
        ">",
        ">",
        "v",
        "v",
        "<",
        "<",
        "v",
        "v",
        ">",
        ">",
        ">",
        ">",
        "^",
        "^",
        "^",
        "^"
      ]
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Suya değince",
      "yonerge": "Robi yürüyor ve suya gelince geri dönmeli. Yeni olay: “suya değince”.",
      "ipucu": "Geri dönmek: iki kez sağa dön.",
      "haritalar": [
        [
          "#######",
          "W..R..W",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "kadar",
        "olay-su"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(*(i)){su}(2(r))",
      "enAz": 6,
      "olaySirasi": [
        "bayrak"
      ],
      "yeniBlok": [
        "olay-su"
      ],
      "not": "Bu sahnede “kadar” bloğu “bütün fenerler yanana kadar tekrarla” diye okunur."
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Yarım dönüş",
      "yonerge": "Robi suya değince döndü ama duvara çarptı. Hatayı bul.",
      "ipucu": "Geri dönmek kaç dönüş eder?",
      "haritalar": [
        [
          "#######",
          "W..R..W",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "kadar",
        "olay-su"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(*(i)){su}(2(r))",
      "enAz": 6,
      "baslangic": "{bayrak}(*(i)){su}(r)",
      "olaySirasi": [
        "bayrak"
      ]
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Işık gösterisi",
      "yonerge": "Üç olayla bir ışık gösterisi: bayrak sırayı iki uçtan yaksın, suya değince Robi dönsün, boşluk alt sırayı yaksın.",
      "ipucu": "Bayrakta “bitene kadar” değil, sayılı tekrar kullan.",
      "haritalar": [
        [
          "#######",
          "W..R..W",
          "#.#####",
          "#.#####",
          "#.#####",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "olay-bayrak",
        "ileri",
        "sol",
        "sag",
        "tekrar",
        "kadar",
        "olay-su",
        "olay-bosluk"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "{bayrak}(8(i)){su}(2(r)){bosluk}(r3(i))",
      "enAz": 10,
      "olaySirasi": [
        "bayrak",
        "bosluk"
      ],
      "not": "“Bitene kadar” kullanan program alt sıraya hiç inemez, iki su arasında gidip gelir ve adım sınırında durur; sahne bunu “Robi yoruldu” iletisiyle gösterir."
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Her olay kendi adıyla bir bölüm oldu.",
      "kaynak": 11
    }
  ]
};
