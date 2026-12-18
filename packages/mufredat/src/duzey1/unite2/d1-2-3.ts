/* Ders 2.3 · Tekrar et */
import type { DuzeyBirDersi } from "../tipler";

export const D1_2_3: DuzeyBirDersi = {
  "kimlik": "d1-2-3",
  "no": "2.3",
  "ad": "Tekrar et",
  "hedef": "Aynı komut dizisini “tekrarla” bloğuyla kısaltmak; kaç kez tekrar edileceğini bulmak.",
  "mebKod": "RK1.2.2, BTY.5.6.4",
  "hikaye": [
    "Dede tarlaya bir sıra fide dikmek istiyor.",
    "Her fide için aynı şeyi yapıyorum: bir adım git, fideyi dik. Bunu kaç kez söyleyeceksin?"
  ],
  "kavram": [
    "Aynı blokları art arda yazmak yerine onları **tekrarla** bloğunun içine koyarız. Tekrarla bloğu içindekileri yazan sayı kadar yapar.",
    "Önce tekrar eden parçayı bul, sonra kaç kez tekrar ettiğini say. Tekrar bloğunun içine birden çok blok koyabilirsin."
  ],
  "biliyor": "Bilgisayarlar tekrarı hiç yorulmadan yapar; bir tarla robotu aynı dikim hareketini gün boyu binlerce kez tekrarlayabilir.",
  "etkinlik": [
    "**Dans kartı (10 dk).** Tahtaya 4 hareketlik bir dans yazılır: alkış, sağ el, sol el, zıpla.",
    "Sınıf dansı önce 3 kez, her hareketi tek tek okuyarak yapar (12 komut).",
    "Sonra aynı dans “3 kez tekrarla” kartıyla yazılır: kartın içinde 4 hareket. Sınıf iki yazımı karşılaştırır: hangisi daha kısa, hangisinde hata yapmak daha zor?"
  ],
  "ogretmen": [
    "Öğrenciler sık sık tekrarın dışında kalması gereken bloğu içine koyar (10. sahne). Programı adım adım çalıştırma düğmesini gösterin.",
    "“Fide dik” bloğu yalnız fide çukurunda çalışır; boş karede kullanılırsa Robi durur. 5. sahnede blok sırası ters olduğu için tam bu olur."
  ],
  "gorseller": [
    "tarla-sirasi",
    "fide-cukuru",
    "fide",
    "blok-tekrar",
    "blok-fide-dik"
  ],
  "eylemAdi": "fide dik",
  "kod": {
    "eylem": "fideDik",
    "fonk": {},
    "soru": "Koddaki for satırında 3 sayısı ne anlama geliyor?",
    "secenekler": [
      "İçindeki satırların 3 kez yapılacağını",
      "Robi’nin 3 kare gideceğini",
      "3 fide dikileceğini"
    ],
    "dogru": 0,
    "aciklama": "for satırı tekrarla bloğunun yazı hâlidir; sayı, kaç kez tekrar edileceğidir."
  },
  "sahneler": [
    {
      "tur": "blok",
      "no": 1,
      "rol": "gosteri",
      "ad": "Altı fide",
      "yonerge": "Robi altı fideyi tekrarla bloğuyla dikiyor. İçindeki iki bloğun her seferinde yeniden yapıldığını izle.",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "6(ie)",
      "enAz": 3,
      "yeniBlok": [
        "tekrar",
        "eylem"
      ]
    },
    {
      "tur": "blok",
      "no": 2,
      "rol": "rehberli",
      "ad": "Uzun yol",
      "yonerge": "Aynı tarla, ama tekrarla bloğu yok. Programın sonu eksik, tamamla.",
      "ipucu": "Son fide çukurunda ne yapılmadı?",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "ieieieieieie",
      "enAz": 12,
      "baslangic": "ieieieieiei"
    },
    {
      "tur": "blok",
      "no": 3,
      "rol": "rehberli",
      "ad": "Kısa yol",
      "yonerge": "Şimdi aynı işi tekrarla bloğuyla yap. İçine eksik bloğu koy.",
      "ipucu": "Her turda iki şey olmalı: git ve dik.",
      "haritalar": [
        [
          "#########",
          "#R......#",
          "#########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "6(ie)",
      "enAz": 3,
      "baslangic": "6(i)"
    },
    {
      "tur": "blok",
      "no": 4,
      "rol": "serbest",
      "ad": "Kaç kez?",
      "yonerge": "Bu sıra daha uzun. Tekrar sayısını sen bul.",
      "ipucu": "Fide çukurlarını say.",
      "haritalar": [
        [
          "############",
          "#R.........#",
          "############"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "9(ie)",
      "enAz": 3
    },
    {
      "tur": "blok",
      "no": 5,
      "rol": "hata",
      "ad": "Ters sıra",
      "yonerge": "Robi ilk karede duruyor. Tekrarın içindeki sırada bir yanlışlık var.",
      "ipucu": "Robi fideyi nereye dikmeye çalışıyor?",
      "haritalar": [
        [
          "##########",
          "#R.......#",
          "##########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "7(ie)",
      "enAz": 3,
      "baslangic": "7(ei)"
    },
    {
      "tur": "blok",
      "no": 6,
      "rol": "serbest",
      "ad": "Aralıklı sıra",
      "yonerge": "Çukurlar birer kare arayla. Tekrarın içine ne koyarsın?",
      "ipucu": "Bir turda kaç kare gitmen gerekiyor?",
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
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "4(I2e)",
      "enAz": 3
    },
    {
      "tur": "blok",
      "no": 7,
      "rol": "serbest",
      "ad": "Aşağı doğru",
      "yonerge": "Robi aşağı bakıyor ve çukurlar ikişer kare arayla.",
      "ipucu": "Sayılı ileri git bloğu tekrarın içinde de çalışır.",
      "haritalar": [
        [
          "###",
          "#R#",
          "# #",
          "# #",
          "#.#",
          "# #",
          "# #",
          "#.#",
          "# #",
          "# #",
          "#.#",
          "# #",
          "# #",
          "#.#",
          "###"
        ]
      ],
      "yon": 2,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "4(I3e)",
      "enAz": 3
    },
    {
      "tur": "blok",
      "no": 8,
      "rol": "serbest",
      "ad": "Önce dön",
      "yonerge": "Robi yukarı bakıyor ama tarla sağda. Önce dön, sonra tekrarla.",
      "ipucu": "Dönüş bir kez yapılacak, tekrarın dışında kalsın.",
      "haritalar": [
        [
          "###########",
          "#R........#",
          "###########"
        ]
      ],
      "yon": 0,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "r8(ie)",
      "enAz": 4
    },
    {
      "tur": "blok",
      "no": 9,
      "rol": "serbest",
      "ad": "Köşeli tarla",
      "yonerge": "Tarla köşeden aşağı dönüyor. İki tekrar bloğu ve bir dönüş yeter.",
      "ipucu": "Önce yatay sırayı, sonra dikey sırayı düşün.",
      "haritalar": [
        [
          "########",
          "#R.....#",
          "######.#",
          "######.#",
          "######.#",
          "########"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "5(ie)r3(ie)",
      "enAz": 7
    },
    {
      "tur": "blok",
      "no": 10,
      "rol": "hata",
      "ad": "Yanlış yerdeki dönüş",
      "yonerge": "Bu programda dönüş yanlış yerde. Robi ilk fideden sonra dönüyor.",
      "ipucu": "Dönüş tekrarın içinde mi, dışında mı olmalı?",
      "haritalar": [
        [
          "#######",
          "#R....#",
          "#####.#",
          "#####.#",
          "#####.#",
          "#####.#",
          "#######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "4(ie)r4(ie)",
      "enAz": 7,
      "baslangic": "4(ier)4(ie)"
    },
    {
      "tur": "blok",
      "no": 11,
      "rol": "meydan",
      "ad": "On iki fide",
      "yonerge": "Tarlanın dört kenarına 12 fide dikilecek. En fazla 5 blokla yapabilir misin?",
      "ipucu": "Bir kenarı bitirmek için gereken blokları bul, sonra kenarı tekrarla.",
      "haritalar": [
        [
          "######",
          "#P...#",
          "#.##.#",
          "#.##.#",
          "#....#",
          "######"
        ]
      ],
      "yon": 1,
      "palet": [
        "ileri",
        "ileriN",
        "sol",
        "sag",
        "tekrar",
        "eylem"
      ],
      "hedef": {
        "topla": true
      },
      "toplama": "eylem",
      "cozum": "4(3(ie)r)",
      "enAz": 5,
      "not": "Başlangıç hücresi de bir fide çukurudur (`P`); Robi turu bitirince oraya diker. İç içe tekrar 2.4’ün konusu; bu sahnede keşif olarak sunulur, ipucu iç içe kullanımı göstermez."
    },
    {
      "tur": "kod",
      "no": 12,
      "rol": "kod",
      "ad": "Kodun yazı hâli",
      "yonerge": "Bu, önceki sahnedeki programın yazıyla hâli. Tekrarla bloğu “for” oldu.",
      "kaynak": 11
    }
  ]
};
