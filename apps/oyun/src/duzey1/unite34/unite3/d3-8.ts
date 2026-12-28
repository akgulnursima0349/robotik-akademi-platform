import { Kur, ard, pinMod, yaz, bekle, oku, eger, kars, seviye, pwm, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import type { Beklenen } from "../../../lab/kabuk/gozlemEk";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, BASIS_SENARYO } from "./ortak";

const mt = (yon: "ileri" | "geri" | "dur", hiz?: [number, number]): Beklenen => ({ motor: yon, ...(hiz ? { hiz } : {}) });
const KUR = [pinMod(6, "OUTPUT"), pinMod(7, "OUTPUT")];
const ileri = (h = 200): B[] => [yaz(6, "HIGH"), yaz(7, "LOW"), pwm(5, h)];
const geri = (h = 200): B[] => [yaz(6, "LOW"), yaz(7, "HIGH"), pwm(5, h)];
const durdur = (): B[] => [yaz(6, "LOW"), yaz(7, "LOW")];
const devre = new Kur().motor("5", "6", "7", 0).devre();
const besVolt = new Kur().motor("5", "6", "7", 0, { guc: "5V" }).devre();
const ortaksiz = new Kur().motor("5", "6", "7", 0, { ortakToprak: false }).devre();
const butonlu = new Kur().motor("5", "6", "7", 0).buton("2", 10).devre();
const ILERI: HerOlcut[] = [{ t: "durum", beklenen: [mt("ileri")], sure: 1000 }];
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_pwm_yaz", "ard_bekle", "kontrol_surekli"];
const ileriGeri = ard(KUR, [...ileri(), bekle(2000), ...geri(), bekle(2000)]);

const ders: Ders = {
  kimlik: "d1-3-8", no: "3.8", ad: "DC motor ve sürücü", unite: 3,
  hedef: "DC motoru motor sürücü ve pil yuvasıyla bağlar; IN1 ve IN2 pinleriyle yönünü, ENA pinine PWM yazarak hızını değiştirir; kartla sürücünün GND'sini birleştirmenin nedenini açıklar.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Değirmenin taşı durdu, su kanalı kurudu, köyde un kalmadı!", "Taşı bir motorla döndürelim! Ama motor güçlüdür, ona bir yardımcı gerekir."],
  kavram: [
    "DC motor elektrik verince sürekli döner. Kartın pinleri motoru döndürecek kadar akım veremez, bu yüzden araya motor sürücü koyarız.",
    "Motor sürücüye (L298N) güç pilden gelir: pilin + ucu VS'ye, − ucu GND'ye. Kart yalnız ne yapılacağını söyler.",
    "IN1 HIGH, IN2 LOW ise motor bir yöne, tersi ise öbür yöne döner; ikisi aynıysa durur.",
    "ENA pinine PWM yazarak hızı ayarlarız: 0 durur, 255 en hızlı döner.",
    "Kartın GND'si ile sürücünün GND'si birbirine bağlı olmalı (ortak toprak); yoksa sürücü kartın sinyalini anlayamaz."
  ],
  biliyor: "Elektrikli süpürgede, saç kurutma makinesinde ve oyuncak arabalarda küçük DC motorlar döner.",
  etkinlik: [
    "Pervane etkinliği: öğrenciler kâğıttan bir pervane keser ve kalemin ucuna takar; üfleyince yavaş, sertçe üfleyince hızlı döner.",
    "Öğretmen \"ileri\" ve \"geri\" der; öğrenciler kalemi parmaklarıyla iki yöne çevirir.",
    "Tartışma: \"Pervaneyi bir tren düdüğüyle döndürebilir miyiz?\" Az güçle büyük iş yapılamayacağı, motora ayrı güç gerektiği konuşulur."
  ],
  ogretmen: [
    "Bu derste motor sürücü, DC motor ve pil yuvası benzetime yeni eklenen parçalardır (04-devre-eklentileri.md).",
    "5. sahnedeki hata: sürücünün VS ucu kartın 5V'una bağlı. Benzetim motoru döndürmez ve \"Kartın 5V pini motoru döndürecek akımı veremez\" açıklamasını gösterir.",
    "Kit sahnesinde pervaneyi motora sıkıca takın; çalışırken öğrencilerin elini yaklaştırmamasını hatırlatın. Pilleri ders sonunda çıkarın."
  ],
  gorseller: [
    ["dcmotor-foto", "Pervaneli DC motor fotoğrafı ve iki kablosu"],
    ["l298n-foto", "L298N motor sürücü fotoğrafı; ENA, IN1, IN2, VS, GND, OUT1, OUT2 uçları etiketli"],
    ["pil-yuvasi", "4 × AA pil yuvası, kırmızı (+) ve siyah (−) kablo"],
    ["motor-yerlesim", "Motor devresi: pil → sürücü → motor, kart → sürücü sinyal kabloları, ortak GND vurgulu"]
  ],
  yeniBloklar: ["ard_pwm_yaz"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Güçlü motor, yardımcı sürücü", yonerge: "Robi motoru ve sürücüsünü tanıtıyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["motor-yerlesim: pilden çıkan kalın ok sürücüden motora gider; karttan çıkan ince oklar yalnız sürücüye.", "l298n-foto: IN1 ve IN2 değişince pervanenin yönü değişir.", "dcmotor-foto: DC motorun iki kablosu var; elektrik verince pervane döner.", "pil-yuvasi: dört pil motorlara güç verir: kırmızı kablo artı, siyah kablo eksi."],
        sorular: [
          { soru: "Motoru neden doğrudan karta bağlamayız?", resim: "motor-yerlesim", secenekler: ["Kartın pinleri yeterli akım veremez", "Motor ışık verir", "Kart motoru tanımaz"], dogru: 0, aciklama: "Motor çok akım ister; gücü pil verir, kart yalnız sürücüye ne yapacağını söyler." },
          { soru: "Motorun hızını hangi pinle ayarlarız?", resim: "l298n-foto", secenekler: ["ENA (PWM)", "GND", "OUT1"], dogru: 0, aciklama: "ENA'ya PWM yazarız: 0 durur, 255 en hızlı." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Sürücüye sinyal ver", yonerge: "Pil, sürücü ve motor bağlı. Kartın 5, 6 ve 7. pinlerini sürücünün ENA, IN1 ve IN2 uçlarına bağla.", ipucu: "Sürücünün ilk üç ucu 0, 1 ve 2. sütunlarda: ENA, IN1, IN2.",
      tepsi: [["kablo", 5]], hazirDevre: cikar(devre, { kablo: [0, 1, 2] }), baslangic: ard([...KUR, ...ileri()]), programKilitli: true,
      cozumDevre: devre, cozum: ard([...KUR, ...ileri()]), basari: ILERI, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "ENA yok", devre: cikar(devre, { kablo: [0] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "Tüm motor devresi", yonerge: "Boş tahtaya motor devresini baştan kur: pil, sürücü, motor ve kart. GND'leri birleştirmeyi unutma.", ipucu: "Sıra: motor OUT1–OUT2'ye, pil VS ve GND'ye, kart 5–6–7'ye, sürücü GND'si kartın GND'sine.",
      tepsi: tepsi(devre), baslangic: ard([...KUR, ...ileri()]), programKilitli: true,
      cozumDevre: devre, cozum: ard([...KUR, ...ileri()]), basari: ILERI, senaryo: { sure: 3000 },
      yanlislar: [{ ad: "ortak toprak yok", devre: ortaksiz }, { ad: "pil yerine 5V", devre: besVolt }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "İleri ve geri", yonerge: "Motor 2 saniye ileri, 2 saniye geri dönsün. Bu hep tekrar etsin.", ipucu: "Geri için IN1'i LOW, IN2'yi HIGH yap.",
      hazirDevre: devre, bloklar: BLOK, baslangic: ard(KUR, [...ileri(), bekle(2000)]),
      cozumDevre: devre, cozum: ileriGeri, basari: [{ t: "sira", adimlar: [{ beklenen: [mt("ileri")], enAz: 1600 }, { beklenen: [mt("geri")], enAz: 1600 }], tur: 2 }], senaryo: { sure: 10000 },
      yanlislar: [{ ad: "IN'ler aynı", prog: ard(KUR, [...ileri(), bekle(2000), yaz(6, "HIGH"), yaz(7, "HIGH"), bekle(2000)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "kur", ad: "Motor kıpırdamıyor", yonerge: "Program doğru ama motor dönmüyor. Devredeki hatayı bul ve düzelt.", ipucu: "Motorun gücü nereden geliyor? Sürücünün VS ucuna bak.",
      tepsi: [["pil", 1], ["kablo", 3]], hazirDevre: besVolt, baslangic: ard([...KUR, ...ileri()]), programKilitli: true,
      cozumDevre: devre, cozum: ard([...KUR, ...ileri()]), basari: ILERI, senaryo: { sure: 3000 }, yanlislar: [{ ad: "ortak toprak yok", devre: ortaksiz }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Yavaş ve hızlı", yonerge: "Taş önce 2 saniye yavaş (PWM 100), sonra 2 saniye hızlı (PWM 255) dönsün. Bu hep tekrar etsin.",
      hazirDevre: devre, bloklar: BLOK, baslangic: ard([...KUR, ...ileri()]),
      cozumDevre: devre, cozum: ard(KUR, [...ileri(100), bekle(2000), ...ileri(255), bekle(2000)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [mt("ileri", [0.3, 0.5])], enAz: 1600 }, { beklenen: [mt("ileri", [0.95, 1])], enAz: 1600 }], tur: 2 }], senaryo: { sure: 10000 },
      yanlislar: [{ ad: "hep aynı hız", prog: ard([...KUR, ...ileri(200)]) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Düğmeyle çalışan taş", yonerge: "2. pine bir buton ekle. Butona basılıyken taş dönsün, bırakınca dursun.", ipucu: "Eğer buton basılıysa ileri, değilse IN1 ve IN2'yi LOW yap.",
      tepsi: tepsi(butonlu, devre), hazirDevre: devre, bloklar: [...BLOK, "ard_dijital_oku", "controls_if", "logic_compare"], baslangic: ard([...KUR, ...ileri()]),
      cozumDevre: butonlu, cozum: ard([...KUR, pinMod(2, "INPUT_PULLUP")], [eger([[kars(oku(2), "==", seviye("LOW")), ileri()]], durdur())]),
      basari: [{ t: "durum", kosul: { buton: "basili" }, beklenen: [mt("ileri")], sure: 800 }, { t: "durum", kosul: { buton: "birakik" }, beklenen: [mt("dur")], sure: 800 }], senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "durmuyor", prog: ard([...KUR, pinMod(2, "INPUT_PULLUP")], [eger([kars(oku(2), "==", seviye("LOW")), ileri()])]) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "program", ad: "Dur ve dön", yonerge: "Taş 3 saniye ileri dönsün, 1 saniye dursun, 3 saniye geri dönsün, 1 saniye dursun. Bu hep tekrar etsin.",
      hazirDevre: devre, bloklar: BLOK, baslangic: ileriGeri,
      cozumDevre: devre, cozum: ard(KUR, [...ileri(), bekle(3000), ...durdur(), bekle(1000), ...geri(), bekle(3000), ...durdur(), bekle(1000)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [mt("ileri")], enAz: 2600 }, { beklenen: [mt("dur")], enAz: 800 }, { beklenen: [mt("geri")], enAz: 2600 }, { beklenen: [mt("dur")], enAz: 800 }], tur: 1 }], senaryo: { sure: 10000 },
      yanlislar: [{ ad: "durmadan dönüş", prog: ileriGeri }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Yavaş yavaş hızlan", yonerge: "Taş yavaş başlasın: PWM 100 ile 1 saniye, 170 ile 1 saniye, 255 ile 2 saniye dönsün. Sonra 1 saniye dursun ve baştan başlasın.",
      hazirDevre: devre, bloklar: BLOK, cozumDevre: devre,
      cozum: ard(KUR, [...ileri(100), bekle(1000), pwm(5, 170), bekle(1000), pwm(5, 255), bekle(2000), ...durdur(), bekle(1000)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [mt("ileri", [0.3, 0.5])], enAz: 800 }, { beklenen: [mt("ileri", [0.55, 0.75])], enAz: 800 }, { beklenen: [mt("ileri", [0.95, 1])], enAz: 1600 }, { beklenen: [mt("dur")], enAz: 800 }], tur: 1 }], senaryo: { sure: 8000 },
      yanlislar: [{ ad: "birden hızlı", prog: ard(KUR, [...ileri(255), bekle(4000), ...durdur(), bekle(1000)]) }] },
    kit(10, "Pervaneli motor", "Gerçek motor devresini kur, pervaneyi tak ve 4. sahnedeki programı yükle. Öğretmenin devreyi onaylamadan pili takma.", 4, [...KIT_TEMEL, ["l298n", 1], ["dc-motor", 1], ["pil", 1], ["kablo", 8]],
      ["Motorun iki kablosunu sürücünün OUT1 ve OUT2 vidalarına sık.", "Kartın 5, 6, 7. pinlerini ENA, IN1, IN2'ye bağla; ENA'nın üstündeki atlama kablosunu çıkar.", "Pil yuvasının kırmızı kablosunu VS'ye, siyahını GND'ye; sürücünün GND'sinden kartın GND'sine bir kablo daha.", "Öğretmenin baksın; sonra pilleri ve USB'yi tak, programı yükle.", "Pervane 2 saniye bir yöne, 2 saniye öbür yöne dönüyor mu?"],
      [...GUVENLIK_TEMEL, "Pervane dönerken elini ve saçını yaklaştırma.", "Pilleri ters takma; ders bitince pil yuvasından çıkar."])
  ]
};
export default ders;
