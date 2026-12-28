import { Kur, ard, pinMod, bekle, oku, eger, kars, seviye, ton, tonDur, tekrar } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import { cikar, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, BASIS_SENARYO } from "./ortak";

const bz = new Kur().buzzer("8", 10).devre();
const bz9 = new Kur().buzzer("9", 10).devre();
const zil = new Kur().buton("2", 0).buzzer("8", 6).devre();
const zilBuzzer = cikar(zil, { parca: ["p0"], kablo: [0, 1] });
/** notaları sırayla çal: her nota sure ms, arkasından ara ms sessizlik */
const ezgi = (notalar: number[], sure = 300, ara = 100, pin = 8) => notalar.flatMap((f) => [ton(pin, f, sure), bekle(sure + ara)]);
const ezgiOlcut = (notalar: number[], tur = 1): HerOlcut => ({ t: "sira", adimlar: notalar.map((f) => ({ beklenen: [{ ses: f }], enAz: 240 })), ara: 150, tur });
const tek = (f: number, sure: number, sus: number): HerOlcut => ({ t: "sira", adimlar: [{ beklenen: [{ ses: f }], enAz: sure * 0.8, enCok: sure * 1.2 }, { beklenen: [{ ses: null }], enAz: sus * 0.8 }], tur: 2 });
const BLOK = ["ard_ton", "ard_bekle", "kontrol_surekli"];
const DO = 262, RE = 294, MI = 330, SOL = 392, LA = 440, INCE_DO = 523;
const DEGIRMEN = [MI, SOL, LA, SOL, MI];
const KAPI = [SOL, MI, SOL, INCE_DO];

const ders: Ders = {
  kimlik: "d1-3-4", no: "3.4", ad: "Buzzer", unite: 3,
  hedef: "Pasif buzzer'ı bağlar; frekans ve süre vererek nota çalar; notalar arasına bekleme koyarak kısa bir ezgi yazar ve buzzer'ı butonla çalıştırır.",
  mebKod: "RK1.3.1–RK1.3.4 (ünite aralığı)",
  hikaye: ["Zil ışığı yanıyor ama Değirmenci Dede arka odadayken onu göremiyor.", "Zile bir ses de ekleyelim! Buzzer'la küçük bir ezgi çalalım."],
  kavram: [
    "Pasif buzzer içine gelen elektrik titreşimini sese çevirir. Saniyede kaç kez titrediğine frekans denir, birimi hertzdir (Hz).",
    "Frekans büyüdükçe ses incelir: do 262 Hz, re 294, mi 330, sol 392, la 440 Hz'dir.",
    "Buzzer çal bloğu sesi başlatır ve hemen bir sonraki bloğa geçer. Notalar birbirine karışmasın diye her notadan sonra bekle bloğu koyarız.",
    "Buzzer'ın bir bacağı pine, öbürü GND'ye bağlanır; direnç gerekmez."
  ],
  biliyor: "Telefonunun zil sesi de aslında frekansların sırayla çalınmasıdır; ilk cep telefonlarında zil sesleri tam bizim yaptığımız gibi yazılırdı.",
  etkinlik: [
    "Öğretmen bir müzik uygulamasıyla ya da sesiyle do, mi, sol notalarını çalar; öğrenciler sesin inceldiğini fark eder.",
    "Gruplar dört notalık bir kapı zili yazar: kâğıda nota adlarını ve her birinin kaç \"alkış\" süreceğini yazarlar.",
    "Her grup zilini alkış ve \"dan-dun\" sesleriyle sınıfa çalar; sınıf hangi notaların ince, hangilerinin kalın olduğunu söyler."
  ],
  ogretmen: [
    "Benzetimdeki buzzer pasiftir; frekans verilmezse ses çıkmaz. Kitteki buzzer aktifse (tek ton) 7. ve 9. sahnelerin ezgileri gerçek kitte tek sesle çalar; kitte pasif buzzer kullanın.",
    "5. sahnedeki hata klasik bir yanlıştır: bekleme olmadan yazılan notalar üst üste biner ve yalnız sonuncusu duyulur.",
    "Ezgiler (Değirmen ezgisi, kapı zili) bu ders için yazılmıştır; telifli bir şarkı kullanılmaz."
  ],
  gorseller: [
    ["buzzer-foto", "Pasif buzzer fotoğrafı; + bacak işaretli"],
    ["buzzer-sembol", "Buzzer devre sembolü"],
    ["nota-merdiveni", "Nota merdiveni: do'dan la'ya basamaklar ve frekansları (262, 294, 330, 392, 440 Hz)"],
    ["buzzer-yerlesim", "Buzzer'ın breadboard yerleşimi: 8. pin ve GND"]
  ],
  yeniBloklar: ["ard_ton", "ard_ton_dur"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Sesin frekansı", yonerge: "Robi buzzer'ı ve nota merdivenini gösteriyor. Sonra soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["buzzer-foto: buzzer titrer, ses dalgaları çıkar.", "nota-merdiveni: Robi do'dan la'ya basamak basamak çıkar, her basamakta nota çalar.", "buzzer-sembol: artı ucu pine, eksi ucu GND'ye bağlanır.", "buzzer-yerlesim: 8. pinden çıkan kablo buzzer'ın artı ucuna gider."],
        sorular: [
          { soru: "Hangi frekans daha ince ses verir?", resim: "nota-merdiveni", secenekler: ["262 Hz", "440 Hz"], dogru: 1, aciklama: "Frekans büyüdükçe ses incelir; 440 Hz la notasıdır." },
          { soru: "İki notanın karışmaması için aralarına ne koyarız?", secenekler: ["Bekle bloğu", "Pin modu", "Başka bir buzzer"], dogru: 0, aciklama: "Buzzer çal bloğu beklemez; arkasına bekle koyarız." }
        ] } },
    { no: 2, rol: "rehberli", tur: "devre", kip: "kur", ad: "Buzzer'ı bağla", yonerge: "Buzzer yerinde. Artı bacağını 8. pine, öbür bacağını GND'ye bağla.", ipucu: "Buzzer'ın üstündeki + işareti 10. sütunda.",
      tepsi: [["kablo", 4]], hazirDevre: cikar(bz, { kablo: [0, 1] }), baslangic: ard([], [ton(8, LA, 300), bekle(600)]), programKilitli: true,
      cozumDevre: bz, cozum: ard([], [ton(8, LA, 300), bekle(600)]), basari: [tek(LA, 300, 300)], senaryo: { sure: 4000 },
      yanlislar: [{ ad: "GND yok", devre: cikar(bz, { kablo: [1] }) }] },
    { no: 3, rol: "serbest", tur: "devre", kip: "kur", ad: "Kendi buzzer'ın", yonerge: "Boş tahtaya bir buzzer kur ve 9. pine bağla.",
      tepsi: tepsi(bz9), baslangic: ard([], [ton(9, DO, 300), bekle(600)]), programKilitli: true,
      cozumDevre: bz9, cozum: ard([], [ton(9, DO, 300), bekle(600)]), basari: [tek(DO, 300, 300)], senaryo: { sure: 4000 },
      yanlislar: [{ ad: "8. pine bağlamak", devre: new Kur().buzzer("8", 10).devre() }] },
    { no: 4, rol: "rehberli", tur: "devre", kip: "program", ad: "Tek nota", yonerge: "Buzzer do notasını (262 Hz) 300 milisaniye çalsın, 600 milisaniye beklesin. Bu hep tekrar etsin.", ipucu: "Buzzer çal: pin 8, frekans 262, süre 300; sonra bekle 600.",
      hazirDevre: bz, bloklar: BLOK, baslangic: ard([], []),
      cozumDevre: bz, cozum: ard([], [ton(8, DO, 300), bekle(600)]), basari: [tek(DO, 300, 300)], senaryo: { sure: 4000 },
      yanlislar: [{ ad: "beklemesiz", prog: ard([], [ton(8, DO, 300)]) }, { ad: "yanlış frekans", prog: ard([], [ton(8, LA, 300), bekle(600)]) }] },
    { no: 5, rol: "hata", tur: "devre", kip: "program", ad: "Tek ses duyuluyor", yonerge: "Zil do, re, mi çalacaktı ama yalnız tek bir ses duyuluyor. Programı düzelt.", ipucu: "Her notadan sonra bekleme var mı?",
      hazirDevre: bz, bloklar: BLOK, baslangic: ard([ton(8, DO, 300), ton(8, RE, 300), ton(8, MI, 300)]),
      cozumDevre: bz, cozum: ard(ezgi([DO, RE, MI])), basari: [ezgiOlcut([DO, RE, MI])], senaryo: { sure: 4000 },
      yanlislar: [{ ad: "yalnız sona bekleme", prog: ard([ton(8, DO, 300), ton(8, RE, 300), ton(8, MI, 300), bekle(400)]) }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Kısa, kısa, uzun", yonerge: "Zil iki kısa, bir uzun ötsün: 150, 150 ve 600 milisaniye. Sonra bir saniye sussun ve baştan başlasın.", ipucu: "Her sesten sonra sesin süresinden biraz uzun bekle.",
      hazirDevre: bz, bloklar: BLOK, baslangic: ard([], [ton(8, DO, 300), bekle(600)]),
      cozumDevre: bz, cozum: ard([], [ton(8, DO, 150), bekle(250), ton(8, DO, 150), bekle(250), ton(8, DO, 600), bekle(1600)]),
      basari: [{ t: "sira", adimlar: [{ beklenen: [{ ses: DO }], enAz: 120, enCok: 200 }, { beklenen: [{ ses: null }], enAz: 80 }, { beklenen: [{ ses: DO }], enAz: 120, enCok: 200 }, { beklenen: [{ ses: null }], enAz: 80 }, { beklenen: [{ ses: DO }], enAz: 480, enCok: 720 }, { beklenen: [{ ses: null }], enAz: 800 }], tur: 2 }],
      senaryo: { sure: 8000 }, yanlislar: [{ ad: "üçü eşit", prog: ard([], [ton(8, DO, 150), bekle(250), ton(8, DO, 150), bekle(250), ton(8, DO, 150), bekle(1250)]) }] },
    { no: 7, rol: "serbest", tur: "devre", kip: "program", ad: "Değirmen ezgisi", yonerge: "Değirmen ezgisini bir kez çal: mi, sol, la, sol, mi. Her nota 300 milisaniye sürsün.", ipucu: "Nota merdivenine bak: mi 330, sol 392, la 440.",
      hazirDevre: bz, bloklar: BLOK, baslangic: ard(ezgi([DO, RE, MI])),
      cozumDevre: bz, cozum: ard(ezgi(DEGIRMEN)), basari: [ezgiOlcut(DEGIRMEN)], senaryo: { sure: 5000 },
      yanlislar: [{ ad: "sıra karışık", prog: ard(ezgi([MI, LA, SOL, SOL, MI])) }, { ad: "beklemesiz", prog: ard(DEGIRMEN.map((f) => ton(8, f, 300))) }] },
    { no: 8, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Kapı zili", yonerge: "Bir buton ekle ve 2. pine bağla. Butona basılıyken buzzer la notasını çalsın, bırakınca sussun.", ipucu: "Eğer buton basılıysa çal, değilse buzzer'ı sustur.",
      tepsi: tepsi(zil, zilBuzzer), hazirDevre: zilBuzzer, bloklar: ["ard_pin_mod", "ard_dijital_oku", "controls_if", "logic_compare", "ard_ton", "ard_ton_dur", "kontrol_surekli"], baslangic: ard([], []),
      cozumDevre: zil, cozum: ard([pinMod(2, "INPUT_PULLUP")], [eger([[kars(oku(2), "==", seviye("LOW")), [ton(8, LA, 100)]]], [tonDur(8)])]),
      basari: [{ t: "durum", kosul: { buton: "basili" }, beklenen: [{ ses: LA }], sure: 800 }, { t: "durum", kosul: { buton: "birakik" }, beklenen: [{ ses: null }], sure: 800 }], senaryo: BASIS_SENARYO,
      yanlislar: [{ ad: "susturma yok", prog: ard([pinMod(2, "INPUT_PULLUP")], [eger([kars(oku(2), "==", seviye("LOW")), [ton(8, LA, 5000)]])]) }, { ad: "buton bağlı değil", devre: cikar(zil, { kablo: [0] }) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Dört notalı zil", yonerge: "Kapı zili sol, mi, sol, ince do notalarını iki kez çalsın, sonra sussun. N kez tekrarla bloğunu kullan.",
      hazirDevre: bz, bloklar: [...BLOK, "controls_repeat_ext"], cozumDevre: bz,
      cozum: ard([tekrar(2, ezgi(KAPI))]), basari: [ezgiOlcut(KAPI, 2), { t: "durum", beklenen: [{ ses: null }], sure: 2000 }], senaryo: { sure: 7000 },
      yanlislar: [{ ad: "bir kez", prog: ard(ezgi(KAPI)) }, { ad: "hiç susmuyor", prog: ard([], ezgi(KAPI)) }] },
    kit(10, "Gerçek değirmen ezgisi", "Gerçek breadboard'a buzzer'ı kur ve 7. sahnedeki ezgiyi yükle. Öğretmenin onaylayınca USB'yi tak.", 7, [...KIT_TEMEL, ["buzzer", 1], ["kablo", 2]],
      ["Buzzer'ı + bacağı solda kalacak şekilde breadboard'a tak.", "+ bacağın sütunundan 8. pine, öbür bacaktan GND'ye kablo tak.", "Öğretmenin baksın, USB'yi tak ve 7. sahnedeki programı yükle.", "Ezgi benzetimdeki gibi mi çalıyor? Sınıfa dinlet."],
      [...GUVENLIK_TEMEL, "Buzzer'ı kulağına yaklaştırma."])
  ]
};
export default ders;
