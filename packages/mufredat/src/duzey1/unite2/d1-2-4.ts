/* Ders 2.4 · İç içe döngü */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_4: DuzeyBirDersi = {
  "kimlik": "d1-2-4",
  "no": "2.4",
  "ad": "İç içe döngü",
  "hedef": "Bir döngünün içine başka döngü kurarak kare, şerit ve merdiven desenlerini kısa programla çizmek.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Gece kar yağdı, mahallenin bütün sokakları kapandı.",
    "Sokakları şerit şerit temizleyeceğim. Bir sokağı temizlemek de bir tekrar, bütün mahalle de!"
  ],
  "kavram": [
    "Tekrarla bloğunun içine başka bir tekrarla bloğu koyabilirsin. Buna **iç içe döngü** denir.",
    "İçteki döngü küçük işi yapar (bir kenarı yürümek), dıştaki döngü o küçük işi tekrarlar (dört kenar). İçteki döngü, dıştakinin her turunda baştan çalışır."
  ],
  "biliyor": "Ekrandaki her resim satır satır, her satır da nokta nokta çizilir: bilgisayar bunun için iç içe döngü kullanır.",
  "etkinlik": [
    "**Kareli kâğıtta desen (10 dk).** Her öğrenci kareli kâğıda bir başlangıç noktası koyar.",
    "Tahtadaki program uygulanır: “4 kez tekrarla: (3 kare çiz, sağa dön)”. Bir kare çıkar.",
    "Öğrenciler dış döngüyü değiştirerek kendi desenini yazar, programı arkadaşına verir; arkadaşı çizer ve iki çizim karşılaştırılır."
  ],
  "ogretmen": [
    "Bu derste “ileri git N” bloğu palette yok; amaç kenarı iç döngüyle yürümek. Öğrenci sorarsa nedenini söyleyin.",
    "Öğrenciler iç ve dış sayıları sık karıştırır (10. sahne). “Kenar kaç kare? Kaç kenar var?” sorusu çözdürür."
  ],
  "gorseller": [
    "karli-mahalle-zemin",
    "kar-hucresi",
    "bina",
    "robi-kurek",
    "iz-temiz-yol"
  ],
  "kod": {
    "eylem": "eylem",
    "fonk": {},
    "soru": "Bu kodda kaç tane for satırı var?",
    "secenekler": [
      "2",
      "3",
      "4"
    ],
    "dogru": 1,
    "aciklama": "Her tekrarla bloğu bir for satırıdır; iç içe bloklar iç içe for olur."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Bir kare",
      "yonerge": "Robi meydanın çevresini temizliyor: 4 kez, “3 kare git, sağa dön”. İçteki tekrar her turda baştan başlıyor.",
      "haritalar": [
        [
          "######",
          "#R...#",
          "#.##.#",
          "#.##.#",
          "#....#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(3(i)r)",
      "enAz": 4
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Köşeyi unutma",
      "yonerge": "Program düz gidiyor ve eve çarpıyor. Eksik bloğu ekle.",
      "ipucu": "Her kenarın sonunda ne yapılmalı?",
      "haritalar": [
        [
          "######",
          "#R...#",
          "#.##.#",
          "#.##.#",
          "#....#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(3(i)r)",
      "enAz": 4,
      "baslangic": "4(3(i))"
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Büyük meydan",
      "yonerge": "Meydan büyüdü. İçteki tekrar bloğu boş kalmış, doldur.",
      "ipucu": "Kenar şimdi 4 kare.",
      "haritalar": [
        [
          "#######",
          "#R....#",
          "#.###.#",
          "#.###.#",
          "#.###.#",
          "#.....#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(4(i)r)",
      "enAz": 4,
      "baslangic": "4(4()r)"
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Yan yana iki kare",
      "yonerge": "İki meydan yan yana. Bir kareyi bitirince yanındakine geç.",
      "ipucu": "Bir kareyi çiz, sonra 3 kare ilerle; bunu da tekrarla.",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#.##.##.#",
          "#.##.##.#",
          "#.......#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "2(4(3(i)r)3(i))",
      "enAz": 7
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Ters köşe",
      "yonerge": "Robi ilk köşede eve çarpıyor. Programda bir blok yanlış.",
      "ipucu": "Meydanın içi hangi yanda kalıyor?",
      "haritalar": [
        [
          "######",
          "#R...#",
          "#.##.#",
          "#.##.#",
          "#....#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(3(i)r)",
      "enAz": 4,
      "baslangic": "4(3(i)l)"
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "İki sokak",
      "yonerge": "Bir sokağı git, aşağı in, öbür sokaktan geri gel.",
      "ipucu": "İki dönüş de aynı yöne.",
      "haritalar": [
        [
          "########",
          "#R.....#",
          "######.#",
          "#......#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "5(i)r2(i)r5(i)",
      "enAz": 8
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Dört sokak",
      "yonerge": "Dört sokak alt alta. Bir gidiş bir dönüşü tekrar edersen kısa sürer.",
      "ipucu": "Gidiş ve dönüşte dönüş yönleri farklı.",
      "haritalar": [
        [
          "########",
          "#R.....#",
          "######.#",
          "#......#",
          "#.######",
          "#......#",
          "######.#",
          "#......#",
          "#.######",
          "#.######",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "2(5(i)r2(i)r5(i)l2(i)l)",
      "enAz": 13
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Çıkmaz sokaklar",
      "yonerge": "Caddeden üç çıkmaz sokak iniyor. Her birine gir, temizle, geri çık.",
      "ipucu": "Bir sokağın işi: in, geri dön, çık, sonrakine yürü.",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#.#.#.###",
          "#.#.#.###",
          "#.#.#.###",
          "#.#.#.###",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "3(r4(i)2(r)4(i)r2(i))",
      "enAz": 11
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Merdiven",
      "yonerge": "Yol merdiven gibi iniyor. Bir basamağı bul ve tekrarla.",
      "ipucu": "Bir basamak: iki kare yan, iki kare aşağı.",
      "haritalar": [
        [
          "###########",
          "#R..#######",
          "###.#######",
          "###...#####",
          "#####.#####",
          "#####...###",
          "#######.###",
          "#######...#",
          "#########.#",
          "#########.#",
          "###########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(2(i)r2(i)l)",
      "enAz": 7
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Karışan sayılar",
      "yonerge": "Bu programdaki iki sayı yer değiştirmiş.",
      "ipucu": "Kenar kaç kare, kaç kenar var?",
      "haritalar": [
        [
          "######",
          "#R...#",
          "#.##.#",
          "#.##.#",
          "#....#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(3(i)r)",
      "enAz": 4,
      "baslangic": "3(4(i)r)"
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "Bütün mahalle",
      "yonerge": "Robi mahallenin ortasında. Dört meydanın hepsini en fazla 6 blokla temizleyebilir misin?",
      "ipucu": "Bir meydanı çiz, sonra yönünü değiştir ve aynısını yap.",
      "haritalar": [
        [
          "#########",
          "#.......#",
          "#.##.##.#",
          "#.##.##.#",
          "#...R...#",
          "#.##.##.#",
          "#.##.##.#",
          "#.......#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "sol",
        "sag",
        "tekrar"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "otomatik",
      "cozum": "4(4(3(i)r)l)",
      "enAz": 6
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. İç içe bloklar iç içe for oldu.",
      "kaynak": 11
    }
  ]
};
