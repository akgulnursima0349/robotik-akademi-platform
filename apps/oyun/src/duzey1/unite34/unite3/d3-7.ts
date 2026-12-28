import { Kur, ard, pinMod, yaz, bekle, oku, eger, kars, seviye, servo, ata, artir, dg, tekrar, kadarBekle } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk, BASIS_SENARYO } from "./ortak";

const aci = (a: number, b: number): Beklenen => ({ servo: [a, b] });
const durAci = (a: number, b: number, sure = 1000): HerOlcut => ({ t: "durum", beklenen: [aci(a, b)], sure });
const basik = () => kars(oku(2), "==", seviye("LOW"));
const sv = new Kur().servo("9", 6).devre();
const sv6 = new Kur().servo("6", 10).devre();
const svb = new Kur().buton("2", 0).servo("9", 6).devre();
const svl = new Kur().servo("9", 6).led("13", 10).devre();
const ucAci = ard([], [servo(9, 0), bekle(1000), servo(9, 90), bekle(1000), servo(9, 180), bekle(1000)]);
const yavasAc = (adim: number, bekleme: number) => [ata("aci", 0), tekrar(90 / adim, [artir("aci", adim), servo(9, dg("aci")), bekle(bekleme)])];
const BLOK = ["ard_servo_yaz", "ard_bekle", "kontrol_surekli"];

const ders: Ders = {
  kimlik: "d1-3-7", no: "3.7", ad: "Servo motor", unite: 3,
  hedef: "Servo motoru üç kabloyla bağlar; kolunu 0 ile 180 derece arasında istenen açıya döndürür; açıyı adım adım artırarak yavaş açılan ve butonla çalışan bir kapak yapar.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Değirmen kanalının kapağı paslanmış, Değirmenci Dede her sabah onu elle açıyor.", "Kapağa küçük bir servo motor bağlayalım! Programla açılıp kapansın."],
  kavram: [
    "Servo motor kolunu istediğimiz açıya döndürür ve orada tutar. SG90 servo 0 ile 180 derece arasında döner.",
    "Üç kablosu vardır: turuncu sinyal (pine), kırmızı +5V, kahverengi GND.",
    "Servo açısı bloğuna bir açı yazarız; kol o açıya gider. 180'den büyük bir sayı yazarsak kol yine 180'de durur.",
    "Kolu yavaş döndürmek için açıyı küçük adımlarla artırır, her adımdan sonra biraz bekleriz."
  ],
  biliyor: "Uzaktan kumandalı arabaların direksiyonunu ve oyuncak robotların kollarını çoğunlukla servo motorlar döndürür.",
  etkinlik: [
    "İletki etkinliği: öğrenciler kâğıda büyük bir yarım daire çizer ve 0, 45, 90, 135, 180 dereceleri işaretler.",
    "Bir öğrenci kolunu servo kolu gibi tutar; öğretmen bir açı söyler, öğrenci kolunu o açıya getirir, sınıf iletkiyle kontrol eder.",
    "Öğretmen \"270\" der: öğrenciler kolun 180'den öteye gidemeyeceğini fark eder."
  ],
  ogretmen: [
    "Benzetimde servo kolunun açısı kolun yanında derece olarak yazılır.",
    "5. sahnedeki hata: programda 270 derece yazıyor. Benzetim kolu 180'de durdurur ve \"Servo 0 ile 180 derece arasında döner\" açıklamasını gösterir.",
    "Gerçek kitte servo, kart USB'den beslenirken bazen titreyebilir; kol takılıysa ve yük yoksa sorun olmaz. Kolun önüne bir şey koymayın."
  ],
  gorseller: [
    ["servo-foto", "SG90 servo fotoğrafı; turuncu, kırmızı, kahverengi kablolar ve kol"],
    ["servo-aci", "Servo kolu 0, 90 ve 180 derecede (üst görünüş, iletki üstünde)"],
    ["servo-yerlesim", "Servonun breadboard yerleşimi: sinyal 9. pin, + 5V, − GND"],
    ["kanal-kapagi", "Değirmen kanal kapağı çizimi: servo kolu kapağı kaldırıyor"]
  ],
  yeniBloklar: ["ard_servo_yaz"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Kol döner", yonerge: "Robi servo motoru tanıtıyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["servo-aci: kol 0'dan 90'a, sonra 180'e döner; açılar iletkide parlar.", "servo-foto: üç kablo sırayla parlar: turuncu sinyal, kırmızı +, kahverengi −.", "servo-yerlesim: turuncu kablo 9. pine, kırmızı 5V'a, kahverengi GND'ye gider."],
        sorular: [
          { soru: "SG90 servo en çok kaç dereceye döner?", resim: "servo-aci", secenekler: ["90", "180", "360"], dogru: 1, aciklama: "Bu servo 0 ile 180 derece arasında döner." },
          { soru: "Turuncu kablo nereye bağlanır?", resim: "servo-foto", secenekler: ["Bir pine (sinyal)", "GND'ye"], dogru: 0, aciklama: "Turuncu kablo açı bilgisini taşır; pine bağlanır." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Servoyu bağla", yonerge: "Servo yerinde. Turuncu kabloyu 9. pine, kırmızıyı 5V'a, kahverengiyi GND'ye bağla; kol 0 dereceye dönsün.", ipucu: "Servonun üç ucu 6, 7 ve 8. sütunlarda.",
      tepsi: [["kablo", 5]], hazirDevre: cikar(sv, { kablo: [0, 1, 2] }), baslangic: ard([servo(9, 0)]), programKilitli: true,
      cozumDevre: sv, cozum: ard([servo(9, 0)]), basari: [durAci(0, 5)], senaryo: { sure: 3000 },
      yanlislar: [{ ad: "5V yok", devre: cikar(sv, { kablo: [1] }) }, { ad: "sinyal yok", devre: cikar(sv, { kablo: [0] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "İkinci servo", yonerge: "Boş tahtaya bir servo kur ve sinyalini 6. pine bağla. Kol 180 dereceye gitsin.",
      tepsi: tepsi(sv6), baslangic: ard([servo(6, 180)]), programKilitli: true,
      cozumDevre: sv6, cozum: ard([servo(6, 180)]), basari: [durAci(175, 180)], senaryo: { sure: 3000 },
      yanlislar: [{ ad: "9. pine bağlamak", devre: new Kur().servo("9", 10).devre() }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Üç açı", yonerge: "Kol sırayla 0, 90 ve 180 dereceye gitsin, her açıda 1 saniye beklesin.", ipucu: "Servo açısı ve bekle bloklarından üçer tane.",
      hazirDevre: sv, bloklar: BLOK, baslangic: ard([servo(9, 0)]),
      cozumDevre: sv, cozum: ucAci, basari: [{ t: "sira", adimlar: [{ beklenen: [aci(0, 5)], enAz: 700 }, { beklenen: [aci(85, 95)], enAz: 700 }, { beklenen: [aci(175, 180)], enAz: 700 }], ara: 300 }], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "beklemesiz", prog: ard([], [servo(9, 0), servo(9, 90), servo(9, 180)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Kapak yarım açılacaktı", yonerge: "Kapak yarıya kadar (90 derece) açılacaktı ama sonuna kadar açılıyor. Programı düzelt.", ipucu: "Servo kaç dereceye kadar dönebilir? Programda kaç yazıyor?",
      hazirDevre: sv, bloklar: BLOK, baslangic: ard([servo(9, 270)]),
      cozumDevre: sv, cozum: ard([servo(9, 90)]), basari: [durAci(85, 95)], senaryo: { sure: 3000 },
      yanlislar: [{ ad: "180 yazmak", prog: ard([servo(9, 180)]) }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Yavaş açılan kapak", yonerge: "Kapak 0'dan 90 dereceye yavaşça açılsın: her seferinde 5 derece, aralarda 50 milisaniye bekle.", ipucu: "aci değişkenini 5 artır, servoyu aci'ya götür, bekle; bunu 18 kez tekrarla.",
      hazirDevre: sv, bloklar: [...BLOK, "controls_repeat_ext", "DEGISKENLER"], baslangic: ard([servo(9, 0), bekle(500), servo(9, 90)]),
      cozumDevre: sv, cozum: ard([servo(9, 0), bekle(500), ...yavasAc(5, 50)]), basari: [{ t: "servo-yavas", enAz: 500 }, durAci(85, 95)], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "birden açmak", prog: ard([servo(9, 0), bekle(500), servo(9, 90)]) }, { ad: "beklemesiz adımlar", prog: ard([servo(9, 0), bekle(500), ata("aci", 0), tekrar(18, [artir("aci", 5), servo(9, dg("aci"))])]) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Düğmeli kapak", yonerge: "Bir buton ekle ve 2. pine bağla. Butona basılıyken kapak 90 dereceye açılsın, bırakınca 0'a kapansın.",
      tepsi: tepsi(svb, sv), hazirDevre: sv, bloklar: [...BLOK, "ard_pin_mod", "ard_dijital_oku", "controls_if", "logic_compare"], baslangic: ard([servo(9, 0)]),
      cozumDevre: svb, cozum: ard([pinMod(2, "INPUT_PULLUP")], [eger([[basik(), [servo(9, 90)]]], [servo(9, 0)])]),
      basari: [{ t: "servo-butonla", buton: "basili", aci: [85, 95], sure: 800 }, { t: "servo-butonla", buton: "birakik", aci: [0, 5], sure: 800 }], senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "kapanmıyor", prog: ard([pinMod(2, "INPUT_PULLUP")], [eger([basik(), [servo(9, 90)]])]) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Işıklı kapak", yonerge: "13. pine bir LED ekle. Kapak 90 dereceye açık dururken LED yansın, kapalıyken sönsün; her biri 2 saniye.",
      tepsi: tepsi(svl, sv), hazirDevre: sv, bloklar: [...BLOK, "ard_pin_mod", "ard_dijital_yaz"], baslangic: ard([], [servo(9, 90), bekle(2000), servo(9, 0), bekle(2000)]),
      cozumDevre: svl, cozum: ard([pinMod(13, "OUTPUT")], [servo(9, 90), yaz(13, "HIGH"), bekle(2000), servo(9, 0), yaz(13, "LOW"), bekle(2000)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [aci(85, 95), yanik()], enAz: 1500 }, { beklenen: [aci(0, 5), sonuk()], enAz: 1500 }], tur: 2, ara: 400 }], senaryo: { sure: 10000 },
      yanlislar: [{ ad: "LED hep yanık", prog: ard([pinMod(13, "OUTPUT"), yaz(13, "HIGH")], [servo(9, 90), bekle(2000), servo(9, 0), bekle(2000)]) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Su kapağı", yonerge: "Butona basılınca kapak yavaşça 90 dereceye açılsın, 2 saniye açık kalsın, sonra kapansın.", ipucu: "Önce buton basılana kadar bekle.",
      hazirDevre: svb, bloklar: [...BLOK, "ard_pin_mod", "ard_dijital_oku", "logic_compare", "kontrol_bekle_kadar", "controls_repeat_ext", "DEGISKENLER"], cozumDevre: svb,
      cozum: ard([pinMod(2, "INPUT_PULLUP"), servo(9, 0)], [kadarBekle(basik()), ...yavasAc(5, 50), bekle(2000), servo(9, 0)]),
      basari: [{ t: "servo-yavas", enAz: 500 }, { t: "sira", adimlar: [{ beklenen: [aci(85, 95)], enAz: 1700 }, { beklenen: [aci(0, 5)], enAz: 1000 }], ara: 400 }],
      senaryo: { sure: 8000, olaylar: [{ bas: 1000, bit: 1300, buton: true }] },
      yanlislar: [{ ad: "birden açmak", prog: ard([pinMod(2, "INPUT_PULLUP"), servo(9, 0)], [kadarBekle(basik()), servo(9, 90), bekle(2000), servo(9, 0)]) }, { ad: "kapanmıyor", prog: ard([pinMod(2, "INPUT_PULLUP"), servo(9, 0)], [kadarBekle(basik()), ...yavasAc(5, 50)]) }] },
    kit(10, "Gerçek iletki", "Gerçek servoyu bağla ve 4. sahnedeki programı yükle. Kolun açılarını iletkinle kontrol et.", 4, [...KIT_TEMEL, ["servo", 1], ["kablo", 3]],
      ["Servonun üç kablosunu breadboard'a tak: turuncu 9. pine, kırmızı 5V'a, kahverengi GND'ye.", "Öğretmenin baksın, USB'yi tak ve 4. sahnenin programını yükle.", "Servoyu kâğıttaki iletkinin ortasına koy; kol 0, 90 ve 180 derecede duruyor mu?"],
      [...GUVENLIK_TEMEL, "Servo dönerken koluna parmağını sokma; kolu elle zorlama."])
  ]
};
export default ders;
