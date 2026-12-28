import { Kur, ard, pinMod, yaz, oku, seviye, eger, kars, aoku, bekle, pwm, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import { cikar, tepsi, kit, kirp, LED_YANIK, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk, GUNDUZ_GECE, GUN_GECE_SENARYO, BASIS_SENARYO } from "./ortak";

const yak = (p = 13) => ard([pinMod(p, "OUTPUT"), yaz(p, "HIGH")]);
const blink = (p: number, ms: number) => ard([pinMod(p, "OUTPUT")], [yaz(p, "HIGH"), bekle(ms), yaz(p, "LOW"), bekle(ms)]);
const blinkBeklemesiz = (p: number) => ard([pinMod(p, "OUTPUT")], [yaz(p, "HIGH"), yaz(p, "LOW")]);
const basik = (b: number) => kars(oku(b), "==", seviye("LOW"));
const basiliyken = ard([pinMod(2, "INPUT_PULLUP"), pinMod(13, "OUTPUT")], [eger([[basik(2), [yaz(13, "HIGH")]]], [yaz(13, "LOW")])]);
const gece = (op: "<" | ">") => ard([pinMod(13, "OUTPUT")], [eger([[kars(aoku("A0"), op, 300), [yaz(13, "HIGH")]]], [yaz(13, "LOW")])]);
const KUR: B[] = [pinMod(6, "OUTPUT"), pinMod(7, "OUTPUT")];
const motorIleri = ard([...KUR, yaz(6, "HIGH"), yaz(7, "LOW"), pwm(5, 200)]);

const led13 = new Kur().led("13", 4).devre();
const ters = new Kur().led("13", 4, "kirmizi", "ust", { ters: true }).devre();
const dirensiz = new Kur().led("13", 4, "kirmizi", "ust", { direnc: null }).devre();
const led12 = new Kur().led("12", 4, "sari").devre();
const led11 = new Kur().led("11", 4, "sari").devre();
const motorDv = new Kur().motor("5", "6", "7", 0).devre();
const ortaksiz = new Kur().motor("5", "6", "7", 0, { ortakToprak: false }).devre();
const ldrLed = new Kur().ldr("A0", 0).led("13", 8).devre();
const butonLed = new Kur().buton("2", 0).led("13", 5).devre();
const gevsek = cikar(butonLed, { kablo: [1] });
const BLINK = (ms: number): HerOlcut[] => [kirp(ms, ms)];
const KUR_BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"];

const ders: Ders = {
  kimlik: "d1-3-10", no: "3.10", ad: "Devre dedektifi", unite: 3,
  hedef: "Çalışmayan bir projede hatanın devrede mi programda mı olduğunu ayırt eder; ters LED, eksik direnç, yanlış pin, ortak toprak, eksik bekleme, ters eşik ve gevşek kablo hatalarını bulup düzeltir.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Gece fırtına çıktı, sabah değirmendeki cihazların yarısı çalışmıyor!", "Dedektif şapkalarımızı takalım. Her ipucunu tek tek inceleyip suçluyu bulacağız."],
  kavram: [
    "Bir proje çalışmıyorsa hata iki yerde olabilir: devrede (parçalar ve kablolar) ya da programda (bloklar).",
    "Dedektif sırası: önce belirtiye bak (ne olmuyor?), sonra devreyi kablo kablo izle, en son programı satır satır oku.",
    "Sık devre hataları: ters takılmış LED, unutulmuş direnç, yanlış pine giden kablo, gevşek kablo, ortak toprağı olmayan motor.",
    "Sık program hataları: eksik bekleme, ters karşılaştırma, döngünün dışında kalan blok.",
    "Bir seferde yalnız bir şeyi değiştir ve dene. Böylece hangi değişikliğin işe yaradığını bilirsin."
  ],
  biliyor: "Bilgisayarcılar hataya \"bug\" (böcek) der. 1947'de bir bilgisayarın içinde sıkışan gerçek bir güve bulunmuş ve deftere yapıştırılmış.",
  etkinlik: [
    "Öğretmen tahtaya beş belirti yazar (\"LED hiç yanmıyor\", \"LED hep yanık, yanıp sönmüyor\" …). Gruplar her belirti için olası iki sebep yazar.",
    "Dedektif sırası tahtaya asılır: 1) belirti, 2) devre, 3) program, 4) tek değişiklik, 5) dene.",
    "Gruplar birbirine bir belirti söyler, karşı grup sırayı kullanarak sebebi tahmin eder."
  ],
  ogretmen: [
    "Her sahnede tek bir hata var (9. sahne hariç: orada bir devre bir program hatası var).",
    "Öğrenciler programı değiştirmeye koşarsa \"önce belirtiye bak\" diye hatırlatın; 2–5 ve 8. sahnelerde program kilitli, hata devrede.",
    "Eksik direnç sahnesinde benzetim koruma kipindedir: LED yanmaz ve \"Bu LED gerçekte zarar görürdü\" uyarısı çıkar; gerçek kitte bu hatayı denetmeyin.",
    "Kit sahnesi için dört bozuk kit hazırlayın (ters LED, gevşek kablo, yanlış pin, eksik bekleme programı). Gruplar kitleri sırayla dolaşır; direnci olmayan LED kiti hazırlamayın."
  ],
  gorseller: [
    ["dedektif-robi", "Dedektif şapkalı, büyüteçli Robi"],
    ["dedektif-sirasi", "Dedektif sırası afişi: belirti → devre → program → tek değişiklik → dene"],
    ["led-bacaklari", "LED'in uzun (+) ve kısa (−) bacağı yakın plan"],
    ["gevsek-kablo", "Breadboard deliğine tam girmemiş kablo yakın plan"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "rehberli", tur: "kart", ad: "Devre mi program mı?", yonerge: "Robi belirtileri iki kutuya koydu ama iki tanesi yanlış yerde. Onları bul ve doğru kutuya taşı.", ipucu: "Parça ya da kablo ile ilgiliyse devre, bloklarla ilgiliyse program hatasıdır.",
      veri: { tur: "ayir", onGosteri: ["dedektif-sirasi: belirti, devre, program basamakları sırayla parlar.", "led-bacaklari: LED'in uzun bacağı artı, kısa bacağı eksidir.", "gevsek-kablo: deliğe tam oturmayan kablo devreyi keser; kabloyu sonuna kadar it."], kutular: ["Devre hatası", "Program hatası"], kartlar: [
        { ad: "LED ters takılmış", simge: "led-ters", kutu: "Devre hatası", neden: "LED'in uzun bacağı pine, kısa bacağı GND'ye gitmeli; bu bir parça yerleşimi sorunu." },
        { ad: "Direnç unutulmuş", simge: "direnc-yok", kutu: "Devre hatası", neden: "Direnç breadboard'a takılan bir parçadır." },
        { ad: "Kablo yanlış pine takılmış", simge: "kablo-yanlis", kutu: "Devre hatası", neden: "Kablonun yeri devredir; program doğru pini söylese de kablo başka yere gider." },
        { ad: "Kablo deliğe tam oturmamış", simge: "kablo-gevsek", kutu: "Devre hatası", neden: "Gevşek kablo elektriği iletmez." },
        { ad: "Bekleme bloğu eksik", simge: "bekle-yok", kutu: "Program hatası", neden: "Bekleme bir bloktur; eksikse LED gözün göremeyeceği kadar hızlı yanıp söner." },
        { ad: "Büyüktür yerine küçüktür seçilmiş", simge: "esik-ters", kutu: "Program hatası", neden: "Karşılaştırma bloğundaki işaret programın parçasıdır." }
      ], yerlesik: [
        { kart: "LED ters takılmış", kutu: "Devre hatası" }, { kart: "Direnç unutulmuş", kutu: "Devre hatası" },
        { kart: "Kablo yanlış pine takılmış", kutu: "Program hatası" }, { kart: "Kablo deliğe tam oturmamış", kutu: "Devre hatası" },
        { kart: "Bekleme bloğu eksik", kutu: "Devre hatası" }, { kart: "Büyüktür yerine küçüktür seçilmiş", kutu: "Program hatası" }
      ], yanlisSayisi: 2 } },
    { no: 2, rol: "hata", tur: "devre", kip: "kur", ad: "Yanmayan LED", yonerge: "Program 13. pini HIGH yapıyor ama LED yanmıyor. Devreyi incele ve düzelt.", ipucu: "LED'in uzun bacağı hangi tarafta?",
      tepsi: tepsi(led13, ters), hazirDevre: ters, baslangic: yak(), programKilitli: true, cozumDevre: led13, cozum: yak(), basari: LED_YANIK, senaryo: { sure: 3000, olaylar: [] }, yanlislar: [] },
    { no: 3, rol: "hata", tur: "devre", kip: "kur", ad: "Uyarı veren LED", yonerge: "LED'i çalıştırınca \"Bu LED gerçekte zarar görürdü\" uyarısı çıkıyor. Eksik parçayı ekle.", ipucu: "LED'in yanındaki 220 Ω nerede?",
      tepsi: tepsi(led13, dirensiz), hazirDevre: dirensiz, baslangic: yak(), programKilitli: true, cozumDevre: led13, cozum: yak(), basari: LED_YANIK, senaryo: { sure: 3000, olaylar: [] }, yanlislar: [] },
    { no: 4, rol: "hata", tur: "devre", kip: "kur", ad: "Yanlış yolda kablo", yonerge: "Program 12. pindeki sarı LED'i yarım saniyede bir yakıp söndürüyor ama LED hiç yanmıyor. Kabloyu izle.", ipucu: "Kablonun Arduino'daki ucu hangi pinde?",
      tepsi: tepsi(led12, led11), hazirDevre: led11, baslangic: blink(12, 500), programKilitli: true, cozumDevre: led12, cozum: blink(12, 500), basari: BLINK(500), senaryo: { sure: 5000, olaylar: [] }, yanlislar: [] },
    { no: 5, rol: "hata", tur: "devre", kip: "kur", ad: "Dönmeyen pervane", yonerge: "Motor sürücü, motor ve pil bağlı, program doğru ama pervane dönmüyor. Eksik bağlantıyı bul.", ipucu: "Kartın GND'si ile sürücünün GND'si birleşik mi?",
      tepsi: tepsi(motorDv, ortaksiz), hazirDevre: ortaksiz, baslangic: motorIleri, programKilitli: true, cozumDevre: motorDv, cozum: motorIleri,
      basari: [{ t: "durum", beklenen: [{ motor: "ileri" }], sure: 1000 }], senaryo: { sure: 3000, olaylar: [] }, yanlislar: [] },
    { no: 6, rol: "hata", tur: "devre", kip: "program", ad: "Hep yanık LED", yonerge: "LED yarım saniyede bir yanıp sönmeli ama hep yanık görünüyor. Devre doğru; hata programda.", ipucu: "LED yandıktan ve söndükten sonra ne kadar bekliyor?",
      hazirDevre: led13, bloklar: KUR_BLOK, baslangic: blinkBeklemesiz(13), cozumDevre: led13, cozum: blink(13, 500), basari: BLINK(500), senaryo: { sure: 5000, olaylar: [] },
      yanlislar: [{ ad: "tek bekleme", prog: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), bekle(500), yaz(13, "LOW")]) }] },
    { no: 7, rol: "hata", tur: "devre", kip: "program", ad: "Gündüz yanan gece lambası", yonerge: "Gece lambası gündüz yanıyor, gece sönüyor. Programı düzelt.", ipucu: "Karanlıkta ışık değeri büyük mü küçük mü?",
      hazirDevre: ldrLed, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_analog_oku", "controls_if", "logic_compare", "kontrol_surekli"], baslangic: gece(">"), etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: ldrLed, cozum: gece("<"), basari: [{ t: "durum", kosul: { ortam: "gece" }, beklenen: [yanik()], sure: 1000 }, { t: "durum", kosul: { ortam: "gunduz" }, beklenen: [sonuk()], sure: 1000 }], senaryo: GUN_GECE_SENARYO, yanlislar: [] },
    { no: 8, rol: "hata", tur: "devre", kip: "kur", ad: "Basınca olmuyor", yonerge: "Butona basınca LED yanmalı ama hiçbir şey olmuyor. Bir kablo yerinde değil.", ipucu: "Butonun iki ucu da bir yere bağlı mı?",
      tepsi: tepsi(butonLed, gevsek), hazirDevre: gevsek, baslangic: basiliyken, programKilitli: true, etkilesim: "buton", cozumDevre: butonLed, cozum: basiliyken,
      basari: [{ t: "butonla", buton: "basili", led: "yanik", sure: 800 }, { t: "butonla", buton: "birakik", led: "sonuk", sure: 800 }], senaryo: BASIS_SENARYO, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "devre", kip: "ikisi", ad: "İki suçlu", yonerge: "12. pindeki sarı LED yarım saniyede bir yanıp sönmeli. Bu kez iki hata var, biri devrede biri programda: ikisini de bul.", ipucu: "Önce devreyi, sonra programı incele. Bir hatayı düzeltince dene.",
      tepsi: tepsi(led12, led11), hazirDevre: led11, bloklar: KUR_BLOK, baslangic: blinkBeklemesiz(12), cozumDevre: led12, cozum: blink(12, 500), basari: BLINK(500), senaryo: { sure: 5000, olaylar: [] },
      yanlislar: [{ ad: "yalnız devre düzeldi", devre: led12, prog: blinkBeklemesiz(12) }, { ad: "yalnız program düzeldi", devre: led11, prog: blink(12, 500) }] },
    kit(10, "Bozuk kitler", "Öğretmeninin hazırladığı dört bozuk kiti sırayla incele. Her kitte bir hata var; dedektif sırasını kullanıp hatayı bul ve düzelt.", 9, [...KIT_TEMEL, ["led-kirmizi", 1], ["r220", 1], ["buton", 1], ["kablo", 6]],
      ["Kitin yanındaki karttaki belirtiyi oku (ör. \"LED hiç yanmıyor\").", "Önce devreyi kablo kablo izle; bulamazsan öğretmen bilgisayarında programa bak.", "Tek bir şeyi değiştir, öğretmenin baksın, USB'yi tak ve dene.", "Düzelttiğin hatayı dedektif kâğıdına yaz, kiti bir sonraki grup için eski hâline getirme; öğretmen yeniden bozar."],
      [...GUVENLIK_TEMEL, "Devre üzerinde değişiklik yapmadan önce USB'yi çıkar."])
  ]
};
export default ders;
