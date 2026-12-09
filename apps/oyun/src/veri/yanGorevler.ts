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
  },
  {
    id: "tren-saati", bolge: "sivas-gar", ad: "Tren saatleri", aciklama: "Garın önündeki panoda Divriği treninin saatleri yazıyor.", acilis: "makasci",
    asamalar: [{ yer: "tabela", yazi: "Tren saatleri panosunu oku", eylemler: [{ tur: "sinav", id: "tren-saati" }] }],
    oduller: [{ tur: "kart", id: "demiryolu" }],
    odulKarti: { baslik: "Saatleri doğru okudun!", metin: "Makasçı Ahmet Usta sana Sivas–Erzurum demiryolunun kartını verdi." }
  },
  {
    id: "simetri", bolge: "sivas-merkez", ad: "Yıldızın simetrisi", aciklama: "Medresenin önündeki taşta sekiz köşeli bir yıldız oyulmuş.", acilis: "cini-ustasi",
    asamalar: [{ yer: "simetri", yazi: "Yıldızın simetrisini bul", eylemler: [{ tur: "sinav", id: "simetri" }] }],
    oduller: [{ tur: "kart", id: "cifte-minareli" }],
    odulKarti: { baslik: "Simetriyi buldun!", metin: "Zehra Hanım sana Gök Medrese'nin komşusu Çifte Minareli Medrese'nin kartını verdi." }
  },
  {
    id: "vagon-say", bolge: "maden", ad: "Vagonları say", aciklama: "Osman Usta bir günde kaç vagon cevher çıktığını soruyor.", acilis: "madenci",
    asamalar: [{ yer: "vagonlar", yazi: "Vagon dizisine bak", eylemler: [{ tur: "sinav", id: "vagon-say" }] }],
    oduller: [{ tur: "kart", id: "cevher-yolu" }],
    odulKarti: { baslik: "Doğru hesap!", metin: "Osman Usta sana cevherin yolunu anlatan kartı verdi." }
  },
  {
    id: "golge-saati", bolge: "divrigi", ad: "Gölgenin saati", aciklama: "Batı kapısındaki gölge her gün görünmüyor. Ne zaman belirdiğini bul.", acilis: "mihmandar",
    asamalar: [{ yer: "golge", yazi: "Kapının gölgesine bak", eylemler: [{ tur: "sinav", id: "golge-saati" }] }],
    oduller: [{ tur: "kart", id: "tac-kapi-golgesi" }],
    odulKarti: { baslik: "Gölgenin sırrını buldun!", metin: "Ayşe Hanım sana taç kapıdaki gölgenin kartını verdi." }
  }
];
