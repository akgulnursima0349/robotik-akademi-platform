import type { Gorev } from "../../gorev/tipler";

export const KAR_YOLU: Gorev = {
  id: "kar-yolu",
  etiket: "2. Bölüm",
  ad: "Kar yolu",
  ozet: "Havanın sıcaklığını ölç, Divriği kapısından yaylaya çık ve büyük mBot'a çizgi izlemeyi öğret.",
  adimlar: [
    {
      id: "kulube", bolge: "kizilirmak",
      hedef: "Bilim insanının masasında havanın sıcaklığını ölç",
      aciklama: "DHT11 sensörünü bağla, dışarının ve içerinin sıcaklığını oku.",
      isaret: { yer: "kulube", yukseklik: 5 },
      baslarken: [{ tur: "diyalog", id: "kulube" }],
      etkilesim: { yer: "kulube", yazi: "Bilim insanının masasına otur", eylemler: [{ tur: "lab", lab: "sicaklik" }] },
      bitis: { tur: "lab", lab: "sicaklik" },
      oduller: [{ tur: "parca", id: "dht11" }, { tur: "parca", id: "direnc-10k" }, { tur: "aksesuar", id: "bere", tak: true }, { tur: "aksesuar", id: "atki", tak: true }],
      odulKarti: { baslik: "Bere ve atkı!", metin: "Ölçtün: dışarısı −12 °C. Selim Hoca sana bere ve atkı verdi; ikisini de taktın. Divriği kapısı açılıyor." },
      ortam: { gece: 1 },
      atlama: { bolge: "kizilirmak", giris: "kulube" }
    },
    {
      id: "kapi", bolge: "kizilirmak",
      hedef: "Divriği kapısından yaylaya geç",
      aciklama: "Kapı, Divriği Ulu Camii'nin taş kapısına benziyor.",
      isaret: { yer: "kapi", yukseklik: 9 },
      baslarken: [{ tur: "diyalog", id: "bere" }],
      etkilesim: { yer: "kapi", yazi: "Divriği kapısından geç", eylemler: [{ tur: "bolgeGec", bolge: "yayla", giris: "kapi" }] },
      bitis: { tur: "bolge", bolge: "yayla" },
      oduller: [{ tur: "kart", id: "divrigi-ulu-camii" }],
      ortam: { gece: 1 },
      atlama: { bolge: "kizilirmak", giris: "kapi" }
    },
    {
      id: "istasyon", bolge: "yayla",
      hedef: "İstasyondaki masada mBot'a çizgi izlemeyi öğret",
      aciklama: "İki gözlü sensör için kurallar yaz, küçük pistte dene.",
      isaret: { yer: "istasyon", yukseklik: 5 },
      baslarken: [{ tur: "diyalog", id: "yayla" }],
      etkilesim: { yer: "istasyon", yazi: "İstasyondaki masaya otur", eylemler: [{ tur: "diyalog", id: "istasyon" }, { tur: "lab", lab: "cizgi" }] },
      bitis: { tur: "lab", lab: "cizgi" },
      oduller: [{ tur: "parca", id: "cizgi-sensoru" }],
      atlama: { bolge: "yayla", giris: "istasyon" }
    },
    {
      id: "surus", bolge: "yayla",
      hedef: "Büyük mBot senin programınla eski maden izini izliyor",
      aciklama: "İzden çıkarsa programına dönüp düzelt.",
      baslarken: [{ tur: "diyalog", id: "surus" }, { tur: "surus" }],
      bitis: { tur: "surus" },
      oduller: [{ tur: "parca", id: "mbot" }, { tur: "kart", id: "divrigi-madeni" }],
      atlama: { bolge: "yayla", giris: "istasyon" }
    }
  ],
  bitisKarti: {
    baslik: "Madene vardın!",
    metin: "Büyük mBot senin yazdığın programla karla kapanmış eski maden izini izledi ve Divriği demir madeninin ağzına vardı.",
    siradaki: "Madenin içinde ultrasonik sensörle engel bul."
  }
};
