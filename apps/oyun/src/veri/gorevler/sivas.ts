import type { Gorev } from "../../gorev/tipler";

/** 2. perde: Sivas şehri. Hafik'ten dolmuşla gara gelinir; dört ustaya yardım edilir; Divriği treniyle yaylaya gidilir. */
export const SIVAS: Gorev = {
  id: "sivas",
  etiket: "3. Bölüm",
  ad: "Sivas şehri",
  ozet: "Sivas Garı'nın hemzemin geçidini, değirmenin kanal kapağını, Gök Medrese'nin çini ışığını ve Kongre Binası'nın rehber robotunu onar; Divriği treniyle yaylaya git.",
  adimlar: [
    {
      id: "sivas-yol", bolge: "hafik",
      hedef: "Duraktan dolmuşa bin, Sivas'a git",
      aciklama: "Durak, iskeleye inen yolun başında.",
      isaret: { yer: "durak", yukseklik: 3 },
      etkilesim: { yer: "durak", yazi: "Sivas dolmuşuna bin", eylemler: [{ tur: "yolculuk", id: "sivas-gar", bolge: "sivas-gar", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "sivas-gar" },
      ortam: { gece: 0.3 },
      atlama: { bolge: "hafik", giris: "varis" }
    },
    {
      id: "makasci", bolge: "sivas-gar",
      hedef: "Hemzemin geçitteki makasçıyla konuş",
      aciklama: "Makasçı Ahmet Usta geçidin yanındaki kulübede.",
      isaret: { yer: "makasci", yukseklik: 2.6 },
      etkilesim: { yer: "makasci", yazi: "Makasçıyla konuş", eylemler: [{ tur: "diyalog", id: "makasci" }] },
      bitis: { tur: "etkilesim", yer: "makasci" },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-gar", giris: "varis" }
    },
    {
      id: "gar-lab", bolge: "sivas-gar",
      hedef: "Makasçının masasında geçidin bariyerini ve lambalarını kur",
      aciklama: "Tren gelince bariyer (servo) insin, iki lamba sırayla yanıp sönsün.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Makasçının masasına otur", eylemler: [{ tur: "lab", lab: "gar" }] },
      bitis: { tur: "lab", lab: "gar" },
      sonra: [{ tur: "sinav", id: "gar" }],
      oduller: [{ tur: "parca", id: "servo" }],
      odulKarti: { baslik: "Geçidin düzeneği hazır!", metin: "Servo, buton ve millis ile tren gelince inen bir bariyer kurdun. Şimdi gerçek treni bekle." },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-gar", giris: "masa-onu" }
    },
    {
      id: "gar-tren", bolge: "sivas-gar",
      hedef: "Geçidin yanında treni bekle: bariyer zamanında inecek mi?",
      aciklama: "Geçidin yanına git; tren birazdan gelecek.",
      isaret: { yer: "gecit", yukseklik: 4 },
      baslarken: [{ tur: "diyalog", id: "gar-bekle" }],
      etkilesim: { yer: "gecit", yazi: "Treni bekle", eylemler: [{ tur: "uygulama", id: "gar" }] },
      bitis: { tur: "uygulama", id: "gar" },
      sonra: [{ tur: "diyalog", id: "gar-tamam" }],
      oduller: [{ tur: "kart", id: "sivas-gari" }],
      odulKarti: { baslik: "Tren güvenle geçti!", metin: "Bariyer tam zamanında indi, lambalar sırayla yandı. Senin programın Sivas Garı'nın geçidini koruyor." },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-gar", giris: "gecit" }
    },
    {
      id: "degirmen-yol", bolge: "sivas-gar",
      hedef: "Şehrin güneyindeki değirmene git",
      aciklama: "Değirmen yolu garın batısından başlar.",
      isaret: { yer: "sehir-yolu", yukseklik: 3 },
      etkilesim: { yer: "sehir-yolu", yazi: "Değirmene yürü", eylemler: [{ tur: "yolculuk", id: "degirmen", bolge: "degirmen", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "degirmen" },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-gar", giris: "sehir-yolu" }
    },
    {
      id: "degirmenci", bolge: "degirmen",
      hedef: "Değirmenci Hasan Dayı'yla konuş",
      aciklama: "Değirmenin önünde çuvalları diziyor.",
      isaret: { yer: "degirmenci", yukseklik: 2.6 },
      etkilesim: { yer: "degirmenci", yazi: "Değirmenciyle konuş", eylemler: [{ tur: "diyalog", id: "degirmenci" }] },
      bitis: { tur: "etkilesim", yer: "degirmenci" },
      ortam: { gece: 0.15 },
      atlama: { bolge: "degirmen", giris: "varis" }
    },
    {
      id: "degirmen-lab", bolge: "degirmen",
      hedef: "Masada kanal kapağını düğmeyle ayarlanır yap",
      aciklama: "Potansiyometre ile servo: düğme ne kadar çevrilirse kapak o kadar açılsın.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Değirmencinin masasına otur", eylemler: [{ tur: "lab", lab: "degirmen" }] },
      bitis: { tur: "lab", lab: "degirmen" },
      sonra: [{ tur: "sinav", id: "degirmen" }],
      oduller: [{ tur: "parca", id: "potansiyometre" }],
      odulKarti: { baslik: "Kapak düğmeyi izliyor!", metin: "analogRead ve map ile düğmenin konumunu kapağın açısına çevirdin. Şimdi kanalda dene." },
      ortam: { gece: 0.15 },
      atlama: { bolge: "degirmen", giris: "masa-onu" }
    },
    {
      id: "degirmen-un", bolge: "degirmen",
      hedef: "Kanalın başında düğmeyi çevir: çark ne yavaş ne hızlı dönsün",
      aciklama: "Kapak yarıya kadar açıkken taşlar unu tam öğütür.",
      isaret: { yer: "kanal", yukseklik: 3 },
      baslarken: [{ tur: "diyalog", id: "degirmen-kanal" }],
      etkilesim: { yer: "kanal", yazi: "Kapağın düğmesini çevir", eylemler: [{ tur: "uygulama", id: "degirmen" }] },
      bitis: { tur: "uygulama", id: "degirmen" },
      sonra: [{ tur: "diyalog", id: "degirmen-tamam" }],
      oduller: [{ tur: "kart", id: "degirmen" }],
      odulKarti: { baslik: "Un öğütüldü!", metin: "Kanal kapağını kendi programınla ayarladın; çark tam kıvamında döndü." },
      ortam: { gece: 0.15 },
      atlama: { bolge: "degirmen", giris: "kanal" }
    },
    {
      id: "medrese-yol", bolge: "degirmen",
      hedef: "Şehir merkezine, Gök Medrese'ye git",
      aciklama: "Yol değirmenin kuzeyinden şehre çıkar.",
      isaret: { yer: "sehir-yolu", yukseklik: 3 },
      etkilesim: { yer: "sehir-yolu", yazi: "Şehir merkezine yürü", eylemler: [{ tur: "yolculuk", id: "merkez", bolge: "sivas-merkez", giris: "medrese" }] },
      bitis: { tur: "bolge", bolge: "sivas-merkez" },
      ortam: { gece: 0.15 },
      atlama: { bolge: "degirmen", giris: "sehir-yolu" }
    },
    {
      id: "cini-ustasi", bolge: "sivas-merkez",
      hedef: "Gök Medrese'nin önündeki çini ustasıyla konuş",
      aciklama: "Zehra Hanım atölye panosunun başında.",
      isaret: { yer: "cini-ustasi", yukseklik: 2.6 },
      etkilesim: { yer: "cini-ustasi", yazi: "Çini ustasıyla konuş", eylemler: [{ tur: "diyalog", id: "cini-ustasi" }] },
      bitis: { tur: "etkilesim", yer: "cini-ustasi" },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-merkez", giris: "medrese" }
    },
    {
      id: "medrese-lab", bolge: "sivas-merkez",
      hedef: "Atölyenin masasında RGB LED'le çini renklerini karıştır",
      aciklama: "Firuze, lacivert ve beyazı sırayla göster.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Atölyenin masasına otur", eylemler: [{ tur: "lab", lab: "medrese" }] },
      bitis: { tur: "lab", lab: "medrese" },
      sonra: [{ tur: "sinav", id: "medrese" }],
      oduller: [{ tur: "parca", id: "rgb-led" }],
      odulKarti: { baslik: "Renkler hazır!", metin: "analogWrite ile kırmızı, yeşil ve mavi ışığı karıştırıp Gök Medrese'nin üç rengini elde ettin." },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-merkez", giris: "masa-onu" }
    },
    {
      id: "medrese-pano", bolge: "sivas-merkez",
      hedef: "Işığı panoya tut: eksik çinilerin rengi tutacak mı?",
      aciklama: "Pano çini ustasının yanında.",
      isaret: { yer: "pano", yukseklik: 3 },
      etkilesim: { yer: "pano", yazi: "Işığı panoya tut", eylemler: [{ tur: "diyalog", id: "medrese-pano" }, { tur: "uygulama", id: "medrese" }] },
      bitis: { tur: "uygulama", id: "medrese" },
      sonra: [{ tur: "diyalog", id: "medrese-tamam" }],
      oduller: [{ tur: "kart", id: "gok-medrese" }],
      odulKarti: { baslik: "Pano tamamlandı!", metin: "Programının karıştırdığı renkler eksik çinilere birebir uydu." },
      ortam: { gece: 0.2 },
      atlama: { bolge: "sivas-merkez", giris: "pano-onu" }
    },
    {
      id: "gorevli", bolge: "sivas-merkez",
      hedef: "Kongre Binası'na git, müze görevlisiyle konuş",
      aciklama: "Kongre Binası caddenin kuzey ucunda.",
      isaret: { yer: "gorevli", yukseklik: 2.6 },
      etkilesim: { yer: "gorevli", yazi: "Müze görevlisiyle konuş", eylemler: [{ tur: "diyalog", id: "gorevli" }] },
      bitis: { tur: "etkilesim", yer: "gorevli" },
      ortam: { gece: 0.25 },
      atlama: { bolge: "sivas-merkez", giris: "kongre" }
    },
    {
      id: "kongre-lab", bolge: "sivas-merkez",
      hedef: "Rehber robota girişten kongre salonuna giden rotayı öğret",
      aciklama: "Yerde çizgi yok: süreli hareketlerle git.",
      isaret: { yer: "kongre-masa", yukseklik: 2 },
      etkilesim: { yer: "kongre-masa", yazi: "Görevlinin masasına otur", eylemler: [{ tur: "lab", lab: "kongre" }] },
      bitis: { tur: "lab", lab: "kongre" },
      sonra: [{ tur: "sinav", id: "kongre" }],
      oduller: [{ tur: "parca", id: "tekerlek" }],
      odulKarti: { baslik: "Rota hazır!", metin: "Süreli hareketlerle robotun yolunu buldun: dene, bak, süreyi düzelt." },
      ortam: { gece: 0.25 },
      atlama: { bolge: "sivas-merkez", giris: "kongre-masa" }
    },
    {
      id: "kongre-tur", bolge: "sivas-merkez",
      hedef: "Meydanda rehber robotun turunu izle",
      aciklama: "Robot senin rotanla kapıya gidecek.",
      isaret: { yer: "rota", yukseklik: 2.5 },
      baslarken: [{ tur: "diyalog", id: "kongre-tur" }],
      etkilesim: { yer: "rota", yazi: "Robotu çalıştır", eylemler: [{ tur: "uygulama", id: "kongre" }] },
      bitis: { tur: "uygulama", id: "kongre" },
      sonra: [{ tur: "diyalog", id: "kongre-tamam" }],
      oduller: [{ tur: "kart", id: "kongre-binasi" }],
      odulKarti: { baslik: "Rehber robot kapıda!", metin: "Robot senin rotanla meydanı geçti ve kongre salonunun kapısında durdu." },
      ortam: { gece: 0.25 },
      atlama: { bolge: "sivas-merkez", giris: "rota-onu" }
    },
    {
      id: "divrigi-tren", bolge: "sivas-merkez",
      hedef: "Gara git, Divriği trenine bin",
      aciklama: "Gara giden yol caddenin ortasından ayrılır.",
      isaret: { yer: "gar-yolu", yukseklik: 3 },
      etkilesim: { yer: "gar-yolu", yazi: "Divriği trenine bin", eylemler: [{ tur: "yolculuk", id: "divrigi", bolge: "yayla", giris: "kapi" }] },
      bitis: { tur: "bolge", bolge: "yayla" },
      oduller: [{ tur: "kart", id: "divrigi-ulu-camii" }],
      ortam: { gece: 0.4 },
      atlama: { bolge: "sivas-merkez", giris: "gar" }
    }
  ],
  bitisKarti: {
    baslik: "Sivas'tan Divriği'ye!",
    metin: "Geçidi, değirmeni, çini panosunu ve rehber robotu onardın; çantanda dört yeni parça var. Divriği treni seni yaylaya getirdi.",
    siradaki: "Maden istasyonunda Selim Hoca seni bekliyor."
  }
};
