import type { Gorev } from "../../gorev/tipler";

/** 3. perdenin sonu: Divriği demir madeni ve Divriği Ulu Camii. Mesafe sensörü, mBot'un ultrasonik gözü, LCD ve hepsi bir arada. */
export const DIVRIGI: Gorev = {
  id: "divrigi",
  etiket: "5. Bölüm",
  ad: "Divriği",
  ozet: "Madende vagonlara park sensörü yap, mBot'la göçüğün yerini bul; Divriği Ulu Camii'nin batı kapısına ziyaretçi panosu kur.",
  adimlar: [
    {
      id: "maden-yol", bolge: "yayla",
      hedef: "Madenin ağzından aşağı, maden ocağına in",
      aciklama: "Büyük mBot'un durduğu yerden yol ocağa iner.",
      isaret: { yer: "maden", yukseklik: 4 },
      etkilesim: { yer: "maden", yazi: "Maden ocağına in", eylemler: [{ tur: "yolculuk", id: "maden", bolge: "maden", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "maden" },
      atlama: { bolge: "yayla", giris: "maden" }
    },
    {
      id: "madenci", bolge: "maden",
      hedef: "Madenci Osman Usta'yla konuş",
      aciklama: "Rayların başında, vagonların yanında.",
      isaret: { yer: "madenci", yukseklik: 2.6 },
      etkilesim: { yer: "madenci", yazi: "Madenciyle konuş", eylemler: [{ tur: "diyalog", id: "madenci" }] },
      bitis: { tur: "etkilesim", yer: "madenci" },
      atlama: { bolge: "maden", giris: "varis" }
    },
    {
      id: "park-lab", bolge: "maden",
      hedef: "Madencinin masasında vagona park sensörü yap",
      aciklama: "HC-SR04, buzzer ve kırmızı lamba: göçüğe yaklaştıkça bip sıklaşsın.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Madencinin masasına otur", eylemler: [{ tur: "lab", lab: "park" }] },
      bitis: { tur: "lab", lab: "park" },
      sonra: [{ tur: "sinav", id: "park" }],
      oduller: [{ tur: "parca", id: "mesafe-sensoru" }, { tur: "parca", id: "buzzer" }],
      odulKarti: { baslik: "Sensör hazır!", metin: "Sesin gidip gelme süresinden uzaklığı ölçtün. Şimdi dolu vagonla dene." },
      atlama: { bolge: "maden", giris: "masa-onu" }
    },
    {
      id: "vagon", bolge: "maden",
      hedef: "Dolu vagon göçüğe doğru iniyor: sensör zamanında uyaracak mı?",
      aciklama: "Rayın yanında dur, bipleri dinle.",
      isaret: { yer: "ray", yukseklik: 3 },
      baslarken: [{ tur: "diyalog", id: "vagon-bekle" }],
      etkilesim: { yer: "ray", yazi: "Vagonu bırak", eylemler: [{ tur: "uygulama", id: "park" }] },
      bitis: { tur: "uygulama", id: "park" },
      sonra: [{ tur: "diyalog", id: "vagon-tamam" }],
      odulKarti: { baslik: "Vagon tam yerinde durdu!", metin: "Bipler sıklaştı, sonra sürekli öttü; Osman Usta freni tam zamanında çekti." },
      atlama: { bolge: "maden", giris: "ray-onu" }
    },
    {
      id: "tunel-lab", bolge: "maden",
      hedef: "mBot'a göçüğün önünde durmayı öğret",
      aciklama: "Ultrasonik sensörle karar ver: uzaksa ileri, yakınsa dur. Üç tünelde de dene.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Madencinin masasına otur", eylemler: [{ tur: "diyalog", id: "tunel" }, { tur: "lab", lab: "tunel" }] },
      bitis: { tur: "lab", lab: "tunel" },
      sonra: [{ tur: "sinav", id: "tunel" }],
      odulKarti: { baslik: "Program üç tünelde de çalıştı!", metin: "Robot yolu bilmeden, ölçerek karar verdi. Şimdi eski galeriye gönder." },
      atlama: { bolge: "maden", giris: "masa-onu" }
    },
    {
      id: "galeri", bolge: "maden",
      hedef: "mBot'u eski galeriye gönder: göçük nerede?",
      aciklama: "Galerinin ağzı ocağın kenarında.",
      isaret: { yer: "galeri", yukseklik: 4 },
      etkilesim: { yer: "galeri", yazi: "mBot'u galeriye gönder", eylemler: [{ tur: "uygulama", id: "tunel" }] },
      bitis: { tur: "uygulama", id: "tunel" },
      sonra: [{ tur: "diyalog", id: "galeri-tamam" }],
      odulKarti: { baslik: "Göçüğün yeri bulundu!", metin: "mBot karanlık galeride göçüğün önünde durdu; madenciler kazacakları yeri biliyor." },
      atlama: { bolge: "maden", giris: "galeri-onu" }
    },
    {
      id: "divrigi-yol", bolge: "maden",
      hedef: "Osman Usta'nın kamyonetiyle Divriği'ye in",
      aciklama: "Kamyonet ocağın girişinde.",
      isaret: { yer: "kamyonet", yukseklik: 3 },
      etkilesim: { yer: "kamyonet", yazi: "Kamyonete bin", eylemler: [{ tur: "yolculuk", id: "divrigi-ilce", bolge: "divrigi", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "divrigi" },
      atlama: { bolge: "maden", giris: "kamyonet" }
    },
    {
      id: "mihmandar", bolge: "divrigi",
      hedef: "Ulu Camii'nin önünde mihmandar Ayşe Hanım'la konuş",
      aciklama: "Batı kapısının yanında ziyaretçileri karşılıyor.",
      isaret: { yer: "mihmandar", yukseklik: 2.6 },
      etkilesim: { yer: "mihmandar", yazi: "Mihmandarla konuş", eylemler: [{ tur: "diyalog", id: "mihmandar" }] },
      bitis: { tur: "etkilesim", yer: "mihmandar" },
      oduller: [{ tur: "kart", id: "divrigi-ulu-camii" }],
      atlama: { bolge: "divrigi", giris: "varis" }
    },
    {
      id: "pano-lab", bolge: "divrigi",
      hedef: "Batı kapısının yanına ziyaretçi panosu kur",
      aciklama: "LCD, mesafe sensörü, ışık sensörü ve buton bir arada.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Mihmandarın masasına otur", eylemler: [{ tur: "lab", lab: "pano" }] },
      bitis: { tur: "lab", lab: "pano" },
      sonra: [{ tur: "sinav", id: "pano" }],
      oduller: [{ tur: "parca", id: "lcd-ekran" }],
      odulKarti: { baslik: "Pano hazır!", metin: "Dört sensörü sırayla dinleyen bir program yazdın. Şimdi panoyu kapının yanına as." },
      atlama: { bolge: "divrigi", giris: "masa-onu" }
    },
    {
      id: "pano", bolge: "divrigi",
      hedef: "Panoyu batı kapısının yanına as; bir öğleden ikindiye kadar izle",
      aciklama: "Ziyaretçiler gelecek, güneş batı kapısına dönecek.",
      isaret: { yer: "pano", yukseklik: 3 },
      baslarken: [{ tur: "diyalog", id: "pano-as" }],
      etkilesim: { yer: "pano", yazi: "Panoyu çalıştır", eylemler: [{ tur: "uygulama", id: "pano" }] },
      bitis: { tur: "uygulama", id: "pano" },
      sonra: [{ tur: "diyalog", id: "pano-tamam" }],
      oduller: [{ tur: "kart", id: "darussifa" }],
      odulKarti: { baslik: "Pano kapıda!", metin: "Ziyaretçileri saydı, gölge vaktini haber verdi, butona basana caminin yaşını söyledi." },
      atlama: { bolge: "divrigi", giris: "pano-onu" }
    },
    {
      id: "davet", bolge: "divrigi",
      hedef: "Selim Hoca'nın mektubunu oku",
      aciklama: "Mihmandar Ayşe Hanım'da bir mektup var.",
      isaret: { yer: "mihmandar", yukseklik: 2.6 },
      etkilesim: { yer: "mihmandar", yazi: "Mektubu al", eylemler: [{ tur: "diyalog", id: "davet" }] },
      bitis: { tur: "etkilesim", yer: "mihmandar" },
      atlama: { bolge: "divrigi", giris: "varis" }
    }
  ],
  bitisKarti: {
    baslik: "Bütün parçalar tamam!",
    metin: "Servo, sensörler, tekerlekler, LCD… Sumo robotunun bütün parçalarını topladın. Selim Hoca seni Sivas Robot Sumo Turnuvası'na çağırıyor.",
    siradaki: "Sivas'a dön, sumo robotunu kur ve turnuvaya katıl."
  }
};
