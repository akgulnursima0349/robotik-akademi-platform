import { Kur, ard, pinMod, yaz, bekle, oku, eger, kars, seviye, tekrar, kadarBekle, ata, dg } from "../dsl";
import type { Ders } from "../tipler";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk, BASIS_SENARYO, BES_BASIS } from "./ortak";
import type { HerOlcut } from "../tipler";

const basik = (p: number) => kars(oku(p), "==", seviye("LOW"));
const basiliyken = (b = 2, l = 13, mod: "INPUT_PULLUP" | "INPUT" = "INPUT_PULLUP") => ard([pinMod(b, mod), pinMod(l, "OUTPUT")], [eger([[basik(b), [yaz(l, "HIGH")]]], [yaz(l, "LOW")])]);
const devre = new Kur().buton("2", 0).led("13", 5).devre();
const ledYalniz = cikar(devre, { parca: ["p0"], kablo: [0, 1] });
const devre2 = new Kur().buton("4", 0).led("12", 5, "yesil").devre();
const iki = new Kur().buton("2", 0).led("13", 5, "kirmizi", "ust", { id: "kirmizi" }).led("12", 5, "yesil", "alt", { id: "yesil" }).devre();
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_dijital_oku", "controls_if", "logic_compare", "kontrol_surekli"];
const BUTONLA: HerOlcut[] = [{ t: "butonla", buton: "basili", led: "yanik", sure: 800 }, { t: "butonla", buton: "birakik", led: "sonuk", sure: 800 }];
const toggle = (bekleme: boolean) => ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT"), ata("isik", 0)],
  [eger([[basik(2), [eger([[kars(dg("isik"), "==", 0), [ata("isik", 1), yaz(13, "HIGH")]]], [ata("isik", 0), yaz(13, "LOW")]), ...(bekleme ? [kadarBekle(kars(oku(2), "==", seviye("HIGH"))), bekle(50)] : [])]]])]);

const ders: Ders = {
  kimlik: "d1-3-3", no: "3.3", ad: "Buton", unite: 3,
  hedef: "Butonu iç dirençli girişle (INPUT_PULLUP) bağlar; butonun durumunu okuyup eğer bloğuyla LED'i yönetir; basıp bırakınca açılıp kapanan bir anahtar yapar.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Değirmenci Dede kapıya gelenleri duymuyor, misafirler kapıda bekliyor.", "Kapıya bir zil düğmesi koyalım! Basınca içeride ışık yansın."],
  kavram: [
    "Buton basılınca iki ucunu birleştiren bir anahtardır. Breadboard'da oyuğun üstüne oturur; karşılıklı bacakları içeriden bağlıdır.",
    "Pin modunu GİRİŞ (iç direnç) yani INPUT_PULLUP yaparsak pin, buton bırakıkken HIGH okur; basılınca GND'ye bağlanır ve LOW okur.",
    "Pin hiçbir yere bağlı değilse (havada) rastgele değer okur. Bu yüzden ya iç direnci açarız ya da 10 kΩ direnç kullanırız.",
    "Eğer bloğu bir soruya bakar: buton basılı mı? Evetse bir şeyi, değilse başka bir şeyi yapar."
  ],
  biliyor: "Klavyendeki her tuşun altında küçük bir buton var; bilgisayar da tıpkı Arduino gibi hangisinin basılı olduğunu okur.",
  etkinlik: [
    "Mors kodu: öğretmen bir el feneriyle kısa (nokta) ve uzun (çizgi) ışıklar yakar; öğrenciler \"S\" (···) ve \"O\" (−−−) harflerini çözer.",
    "Çiftler sırayla adlarının ilk harfini el feneriyle birbirine gönderir; öğretmen tahtaya mors alfabesinin ilk birkaç harfini yazar.",
    "Tartışma: \"Fener düğmesi basılı tuttukça mı yanıyor, yoksa bir basınca açık mı kalıyor?\" İki türü 4. ve 8. sahnelerde yapacağız."
  ],
  ogretmen: [
    "Bu ünitede butonlar 10 kΩ dış direnç yerine kartın iç direnciyle (INPUT_PULLUP) kullanılır; bu yüzden basılı = LOW'dur. Öğrenciler \"basınca neden LOW\" diye sorarsa: buton pini GND'ye bağlar.",
    "5. sahnedeki hata, pin modunun GİRİŞ (INPUT) seçilmesi: pin havada kalır ve LED rastgele yanıp söner. Benzetim \"pin havada\" açıklamasını gösterir.",
    "8. sahnede \"olana kadar bekle\" bloğu ilk kez kullanılır: buton bırakılana kadar program bekler. Bu olmadan basılı tutulan butonda ışık defalarca açılıp kapanır."
  ],
  gorseller: [
    ["buton-foto", "4 bacaklı buton fotoğrafı ve içinin şeffaf çizimi: karşılıklı bacaklar bağlı"],
    ["buton-sembol", "Buton devre sembolü: açık ve basılı hâlleri"],
    ["buton-yerlesim", "Butonun breadboard'da oyuğun üstüne yerleşimi: 2. pin ve GND kabloları"],
    ["pullup-cizim", "İç direnç çizimi: bırakıkken pin 5V'a (HIGH), basılıyken GND'ye (LOW) bağlı"]
  ],
  yeniBloklar: ["ard_dijital_oku", "controls_if", "logic_compare", "kontrol_bekle_kadar", "DEGISKENLER"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Butonun içi", yonerge: "Robi butonun içini gösteriyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["buton-foto: butona basılınca içteki iki şerit birbirine değer.", "pullup-cizim: bırakıkken pin HIGH, basılınca LOW okur.", "buton-sembol: basılınca sembolün iki ucu birleşir, akım geçer.", "buton-yerlesim: buton oyuğun üstüne oturur; bir bacağı 2. pine, karşı bacağı GND'ye gider."],
        sorular: [
          { soru: "Buton basılınca ne olur?", resim: "buton-foto", secenekler: ["İki ucu birbirine bağlanır", "Işık verir", "Ses çıkarır"], dogru: 0, aciklama: "Buton bir anahtardır: basınca yol tamamlanır." },
          { soru: "İç direnç açıkken buton basılıyken pin ne okur?", resim: "pullup-cizim", secenekler: ["HIGH", "LOW"], dogru: 1, aciklama: "Buton pini GND'ye bağlar; pin LOW okur." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Butonu tak", yonerge: "LED devresi hazır. Butonu oyuğun üstüne tak, bir ucunu 2. pine, öbür ucunu GND'ye bağla.", ipucu: "Buton dört bacağıyla oyuğun iki yanına oturur; 0. ve 2. sütunlara dikkat.",
      tepsi: tepsi(devre, ledYalniz), hazirDevre: ledYalniz, baslangic: basiliyken(), programKilitli: true,
      cozumDevre: devre, cozum: basiliyken(), basari: BUTONLA, senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "GND kablosu yok", devre: cikar(devre, { kablo: [1] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "Yeşil zil ışığı", yonerge: "Boş tahtaya bir buton ve yeşil bir LED kur. Buton 4. pine, LED 12. pine bağlansın.",
      tepsi: tepsi(devre2), baslangic: basiliyken(4, 12), programKilitli: true,
      cozumDevre: devre2, cozum: basiliyken(4, 12), basari: BUTONLA, senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "butonun bağlantısı yok", devre: cikar(devre2, { kablo: [0, 1] }) }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Basılıyken yan", yonerge: "Buton basılıyken LED yansın, bırakınca sönsün.", ipucu: "Eğer 2. pin LOW ise yak, değilse söndür.",
      hazirDevre: devre, bloklar: BLOK, baslangic: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], []),
      cozumDevre: devre, cozum: basiliyken(), basari: BUTONLA, senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "HIGH'a bakmak", prog: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], [eger([[kars(oku(2), "==", seviye("HIGH")), [yaz(13, "HIGH")]]], [yaz(13, "LOW")])]) }, { ad: "değilse yok", prog: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], [eger([basik(2), [yaz(13, "HIGH")]])]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Kendi kendine yanan ışık", yonerge: "Kimse butona basmadığı hâlde LED kendi kendine yanıp sönüyor. Programdaki hatayı bul.", ipucu: "2. pinin modu ne? İç direnç açık mı?",
      hazirDevre: devre, bloklar: BLOK, baslangic: basiliyken(2, 13, "INPUT"),
      cozumDevre: devre, cozum: basiliyken(), basari: BUTONLA, senaryo: BASIS_SENARYO, yanlislar: [] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Ters zil", yonerge: "Bu kez tersini yap: LED hep yanık dursun, butona basılınca sönsün.",
      hazirDevre: devre, bloklar: BLOK, baslangic: basiliyken(),
      cozumDevre: devre, cozum: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], [eger([[basik(2), [yaz(13, "LOW")]]], [yaz(13, "HIGH")])]),
      basari: [{ t: "butonla", buton: "basili", led: "sonuk", sure: 800 }, { t: "butonla", buton: "birakik", led: "yanik", sure: 800 }], senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "eski program", prog: basiliyken() }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "program", ad: "Üç kez haber ver", yonerge: "Butona bir kez basılınca LED üç kez yanıp sönsün, sonra sönük kalsın.", ipucu: "Eğer'in içine N kez tekrarla koy.",
      hazirDevre: devre, bloklar: [...BLOK, "ard_bekle", "controls_repeat_ext"], baslangic: basiliyken(),
      cozumDevre: devre, cozum: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], [eger([basik(2), [tekrar(3, [yaz(13, "HIGH"), bekle(300), yaz(13, "LOW"), bekle(300)])]])]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [yanik()], enAz: 240, enCok: 360 }, { beklenen: [sonuk()], enAz: 240, enCok: 360 }], tur: 3 }, { t: "durum", kosul: { buton: "birakik" }, beklenen: [sonuk()], sure: 1500 }],
      senaryo: { sure: 6000, olaylar: [{ bas: 1000, bit: 1300, buton: true }] },
      yanlislar: [{ ad: "basılı değilken de kırpıyor", prog: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), bekle(300), yaz(13, "LOW"), bekle(300)]) }, { ad: "basılıyken yan", prog: basiliyken() }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "program", ad: "Aç-kapa anahtarı", yonerge: "Bir basışta LED yansın, bir daha basınca sönsün. Buton bırakılana kadar beklemeyi unutma.", ipucu: "isik değişkeni 0 ise 1 yap ve yak; değilse 0 yap ve söndür. Sonra 2. pin HIGH olana kadar bekle.",
      hazirDevre: devre, bloklar: [...BLOK, "ard_bekle", "kontrol_bekle_kadar", "DEGISKENLER"], baslangic: basiliyken(),
      cozumDevre: devre, cozum: toggle(true), basari: [{ t: "anahtar", basis: 3 }], senaryo: BES_BASIS,
      yanlislar: [{ ad: "bırakılmayı beklemiyor", prog: toggle(false) }, { ad: "basılıyken yan", prog: basiliyken() }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Misafir geldi", yonerge: "Buton basılı tutuldukça kırmızı ve yeşil sırayla yanıp sönsün. Bırakınca ikisi de sönsün.",
      hazirDevre: iki, bloklar: [...BLOK, "ard_bekle"], cozumDevre: iki,
      cozum: ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [eger([[basik(2), [yaz(13, "HIGH"), yaz(12, "LOW"), bekle(200), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(200)]]], [yaz(13, "LOW"), yaz(12, "LOW")])]),
      basari: [{ t: "sirali-kirpma", buton: "basili", sure: 1500 }, { t: "durum", kosul: { buton: "birakik" }, beklenen: [sonuk("hepsi")], sure: 1000 }],
      senaryo: { sure: 7000, olaylar: [{ bas: 1000, bit: 4000, buton: true }] },
      yanlislar: [{ ad: "bırakınca da kırpıyor", prog: ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [yaz(13, "HIGH"), yaz(12, "LOW"), bekle(200), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(200)]) }] },
    kit(10, "Gerçek kapı zili ışığı", "Gerçek breadboard'a buton ve LED kur, 4. sahnedeki programı yükle. Öğretmenin onaylayınca USB'yi tak.", 4, [...KIT_TEMEL, ["buton", 1], ["led-kirmizi", 1], ["r220", 1], ["kablo", 4]],
      ["Butonu breadboard'un ortasındaki oyuğun üstüne bastırarak oturt.", "Butonun bir bacağından 2. pine, çapraz bacağından GND'ye kablo tak.", "LED ve direnci 13. pine kur.", "Öğretmenin baksın, USB'yi tak ve programı yükle.", "Butona bas: LED yanıyor mu, bırakınca sönüyor mu?"],
      [...GUVENLIK_TEMEL])
  ]
};
export default ders;
