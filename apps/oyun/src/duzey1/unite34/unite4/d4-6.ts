import { mbot, eger, hareket, cizgi, hareketSure, dur } from "../dsl";
import type { Ders } from "../tipler";
import { MEB4, kit, GUVENLIK_MBOT, izle, hafizali, sayac, KESIKTEN_CIK } from "./ortak";

const BLOK = ["mbot_hareket", "mbot_dur", "mbot_cizgi", "controls_if", "logic_compare", "kontrol_surekli", "DEGISKENLER"];
const SAYAC_BLOK = [...BLOK, "kontrol_bekle_kadar", "logic_negate"];
const IZLE_DALLARI = [[cizgi("ikisi-siyah"), [hareket("ileri", 40)]], [cizgi("sol-siyah"), [hareket("sol", 60)]], [cizgi("sag-siyah"), [hareket("sag", 60)]]] as any;
const GERI = mbot([], [eger(IZLE_DALLARI, [hareket("geri", 30)])]);
const KAYBOLUNCA_DUR = mbot([], [eger(IZLE_DALLARI, [dur()])]);
const UC_DURAK = { sonuc: "durdu" as const, ilerleme: [0.6, 0.8] as [number, number] };

const ders: Ders = {
  kimlik: "d1-4-6", no: "4.6", ad: "Çizgi izleyen robot 2", unite: 4,
  hedef: "Keskin dönüşte çizgiyi kaybeden robota son döndüğü yönü bir değişkende hatırlatır; kesik çizgileri bir sayaçla sayarak istenen durakta robotu durdurur; sayacın bir durakta bir kez artması için ne yapılması gerektiğini açıklar.",
  mebKod: MEB4,
  hikaye: ["Un arabası artık üç köye uğrayacak; yolda keskin virajlar da var.", "Robot virajda çizgiyi kaybediyor ve durakları sayamıyor. Ona hafıza ve sayaç verelim!"],
  kavram: [
    "Keskin bir dönüşte robot çok hızlı çizginin dışına çıkar ve iki sensör de beyaz görür. Hangi yana döneceğini bilemez.",
    "Çözüm hafızadır: robot her dönüşte \"son\" değişkenine yönü yazar. Çizgiyi kaybedince son döndüğü yana dönmeye devam eder.",
    "Duraklar çizgideki kısa boşluklardır. Robot her boşlukta \"durak\" sayacını bir artırır; sayaç istenen sayıya gelince durur.",
    "Robot bir boşluğun üstünde birkaç kez döner; sayaç her seferinde artmasın diye boşluktan çıkana kadar bekleriz."
  ],
  biliyor: "Metrolar da istasyonları sayar: raylardaki işaretleri okuyup hangi istasyonda olduklarını bilirler.",
  etkinlik: [
    "Yere keskin bir L virajı bantlanır; gözü bağlı \"robot\" öğrenci virajda kaybolur. Arkadaşı \"en son sola döndün\" diye fısıldayınca yolu bulur.",
    "Çizgide üç boşluk bırakılır. \"Robot\" her boşlukta parmağını bir açar; üçüncüde durur.",
    "Öğretmen \"robot\"tan boşluğun üstünde üç küçük adım atmasını ister; her adımda parmak açılırsa sayacın neden şaştığı konuşulur."
  ],
  ogretmen: [
    "Ders içerikleri belgesinde \"kavşak sayacı, ikinci kavşakta sağa\" yazıyordu. Depodaki pist motorunda kavşak (çatal) yok; bunun yerine çizgide boşluklar (duraklar) sayılıyor. Kavşakta yön seçme Düzey II'ye bırakıldı.",
    "Belgede hata avı \"hız çok yüksek, robot çizgiden fırlıyor\" diye geçiyordu. Benzetimde keskin virajı hafızasız program hangi hızda olursa olsun geçemiyor; bu yüzden hız hatası gösterilemiyor. Hata avı sayaç hatası oldu.",
    "8. sahnedeki hata: \"boşluktan çıkana kadar bekle\" bloğu yok; robot ilk boşlukta sayacı üç kez artırıp orada duruyor."
  ],
  gorseller: [
    ["keskin-viraj", "Keskin virajlı pist ve virajda iki sensörü de beyazda kalan robot"],
    ["duraklar-pisti", "Üç boşluklu (duraklı) çizgi ve köy tabelaları: Yukarıköy, Ortaköy, Aşağıköy"],
    ["hafiza-baloncugu", "Robot düşünce balonu: \"En son sola döndüm\""],
    ["sayac-parmak", "Parmakla sayan robot çizimi: 1, 2, 3"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Keskin virajda ne oluyor?", yonerge: "Robi robotun keskin virajda neden kaybolduğunu gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["keskin-viraj: robot virajı geçerken sensörler sırayla beyaza düşer.", "hafiza-baloncugu: robot son yönü hatırlar.", "duraklar-pisti: çizgideki üç boşluk üç köyün durağıdır.", "sayac-parmak: robot her durakta sayacını bir artırır: bir, iki, üç."], sorular: [
        { soru: "Robot keskin virajda çizgiden çıktı. Sensörler ne okur?", secenekler: ["İkisi beyaz", "İkisi siyah", "Yalnız sol siyah"], dogru: 0, aciklama: "Çizgi iki sensörün de dışında kaldı." },
        { soru: "Çizgiden çıkmadan hemen önce yalnız sol sensör siyahtı. Robot hangi yana dönmeli?", secenekler: ["Sola", "Sağa", "Geri"], dogru: 0, aciklama: "Çizgi en son sol tarafta görüldü." },
        { soru: "Robot son yönü nasıl hatırlar?", secenekler: ["Bir değişkene yazar", "Işığı yakar", "Durur"], dogru: 0, aciklama: "\"son\" değişkenine 1 (sol) ya da 2 (sağ) yazar." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Hafızalı şema", yonerge: "Hafızalı çizgi izlemenin şemasını tamamla.", ipucu: "Sola dönerken \"son = sol\" yazılır.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "k1", tur: "karar", yazi: "İkisi siyah mı?" }, { kimlik: "i", tur: "is", yazi: "İleri git" },
        { kimlik: "k2", tur: "karar", yazi: "Yalnız sol siyah mı?" }, { kimlik: "sl", tur: "is", yazi: null },
        { kimlik: "k3", tur: "karar", yazi: "Yalnız sağ siyah mı?" }, { kimlik: "sg", tur: "is", yazi: null }, { kimlik: "h", tur: "is", yazi: null }
      ], oklar: [["b", "k1"], ["k1", "i", "evet"], ["k1", "k2", "hayır"], ["k2", "sl", "evet"], ["k2", "k3", "hayır"], ["k3", "sg", "evet"], ["k3", "h", "hayır"], ["i", "k1"], ["sl", "k1"], ["sg", "k1"], ["h", "k1"]],
      kartlar: ["Sola dön, son = sol", "Sağa dön, son = sağ", "Son yöne dön", "Dur", "Geri git"],
      dogru: { sl: "Sola dön, son = sol", sg: "Sağa dön, son = sağ", h: "Son yöne dön" } } },
    { no: 3, rol: "rehberli", tur: "mbot", pist: "keskin", ad: "Hafızalı robot", yonerge: "Robot keskin virajda çizgiyi kaybediyor. Her dönüşte yönü \"son\" değişkenine yaz, çizgi kaybolunca o yana dön.", ipucu: "Sola dönerken son = 1, sağa dönerken son = 2. Değilse: son = 1 ise sola, değilse sağa.",
      bloklar: BLOK, baslangic: izle(40, 60, { beyaz: true }), cozum: hafizali(), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "hafızasız", prog: izle(40, 60, { beyaz: true }) }, { ad: "hafızasız, yavaş", prog: izle(40, 50, { beyaz: true }) }] },
    { no: 4, rol: "serbest", tur: "mbot", pist: "keskin", ad: "Başka bir yol", yonerge: "Hafıza yerine şunu dene: çizgi kaybolunca robot biraz geri gelsin. Robot yine pistin sonuna ulaşsın.", ipucu: "Son dalı (ikisi beyazsa ileri) sil, değilse kısmına geri 30 güçle koy.",
      bloklar: BLOK, baslangic: izle(40, 60, { beyaz: true }), cozum: GERI, basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "kaybolunca ileri", prog: izle(40, 60, { beyaz: true }) }, { ad: "kaybolunca dur", prog: KAYBOLUNCA_DUR }] },
    { no: 5, rol: "rehberli", tur: "mbot", pist: "duraklar", ad: "Üçüncü köyde dur", yonerge: "Çizgide üç boşluk var: üç köyün durakları. Robot her boşlukta sayacı artırsın ve üçüncü durakta dursun.", ipucu: "Sayaç 3'ten küçükken: ikisi beyazsa sayacı artır ve boşluktan çıkana kadar bekle, değilse ileri git. Değilse dur.",
      bloklar: SAYAC_BLOK, baslangic: mbot([], [hareket("ileri", 40)]), cozum: sayac(3, KESIKTEN_CIK), basari: UC_DURAK,
      yanlislar: [{ ad: "sayaçsız", prog: mbot([], [hareket("ileri", 40)]) }, { ad: "ikinci durak", prog: sayac(2, KESIKTEN_CIK) }] },
    { no: 6, rol: "serbest", tur: "mbot", pist: "duraklar", ad: "Ortaköy'de dur", yonerge: "Bugün un yalnız Ortaköy'e gidiyor. Robot ikinci durakta dursun.",
      bloklar: SAYAC_BLOK, baslangic: sayac(3, KESIKTEN_CIK), cozum: sayac(2, KESIKTEN_CIK), basari: { sonuc: "durdu", ilerleme: [0.4, 0.6] },
      yanlislar: [{ ad: "üçüncü durak", prog: sayac(3, KESIKTEN_CIK) }, { ad: "birinci durak", prog: sayac(1, KESIKTEN_CIK) }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Sayaçlı robotu pistte izledik. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Ne oldu", "Sayaç", "Robot ne yapar"], satirlar: [
        { ad: "bas", girdi: "Robot yola çıktı", islem: "0", cikti: null, secenekler: ["İleri gider", "Durur", "Geri gider"], dogru: "İleri gider" },
        { ad: "birinci", girdi: "Birinci boşluktan geçti", islem: null, cikti: "İleri gider", secenekler: ["1", "3", "0"], dogru: "1" },
        { ad: "ucuncu", girdi: "Üçüncü boşluğa geldi", islem: "3", cikti: null, secenekler: ["Durur", "İleri gider", "Sola döner"], dogru: "Durur" }
      ] } },
    { no: 8, rol: "hata", tur: "mbot", pist: "duraklar", ad: "Erken duran robot", yonerge: "Robot üçüncü köye gitmesi gerekirken daha ilk durakta duruyor. Programdaki hatayı bul.", ipucu: "Robot boşluğun üstündeyken döngü kaç kez döner? Sayaç kaç kez artar?",
      bloklar: SAYAC_BLOK, baslangic: sayac(3, null), cozum: sayac(3, KESIKTEN_CIK), basari: UC_DURAK, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "mbot", pist: "duraklar", ad: "Beklemeden say", yonerge: "Bu kez \"olana kadar bekle\" bloğu yok. Robot boşluğu geçmek için kısa bir süre ileri gitsin ve yine üçüncü durakta dursun.", ipucu: "Sayacı artırdıktan sonra 0,3 saniye ileri git.",
      bloklar: [...BLOK, "mbot_hareket_sure"], baslangic: sayac(3, null), cozum: sayac(3, hareketSure("ileri", 40, 0.3)), basari: UC_DURAK,
      yanlislar: [{ ad: "geçiş yok", prog: sayac(3, null) }] },
    kit(10, "Gerçek duraklar", "Sınıftaki pistin çizgisinde üç küçük boşluk aç (bant parçası çıkar). Öğretmenin 5. sahnedeki programı mBot'a yüklesin.", 5, [["mbot", 1], ["cizgi-pisti", 1]],
      ["Çizgide aralarında en az bir karış olan üç kısa boşluk aç.", "Öğretmenin 5. sahnenin programını mBot'a yüklesin.", "Robotu pistin başına koy, anahtarı aç: üçüncü boşlukta duruyor mu?", "Durmazsa hızı azalt ve boşlukların genişliğini karşılaştır."],
      GUVENLIK_MBOT, "ogretmen")
  ]
};
export default ders;
