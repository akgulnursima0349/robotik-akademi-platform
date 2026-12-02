import type { Gorev } from "../../gorev/tipler";

export const KIZILIRMAK: Gorev = {
  id: "kizilirmak",
  etiket: "1. Bölüm",
  ad: "Kızılırmak'ın ışığı",
  ozet: "Karabaş'ı bul, el fenerini kendin yap ve karanlık ormanı geçip kulübeye var.",
  adimlar: [
    {
      id: "karabas", bolge: "kizilirmak",
      hedef: "Nehir kıyısındaki Kangal'ın yanına git",
      aciklama: "Karabaş nehrin kıyısında seni bekliyor.",
      isaret: { yer: "karabas", yukseklik: 2.2 },
      baslarken: [{ tur: "diyalog", id: "giris" }],
      bitis: { tur: "yaklas", hedef: "karabas", uzaklik: 4 },
      oduller: [{ tur: "kart", id: "kangal" }],
      ortam: { gece: 0.3 },
      atlama: { bolge: "kizilirmak", giris: "baslangic" }
    },
    {
      id: "sandik", bolge: "kizilirmak",
      hedef: "Ağaçların arasında parlayan sandığı bul ve aç",
      aciklama: "Eski bir sandık ağaçların arasında parlıyor.",
      isaret: { yer: "sandik", yukseklik: 1.8 },
      baslarken: [{ tur: "diyalog", id: "karabas" }],
      etkilesim: { yer: "sandik", yazi: "Sandığı aç", eylemler: [{ tur: "sandikAc" }, { tur: "diyalog", id: "sandik" }] },
      bitis: { tur: "etkilesim", yer: "sandik" },
      oduller: [{ tur: "aksesuar", id: "gozluk", tak: true }, { tur: "kart", id: "kizilirmak" }],
      odulKarti: { baslik: "Gözlük buldun!", metin: "Hemen taktın. Çantadan (I) çıkarıp yeniden takabilirsin." },
      ortam: { gece: 0.3 },
      atlama: { bolge: "kizilirmak", giris: "baslangic" }
    },
    {
      id: "cadir", bolge: "kizilirmak",
      hedef: "Hava kararıyor. Kamptaki çadıra git ve el fenerini yap",
      aciklama: "Çadırdaki masada LED devresi kurup kodunu yaz.",
      isaret: { yer: "cadir", yukseklik: 3.4 },
      etkilesim: { yer: "cadir", yazi: "Çalışma masasına otur", eylemler: [{ tur: "diyalog", id: "cadir" }, { tur: "lab", lab: "fener" }] },
      bitis: { tur: "lab", lab: "fener" },
      oduller: [
        { tur: "parca", id: "arduino-uno" }, { tur: "parca", id: "breadboard" }, { tur: "parca", id: "jumper", adet: 3 },
        { tur: "parca", id: "led-kirmizi" }, { tur: "parca", id: "direnc-220" }, { tur: "aksesuar", id: "el-feneri", tak: true }
      ],
      odulKarti: { baslik: "Feneri yaptın!", metin: "LED devren çalıştı. Şimdi karanlık ormandan geçebilirsin." },
      ortam: { gece: 0.72 },
      atlama: { bolge: "kizilirmak", konum: [-4, -12.6], bakis: 2.6 }
    },
    {
      id: "orman", bolge: "kizilirmak",
      hedef: "Pusula güneyi gösteriyor: hep güneye git, kulübeyi bul",
      aciklama: "Fenerinle ormanı geç. Karabaş yanlış yöne gidersen havlar.",
      isaret: { yer: "kulube", yukseklik: 5 },
      baslarken: [{ tur: "diyalog", id: "orman" }],
      etkilesim: { yer: "kulube", yazi: "Kulübenin kapısını çal", eylemler: [] },
      bitis: { tur: "etkilesim", yer: "kulube" },
      ortam: { gece: 1, pusula: true },
      atlama: { bolge: "kizilirmak", konum: [1, 106], bakis: 0 }
    }
  ],
  bitisKarti: {
    baslik: "Kulübeye vardın!",
    metin: "Kapıyı yaşlı bir bilim insanı açtı. Karabaş ateşin yanına kıvrıldı bile.",
    siradaki: "Sıcaklık sensörüyle havayı ölç, donmadan yola çık."
  }
};
