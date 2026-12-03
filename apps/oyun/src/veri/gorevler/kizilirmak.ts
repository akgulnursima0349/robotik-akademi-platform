import type { Gorev } from "../../gorev/tipler";

export const KIZILIRMAK: Gorev = {
  id: "kizilirmak",
  etiket: "1. Bölüm",
  ad: "Kızılırmak'ın ışığı",
  ozet: "Kangal'da Karabaş'la tanış, çobanın fenerini onar, Eğri Köprü'de ışıkla konuş ve karanlık ormanı geçip kulübeye var.",
  adimlar: [
    {
      id: "karabas", bolge: "kangal",
      hedef: "Kamptaki Kangal yavrusunun yanına git",
      aciklama: "Bir Kangal yavrusu çadırların yanında seni bekliyor.",
      isaret: { yer: "karabas", yukseklik: 2.2 },
      baslarken: [{ tur: "diyalog", id: "giris" }],
      bitis: { tur: "yaklas", hedef: "karabas", uzaklik: 4 },
      sonra: [{ tur: "diyalog", id: "karabas" }],
      oduller: [{ tur: "kart", id: "kangal" }],
      ortam: { gece: 0.3 },
      atlama: { bolge: "kangal", giris: "baslangic" }
    },
    {
      id: "sandik", bolge: "kangal",
      hedef: "Kamptaki eski sandığı bul ve aç",
      aciklama: "Eski bir sandık kampın kenarında parlıyor.",
      isaret: { yer: "sandik", yukseklik: 1.8 },
      etkilesim: { yer: "sandik", yazi: "Sandığı aç", eylemler: [{ tur: "sandikAc" }, { tur: "diyalog", id: "sandik" }] },
      bitis: { tur: "etkilesim", yer: "sandik" },
      oduller: [{ tur: "aksesuar", id: "gozluk", tak: true }, { tur: "kart", id: "koy-evleri" }],
      odulKarti: { baslik: "Gözlük buldun!", metin: "Hemen taktın. Çantadan (I) çıkarıp yeniden takabilirsin." },
      ortam: { gece: 0.3 },
      atlama: { bolge: "kangal", giris: "baslangic" }
    },
    {
      id: "cadir", bolge: "kangal",
      hedef: "Hava kararıyor. Halil Dayı'nın fenerini onar",
      aciklama: "Çadırdaki masada LED devresi kurup kodunu yaz.",
      isaret: { yer: "cadir", yukseklik: 3.4 },
      etkilesim: { yer: "cadir", yazi: "Çalışma masasına otur", eylemler: [{ tur: "diyalog", id: "cadir" }, { tur: "lab", lab: "fener" }] },
      bitis: { tur: "lab", lab: "fener" },
      sonra: [{ tur: "diyalog", id: "fener" }],
      oduller: [
        { tur: "parca", id: "arduino-uno" }, { tur: "parca", id: "breadboard" }, { tur: "parca", id: "jumper", adet: 3 },
        { tur: "parca", id: "led-kirmizi" }, { tur: "parca", id: "direnc-220" }, { tur: "aksesuar", id: "el-feneri", tak: true }
      ],
      odulKarti: { baslik: "Feneri onardın!", metin: "LED devren çalıştı. Kampın feneri senin programınla yanıyor; el fenerin de yanında." },
      ortam: { gece: 0.72 },
      atlama: { bolge: "kangal", giris: "cadir-onu" }
    },
    {
      id: "durak", bolge: "kangal",
      hedef: "Köy meydanındaki durağa git, minibüse bin",
      aciklama: "Minibüs seni Sivas'a, Kızılırmak'ın kıyısına götürecek.",
      isaret: { yer: "durak", yukseklik: 3 },
      etkilesim: { yer: "durak", yazi: "Minibüse bin", eylemler: [{ tur: "yolculuk", id: "sivas", bolge: "egri-kopru", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "egri-kopru" },
      ortam: { gece: 0.72 },
      atlama: { bolge: "kangal", giris: "cadir-onu" }
    },
    {
      id: "bekci", bolge: "egri-kopru",
      hedef: "Köprünün başındaki bekçiyle konuş",
      aciklama: "Köprünün ortasında onarım var; bekçi karşı yakadaki ustayla anlaşıyor.",
      isaret: { yer: "bekci", yukseklik: 2.6 },
      baslarken: [{ tur: "diyalog", id: "egri-varis" }],
      etkilesim: { yer: "bekci", yazi: "Bekçiyle konuş", eylemler: [{ tur: "diyalog", id: "bekci" }] },
      bitis: { tur: "etkilesim", yer: "bekci" },
      oduller: [{ tur: "kart", id: "egri-kopru" }, { tur: "kart", id: "kizilirmak" }],
      ortam: { gece: 0.45 },
      atlama: { bolge: "egri-kopru", giris: "varis" }
    },
    {
      id: "mors-lab", bolge: "egri-kopru",
      hedef: "Bekçinin masasında buton ve LED'le Mors fenerini kur",
      aciklama: "Butona basılıyken LED yansın; bıraktığında sönsün.",
      isaret: { yer: "masa", yukseklik: 2 },
      etkilesim: { yer: "masa", yazi: "Bekçinin masasına otur", eylemler: [{ tur: "lab", lab: "mors" }] },
      bitis: { tur: "lab", lab: "mors" },
      sonra: [{ tur: "diyalog", id: "mors" }],
      oduller: [{ tur: "parca", id: "buton" }],
      ortam: { gece: 0.45 },
      atlama: { bolge: "egri-kopru", giris: "masa-onu" }
    },
    {
      id: "mors-cevap", bolge: "egri-kopru",
      hedef: "Ustanın ışığını izle, Mors feneriyle cevap ver",
      aciklama: "Uzun, kısa, uzun: butona (E) basılı tut, bırak.",
      isaret: { yer: "usta-lamba", yukseklik: 4.2 },
      baslarken: [{ tur: "diyalog", id: "mors-cevap" }, { tur: "uygulama", id: "mors" }],
      etkilesim: { yer: "bekci", yazi: "Ustaya cevap ver", eylemler: [{ tur: "uygulama", id: "mors" }] },
      bitis: { tur: "uygulama", id: "mors" },
      sonra: [{ tur: "diyalog", id: "mors-dogru" }],
      odulKarti: { baslik: "Işıkla konuştun!", metin: "Buton, digitalRead ve if ile kendi Mors fenerini yaptın." },
      ortam: { gece: 0.5 },
      atlama: { bolge: "egri-kopru", giris: "masa-onu" }
    },
    {
      id: "kopru", bolge: "egri-kopru",
      hedef: "Eğri Köprü'den karşı yakaya geç",
      aciklama: "Kızılırmak boyunca batıdaki ormana yol var.",
      isaret: { yer: "yol", yukseklik: 2.6 },
      etkilesim: { yer: "yol", yazi: "Batıya, ormana yürü", eylemler: [{ tur: "yolculuk", id: "orman", bolge: "kizilirmak", giris: "varis" }] },
      bitis: { tur: "bolge", bolge: "kizilirmak" },
      ortam: { gece: 0.55 },
      atlama: { bolge: "egri-kopru", giris: "dogu-ucu" }
    },
    {
      id: "orman", bolge: "kizilirmak",
      hedef: "Pusula kuzeyi gösteriyor: köprüden geç, kuzeye git, kulübeyi bul",
      aciklama: "Fenerinle ormanı geç. Karabaş yanlış yöne gidersen havlar.",
      isaret: { yer: "kulube", yukseklik: 5 },
      baslarken: [{ tur: "diyalog", id: "orman" }],
      etkilesim: { yer: "kulube", yazi: "Kulübenin kapısını çal", eylemler: [{ tur: "sahne", id: "kulube" }] },
      bitis: { tur: "etkilesim", yer: "kulube" },
      ortam: { gece: 1, pusula: true },
      atlama: { bolge: "kizilirmak", giris: "varis" }
    }
  ],
  bitisKarti: {
    baslik: "Kulübeye vardın!",
    metin: "Selim Hoca seni kapıda karşıladı. Karabaş ocağın başında uyuyor.",
    siradaki: "Sıcaklık sensörüyle havayı ölç, donmadan yola çık."
  }
};
