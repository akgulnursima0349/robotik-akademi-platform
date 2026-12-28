import { Kur, ard, pinMod, yaz, eger, kars, aoku, servo, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut, OrtamDurumu } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import { MEB4, tepsi, cikar, kit, KIT_TEMEL, GUVENLIK_TEMEL, GUNDUZ_GECE, GUN_GECE_SENARYO, yanik, sonuk } from "./ortak";

/* LDR A0 üst 0-6; servo 9 üst 8; lamba (sarı LED) 13 alt 0 */
const pencere = new Kur().ldr("A0", 0).servo("9", 8).devre();
const sera = new Kur().ldr("A0", 0).servo("9", 8).led("13", 0, "sari", "alt", { id: "lamba" }).devre();
const aci = (a: number, b: number): Beklenen => ({ servo: [a, b] });
const isik = () => aoku("A0");
const PENCERE = ard([], [eger([[kars(isik(), ">", 600), [servo(9, 90)]]], [servo(9, 0)])]);
const TAM = ard([pinMod(13, "OUTPUT")], [eger([[kars(isik(), ">", 600), [servo(9, 90), yaz(13, "LOW")]]], [servo(9, 0), yaz(13, "HIGH")])]);
const PENCERE_OLCUT: HerOlcut[] = [{ t: "durum", kosul: { ortam: "gunduz" }, beklenen: [aci(85, 95)], sure: 1000 }, { t: "durum", kosul: { ortam: "gece" }, beklenen: [aci(0, 5)], sure: 1000 }];
const TAM_OLCUT: HerOlcut[] = [{ t: "durum", kosul: { ortam: "gunduz" }, beklenen: [aci(85, 95), sonuk("lamba")], sure: 1000 }, { t: "durum", kosul: { ortam: "gece" }, beklenen: [aci(0, 5), yanik("lamba")], sure: 1000 }];
/** gece → gündüz → gece: "lamba gündüz sönmeli" ancak lamba bir kez yandıktan sonra sınanır */
const GECE_GUN_GECE = { sure: 9000, olaylar: [{ bas: 0, bit: 3000, ortam: "gece" }, { bas: 3000, bit: 6000, ortam: "gunduz" }, { bas: 6000, bit: 9000, ortam: "gece" }] };
/* bulutlu: ışık 100 → analog ≈ 510; gündüz ≈ 830; gece ≈ 110 */
const UC_ORTAM: OrtamDurumu[] = [{ id: "gunduz", etiket: "Güneşli", ortam: { isik: 800 } }, { id: "bulutlu", etiket: "Bulutlu", ortam: { isik: 100 } }, { id: "gece", etiket: "Gece", ortam: { isik: 5 } }];
const UC = ard([pinMod(13, "OUTPUT")], [eger([[kars(isik(), ">", 600), [servo(9, 90), yaz(13, "LOW")]], [kars(isik(), ">", 300), [servo(9, 45), yaz(13, "LOW")]]], [servo(9, 0), yaz(13, "HIGH")])]);
const BLOK = ["ard_analog_oku", "controls_if", "logic_compare", "ard_servo_yaz", "kontrol_surekli"];
const BLOK2 = [...BLOK, "ard_pin_mod", "ard_dijital_yaz"];
const hep = (b: B[]) => ard([pinMod(13, "OUTPUT")], b);

const ders: Ders = {
  kimlik: "d1-4-4", no: "4.4", ad: "Akıllı sera", unite: 4,
  hedef: "Işık sensörüyle bir servoyu ve bir lambayı birlikte yöneten akıllı sera yapar; tek bir eğer bloğunun iki dalında iki çıkışı birden ayarlar; değilse dalı unutulunca çıkışın eski durumunda kaldığını açıklar.",
  mebKod: MEB4,
  hikaye: ["Köyün domates fideleri serada; gündüz içerisi çok ısınıyor, gece de karanlık kalıyor.", "Seraya beyin takalım! Gündüz pencere açılsın, gece lamba yansın."],
  kavram: [
    "Akıllı sera ışık sensörüne bakar: aydınlıksa pencereyi açar, karanlıksa pencereyi kapatıp lambayı yakar.",
    "Bir eğer bloğunun her dalına birden çok blok koyabiliriz: aynı kararla hem servo hem lamba değişir.",
    "Değilse dalı yoksa koşul yanlış olduğunda hiçbir şey yapılmaz; çıkış eski hâlinde kalır.",
    "Değilse eğer ile üçüncü bir durum ekleyebiliriz: bulutlu havada pencere yarım açılır."
  ],
  biliyor: "Büyük seralarda yüzlerce sensör ve motor vardır; Türkiye'de Antalya'daki seralar bu yüzden kışın da domates yetiştirir.",
  etkinlik: [
    "Sınıf karanlık ve aydınlık bölümlere ayrılır; bir öğrenci \"pencere\" olur ve kolunu açar, bir öğrenci \"lamba\" olur ve fenerini yakar. Öğretmen perdeyi açıp kapatır.",
    "Öğretmen \"lamba\" öğrencisine yalnız \"karanlıksa yak\" der, \"aydınlıksa söndür\" demez. Perde açılınca lamba yanık kalır; neden olduğu konuşulur.",
    "Gruplar seralarına başka ne ekleyebileceklerini (sulama, fan) listeler."
  ],
  ogretmen: [
    "Benzetimdeki ortam düğmesi Güneşli ve Gece arasında geçiş yapar; 9. sahnede Bulutlu da eklenir. Okunan değerler yaklaşık: güneşli 830, bulutlu 510, gece 110.",
    "Ders içerikleri belgesinde 8. sahnenin hatası \"pencere sürekli açılıp kapanıyor (eşik çok yakın)\" diye geçiyordu. Benzetimde ışık değeri dalgalanmadığı için bu hata gösterilemiyor; yerine \"lamba hiç sönmüyor (değilse dalı unutulmuş)\" hatası kondu.",
    "Eşik yakınında titreme konusunu sınıfta konuşmak isterseniz: elinizi LDR'nin üstünde yavaşça gezdirin, gerçek kitte servonun titrediğini gösterin."
  ],
  gorseller: [
    ["sera-ici", "Sera içi: fide sıraları, tavanda açılan pencere, köşede lamba"],
    ["acilan-pencere", "Servoyla açılan sera penceresi: 0°, 45°, 90° konumları"],
    ["fide", "Domates fidesi çizimi (gündüz ve gece hâlleri)"],
    ["sera-proje-karti", "Akıllı sera proje kartı"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Seranın sorunu", yonerge: "Robi seranın sorununu anlatıyor. Her durumda sera ne yapmalı, seç.",
      veri: { tur: "sec", onGosteri: ["sera-ici: güneş doğar, pencere açılır; gece olur, lamba yanar.", "sera-proje-karti: sera kartında amaç, malzeme ve akış şeması sırayla parlar.", "acilan-pencere: servo kolunu çevirdikçe sera penceresi açılır."], sorular: [
        { soru: "Güneşli bir öğle. Sera ne yapmalı?", secenekler: ["Pencereyi aç, lambayı söndür", "Pencereyi kapat, lambayı yak", "Hiçbir şey"], dogru: 0, aciklama: "Gündüz içerisi ısınır; pencere açılır, lambaya gerek yoktur." },
        { soru: "Gece oldu. Sera ne yapmalı?", secenekler: ["Pencereyi aç", "Pencereyi kapat, lambayı yak", "Lambayı söndür"], dogru: 1, aciklama: "Gece soğuk olur; pencere kapanır, fideler için lamba yanar." },
        { soru: "Sera hangi sensörle karar verir?", secenekler: ["Işık sensörü (LDR)", "Mesafe sensörü", "Buton"], dogru: 0, aciklama: "Gündüz mü gece mi, ışık sensörü söyler." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Malzeme listesi", yonerge: "Akıllı sera için gereken malzemeleri seç.",
      veri: { tur: "coklu-sec", secenekler: ["LDR (ışık sensörü)", "10 kΩ direnç", "Servo motor", "Sarı LED (lamba)", "220 Ω direnç", "Mesafe sensörü", "Buzzer", "Kablolar"], dogrular: [0, 1, 2, 3, 4, 7] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Seranın şeması", yonerge: "Akıllı seranın akış şemasını tamamla.", ipucu: "Evet dalında iki iş birden yapılıyor.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "o", tur: "is", yazi: null }, { kimlik: "k", tur: "karar", yazi: null },
        { kimlik: "a", tur: "is", yazi: null }, { kimlik: "c", tur: "is", yazi: null }
      ], oklar: [["b", "o"], ["o", "k"], ["k", "a", "evet"], ["k", "c", "hayır"], ["a", "o"], ["c", "o"]],
      kartlar: ["Işığı oku", "Aydınlık mı?", "Pencereyi aç, lambayı söndür", "Pencereyi kapat, lambayı yak", "Zil çal"],
      dogru: { o: "Işığı oku", k: "Aydınlık mı?", a: "Pencereyi aç, lambayı söndür", c: "Pencereyi kapat, lambayı yak" } } },
    { no: 4, rol: "rehberli", tur: "devre", kip: "kur", ad: "Pencere servosu", yonerge: "Işık sensörü bağlı, servo yerinde. Servonun sinyalini 9. pine, artısını 5V'a, eksisini GND'ye bağla.", ipucu: "Servonun uçları 8, 9 ve 10. sütunlarda: sinyal, +, −.",
      tepsi: [["kablo", 5]], hazirDevre: cikar(pencere, { kablo: [3, 4, 5] }), baslangic: PENCERE, programKilitli: true, etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: pencere, cozum: PENCERE, basari: PENCERE_OLCUT, senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "sinyal bağlı değil", devre: cikar(pencere, { kablo: [3] }) }] },
    { no: 5, rol: "rehberli", tur: "devre", kip: "program", ad: "Işığa göre pencere", yonerge: "Işık değeri 600'den büyükse pencere 90 dereceye açılsın, değilse 0'a kapansın.",
      hazirDevre: pencere, bloklar: BLOK, baslangic: ard([], []), etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: pencere, cozum: PENCERE, basari: PENCERE_OLCUT, senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "ters", prog: ard([], [eger([[kars(isik(), "<", 600), [servo(9, 90)]]], [servo(9, 0)])]) }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Gece lambası", yonerge: "13. pine sarı bir LED ekle: seranın lambası. Gündüz pencere açık ve lamba sönük, gece pencere kapalı ve lamba yanık olsun.", ipucu: "LED'i alt yarıda 0. sütuna koy. Her dala bir lamba bloğu daha ekle.",
      tepsi: tepsi(sera, pencere), hazirDevre: pencere, bloklar: BLOK2, baslangic: PENCERE, etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: sera, cozum: TAM, basari: TAM_OLCUT, senaryo: GECE_GUN_GECE,
      yanlislar: [{ ad: "lamba hep yanık", prog: hep([yaz(13, "HIGH"), eger([[kars(isik(), ">", 600), [servo(9, 90)]]], [servo(9, 0)])]) }, { ad: "lamba ters", prog: hep([eger([[kars(isik(), ">", 600), [servo(9, 90), yaz(13, "HIGH")]]], [servo(9, 0), yaz(13, "LOW")])]) }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Serayı fener ve elle test ettik. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Ne yaptım", "Beklenen", "Gördüğüm"], satirlar: [
        { ad: "fener", girdi: "Fenerle sensörü aydınlattım", islem: null, cikti: "Pencere açıldı, lamba söndü", secenekler: ["Pencere açılır, lamba söner", "Pencere kapanır, lamba yanar", "Zil öter"], dogru: "Pencere açılır, lamba söner" },
        { ad: "el", girdi: "Elimle sensörü kapattım", islem: "Pencere kapanır, lamba yanar", cikti: null, secenekler: ["Pencere kapandı, lamba yandı", "Pencere açık kaldı", "Hiçbir şey olmadı"], dogru: "Pencere kapandı, lamba yandı" },
        { ad: "tekrar", girdi: null, islem: "Pencere açılır, lamba söner", cikti: "Pencere açıldı ama lamba yanık kaldı", secenekler: ["Elimi çektim", "USB'yi çıkardım", "Servoyu söktüm"], dogru: "Elimi çektim" }
      ] } },
    { no: 8, rol: "hata", tur: "devre", kip: "program", ad: "Lamba sönmüyor", yonerge: "Gece lamba yanıyor ama sabah olunca sönmüyor. Programdaki hatayı bul.", ipucu: "Lambayı yakan bir blok var; söndüren nerede?",
      hazirDevre: sera, bloklar: BLOK2, baslangic: hep([eger([[kars(isik(), ">", 600), [servo(9, 90)]]], [servo(9, 0)]), eger([[kars(isik(), "<", 600), [yaz(13, "HIGH")]]])]), etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: sera, cozum: TAM, basari: TAM_OLCUT, senaryo: GECE_GUN_GECE, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Bulutlu gün", yonerge: "Bulutlu havada pencere yarım açılsın (45 derece) ve lamba sönük kalsın. Işık 300 ile 600 arasındaysa hava bulutlu.", ipucu: "Önce 600'den büyük mü, sonra değilse eğer ile 300'den büyük mü diye sor.",
      hazirDevre: sera, bloklar: BLOK2, baslangic: TAM, etkilesim: "ortam düğmesi (Güneşli, Bulutlu, Gece)", ortamlar: UC_ORTAM,
      cozumDevre: sera, cozum: UC,
      basari: [...TAM_OLCUT, { t: "durum", kosul: { ortam: "bulutlu" }, beklenen: [aci(40, 50), sonuk("lamba")], sure: 1000 }],
      senaryo: { sure: 12000, olaylar: [{ bas: 0, bit: 3000, ortam: "gece" }, { bas: 3000, bit: 6000, ortam: "bulutlu" }, { bas: 6000, bit: 9000, ortam: "gunduz" }, { bas: 9000, bit: 12000, ortam: "gece" }] },
      yanlislar: [{ ad: "bulutlu yok", prog: TAM }, { ad: "300 önce sorulmuş", prog: ard([pinMod(13, "OUTPUT")], [eger([[kars(isik(), ">", 300), [servo(9, 45), yaz(13, "LOW")]], [kars(isik(), ">", 600), [servo(9, 90), yaz(13, "LOW")]]], [servo(9, 0), yaz(13, "HIGH")])]) }] },
    kit(10, "Gerçek sera", "Akıllı serayı gerçek kitte kur ve 6. sahnedeki programı yükle. Kartondan bir sera yap, pencereyi servonun koluna bantla.", 6,
      [...KIT_TEMEL, ["ldr", 1], ["r10k", 1], ["servo", 1], ["led-sari", 1], ["r220", 1], ["kablo", 9], ["karton", 1]],
      ["LDR'yi 10 kΩ dirençle kur: 5V, A0, GND.", "Servoyu 9. pine, sarı LED'i dirençle 13. pine bağla.", "Öğretmenin baksın, USB'yi tak ve 6. sahnenin programını yükle.", "Fenerle sensörü aydınlat, sonra elinle kapat: pencere ve lamba doğru mu? Fotoğrafını çek."],
      [...GUVENLIK_TEMEL, "Servonun koluna bantladığın karton hafif olsun; ağır karton servoyu zorlar."], "fotograf")
  ]
};
export default ders;
