/* İsteğe bağlı yan görevler: her yeni bölgede bir tane; ödülü o bölgenin Sivas kartı. */
import type { YanGorev } from "../gorev/tipler";

export const YAN_GOREVLER: YanGorev[] = [
  {
    id: "kuzu", bolge: "kangal", ad: "Kaçan kuzu", aciklama: "Halil Dayı'nın kuzusu köyün evleri arasına kaçmış.", acilis: "karabas",
    asamalar: [
      { yer: "halil", yazi: "Halil Dayı'yla konuş", eylemler: [{ tur: "diyalog", id: "kuzu-1" }] },
      { yer: "kuzu", yazi: "Kuzuyu kucağına al", eylemler: [{ tur: "sahne", id: "kuzu-al" }] },
      { yer: "halil", yazi: "Kuzuyu Halil Dayı'ya ver", eylemler: [{ tur: "sahne", id: "kuzu-ver" }, { tur: "diyalog", id: "kuzu-3" }], gizle: "kuzu" }
    ],
    oduller: [{ tur: "kart", id: "koy-evleri" }],
    odulKarti: { baslik: "Kuzuyu buldun!", metin: "Halil Dayı sana toprak damlı köy evlerinin kartını verdi." }
  },
  {
    id: "kemerler", bolge: "egri-kopru", ad: "Kemerleri say", aciklama: "Bekçi köprünün kaç kemeri olduğunu soruyor.", acilis: "bekci",
    asamalar: [
      { yer: "bekci", yazi: "Bekçiye köprüyü sor", eylemler: [{ tur: "diyalog", id: "kemer-1" }] },
      { yer: "seyir", yazi: "Kemerleri say", eylemler: [{ tur: "sinav", id: "kemerler" }, { tur: "sahne", id: "kemer-dogru" }] }
    ],
    oduller: [{ tur: "kart", id: "egri-kopru" }],
    odulKarti: { baslik: "Doğru saydın!", metin: "Bekçi Kemal Amca sana Eğri Köprü'nün kartını verdi." }
  },
  {
    id: "hoyuk", bolge: "hafik", ad: "Gölün höyüğü", aciklama: "Kıyıdaki dürbünle gölün kuzeyindeki tepeye bak.", acilis: "balikci",
    asamalar: [{ yer: "durbun", yazi: "Dürbünle höyüğe bak", eylemler: [{ tur: "sahne", id: "durbun" }] }],
    oduller: [{ tur: "kart", id: "hafik-golu" }],
    odulKarti: { baslik: "Pılır Höyük", metin: "Gölün kıyısındaki eski yerleşimi gördün. Hafik Gölü'nün kartı çantanda." }
  }
];
