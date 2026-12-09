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
  },
  /* Sivas'tan yan yolculuklar: turnuvaya gelince minibüs durağından gidilir */
  {
    id: "seviye", bolge: "gokpinar", ad: "Havuzun seviye lambası", aciklama: "Alabalık havuzunun suyu azalınca Mehmet Amca'nın uzaktan görmesi gerek.", acilis: "sivas-don",
    asamalar: [
      { yer: "alabalikci", yazi: "Alabalıkçı Mehmet Amca'yla konuş", eylemler: [{ tur: "diyalog", id: "alabalikci" }] },
      { yer: "masa", yazi: "Masada seviye lambasını yap", eylemler: [{ tur: "lab", lab: "seviye" }], bekle: { tur: "lab", lab: "seviye" } },
      { yer: "seviye", yazi: "Lambayı havuzun kıyısına dik, kanalın kapağını aç", eylemler: [{ tur: "uygulama", id: "seviye" }], bekle: { tur: "uygulama", id: "seviye" } }
    ],
    oduller: [{ tur: "parca", id: "su-sensoru" }, { tur: "kart", id: "gokpinar-golu" }],
    odulKarti: { baslik: "Havuz güvende!", metin: "Su azalınca lamba sarıya, daha da azalınca kırmızıya döndü. Mehmet Amca sana Gökpınar Gölü'nün kartını verdi." }
  },
  {
    id: "kaplica", bolge: "kaplica", ad: "Kaplıcanın sıcaklık günlüğü", aciklama: "Balıkların yaşadığı suyun sıcaklığı her gün kaydedilir.", acilis: "sivas-don",
    asamalar: [
      { yer: "kaplici", yazi: "Kaplıca görevlisi Mustafa Bey'le konuş", eylemler: [{ tur: "diyalog", id: "kaplici" }] },
      { yer: "masa", yazi: "Masada sıcaklık günlüğünü yaz", eylemler: [{ tur: "lab", lab: "kaplica" }], bekle: { tur: "lab", lab: "kaplica" } },
      { yer: "pano", yazi: "Günlüğü havuzun panosuna bağla", eylemler: [{ tur: "uygulama", id: "kaplica" }], bekle: { tur: "uygulama", id: "kaplica" } }
    ],
    oduller: [{ tur: "kart", id: "balikli-kaplica" }],
    odulKarti: { baslik: "Günlük tutuluyor!", metin: "On ölçümün ortalaması panoda. Mustafa Bey sana Balıklı Kaplıca'nın kartını verdi." }
  },
  {
    id: "ezgi", bolge: "sarkisla", ad: "Kumandalı ezgi kutusu", aciklama: "Müzenin avlusundaki kutu, ziyaretçiler kumandayla çalsın diye bekliyor.", acilis: "sivas-don",
    asamalar: [
      { yer: "muzeci", yazi: "Müze görevlisi Fatma Hanım'la konuş", eylemler: [{ tur: "diyalog", id: "muzeci" }] },
      { yer: "masa", yazi: "Masada kumandalı ezgi kutusunu programla", eylemler: [{ tur: "lab", lab: "ezgi" }], bekle: { tur: "lab", lab: "ezgi" } },
      { yer: "kutu", yazi: "Avludaki kutuda ezgiyi kumandayla çal", eylemler: [{ tur: "uygulama", id: "ezgi" }], bekle: { tur: "uygulama", id: "ezgi" } }
    ],
    oduller: [{ tur: "parca", id: "kizilotesi" }, { tur: "kart", id: "asik-veysel" }],
    odulKarti: { baslik: "Kutu çalıyor!", metin: "Kumandanın her tuşu bir nota oldu. Fatma Hanım sana Âşık Veysel'in kartını verdi." }
  },
  {
    id: "dostluk", bolge: "sivas-merkez", ad: "Dostluk maçı", aciklama: "Sahnenin yanındaki ikinci masada bir arkadaşın kendi sumo robotunu programlasın; iki robot ringde karşılaşsın.", acilis: "sumo-lab",
    asamalar: [
      { yer: "dostluk-masa", yazi: "Arkadaşın ikinci masada robotunu programlasın", eylemler: [{ tur: "lab", lab: "sumo-arkadas" }], bekle: { tur: "lab", lab: "sumo-arkadas" } },
      { yer: "ring", yazi: "Dostluk maçını başlat", eylemler: [{ tur: "uygulama", id: "dostluk" }], bekle: { tur: "uygulama", id: "dostluk" } }
    ],
    oduller: [],
    odulKarti: { baslik: "Dostluk maçı bitti!", metin: "İki program aynı ringde karşılaştı. Kim kazanırsa kazansın, ikiniz de bir şey öğrendiniz: masaya dönüp yeniden yazabilir, rövanş yapabilirsiniz." }
  }
];
