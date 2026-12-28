import { Kur, ard, pinMod, yaz, bekle } from "../dsl";
import type { Ders } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import { BOS, kirp, LED_YANIK, cikar, kit, KIT_TEMEL, GUVENLIK_TEMEL } from "./ortak";

const L = (y: boolean): Beklenen => ({ dahili: y });
const blink = (pin: number, yan: number, son: number) => ard([pinMod(pin, "OUTPUT")], [yaz(pin, "HIGH"), bekle(yan), yaz(pin, "LOW"), bekle(son)]);
const ledDevre = new Kur().led("8", 8).devre();
const yanlisSutun = (() => { const k = new Kur(); k.parca("led-kirmizi", "c8"); k.parca("r220", "d9"); k.kablo("8", "a9").kablo("a13", "GND"); return k.devre(); })();
const yak8 = ard([pinMod(8, "OUTPUT"), yaz(8, "HIGH")]);

const ders: Ders = {
  kimlik: "d1-3-1", no: "3.1", ad: "Arduino'yu tanı", unite: 3,
  hedef: "Arduino Uno'nun dijital, analog ve güç pinlerini ayırt eder; karttaki L ışığını programla yakar; breadboard'da hangi deliklerin birbirine bağlı olduğunu bilir.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Değirmenin duvarında küçük bir kutu var, içinde mavi bir kart parlıyor!", "Bu benim beynimin kuzeni! Gel, pinlerini birlikte tanıyalım."],
  kavram: [
    "Arduino Uno küçük bir bilgisayardır: yazdığımız programı saklar ve pinleri aracılığıyla ışık yakar, ses çıkarır, sensör okur.",
    "Dijital pinler (0–13) yalnız iki durum bilir: HIGH (5 V, açık) ve LOW (0 V, kapalı).",
    "Analog pinler (A0–A5) 0 ile 1023 arasında bir sayı okur; ışık ya da su seviyesi gibi değişen şeyleri ölçmek için kullanılır.",
    "5V ve GND güç pinleridir: devreye elektriği 5V verir, GND geri dönüş yoludur. Her devre GND'ye dönmelidir.",
    "Breadboard'da aynı sütundaki beş delik (a–e ya da f–j) içeriden birbirine bağlıdır; ortadaki oyuk iki yarıyı ayırır."
  ],
  biliyor: "Arduino adı İtalya'daki bir kafeden gelir: kartı tasarlayan öğretmenler orada buluşurmuş.",
  etkinlik: [
    "Öğretmen tahtaya büyük bir Uno çizer; pin gruplarını üç renkle (dijital, analog, güç) boyar.",
    "Her öğrenciye bir pin kartı verilir (13, A0, 5V, GND …). Öğrenciler kartlarını tahtadaki doğru gruba yapıştırır.",
    "Breadboard oyunu: beş öğrenci bir sütun olur ve el ele tutuşur. Öğretmen bir öğrencinin elini sıkar; sıkma aynı sütundaki herkese geçer, oyuğun karşısına geçmez.",
    "Sınıf birlikte söyler: \"Aynı sütun, aynı yol; oyuk ayırır.\""
  ],
  ogretmen: [
    "Bu derste devre kurmak yok; amaç kartı ve breadboard'u tanımak. 7. ve 8. sahnelerde LED devresi hazır gelir, öğrenci yalnız kablo takar.",
    "L ışığı 13. pine bağlıdır. 3–5. sahnelerde hiç parça olmadan bu ışık yakılır; öğrenciler \"devre yokken nasıl yandı\" diye sorabilir: ışık kartın üstünde, 13. pine bağlı.",
    "Kit sahnesinde (10) kartı USB ile bağlayıp 4. sahnedeki programı yükleyin. Yükleme için öğretmen bilgisayarı yeterli."
  ],
  gorseller: [
    ["uno-foto", "Arduino Uno fotoğrafı; USB girişi, güç girişi, dijital pinler, analog pinler, güç pinleri ve L ışığı etiketli"],
    ["uno-pin-haritasi", "Uno pin haritası: dijital (lavanta), analog (nane), güç (şeftali) renk grupları"],
    ["breadboard-ici", "Breadboard'un içi: sütun şeritleri ve güç rayları şeffaf çizimle"],
    ["usb-kablo", "USB A–B kablosu, bilgisayar ve Uno ucu"]
  ],
  yeniBloklar: ["ard_pin_mod", "ard_dijital_yaz"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Kartın parçaları", yonerge: "Robi kartın parçalarını gösteriyor. Sonra iki soruyu cevapla.",
      veri: { tur: "sec", onGosteri: ["uno-foto: USB girişi parlar, Robi \"Programı buradan yüklüyoruz\" der.", "uno-foto: pin sıraları sırayla parlar: dijital, analog, güç.", "uno-foto: L ışığı yanıp söner, Robi \"Bu ışık 13. pine bağlı\" der.", "uno-pin-haritasi: pin grupları renkleriyle parlar: dijital lavanta, analog nane, güç şeftali.", "usb-kablo: USB kablosunun düz ucu bilgisayara, kare ucu Uno'ya takılır."],
        sorular: [
          { soru: "Programı karta hangisinden yükleriz?", resim: "uno-foto", secenekler: ["USB girişi", "GND pini", "A0 pini"], dogru: 0, aciklama: "USB kablosu hem programı taşır hem de karta güç verir." },
          { soru: "Karttaki L ışığı hangi pine bağlı?", resim: "uno-foto", secenekler: ["2. pin", "13. pin", "5V"], dogru: 1, aciklama: "L ışığı 13. pine bağlıdır; 13'ü HIGH yapınca yanar." }
        ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Pinleri grupla", yonerge: "Her pini doğru gruba sürükle.", ipucu: "Başında A olanlar analog, sayı olanlar dijital pindir.",
      veri: { tur: "ayir", kutular: ["Dijital pin", "Analog pin", "Güç pini"], kartlar: [
        { ad: "13", simge: "pin-13", kutu: "Dijital pin", neden: "0–13 arası dijital pinlerdir: açık ya da kapalı." },
        { ad: "2", simge: "pin-2", kutu: "Dijital pin", neden: "2 de dijital pindir; butonları çoğunlukla buraya bağlarız." },
        { ad: "A0", simge: "pin-a0", kutu: "Analog pin", neden: "A0 0 ile 1023 arasında bir değer okur." },
        { ad: "A3", simge: "pin-a3", kutu: "Analog pin", neden: "A0'dan A5'e kadar altı analog pin var." },
        { ad: "5V", simge: "pin-5v", kutu: "Güç pini", neden: "5V devreye elektrik verir." },
        { ad: "GND", simge: "pin-gnd", kutu: "Güç pini", neden: "GND elektriğin geri döndüğü yoldur." }
      ] } },
    { no: 3, rol: "rehberli", tur: "devre", kip: "program", ad: "L ışığını yak", yonerge: "Karttaki L ışığını yak. 13. pini çıkış yap, sonra HIGH yaz.", ipucu: "Pin modu bloğu hazır; altına dijital pin yaz bloğunu ekle.",
      hazirDevre: BOS, bloklar: ["ard_pin_mod", "ard_dijital_yaz"], baslangic: ard([pinMod(13, "OUTPUT")]),
      cozumDevre: BOS, cozum: ard([pinMod(13, "OUTPUT"), yaz(13, "HIGH")]), basari: [{ t: "durum", beklenen: [L(true)], sure: 1000 }], senaryo: { sure: 3000 },
      yanlislar: [{ ad: "LOW yazmak", prog: ard([pinMod(13, "OUTPUT"), yaz(13, "LOW")]) }, { ad: "başka pin", prog: ard([pinMod(12, "OUTPUT"), yaz(12, "HIGH")]) }] },
    { no: 4, rol: "serbest", tur: "devre", kip: "program", ad: "L göz kırpsın", yonerge: "L ışığı 1 saniye yansın, 1 saniye sönsün ve bu hep tekrar etsin.", ipucu: "Yak, bekle, söndür, bekle: dört blok sürekli tekrarla'nın içine.",
      hazirDevre: BOS, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"], baslangic: ard([pinMod(13, "OUTPUT")], []),
      cozumDevre: BOS, cozum: blink(13, 1000, 1000), basari: [kirp(1000, 1000, L)], senaryo: { sure: 6000 },
      yanlislar: [{ ad: "beklemesiz", prog: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), yaz(13, "LOW")]) }, { ad: "yalnız yak", prog: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), bekle(1000)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Işık neden yanmıyor?", yonerge: "Bu program L ışığını yakıp söndürecekti ama ışık hiç yanmıyor. Hatayı bul ve düzelt.", ipucu: "Hangi pinin numarası yazılmış? L ışığı kaçıncı pinde?",
      hazirDevre: BOS, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"], baslangic: blink(12, 500, 500),
      cozumDevre: BOS, cozum: blink(13, 500, 500), basari: [kirp(500, 500, L)], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "yalnız pin modu düzeltilmiş", prog: ard([pinMod(13, "OUTPUT")], [yaz(12, "HIGH"), bekle(500), yaz(12, "LOW"), bekle(500)]) }] },
    { no: 6, rol: "serbest", tur: "kart", ad: "Breadboard'un içi", yonerge: "a8 deliğiyle içeriden bağlı olan delikleri bul. Her deliği doğru kutuya koy.", ipucu: "Aynı sütun, aynı yol; ortadaki oyuk ayırır.",
      veri: { tur: "ayir", onGosteri: ["breadboard-ici: 8. sütunun a–e delikleri aynı renkte parlar."], kutular: ["a8 ile bağlı", "a8 ile bağlı değil"], kartlar: [
        { ad: "c8", simge: "delik-c8", kutu: "a8 ile bağlı", neden: "Aynı sütunun üst yarısında." },
        { ad: "e8", simge: "delik-e8", kutu: "a8 ile bağlı", neden: "e de üst yarıda; a–e birbirine bağlı." },
        { ad: "f8", simge: "delik-f8", kutu: "a8 ile bağlı değil", neden: "f alt yarıda; ortadaki oyuk iki yarıyı ayırır." },
        { ad: "a9", simge: "delik-a9", kutu: "a8 ile bağlı değil", neden: "Yan sütun başka bir yoldur." },
        { ad: "j8", simge: "delik-j8", kutu: "a8 ile bağlı değil", neden: "Alt yarıda, oyuğun öbür tarafında." }
      ] } },
    { no: 7, rol: "rehberli", tur: "devre", kip: "kur", ad: "Tek kablo", yonerge: "LED ve direnç hazır. 8. pinden LED'in uzun bacağının sütununa bir kablo tak.", ipucu: "LED'in uzun bacağı 8. sütunda; kabloyu a8'e tak.",
      tepsi: [["kablo", 2]], hazirDevre: cikar(ledDevre, { kablo: [0] }), baslangic: yak8, programKilitli: true,
      cozumDevre: ledDevre, cozum: yak8, basari: LED_YANIK, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "kısa bacağın sütunu", devre: yanlisSutun }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "kur", ad: "İki kablo", yonerge: "Bu kez iki kablo eksik. LED'i 8. pine ve devreyi GND'ye bağla.", ipucu: "Elektrik 8. pinden çıkar, LED'den ve dirençten geçer, GND'ye döner.",
      tepsi: [["kablo", 4]], hazirDevre: cikar(ledDevre, { kablo: [0, 1] }), baslangic: yak8, programKilitli: true,
      cozumDevre: ledDevre, cozum: yak8, basari: LED_YANIK, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "GND kablosu yok", devre: cikar(ledDevre, { kablo: [1] }) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Kalp atışı", yonerge: "L ışığı kalp gibi atsın: kısa yan, kısa sön, kısa yan, uzun sön. Kısa 200, uzun 800 milisaniye.",
      hazirDevre: BOS, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"],
      cozumDevre: BOS, cozum: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), bekle(200), yaz(13, "LOW"), bekle(200), yaz(13, "HIGH"), bekle(200), yaz(13, "LOW"), bekle(800)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [L(true)], enAz: 160, enCok: 240 }, { beklenen: [L(false)], enAz: 160, enCok: 240 }, { beklenen: [L(true)], enAz: 160, enCok: 240 }, { beklenen: [L(false)], enAz: 640, enCok: 960 }], tur: 2 }],
      senaryo: { sure: 6000 }, yanlislar: [{ ad: "eşit aralık", prog: blink(13, 200, 200) }, { ad: "1 saniyelik kırpma", prog: blink(13, 1000, 1000) }] },
    kit(10, "Gerçek kartta göz kırpma", "4. sahnedeki programı gerçek Uno'ya yükle. L ışığı senin programınla yanıp sönsün.", 4, KIT_TEMEL.filter(([a]) => a !== "breadboard"),
      ["Uno'yu USB kablosuyla bilgisayara bağla.", "4. sahnedeki programı aç ve Karta yükle düğmesine bas.", "L ışığına bak: 1 saniye yanıp 1 saniye sönüyor mu?", "Öğretmenine göster."],
      [GUVENLIK_TEMEL[1], "Kartı metal bir yüzeye koyma; altındaki lehimler kısa devre yapabilir."])
  ]
};
export default ders;
