import { Kur, ard, pinMod, yaz, bekle, eger, kars, mesafe, seriBaslat, seriYaz, ton, tonDur, ata, dg, islem } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk, yaklas, uzaklas } from "./ortak";

const m = () => mesafe(7, 8);
const uyar = ard([], [eger([[kars(m(), "<", 20), [ton(10, 440, 100)]]], [tonDur(10)]), bekle(100)]);
const isik = ard([pinMod(13, "OUTPUT")], [eger([[kars(m(), "<", 20), [yaz(13, "HIGH")]]], [yaz(13, "LOW")]), bekle(100)]);
const zil = new Kur().hcsr04("7", "8", 0, 60).buzzer("10", 6).devre();
const zilTers = new Kur().hcsr04("7", "8", 0, 60, { ters: true }).buzzer("10", 6).devre();
const lambali = new Kur().hcsr04("7", "8", 0, 60).led("13", 6).devre();
const tam = new Kur().hcsr04("7", "8", 0, 60).buzzer("10", 6).led("13", 10).devre();
const UYARI: HerOlcut[] = [{ t: "durum", kosul: { mesafe: [2, 19] }, beklenen: [{ ses: "var" }], sure: 1000 }, { t: "durum", kosul: { mesafe: [25, 400] }, beklenen: [{ ses: null }], sure: 1000 }];
const ISIK: HerOlcut[] = [{ t: "durum", kosul: { mesafe: [2, 19] }, beklenen: [yanik()], sure: 1000 }, { t: "durum", kosul: { mesafe: [25, 400] }, beklenen: [sonuk()], sure: 1000 }];
const BLOK = ["ard_mesafe", "controls_if", "logic_compare", "ard_ton", "ard_ton_dur", "ard_bekle", "kontrol_surekli"];
const UC_BOLGE = { sure: 10000, olaylar: [{ bas: 0, bit: 2500, mesafe: 80 }, { bas: 2500, bit: 5000, mesafe: 35 }, { bas: 5000, bit: 7500, mesafe: 10 }, { bas: 7500, bit: 10000, mesafe: 80 }] };

const ders: Ders = {
  kimlik: "d1-3-6", no: "3.6", ad: "Mesafe sensörü", unite: 3,
  hedef: "HC-SR04 mesafe sensörünü dört kabloyla bağlar; ölçtüğü uzaklığı seri ekranda izler; uzaklığa göre buzzer ve LED'le uyarı veren bir devre programlar.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Traktör geri geri ambara girerken kapıya çarpıp duruyor.", "Kapıya bir kulak takalım! Traktör yaklaşınca öterek haber versin."],
  kavram: [
    "HC-SR04 iki gözlü gibi görünür ama aslında biri hoparlör, öbürü mikrofondur. Trig bacağı ses gönderir, Echo bacağı yankıyı dinler.",
    "Sensör sesin gidip gelme süresini ölçer; mesafe sensörü bloğu bunu santimetreye çevirir.",
    "Sensörün dört kablosu vardır: VCC 5V'a, GND GND'ye, Trig ve Echo iki ayrı dijital pine. Trig ile Echo'yu karıştırırsak sensör ölçemez.",
    "Eğer mesafe 20'den küçükse ötsün: sensör değerini karşılaştır bloğuyla bir sayıya göre yorumlarız."
  ],
  biliyor: "Yarasalar da aynı yolu kullanır: ses çıkarıp yankıyı dinleyerek karanlıkta yollarını bulurlar.",
  etkinlik: [
    "Yankı oyunu: bir öğrenci duvara 2, 4 ve 6 adım uzaklıkta durup el çırpar; sınıf sesin ne kadar çabuk geri geldiğini dinler (yakında daha çabuk).",
    "Cetvel tablosu: gruplar kitapla bir engel yapar, engeli 10, 20 ve 30 cm'ye koyar ve tabloyu hazırlar; kit sahnesinde sensörün ölçtüğüyle karşılaştıracaklar.",
    "Tartışma: \"Sensör yumuşak bir yastığı da ölçer mi?\""
  ],
  ogretmen: [
    "Benzetimde engel uzaklığı kaydırıcıyla değiştirilir (2–200 cm). Sensör kabloları eksik ya da Trig/Echo ters ise ölçüm 0 gelir ve açıklama gösterilir.",
    "7. sahne 4.3 park sensörünün hazırlığıdır: üç bölge ilk kez burada görülür.",
    "9. sahnede bekleme süresi mesafeye bağlanır: yakında kısa, uzakta uzun bekler. Aritmetik bloğu (mesafe × 10) ilk kez burada kullanılır."
  ],
  gorseller: [
    ["hcsr04-foto", "HC-SR04 fotoğrafı; VCC, Trig, Echo, GND bacakları etiketli"],
    ["hcsr04-yanki", "Ses dalgasının engelden yansıyıp geri gelişi (çizim)"],
    ["hcsr04-yerlesim", "HC-SR04 breadboard yerleşimi: 5V, 7. pin (Trig), 8. pin (Echo), GND"],
    ["cetvel-tablosu", "Cetvel karşılaştırma tablosu şablonu: gerçek uzaklık / sensörün ölçtüğü"]
  ],
  yeniBloklar: ["ard_mesafe", "math_arithmetic"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Sesin yankısı", yonerge: "Robi mesafe sensörünü tanıtıyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["hcsr04-yanki: Trig'den çıkan ses duvara çarpar, Echo'ya geri döner.", "hcsr04-foto: dört bacak sırayla parlar: VCC, Trig, Echo, GND.", "hcsr04-yerlesim: dört kablo sırayla parlar: 5V, 7. pin, 8. pin, GND.", "cetvel-tablosu: cetvelle ölçtüğün ve sensörün ölçtüğü yan yana yazılır."],
        sorular: [
          { soru: "Hangi bacak sesi gönderir?", resim: "hcsr04-foto", secenekler: ["Trig", "Echo", "GND"], dogru: 0, aciklama: "Trig tetikler: ses buradan gönderilir; Echo yankıyı dinler." },
          { soru: "Engel yaklaşınca yankı nasıl gelir?", resim: "hcsr04-yanki", secenekler: ["Daha çabuk", "Daha geç"], dogru: 0, aciklama: "Yol kısaldığı için ses daha çabuk geri gelir." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Sensörü bağla", yonerge: "Buzzer bağlı, sensör yerinde. Sensörün dört bacağını 5V, 7, 8 ve GND'ye bağla.", ipucu: "Soldan sağa: VCC → 5V, Trig → 7, Echo → 8, GND → GND.",
      tepsi: [["kablo", 6]], hazirDevre: cikar(zil, { kablo: [0, 1, 2, 3] }), baslangic: uyar, programKilitli: true, etkilesim: "engel kaydırıcısı",
      cozumDevre: zil, cozum: uyar, basari: UYARI, senaryo: yaklas(),
      yanlislar: [{ ad: "Trig ve Echo ters", devre: zilTers }, { ad: "VCC yok", devre: cikar(zil, { kablo: [0] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "Işıklı kapı", yonerge: "Boş tahtaya bir mesafe sensörü ve 13. pine bağlı bir LED kur. Engel yaklaşınca LED yansın.",
      tepsi: tepsi(lambali), baslangic: isik, programKilitli: true, etkilesim: "engel kaydırıcısı",
      cozumDevre: lambali, cozum: isik, basari: ISIK, senaryo: yaklas(),
      yanlislar: [{ ad: "Trig ve Echo ters", devre: new Kur().hcsr04("7", "8", 0, 60, { ters: true }).led("13", 6).devre() }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Ölç ve göster", yonerge: "Uzaklığı her 300 milisaniyede seri ekrana yaz. Engeli kaydırıp sayının değiştiğini gör.", ipucu: "Seri ekrana yaz bloğunun içine mesafe sensörü bloğunu koy.",
      hazirDevre: zil, bloklar: ["ard_seri_baslat", "ard_seri_yaz", "ard_mesafe", "ard_bekle", "kontrol_surekli"], baslangic: ard([seriBaslat()], []), seriEkran: true, etkilesim: "engel kaydırıcısı",
      cozumDevre: zil, cozum: ard([seriBaslat()], [seriYaz(m()), bekle(300)]), basari: [{ t: "seri-sayi" }], senaryo: yaklas(),
      yanlislar: [{ ad: "seri başlatılmamış", prog: ard([], [seriYaz(m()), bekle(300)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "kur", ad: "Sensör ölçmüyor", yonerge: "Buzzer engel uzaktayken de ötüyor. Sensörün kablolarındaki hatayı bul.", ipucu: "Trig ve Echo hangi pinlere gitmeli? Programda Trig 7, Echo 8.",
      tepsi: [["kablo", 2]], hazirDevre: zilTers, baslangic: uyar, programKilitli: true, etkilesim: "engel kaydırıcısı",
      cozumDevre: zil, cozum: uyar, basari: UYARI, senaryo: yaklas(), yanlislar: [] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "20 santimetre", yonerge: "Traktör 20 santimetreden yakına gelince buzzer ötsün, uzaktayken sussun.", ipucu: "Eğer mesafe < 20 ise çal, değilse sustur.",
      hazirDevre: zil, bloklar: BLOK, baslangic: ard([], []), etkilesim: "engel kaydırıcısı",
      cozumDevre: zil, cozum: uyar, basari: UYARI, senaryo: uzaklas(),
      yanlislar: [{ ad: "ters işaret", prog: ard([], [eger([[kars(m(), ">", 20), [ton(10, 440, 100)]]], [tonDur(10)]), bekle(100)]) }, { ad: "uzun ses, susturma yok", prog: ard([], [eger([kars(m(), "<", 20), [ton(10, 440, 3000)]]), bekle(100)]) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Üç bölge", yonerge: "13. pine bir LED ekle. 50 santimetreden yakında LED yansın, 20'den yakında buzzer da ötsün.", ipucu: "Önce 20'yi sor, sonra değilse eğer ile 50'yi.",
      tepsi: tepsi(tam, zil), hazirDevre: zil, bloklar: [...BLOK, "ard_pin_mod", "ard_dijital_yaz"], baslangic: uyar, etkilesim: "engel kaydırıcısı",
      cozumDevre: tam, cozum: ard([pinMod(13, "OUTPUT")], [eger([[kars(m(), "<", 20), [yaz(13, "HIGH"), ton(10, 440, 100)]], [kars(m(), "<", 50), [yaz(13, "HIGH"), tonDur(10)]]], [yaz(13, "LOW"), tonDur(10)]), bekle(100)]),
      basari: [{ t: "durum", kosul: { mesafe: [2, 19] }, beklenen: [{ ses: "var" }, yanik()], sure: 1000 }, { t: "durum", kosul: { mesafe: [25, 45] }, beklenen: [{ ses: null }, yanik()], sure: 1000 }, { t: "durum", kosul: { mesafe: [55, 400] }, beklenen: [{ ses: null }, sonuk()], sure: 1000 }],
      senaryo: UC_BOLGE, yanlislar: [{ ad: "50 önce sorulmuş", prog: ard([pinMod(13, "OUTPUT")], [eger([[kars(m(), "<", 50), [yaz(13, "HIGH"), tonDur(10)]], [kars(m(), "<", 20), [yaz(13, "HIGH"), ton(10, 440, 100)]]], [yaz(13, "LOW"), tonDur(10)]), bekle(100)]) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "program", ad: "İki tonlu alarm", yonerge: "Engel 20 santimetreden yakındayken buzzer la ve mi (660 Hz) seslerini sırayla çalsın. Uzaktayken sussun.",
      hazirDevre: zil, bloklar: BLOK, baslangic: uyar, etkilesim: "engel kaydırıcısı",
      cozumDevre: zil, cozum: ard([], [eger([[kars(m(), "<", 20), [ton(10, 440, 200), bekle(200), ton(10, 660, 200), bekle(200)]]], [tonDur(10)])]),
      basari: [{ t: "sira", kosul: { mesafe: [2, 19] }, adimlar: [{ beklenen: [{ ses: 440 }], enAz: 150 }, { beklenen: [{ ses: 660 }], enAz: 150 }], tur: 2, ara: 80 }, UYARI[1]], senaryo: yaklas(),
      yanlislar: [{ ad: "tek ton", prog: uyar }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Yaklaştıkça hızlanan bip", yonerge: "Buzzer kısa kısa ötsün; engel yaklaştıkça bipler sıklaşsın. Bekleme süresini mesafeye bağla.", ipucu: "Mesafeyi bir değişkene koy; bekle bloğuna mesafe × 10 yaz.",
      hazirDevre: zil, bloklar: [...BLOK, "math_arithmetic", "DEGISKENLER"], etkilesim: "engel kaydırıcısı", cozumDevre: zil,
      cozum: ard([], [ata("uzaklik", m()), ton(10, 880, 50), bekle(islem(dg("uzaklik"), "*", 10))]), basari: [{ t: "bip-hizlanir" }],
      senaryo: { sure: 10000, olaylar: [{ bas: 0, bit: 4000, mesafe: 60 }, { bas: 4000, bit: 8000, mesafe: 10 }] },
      yanlislar: [{ ad: "sabit hız", prog: ard([], [ton(10, 880, 50), bekle(300)]) }] },
    kit(10, "Cetvelle karşılaştır", "Gerçek sensörü bağla ve 4. sahnedeki programı yükle. Cetvel tablonu doldur ve fotoğrafını çek.", 4, [...KIT_TEMEL, ["hcsr04", 1], ["kablo", 4], ["karton", 1]],
      ["Sensörü breadboard'a tak; VCC 5V'a, Trig 7'ye, Echo 8'e, GND GND'ye.", "Öğretmenin baksın, USB'yi tak ve 4. sahnenin programını yükle.", "Kartonu sensörün önüne 10, 20 ve 30 cm'ye koy; her seferinde seri ekrandaki sayıyı tabloya yaz.", "Sensör cetvelle aynı mı ölçtü? Tablonun fotoğrafını çek."],
      [...GUVENLIK_TEMEL], "fotograf")
  ]
};
export default ders;
