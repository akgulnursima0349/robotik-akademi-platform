import { Kur, ard, pinMod, yaz, eger, kars, aoku, servo, ton, tonDur, mesafe, pwm, ve, bekle, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, GUNDUZ_GECE, GUN_GECE_SENARYO, yaklas } from "./ortak";

const aci = (a: number, b: number): Beklenen => ({ servo: [a, b] });
const su = () => aoku("A0");
const kapak = ard([], [eger([[kars(su(), ">", 500), [servo(9, 90)]]], [servo(9, 0)])]);
const suServo = new Kur().su("A0", 0, 0.1).servo("9", 4).devre();
const suServoZil = new Kur().su("A0", 0, 0.1).servo("9", 4).buzzer("10", 8).devre();
const ldrMotor = new Kur().ldr("A0", 0).motor("5", "6", "7", 8).devre();
const hcMotor = new Kur().hcsr04("8", "9", 0, 60).motor("5", "6", "7", 5).devre();
const ikiSensor = new Kur().su("A0", 0, 0.1).ldr("A1", 4).servo("9", 12).devre();
const KUR = [pinMod(6, "OUTPUT"), pinMod(7, "OUTPUT")];
const ileri = (): B[] => [yaz(6, "HIGH"), yaz(7, "LOW"), pwm(5, 200)];
const durdur = (): B[] => [yaz(6, "LOW"), yaz(7, "LOW")];
const SEVIYE = { sure: 9000, olaylar: [{ bas: 0, bit: 3000, seviye: 0.1 }, { bas: 3000, bit: 6000, seviye: 0.9 }, { bas: 6000, bit: 9000, seviye: 0.1 }] };
const KAPAK: HerOlcut[] = [{ t: "durum", kosul: { seviye: [0.7, 1] }, beklenen: [aci(85, 95)], sure: 1000 }, { t: "durum", kosul: { seviye: [0, 0.3] }, beklenen: [aci(0, 5)], sure: 1000 }];
const BLOK = ["ard_analog_oku", "controls_if", "logic_compare", "ard_servo_yaz", "kontrol_surekli"];

const ders: Ders = {
  kimlik: "d1-3-9", no: "3.9", ad: "Sensör ve motor", unite: 3,
  hedef: "Bir sensörün okuduğu değere göre motoru ya da servoyu çalıştıran programlar yazar; sensörün döngünün içinde sürekli okunması gerektiğini açıklar; iki koşulu ve bloğuyla birleştirir.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Yağmur yağınca kanal taşıyor, Değirmenci Dede gece kalkıp kapağı açıyor.", "Sensörle motoru birleştirelim! Su yükselince kapak kendi açılsın."],
  kavram: [
    "Akıllı makineler üç adımda çalışır: sensör ölçer (girdi), program karar verir (işlem), motor ya da ışık harekete geçer (çıkış).",
    "Su seviyesi sensörü suya ne kadar batarsa analog pinde o kadar büyük değer okunur.",
    "Sensörü sürekli tekrarla'nın içinde okumalıyız. Yalnız başta bir kez okursak program sonradan olan değişikliği hiç görmez.",
    "Ve bloğu iki koşulu birleştirir: ikisi de doğruysa sonuç doğrudur."
  ],
  biliyor: "Barajların kapakları da su seviyesini ölçen sensörlerle açılıp kapanır.",
  etkinlik: [
    "Girdi–işlem–çıkış oyunu: üç öğrenci sırayla \"sensör\", \"beyin\" ve \"motor\" olur. Sensör öğretmenin gösterdiği bardaktaki su seviyesini söyler, beyin karar verir, motor kolunu kaldırır.",
    "Öğretmen sensöre yalnız oyunun başında bakmasını söyler; sonra suyu artırır. Motor hiç tepki vermez: \"Sensöre sürekli bakmak gerekir\" sonucu çıkarılır.",
    "Gruplar evdeki bir makinenin girdi, işlem ve çıkışını yazar (ör. buzdolabı: sıcaklık, sıcak mı, motor çalışır)."
  ],
  ogretmen: [
    "Benzetimde su seviyesi kaydırıcıyla değiştirilir; değerler yaklaşık 150 (düşük), 400 (orta) ve 650 (yüksek) okunur.",
    "5. sahnedeki hata: eğer bloğu sürekli tekrarla'nın dışında, Arduino başladığında'nın altında. Program suyu yalnız bir kez okur.",
    "Kit sahnesinde su bardağını kartın uzağına koyun; sensörün yalnız çizgili ucu suya girmeli."
  ],
  gorseller: [
    ["su-sensoru-foto", "Su seviyesi sensörü fotoğrafı; S, +, − uçları ve suya giren çizgili kısım"],
    ["girdi-islem-cikis", "Girdi → işlem → çıkış şeması: sensör, Arduino, motor simgeleri"],
    ["kanal-kapagi-sensor", "Değirmen kanalı: su sensörü ve servo kapak birlikte"],
    ["dongu-disi", "Sürekli tekrarla'nın dışında ve içinde eğer bloğu karşılaştırması"]
  ],
  yeniBloklar: ["logic_operation"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Girdi, işlem, çıkış", yonerge: "Robi akıllı makinelerin üç adımını gösteriyor. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", onGosteri: ["girdi-islem-cikis: sensörden çıkan ok Arduino'ya, Arduino'dan çıkan ok motora gider.", "dongu-disi: eğer bloğu döngünün içine girince Robi her adımda yeniden bakar.", "su-sensoru-foto: sensörün çizgili kısmı suya girdikçe değer büyür."], basliklar: ["Sensör (girdi)", "Karar (işlem)", "Hareket (çıkış)"], satirlar: [
        { ad: "kanal", girdi: "Su seviyesi", islem: "Su yüksek mi?", cikti: null, secenekler: ["Kapak açılır", "Lamba yanar", "Zil susar"], dogru: "Kapak açılır" },
        { ad: "fan", girdi: "Işık", islem: null, cikti: "Fan döner", secenekler: ["Ortam aydınlık mı?", "Buton basılı mı?", "Su yüksek mi?"], dogru: "Ortam aydınlık mı?" },
        { ad: "tas", girdi: null, islem: "Bir şey 15 cm'den yakın mı?", cikti: "Motor durur", secenekler: ["Mesafe", "Işık", "Su seviyesi"], dogru: "Mesafe" }
      ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Su sensörünü bağla", yonerge: "Servo bağlı, su sensörü yerinde. Sensörün S ucunu A0'a, + ucunu 5V'a, − ucunu GND'ye bağla.", ipucu: "Sensörün uçları 0, 1 ve 2. sütunlarda: S, +, −.",
      tepsi: [["kablo", 5]], hazirDevre: cikar(suServo, { kablo: [0, 1, 2] }), baslangic: kapak, programKilitli: true, etkilesim: "su seviyesi kaydırıcısı",
      cozumDevre: suServo, cozum: kapak, basari: KAPAK, senaryo: SEVIYE, yanlislar: [{ ad: "S ucu bağlı değil", devre: cikar(suServo, { kablo: [0] }) }] },
    { no: 3, rol: "rehberli", tur: "devre", kip: "program", ad: "Su yükselince aç", yonerge: "Su değeri 500'den büyükse kapak 90 dereceye açılsın, değilse 0'a kapansın.", ipucu: "Eğer analog A0 > 500 ise servo 90, değilse servo 0.",
      hazirDevre: suServo, bloklar: BLOK, baslangic: ard([], []), etkilesim: "su seviyesi kaydırıcısı",
      cozumDevre: suServo, cozum: kapak, basari: KAPAK, senaryo: SEVIYE,
      yanlislar: [{ ad: "ters karşılaştırma", prog: ard([], [eger([[kars(su(), "<", 500), [servo(9, 90)]]], [servo(9, 0)])]) }] },
    { no: 4, rol: "serbest", tur: "devre", kip: "program", ad: "Yarım açık kapak", yonerge: "Su düşükken (300'den küçük) kapak kapalı, ortadayken 45 derece, yüksekken (500'den büyük) 90 derece olsun.", ipucu: "Önce 500'den büyük mü diye sor, sonra değilse eğer ile 300'ü.",
      hazirDevre: suServo, bloklar: BLOK, baslangic: kapak, etkilesim: "su seviyesi kaydırıcısı", cozumDevre: suServo,
      cozum: ard([], [eger([[kars(su(), ">", 500), [servo(9, 90)]], [kars(su(), ">", 300), [servo(9, 45)]]], [servo(9, 0)])]),
      basari: [...KAPAK, { t: "durum", kosul: { seviye: [0.45, 0.55] }, beklenen: [aci(40, 50)], sure: 1000 }],
      senaryo: { sure: 10000, olaylar: [{ bas: 0, bit: 2500, seviye: 0.1 }, { bas: 2500, bit: 5000, seviye: 0.5 }, { bas: 5000, bit: 7500, seviye: 0.9 }, { bas: 7500, bit: 10000, seviye: 0.1 }] },
      yanlislar: [{ ad: "iki durum", prog: kapak }, { ad: "300 önce sorulmuş", prog: ard([], [eger([[kars(su(), ">", 300), [servo(9, 45)]], [kars(su(), ">", 500), [servo(9, 90)]]], [servo(9, 0)])]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Kapak tepki vermiyor", yonerge: "Su yükseldiği hâlde kapak hiç açılmıyor. Programdaki hatayı bul.", ipucu: "Eğer bloğu sürekli tekrarla'nın içinde mi?",
      hazirDevre: suServo, bloklar: BLOK, baslangic: ard([eger([[kars(su(), ">", 500), [servo(9, 90)]]], [servo(9, 0)])], []), etkilesim: "su seviyesi kaydırıcısı",
      cozumDevre: suServo, cozum: kapak, basari: KAPAK, senaryo: SEVIYE, yanlislar: [] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Işıkla dönen fan", yonerge: "Ambarın fanı gündüz dönsün, gece dursun. Işık değeri 600'den büyükse motoru ileri döndür.",
      hazirDevre: ldrMotor, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_pwm_yaz", "ard_analog_oku", "controls_if", "logic_compare", "kontrol_surekli"], baslangic: ard(KUR, []), etkilesim: "ortam düğmesi", ortamlar: GUNDUZ_GECE,
      cozumDevre: ldrMotor, cozum: ard(KUR, [eger([[kars(aoku("A0"), ">", 600), ileri()]], durdur())]),
      basari: [{ t: "durum", kosul: { ortam: "gunduz" }, beklenen: [{ motor: "ileri" }], sure: 1000 }, { t: "durum", kosul: { ortam: "gece" }, beklenen: [{ motor: "dur" }], sure: 1000 }], senaryo: GUN_GECE_SENARYO,
      yanlislar: [{ ad: "hep dönüyor", prog: ard([...KUR, ...ileri()]) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Taşkın alarmı", yonerge: "10. pine bir buzzer ekle. Su yükselince kapak açılsın ve buzzer ötsün; su inince kapak kapansın, buzzer sussun.",
      tepsi: tepsi(suServoZil, suServo), hazirDevre: suServo, bloklar: [...BLOK, "ard_ton", "ard_ton_dur"], baslangic: kapak, etkilesim: "su seviyesi kaydırıcısı",
      cozumDevre: suServoZil, cozum: ard([], [eger([[kars(su(), ">", 500), [servo(9, 90), ton(10, 660, 200)]]], [servo(9, 0), tonDur(10)])]),
      basari: [{ t: "durum", kosul: { seviye: [0.7, 1] }, beklenen: [aci(85, 95), { ses: 660 }], sure: 1000 }, { t: "durum", kosul: { seviye: [0, 0.3] }, beklenen: [aci(0, 5), { ses: null }], sure: 1000 }], senaryo: { ...SEVIYE, olaylar: [{ bas: 0, bit: 3000, seviye: 0.9 }, { bas: 3000, bit: 6000, seviye: 0.1 }, { bas: 6000, bit: 9000, seviye: 0.9 }] },
      yanlislar: [{ ad: "buzzer susmuyor", prog: ard([], [eger([kars(su(), ">", 500), [servo(9, 90), ton(10, 660, 5000)]]), eger([kars(su(), "<", 500), [servo(9, 0)]])]) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "program", ad: "El yaklaşınca dur", yonerge: "Değirmen taşı dönsün; mesafe sensörü 15 santimetreden yakında bir şey görürse taş dursun.", ipucu: "Trig 8, Echo 9. Eğer mesafe < 15 ise dur, değilse ileri.",
      hazirDevre: hcMotor, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_pwm_yaz", "ard_mesafe", "controls_if", "logic_compare", "ard_bekle", "kontrol_surekli"], baslangic: ard([...KUR, ...ileri()]), etkilesim: "engel kaydırıcısı",
      cozumDevre: hcMotor, cozum: ard(KUR, [eger([[kars(mesafe(8, 9), "<", 15), durdur()]], ileri()), bekle(50)]),
      basari: [{ t: "durum", kosul: { mesafe: [2, 14] }, beklenen: [{ motor: "dur" }], sure: 1000 }, { t: "durum", kosul: { mesafe: [20, 400] }, beklenen: [{ motor: "ileri" }], sure: 1000 }], senaryo: yaklas(),
      yanlislar: [{ ad: "ters", prog: ard(KUR, [eger([[kars(mesafe(8, 9), ">", 15), durdur()]], ileri()), bekle(50)]) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Gündüz ve taşkın", yonerge: "Kapak yalnız su yüksekken ve gündüzken açılsın; gece su yükselse de kapalı kalsın. Ve bloğunu kullan.", ipucu: "Su A0'da, ışık A1'de.",
      hazirDevre: ikiSensor, bloklar: [...BLOK, "logic_operation"], etkilesim: "su seviyesi kaydırıcısı ve ortam düğmesi", ortamlar: GUNDUZ_GECE, cozumDevre: ikiSensor,
      cozum: ard([], [eger([[ve(kars(su(), ">", 500), kars(aoku("A1"), ">", 600)), [servo(9, 90)]]], [servo(9, 0)])]),
      basari: [{ t: "durum", kosul: { ortam: "gunduz", seviye: [0.7, 1] }, beklenen: [aci(85, 95)], sure: 1000 }, { t: "durum", kosul: { ortam: "gece", seviye: [0.7, 1] }, beklenen: [aci(0, 5)], sure: 1000 }, { t: "durum", kosul: { ortam: "gunduz", seviye: [0, 0.3] }, beklenen: [aci(0, 5)], sure: 1000 }],
      senaryo: { sure: 12000, olaylar: [{ bas: 0, bit: 3000, ortam: "gunduz", seviye: 0.1 }, { bas: 3000, bit: 6000, ortam: "gunduz", seviye: 0.9 }, { bas: 6000, bit: 9000, ortam: "gece", seviye: 0.9 }, { bas: 9000, bit: 12000, ortam: "gece", seviye: 0.1 }] },
      yanlislar: [{ ad: "yalnız su", prog: ard([], [eger([[kars(su(), ">", 500), [servo(9, 90)]]], [servo(9, 0)])]) }] },
    kit(10, "Gerçek kanal kapağı", "Su sensörü ve servoyla kapağı gerçek kitte kur, 3. sahnedeki programı yükle. Sensörün ucunu bir bardak suya yavaşça daldır.", 3, [...KIT_TEMEL, ["su", 1], ["servo", 1], ["kablo", 6]],
      ["2. sahnedeki devreyi kur: sensör A0, 5V, GND; servo 9, 5V, GND.", "Öğretmenin baksın, USB'yi tak ve 3. sahnenin programını yükle.", "Sensörün çizgili ucunu bardağa yavaşça daldır: kapak açılıyor mu? Çıkarınca kapanıyor mu?"],
      [...GUVENLIK_TEMEL, "Su bardağını kartın ve bilgisayarın uzağına koy; sensörün yalnız çizgili ucu suya girsin.", "Masaya su dökülürse USB'yi hemen çek."])
  ]
};
export default ders;
