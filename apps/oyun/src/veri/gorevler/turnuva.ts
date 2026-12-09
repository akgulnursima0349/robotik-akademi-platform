import type { Gorev } from "../../gorev/tipler";

/** 4. perde: Sivas Robot Sumo Turnuvası. Toplanan parçalarla mBot sumo robotu olur; program bloklarla ya da metinle yazılır. */
export const TURNUVA: Gorev = {
  id: "turnuva",
  etiket: "6. Bölüm",
  ad: "Robot Sumo Turnuvası",
  ozet: "Sivas'a dön, topladığın parçalarla sumo robotunu kur, programla; turnuvada üç rakibi yenip şampiyon ol.",
  adimlar: [
    {
      id: "sivas-don", bolge: "divrigi",
      hedef: "Sivas minibüsüne bin, turnuvaya git",
      aciklama: "Minibüs caminin önündeki meydanın ucunda.",
      isaret: { yer: "durak", yukseklik: 3.4 },
      etkilesim: { yer: "durak", yazi: "Sivas minibüsüne bin", eylemler: [{ tur: "yolculuk", id: "turnuva", bolge: "sivas-merkez", giris: "turnuva" }] },
      bitis: { tur: "bolge", bolge: "sivas-merkez" },
      atlama: { bolge: "divrigi", giris: "durak" }
    },
    {
      id: "turnuva-hoca", bolge: "sivas-merkez",
      hedef: "Turnuva sahnesinin önünde Selim Hoca'yla konuş",
      aciklama: "Sahne caddenin batısında, Gök Medrese'ye giden yolun üstünde.",
      isaret: { yer: "turnuva-hoca", yukseklik: 2.8 },
      etkilesim: { yer: "turnuva-hoca", yazi: "Selim Hoca'yla konuş", eylemler: [{ tur: "diyalog", id: "turnuva-hoca" }] },
      bitis: { tur: "etkilesim", yer: "turnuva-hoca" },
      atlama: { bolge: "sivas-merkez", giris: "turnuva" }
    },
    {
      id: "robot-kur", bolge: "sivas-merkez",
      hedef: "Masada parçaları mBot'a tak: sumo robotunu kur",
      aciklama: "Oyun boyunca topladığın parçalar çantanda.",
      isaret: { yer: "arena-masa", yukseklik: 2 },
      etkilesim: { yer: "arena-masa", yazi: "Robotu kur", eylemler: [{ tur: "uygulama", id: "robot" }] },
      bitis: { tur: "uygulama", id: "robot" },
      odulKarti: { baslik: "Sumo robotu hazır!", metin: "Tekerlekler, ultrasonik göz, çizgi sensörü, LCD… Hepsi mBot'un üstünde. Şimdi ona dövüşmeyi öğret." },
      atlama: { bolge: "sivas-merkez", giris: "arena-masa" }
    },
    {
      id: "sumo-lab", bolge: "sivas-merkez",
      hedef: "Sumo robotunu programla",
      aciklama: "Önce ringin kenarını görsün, sonra rakibi bulup itsin.",
      isaret: { yer: "arena-masa", yukseklik: 2 },
      etkilesim: { yer: "arena-masa", yazi: "Masaya otur", eylemler: [{ tur: "lab", lab: "sumo" }] },
      bitis: { tur: "lab", lab: "sumo" },
      sonra: [{ tur: "sinav", id: "sumo" }],
      odulKarti: { baslik: "Robot maça hazır!", metin: "Kenarı gören, rakibi arayan ve görünce saldıran bir program yazdın. Hakeme kaydını yaptır." },
      atlama: { bolge: "sivas-merkez", giris: "arena-masa" }
    },
    {
      id: "hakem", bolge: "sivas-merkez",
      hedef: "Hakem Zeynep Hanım'a robotunu kaydettir",
      aciklama: "Ringin önünde, sahnenin basamaklarında.",
      isaret: { yer: "hakem", yukseklik: 2.6 },
      etkilesim: { yer: "hakem", yazi: "Hakemle konuş", eylemler: [{ tur: "diyalog", id: "hakem" }] },
      bitis: { tur: "etkilesim", yer: "hakem" },
      atlama: { bolge: "sivas-merkez", giris: "turnuva" }
    },
    {
      id: "sumo-1", bolge: "sivas-merkez",
      hedef: "1. maç: Dönerek arayan robota karşı",
      aciklama: "Üç rauntta ikiyi alan kazanır. Kaybedersen masaya dönüp programını geliştir.",
      isaret: { yer: "ring", yukseklik: 2.4 },
      etkilesim: { yer: "ring", yazi: "Robotu ringe koy", eylemler: [{ tur: "uygulama", id: "sumo-1" }] },
      bitis: { tur: "uygulama", id: "sumo-1" },
      odulKarti: { baslik: "İlk maç senin!", metin: "Dönerek arayan robot ringin dışında. Sıradaki rakip kaçmayı seviyor." },
      atlama: { bolge: "sivas-merkez", giris: "turnuva" }
    },
    {
      id: "sumo-2", bolge: "sivas-merkez",
      hedef: "Yarı final: Kaçan robota karşı",
      aciklama: "Rakip seni görünce kaçıyor; kenara yaklaşınca dikkat.",
      isaret: { yer: "ring", yukseklik: 2.4 },
      etkilesim: { yer: "ring", yazi: "Robotu ringe koy", eylemler: [{ tur: "uygulama", id: "sumo-2" }] },
      bitis: { tur: "uygulama", id: "sumo-2" },
      odulKarti: { baslik: "Finaldesin!", metin: "Kaçan robot kenarda yakalandı. Finalde turnuvanın en sert robotu, Saldıran var." },
      atlama: { bolge: "sivas-merkez", giris: "turnuva" }
    },
    {
      id: "sumo-3", bolge: "sivas-merkez",
      hedef: "Final: Saldıran robota karşı",
      aciklama: "Rakip ilk saniyeden üstüne gelir. Kenarı gören ve hızlı dönen robot kazanır.",
      isaret: { yer: "ring", yukseklik: 2.4 },
      etkilesim: { yer: "ring", yazi: "Final maçını başlat", eylemler: [{ tur: "uygulama", id: "sumo-3" }] },
      bitis: { tur: "uygulama", id: "sumo-3" },
      sonra: [{ tur: "diyalog", id: "sampiyon" }],
      oduller: [{ tur: "aksesuar", id: "madalya", tak: true }],
      odulKarti: { baslik: "Şampiyon!", metin: "Sivas Robot Sumo Turnuvası'nın şampiyonu senin robotun. Kupa sahnede, madalya boynunda." },
      atlama: { bolge: "sivas-merkez", giris: "turnuva" }
    }
  ],
  bitisKarti: {
    baslik: "Sivas'ın robot şampiyonu!",
    metin: "Kangal'daki bir LED'den turnuva kupasına: devre kurdun, sensör okudun, robot programladın; Sivas'ın köprülerini, kapılarını, gölünü ve madenini gezdin. Karabaş da hep yanındaydı.",
    siradaki: "Dilediğin yere git: minibüs durağından Gökpınar Gölü'ne, Balıklı Kaplıca'ya ve Âşık Veysel'in köyüne yolculuklar var; sahnenin yanındaki ikinci masada arkadaşınla dostluk maçı yapabilirsin."
  }
};
