import type { Gorev } from "../../gorev/tipler";

export const KAR_YOLU: Gorev = {
  id: "kar-yolu",
  etiket: "2. Bölüm",
  ad: "Kar yolu",
  ozet: "Havanın sıcaklığını ölç, Hafik Gölü'nde kendiliğinden yanan bir fener kur, Divriği kapısından yaylaya çık ve büyük mBot'a çizgi izlemeyi öğret.",
  adimlar: [
    {
      id: "kulube", bolge: "kizilirmak",
      hedef: "Bilim insanının masasında havanın sıcaklığını ölç",
      aciklama: "DHT11 sensörünü bağla, dışarının ve içerinin sıcaklığını oku.",
      isaret: { yer: "kulube", yukseklik: 5 },
      baslarken: [{ tur: "diyalog", id: "kulube" }],
      etkilesim: { yer: "kulube", yazi: "Bilim insanının masasına otur", eylemler: [{ tur: "lab", lab: "sicaklik" }] },
      bitis: { tur: "lab", lab: "sicaklik" },
      sonra: [{ tur: "sinav", id: "sicaklik" }],
      oduller: [{ tur: "parca", id: "dht11" }, { tur: "parca", id: "direnc-10k" }, { tur: "aksesuar", id: "bere", tak: true }, { tur: "aksesuar", id: "atki", tak: true }],
      odulKarti: { baslik: "Bere ve atkı!", metin: "Ölçtün: dışarısı −12 °C. Selim Hoca sana bere ve atkı verdi; ikisini de taktın." },
      ortam: { gece: 1 },
      atlama: { bolge: "kizilirmak", giris: "kulube" }
    },
    {
      id: "hafik-yol", bolge: "kizilirmak",
      hedef: "Kulübenin kuzeyindeki yoldan Hafik Gölü'ne git",
      aciklama: "Yolun başında Hafik tabelası var.",
      isaret: { yer: "hafik-yolu", yukseklik: 3 },
      baslarken: [{ tur: "diyalog", id: "bere" }],
      etkilesim: { yer: "hafik-yolu", yazi: "Hafik Gölü'ne yürü", eylemler: [{ tur: "yolculuk", id: "hafik", bolge: "hafik", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "hafik" },
      ortam: { gece: 1 },
      atlama: { bolge: "kizilirmak", giris: "kulube" }
    },
    {
      id: "balikci", bolge: "hafik",
      hedef: "İskelenin başındaki balıkçıyla konuş",
      aciklama: "Balıkçı Rıza Amca ağlarını topluyor.",
      isaret: { yer: "balikci", yukseklik: 2.6 },
      etkilesim: { yer: "balikci", yazi: "Balıkçıyla konuş", eylemler: [{ tur: "diyalog", id: "balikci" }] },
      bitis: { tur: "etkilesim", yer: "balikci" },
      ortam: { gece: 0.3 },
      atlama: { bolge: "hafik", giris: "varis" }
    },
    {
      id: "iskele-lab", bolge: "hafik",
      hedef: "Balıkçının masasında kendiliğinden yanan iskele fenerini kur",
      aciklama: "LDR ışığı ölçsün: karanlıkta LED yansın, aydınlıkta sönsün.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Balıkçının masasına otur", eylemler: [{ tur: "lab", lab: "iskele" }] },
      bitis: { tur: "lab", lab: "iskele" },
      sonra: [{ tur: "sahne", id: "iskele-as" }, { tur: "sinav", id: "iskele" }],
      oduller: [{ tur: "parca", id: "ldr" }, { tur: "parca", id: "led-sari" }],
      odulKarti: { baslik: "İskele feneri hazır!", metin: "LDR ve analogRead ile karanlığı ölçen bir fener yaptın. Şimdi akşamı bekle." },
      ortam: { gece: 0.3 },
      atlama: { bolge: "hafik", giris: "masa-onu" }
    },
    {
      id: "iskele-gece", bolge: "hafik",
      hedef: "Akşamı bekle: fener kendiliğinden yanacak mı?",
      aciklama: "Balıkçının yanında otur, iskelenin fenerini izle.",
      isaret: { yer: "fener", yukseklik: 4 },
      baslarken: [{ tur: "diyalog", id: "iskele-aksam" }, { tur: "uygulama", id: "iskele" }],
      etkilesim: { yer: "balikci", yazi: "Akşamı bekle", eylemler: [{ tur: "uygulama", id: "iskele" }] },
      bitis: { tur: "uygulama", id: "iskele" },
      sonra: [{ tur: "diyalog", id: "iskele-yandi" }],
      odulKarti: { baslik: "Fener kendiliğinden yandı!", metin: "Programın gölün gerçek akşamında çalıştı: hava kararınca LED yandı." },
      ortam: { gece: 0.3 },
      atlama: { bolge: "hafik", giris: "masa-onu" }
    },
    {
      id: "kapi", bolge: "hafik",
      hedef: "Divriği kapısından yaylaya geç",
      aciklama: "Kapı gölün güneybatısındaki tepede; Divriği Ulu Camii'nin taş kapısına benziyor.",
      isaret: { yer: "kapi", yukseklik: 9 },
      etkilesim: { yer: "kapi", yazi: "Divriği kapısından geç", eylemler: [{ tur: "bolgeGec", bolge: "yayla", giris: "kapi" }, { tur: "sahne", id: "yayla-varis" }] },
      bitis: { tur: "bolge", bolge: "yayla" },
      oduller: [{ tur: "kart", id: "divrigi-ulu-camii" }],
      ortam: { gece: 0.85 },
      atlama: { bolge: "hafik", giris: "kapi" }
    },
    {
      id: "istasyon", bolge: "yayla",
      hedef: "İstasyondaki masada mBot'a çizgi izlemeyi öğret",
      aciklama: "İki gözlü sensör için kurallar yaz, küçük pistte dene.",
      isaret: { yer: "istasyon", yukseklik: 5 },
      etkilesim: { yer: "istasyon", yazi: "İstasyondaki masaya otur", eylemler: [{ tur: "diyalog", id: "istasyon" }, { tur: "lab", lab: "cizgi" }] },
      bitis: { tur: "lab", lab: "cizgi" },
      oduller: [{ tur: "parca", id: "cizgi-sensoru" }],
      atlama: { bolge: "yayla", giris: "istasyon" }
    },
    {
      id: "surus", bolge: "yayla",
      hedef: "Büyük mBot senin programınla eski maden izini izliyor",
      aciklama: "İzden çıkarsa programına dönüp düzelt.",
      baslarken: [{ tur: "diyalog", id: "surus" }, { tur: "sahne", id: "mbot-binis" }, { tur: "surus" }],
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
