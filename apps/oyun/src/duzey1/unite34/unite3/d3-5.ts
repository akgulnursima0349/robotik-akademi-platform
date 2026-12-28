import { Kur, ard, pinMod, yaz, bekle, eger, kars, aoku, seriBaslat, seriYaz, ton, tonDur } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut, OrtamDurumu } from "../tipler";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk, GUNDUZ_GECE, GUN_GECE_SENARYO } from "./ortak";

const UC_ORTAM: OrtamDurumu[] = [
  { id: "gunduz", etiket: "Gündüz", ortam: { isik: 800 } },
  { id: "aksam", etiket: "Akşam", ortam: { isik: 40 } },
  { id: "gece", etiket: "Gece", ortam: { isik: 5 } }
];
const UC_SENARYO = { sure: 10000, olaylar: [{ bas: 0, bit: 2500, ortam: "gunduz" }, { bas: 2500, bit: 5000, ortam: "aksam" }, { bas: 5000, bit: 7500, ortam: "gece" }, { bas: 7500, bit: 10000, ortam: "gunduz" }] };
const lamba = (esik: number, op: "<" | ">" = "<", a = "A0", l = 13) => ard([pinMod(l, "OUTPUT")], [eger([[kars(aoku(a), op, esik), [yaz(l, "HIGH")]]], [yaz(l, "LOW")])]);
const devre = new Kur().ldr("A0", 0).led("13", 8, "kirmizi", "ust", { id: "kirmizi" }).devre();
const devre2 = new Kur().ldr("A1", 0).led("12", 8, "yesil").devre();
const iki = new Kur().ldr("A0", 0).led("13", 8, "kirmizi", "ust", { id: "kirmizi" }).led("12", 8, "yesil", "alt", { id: "yesil" }).devre();
const ldrYalniz = new Kur().ldr("A0", 0).devre();
const alarm = new Kur().ldr("A0", 0).buzzer("8", 8, "alt").devre();
const GECE_LAMBASI: HerOlcut[] = [{ t: "led-ortamda", ortam: "gece", durum: "yanik", sure: 1500 }, { t: "led-ortamda", ortam: "gunduz", durum: "sonuk", sure: 1500 }];
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_analog_oku", "controls_if", "logic_compare", "kontrol_surekli"];
const ikiRenk = ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [eger([[kars(aoku("A0"), "<", 300), [yaz(13, "HIGH"), yaz(12, "LOW")]]], [yaz(13, "LOW"), yaz(12, "HIGH")])]);

const ders: Ders = {
  kimlik: "d1-3-5", no: "3.5", ad: "Işık sensörü", unite: 3,
  hedef: "LDR'yi 10 kΩ dirençle analog pine bağlar; ışık değerini seri ekranda izler; bir eşik değeriyle karanlıkta yanan lamba yapar ve eşiği ortama göre ayarlar.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Köprü lambası gündüz de yanıyor, Muhtar elektrik faturasına bakıp kaşlarını çattı.", "Lambaya bir göz takalım! Karanlığı görünce kendisi yansın."],
  kavram: [
    "LDR ışığa duyarlı bir dirençtir: üstüne ışık düştükçe direnci azalır.",
    "LDR'yi 10 kΩ dirençle birlikte bağlarız; aradaki nokta analog pine gider. Bu devrede ışık arttıkça okunan değer büyür (0–1023).",
    "Seri ekran, kartın okuduğu değerleri bilgisayarda görmemizi sağlar. Önce değerlere bakar, sonra eşik seçeriz.",
    "Eşik bir sınır sayısıdır: değer eşiğin altındaysa karanlık deriz ve lambayı yakarız."
  ],
  biliyor: "Sokak lambalarının tepesinde de küçük bir ışık sensörü vardır; akşam olunca lambaları o yakar.",
  etkinlik: [
    "Öğretmen sınıfın ışığını üç kez değiştirir: perdeler açık, perdeler kapalı, ışıklar kapalı. Öğrenciler her seferinde aydınlığı 0 ile 10 arasında puanlar.",
    "Tahtaya puanlar yazılır; sınıf \"lamba hangi puanın altında yansın\" diye bir eşik seçer.",
    "Tartışma: eşik çok yüksek olursa ne olur? Çok düşük olursa?"
  ],
  ogretmen: [
    "Benzetimde ortam düğmesiyle Gündüz, Akşam ve Gece arasında geçilir; seri ekranda değerler yaklaşık 830 (gündüz), 350 (akşam) ve 110 (gece) okunur.",
    "Gerçek LDR'de değerler sınıfın ışığına göre değişir. Kit sahnesinde önce seri ekrana bakıp eşiği sınıfa göre seçin.",
    "5. sahnedeki hata eşik karşılaştırmasının ters yazılması: lamba gündüz yanar, gece söner."
  ],
  gorseller: [
    ["ldr-foto", "LDR fotoğrafı: dalgalı yüzeyli küçük disk"],
    ["ldr-sembol", "LDR devre sembolü: direnç ve gelen ışık okları"],
    ["ldr-yerlesim", "LDR ve 10 kΩ direncin yerleşimi: 5V → LDR → A0 → 10 kΩ → GND"],
    ["seri-ekran", "Seri ekran görüntüsü: alt alta akan ışık değerleri"]
  ],
  yeniBloklar: ["ard_analog_oku", "ard_seri_baslat", "ard_seri_yaz"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Işığı gören direnç", yonerge: "Robi LDR'yi tanıtıyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["ldr-foto: el feneri yaklaşır, LDR'nin üstündeki sayı büyür.", "ldr-yerlesim: elektriğin yolu 5V'tan GND'ye parlar; A0 ortadaki noktayı okur.", "ldr-sembol: ışık okları dirence değer, direnç küçülür.", "seri-ekran: ışık değerleri alt alta akar; el feneri yaklaşınca sayılar büyür."],
        sorular: [
          { soru: "Bu devrede ışık artınca okunan değer ne olur?", resim: "ldr-yerlesim", secenekler: ["Büyür", "Küçülür", "Hiç değişmez"], dogru: 0, aciklama: "Işık artınca LDR'nin direnci azalır, A0'daki değer büyür." },
          { soru: "LDR'yi hangi pine bağlarız?", secenekler: ["Analog pin (A0)", "Dijital pin (13)"], dogru: 0, aciklama: "Işık değişen bir değerdir; analog pin 0–1023 arası okur." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Işık sensörünü bağla", yonerge: "LDR, direnç ve LED yerinde. Üç kabloyla LDR'yi 5V'a, A0'a ve GND'ye bağla.", ipucu: "LDR'nin sol ucu 5V'a; LDR ile direncin birleştiği sütun A0'a; direncin sağ ucu GND'ye.",
      tepsi: [["kablo", 5]], hazirDevre: cikar(devre, { kablo: [0, 1, 2] }), baslangic: lamba(300), programKilitli: true, etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: devre, cozum: lamba(300), basari: GECE_LAMBASI, senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "A0 kablosu yok", devre: cikar(devre, { kablo: [1] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "İkinci lamba", yonerge: "Boş tahtaya ışık sensörlü bir lamba kur. LDR A1'e, yeşil LED 12. pine bağlansın.",
      tepsi: tepsi(devre2), baslangic: lamba(300, "<", "A1", 12), programKilitli: true, etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: devre2, cozum: lamba(300, "<", "A1", 12), basari: GECE_LAMBASI, senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "A0'a bağlamak", devre: new Kur().ldr("A0", 0).led("12", 8, "yesil").devre() }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Canlı değer", yonerge: "Işık değerini yarım saniyede bir seri ekrana yaz. Ortam düğmesiyle gündüz ve geceyi dene.", ipucu: "Seri ekrana yaz bloğunun içine analog pin değeri A0 bloğunu koy.",
      hazirDevre: devre, bloklar: ["ard_seri_baslat", "ard_seri_yaz", "ard_analog_oku", "ard_bekle", "kontrol_surekli"], baslangic: ard([seriBaslat()], []), seriEkran: true, etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: devre, cozum: ard([seriBaslat()], [seriYaz(aoku("A0")), bekle(500)]), basari: [{ t: "seri-sayi" }], senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "seri başlatılmamış", prog: ard([], [seriYaz(aoku("A0")), bekle(500)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Gündüz yanan lamba", yonerge: "Lamba gündüz yanıyor, gece sönüyor. Programdaki hatayı bul.", ipucu: "Karanlıkta değer küçük mü büyük mü? Karşılaştırma işaretine bak.",
      hazirDevre: devre, bloklar: BLOK, baslangic: lamba(300, ">"), etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: devre, cozum: lamba(300), basari: GECE_LAMBASI, senaryo: GUN_GECE_SENARYO, yanlislar: [] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Eşiği ayarla", yonerge: "Muhtar lambanın akşam da yanmasını istiyor. Eşiği değiştir; lamba akşam ve gece yansın, gündüz sönsün.", ipucu: "Seri ekranda akşamın değeri kaç? Eşik ondan büyük, gündüzün değerinden küçük olmalı.",
      hazirDevre: devre, bloklar: BLOK, baslangic: lamba(300), etkilesim: "ortam düğmesi (Gündüz, Akşam, Gece)", seriEkran: true,
      ortamlar: UC_ORTAM, cozumDevre: devre, cozum: lamba(500),
      basari: [{ t: "led-ortamda", ortam: "aksam", durum: "yanik", sure: 1500 }, { t: "led-ortamda", ortam: "gece", durum: "yanik", sure: 1500 }, { t: "led-ortamda", ortam: "gunduz", durum: "sonuk", sure: 1500 }], senaryo: UC_SENARYO,
      yanlislar: [{ ad: "eşik çok büyük", prog: lamba(900) }, { ad: "eşik çok küçük", prog: lamba(100) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Yeşil ve kırmızı", yonerge: "Alt yarıya 12. pine bağlı yeşil bir LED ekle. Aydınlıkta yeşil, karanlıkta kırmızı yansın.", ipucu: "Değilse kısmında kırmızıyı söndür, yeşili yak.",
      tepsi: tepsi(iki, devre), hazirDevre: devre, bloklar: BLOK, baslangic: lamba(300), etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: iki, cozum: ikiRenk,
      basari: [{ t: "durum", kosul: { ortam: "gece" }, beklenen: [yanik("kirmizi"), sonuk("yesil")], sure: 1000 }, { t: "durum", kosul: { ortam: "gunduz" }, beklenen: [sonuk("kirmizi"), yanik("yesil")], sure: 1000 }], senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "yeşil hiç yanmıyor", prog: lamba(300) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Sabah alarmı", yonerge: "Değirmenci Dede güneş doğunca uyanmak istiyor. Alt yarıya 8. pine bağlı bir buzzer ekle; aydınlıkta la notası çalsın, karanlıkta sussun.", ipucu: "Değer 600'den büyükse çal, değilse buzzer'ı sustur.",
      tepsi: tepsi(alarm, ldrYalniz), hazirDevre: ldrYalniz, bloklar: ["ard_analog_oku", "controls_if", "logic_compare", "ard_ton", "ard_ton_dur", "kontrol_surekli"], baslangic: ard([], []), etkilesim: "ortam düğmesi",
      ortamlar: GUNDUZ_GECE, cozumDevre: alarm, cozum: ard([], [eger([[kars(aoku("A0"), ">", 600), [ton(8, 440, 200)]]], [tonDur(8)])]),
      basari: [{ t: "durum", kosul: { ortam: "gunduz" }, beklenen: [{ ses: 440 }], sure: 1000 }, { t: "durum", kosul: { ortam: "gece" }, beklenen: [{ ses: null }], sure: 1000 }], senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "gece çalıyor", prog: ard([], [eger([[kars(aoku("A0"), "<", 600), [ton(8, 440, 200)]]], [tonDur(8)])]) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Köy yolu lambaları", yonerge: "Gündüz iki lamba da sönük olsun, akşam yalnız yeşil yansın, gece ikisi de yansın. Değilse eğer kısmını kullan.",
      hazirDevre: iki, bloklar: BLOK, etkilesim: "ortam düğmesi (Gündüz, Akşam, Gece)", seriEkran: true, ortamlar: UC_ORTAM, cozumDevre: iki,
      cozum: ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [eger([[kars(aoku("A0"), "<", 200), [yaz(13, "HIGH"), yaz(12, "HIGH")]], [kars(aoku("A0"), "<", 600), [yaz(13, "LOW"), yaz(12, "HIGH")]]], [yaz(13, "LOW"), yaz(12, "LOW")])]),
      basari: [{ t: "durum", kosul: { ortam: "gece" }, beklenen: [yanik("kirmizi"), yanik("yesil")], sure: 1000 }, { t: "durum", kosul: { ortam: "aksam" }, beklenen: [sonuk("kirmizi"), yanik("yesil")], sure: 1000 }, { t: "durum", kosul: { ortam: "gunduz" }, beklenen: [sonuk("hepsi")], sure: 1000 }],
      senaryo: UC_SENARYO, yanlislar: [{ ad: "iki seviye", prog: ikiRenk }] },
    kit(10, "Gerçek gece lambası", "Gerçek breadboard'a ışık sensörlü lambayı kur. Seri ekrandaki değerlere bakıp eşiği sınıfına göre seç.", 2, [...KIT_TEMEL, ["ldr", 1], ["r10k", 1], ["led-kirmizi", 1], ["r220", 1], ["kablo", 5]],
      ["2. sahnedeki devreyi gerçek breadboard'a kur.", "Öğretmenin baksın, USB'yi tak ve 4. sahnedeki programla seri ekrandaki değerlere bak.", "LDR'yi elinle kapat: değer kaça düşüyor? Eşiği bu iki değerin arasından seç.", "2. sahnenin programını yeni eşikle yükle; LDR'yi kapatınca lamba yanıyor mu?"],
      [...GUVENLIK_TEMEL])
  ]
};
export default ders;
