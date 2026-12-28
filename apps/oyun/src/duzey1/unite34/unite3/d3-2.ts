import { Kur, ard, pinMod, yaz, bekle, tekrar } from "../dsl";
import type { Ders } from "../tipler";
import { kirp, LED_YANIK, cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk } from "./ortak";

const blink = (yan: number, son: number, pin = 13) => ard([pinMod(pin, "OUTPUT")], [yaz(pin, "HIGH"), bekle(yan), yaz(pin, "LOW"), bekle(son)]);
const yak = (pin: number) => ard([pinMod(pin, "OUTPUT"), yaz(pin, "HIGH")]);
const kirmizi = new Kur().led("13", 4).devre();
const direncsiz = new Kur().led("13", 4, "kirmizi", "ust", { direnc: null }).devre();
const sari = new Kur().led("8", 6, "sari").devre();
const sariTers = new Kur().led("8", 6, "sari", "ust", { ters: true }).devre();
const kirmiziTers = new Kur().led("13", 4, "kirmizi", "ust", { ters: true }).devre();
const iki = new Kur().led("13", 4, "kirmizi", "ust", { id: "kirmizi" }).led("12", 4, "yesil", "alt", { id: "yesil" }).devre();
const sadeceKirmizi = new Kur().led("13", 4, "kirmizi", "ust", { id: "kirmizi" }).devre();
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"];
const nobet = ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [yaz(13, "HIGH"), yaz(12, "LOW"), bekle(500), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(500)]);
const ucKez = ard([pinMod(13, "OUTPUT"), tekrar(3, [yaz(13, "HIGH"), bekle(300), yaz(13, "LOW"), bekle(300)]), yaz(13, "HIGH")]);

const ders: Ders = {
  kimlik: "d1-3-2", no: "3.2", ad: "LED yak", unite: 3,
  hedef: "LED'i dirençle ve doğru yönde breadboard'a kurar; LED'i programla yakar, söndürür ve belli aralıklarla yanıp söndürür.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Köprü geceleri kapkaranlık, Değirmenci Dede yolu göremiyor.", "Köprüye bir ışık yapalım! Önce küçük bir LED'le deneyelim."],
  kavram: [
    "LED tek yönde ışık veren küçük bir lambadır. Uzun bacağı (anot, +) pine, kısa bacağı (katot, −) GND tarafına bakar.",
    "LED'i ters takarsan elektrik geçmez ve yanmaz; bir şey bozulmaz, çevirmen yeter.",
    "Direnç akımı azaltır. LED'i dirençsiz bağlarsan çok akım geçer ve LED bozulur; bu yüzden her LED'in yanında 220 Ω direnç olur.",
    "Yanıp sönme için dört adım gerekir: yak, bekle, söndür, bekle. Bekleme süresi milisaniyedir: 1000 ms = 1 saniye."
  ],
  biliyor: "LED ışığı ampulden çok daha az elektrikle verir; köydeki sokak lambalarının çoğu artık LED'dir.",
  etkinlik: [
    "Kırpma yarışı: öğretmen \"500\" der, öğrenciler el feneri ya da elleriyle yarım saniye açık, yarım saniye kapalı göz kırpar.",
    "Öğretmen sayıyı değiştirir (1000, 200). Öğrenciler hızlanır ya da yavaşlar; en düzgün kırpan grup kazanır.",
    "Tartışma: \"Beklemeyi unutursak ne olur?\" Öğrenciler hiç beklemeden açıp kapamayı dener: göz bunu fark edemez."
  ],
  ogretmen: [
    "Benzetimde LED dirençsiz bağlanırsa yanmaz; ekranda \"Bu akım LED'i bozardı, araya 220 Ω direnç koy\" açıklaması çıkar ve sahne geçmez. Korkutucu yanma efekti yoktur.",
    "Gerçek kitte LED'in uzun bacağını öğrencilere parmakla göstertin; bacaklar kesilmişse LED'in içindeki küçük kısım (katot) daha büyük görünür.",
    "7. sahne ilk iki LED'li devredir: alt yarıya kurulan yeşil LED'in kablosu j sırasından çıkar."
  ],
  gorseller: [
    ["led-foto", "Kırmızı, sarı, yeşil LED fotoğrafı; uzun ve kısa bacak etiketli"],
    ["led-sembol", "LED devre sembolü: üçgen ve çizgi, ışık okları; anot ve katot"],
    ["direnc-foto", "220 Ω direnç fotoğrafı ve renk halkaları (kırmızı, kırmızı, kahverengi)"],
    ["led-yerlesim", "LED ve direncin breadboard yerleşimi: 13. pin → LED → direnç → GND"]
  ],
  yeniBloklar: ["ard_bekle", "kontrol_surekli", "controls_repeat_ext"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "LED'in bacakları", yonerge: "Robi LED'i ve direnci tanıtıyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["led-foto: uzun bacak parlar, Robi \"Uzun bacak artı, pine gider\" der.", "led-sembol: üçgenin yönü elektriğin yönüdür.", "direnc-foto: Robi \"Direnç LED'i korur\" der.", "led-yerlesim: elektrik 13. pinden çıkar, LED'den ve dirençten geçip GND'ye döner."],
        sorular: [
          { soru: "LED'in hangi bacağı pine bağlanır?", resim: "led-foto", secenekler: ["Uzun bacak", "Kısa bacak"], dogru: 0, aciklama: "Uzun bacak artıdır (anot); pinden gelen elektrik buradan girer." },
          { soru: "LED'in yanına neden direnç koyarız?", resim: "direnc-foto", secenekler: ["Daha çok parlasın diye", "Fazla akım LED'i bozmasın diye", "Rengi değişsin diye"], dogru: 1, aciklama: "Direnç akımı azaltır ve LED'i korur." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Dirençle bağla", yonerge: "LED yerinde. Direnci ve iki kabloyu ekleyip LED'i yak.", ipucu: "Direncin bir ucu LED'in kısa bacağıyla aynı sütunda olmalı, öbür ucu GND'ye gider.",
      tepsi: tepsi(kirmizi, cikar(kirmizi, { parca: ["p1"], kablo: [0, 1] })), hazirDevre: cikar(kirmizi, { parca: ["p1"], kablo: [0, 1] }), baslangic: yak(13), programKilitli: true,
      cozumDevre: kirmizi, cozum: yak(13), basari: LED_YANIK, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "dirençsiz", devre: direncsiz }, { ad: "ters LED", devre: kirmiziTers }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "Sarı LED", yonerge: "Boş tahtaya sarı bir LED kur ve 8. pine bağla.", ipucu: "Sıra: 8. pin, uzun bacak, kısa bacak, direnç, GND.",
      tepsi: tepsi(sari), baslangic: yak(8), programKilitli: true,
      cozumDevre: sari, cozum: yak(8), basari: LED_YANIK, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "ters LED", devre: sariTers }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Yanıp sönsün", yonerge: "LED yarım saniye yansın, yarım saniye sönsün. Bu hep tekrar etsin.", ipucu: "Yak ve söndür bloklarının arkasına birer 500 ms bekle ekle.",
      hazirDevre: kirmizi, bloklar: BLOK, baslangic: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), yaz(13, "LOW")]),
      cozumDevre: kirmizi, cozum: blink(500, 500), basari: [kirp(500, 500)], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "tek bekleme", prog: ard([pinMod(13, "OUTPUT")], [yaz(13, "HIGH"), bekle(500), yaz(13, "LOW")]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "kur", ad: "Ters LED", yonerge: "Program doğru ama LED hiç yanmıyor. Devredeki hatayı bul ve düzelt.", ipucu: "LED'in uzun bacağı hangi tarafta?",
      tepsi: [["kablo", 2]], hazirDevre: kirmiziTers, baslangic: blink(500, 500), programKilitli: true,
      cozumDevre: kirmizi, cozum: blink(500, 500), basari: [kirp(500, 500)], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "direnci çıkarmak", devre: new Kur().led("13", 4, "kirmizi", "ust", { ters: true, direnc: null }).devre() }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Hızlı kırpma", yonerge: "Köprü ışığı uyarı versin: LED 200 milisaniye yansın, 200 milisaniye sönsün.",
      hazirDevre: kirmizi, bloklar: BLOK, baslangic: blink(500, 500),
      cozumDevre: kirmizi, cozum: blink(200, 200), basari: [kirp(200, 200, undefined, 3)], senaryo: { sure: 4000 },
      yanlislar: [{ ad: "eski hız", prog: blink(500, 500) }, { ad: "yalnız yanma kısalmış", prog: blink(200, 500) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Nöbetleşe", yonerge: "Alt yarıya 12. pine bağlı yeşil bir LED kur. Kırmızı ile yeşil yarım saniyede bir nöbetleşe yansın.", ipucu: "Biri HIGH olurken öbürü LOW olsun.",
      tepsi: tepsi(iki, sadeceKirmizi), hazirDevre: sadeceKirmizi, bloklar: BLOK, baslangic: blink(500, 500),
      cozumDevre: iki, cozum: nobet,
      basari: [{ t: "sira", adimlar: [{ beklenen: [yanik("kirmizi"), sonuk("yesil")], enAz: 400, enCok: 600 }, { beklenen: [sonuk("kirmizi"), yanik("yesil")], enAz: 400, enCok: 600 }], tur: 2 }],
      senaryo: { sure: 5000 }, yanlislar: [{ ad: "ikisi birlikte", prog: ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [yaz(13, "HIGH"), yaz(12, "HIGH"), bekle(500), yaz(13, "LOW"), yaz(12, "LOW"), bekle(500)]) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "program", ad: "Üç kez, sonra yan", yonerge: "Işık önce üç kez göz kırpsın, sonra hep yanık kalsın. N kez tekrarla bloğunu kullan.", ipucu: "Tekrar bloğu Arduino başladığında'nın içinde; sürekli tekrarla gerekmez.",
      hazirDevre: kirmizi, bloklar: [...BLOK, "controls_repeat_ext"],
      cozumDevre: kirmizi, cozum: ucKez,
      basari: [{ t: "sira", adimlar: [{ beklenen: [yanik()], enAz: 240, enCok: 360 }, { beklenen: [sonuk()], enAz: 240, enCok: 360 }], tur: 3 }, { t: "durum", beklenen: [yanik()], sure: 2000 }],
      senaryo: { sure: 6000 }, yanlislar: [{ ad: "hep kırpma", prog: blink(300, 300) }, { ad: "yalnız yak", prog: yak(13) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Köprü trafiği", yonerge: "Kırmızı 1 saniye, yeşil 1 saniye yansın, sonra ikisi yarım saniye sönük kalsın. Bu hep tekrar etsin.",
      hazirDevre: iki, bloklar: BLOK, cozumDevre: iki,
      cozum: ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [yaz(13, "HIGH"), bekle(1000), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(1000), yaz(12, "LOW"), bekle(500)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [yanik("kirmizi"), sonuk("yesil")], enAz: 800, enCok: 1200 }, { beklenen: [sonuk("kirmizi"), yanik("yesil")], enAz: 800, enCok: 1200 }, { beklenen: [sonuk("hepsi")], enAz: 400, enCok: 600 }], tur: 2 }],
      senaryo: { sure: 8000 }, yanlislar: [{ ad: "sönük ara yok", prog: ard([pinMod(13, "OUTPUT"), pinMod(12, "OUTPUT")], [yaz(13, "HIGH"), yaz(12, "LOW"), bekle(1000), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(1000)]) }] },
    kit(10, "Gerçek köprü ışığı", "Gerçek breadboard'a LED ve direnci kur, 4. sahnedeki programı yükle. Öğretmenin onaylayınca USB'yi tak.", 4, [...KIT_TEMEL, ["led-kirmizi", 1], ["r220", 1], ["kablo", 2]],
      ["LED'i breadboard'a uzun bacağı solda kalacak şekilde tak.", "Direnci LED'in kısa bacağının sütunundan başlat.", "13. pinden uzun bacağın sütununa, direncin öbür ucundan GND'ye kablo tak.", "Öğretmenin devreye baksın, sonra USB'yi tak ve programı yükle.", "LED yarım saniyede bir yanıp sönüyor mu?"],
      [...GUVENLIK_TEMEL, "LED'i hiçbir zaman dirençsiz bağlama."])
  ]
};
export default ders;
