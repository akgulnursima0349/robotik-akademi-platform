/* Arduino Atölyesi: dersler oyunun laboratuvar masasında (apps/oyun/atolye.html) açılır. Her ders bir laboratuvar görevidir;
   devre, blok ya da metin kodu, ölçütler ve örnek çözüm oyunla ortaktır. Burada yalnız atölyenin sırası ve ders metinleri var.
   Saf veri: portal da atölye sayfası da buradan okur. */
import type { Atolye, IlerlemeKaydi, Seviye } from "./model";

export const ARDUINO_KAYIT_ANAHTARI = "sra-arduino-v1";

export interface ArduinoDersi {
  /** laboratuvarın adı (oyundaki LabAdi) ve dersin kimliği */
  kimlik: string;
  ad: string;
  /** bir satırda ne öğretir */
  ogretir: string;
  /** giriş kartındaki "Bu derste" maddeleri */
  maddeler: string[];
  /** görev kartındaki açıklama (oyunun hikâyesi yerine proje dili) */
  gorev: string;
  /** bitince çıkan kartın başlığı ve metni */
  sonuc: { baslik: string; metin: string };
}
export interface ArduinoModulu { kimlik: string; ad: string; aciklama: string; robot?: string; seviyeler: Seviye[]; dersler: ArduinoDersi[] }

const d = (kimlik: string, ad: string, ogretir: string, maddeler: string[], gorev: string, sonuc: [string, string]): ArduinoDersi =>
  ({ kimlik, ad, ogretir, maddeler, gorev, sonuc: { baslik: sonuc[0], metin: sonuc[1] } });

export const ARDUINO_MODULLERI: ArduinoModulu[] = [
  {
    kimlik: "isik", ad: "Işık ve düğme", aciklama: "Breadboard, LED, direnç ve buton: Arduino'nun dijital dünyası.", robot: "Arduino Uno", seviyeler: ["ortaokul", "lise"],
    dersler: [
      d("fener", "LED ve direnç", "Devre kurmak, pinMode ve digitalWrite",
        ["Breadboard'un içinden hangi deliklerin bağlı olduğunu öğreneceksin.", "LED'i dirençle seri bağlayıp bir pinden yakacaksın.", "pinMode ve digitalWrite ile kartın pinini yöneteceksin."],
        "Bir el feneri yapıyoruz: LED'li bir devre kur, bloklarla ya da kodla programını yaz ve LED'i yak.",
        ["LED yandı!", "Akım pinden çıktı, LED'den ve dirençten geçip GND'ye döndü. Direnç akımı sınırladığı için LED güvenle yanıyor."]),
      d("mors", "Buton ve Mors", "digitalRead, INPUT_PULLUP ve if",
        ["Butonun breadboard'a nasıl oturduğunu göreceksin.", "INPUT_PULLUP ile pini içeriden 5V'a bağlayacaksın.", "\"Eğer butona basılıysa\" diye karar veren bir program yazacaksın."],
        "Işıkla haberleşen bir Mors feneri kur: butona basılıyken LED yansın, bıraktığında sönsün.",
        ["Mors feneri hazır!", "Kart butonu sürekli okuyor ve LED'i ona göre yakıp söndürüyor. Kısa ve uzun basışlarla ışıkla konuşabilirsin."]),
      d("medrese", "RGB LED ve PWM", "analogWrite ile renk karıştırmak",
        ["RGB LED'in dört bacağını tanıyacaksın.", "analogWrite ile bir rengin miktarını 0–255 arası ayarlayacaksın.", "Üç rengi karıştırıp firuze, lacivert ve beyaz yapacaksın."],
        "RGB LED'le Sivas'ın Gök Medrese çinilerindeki üç rengi sırayla göster: firuze, lacivert ve beyaz.",
        ["Renkler tuttu!", "analogWrite pini çok hızlı açıp kapatır (PWM); ne kadar uzun açık kalırsa o renk o kadar parlak görünür. Üç rengin miktarıyla binlerce renk elde edilir."])
    ]
  },
  {
    kimlik: "sensor", ad: "Sensörlerle ölçmek", aciklama: "Işık, sıcaklık, su ve uzaklık: ölç, sayıya çevir, karar ver.", robot: "Arduino Uno", seviyeler: ["ortaokul", "lise"],
    dersler: [
      d("iskele", "Işık sensörü (LDR)", "Gerilim bölücü, analogRead ve eşik",
        ["LDR'yi bir dirençle gerilim bölücü olarak bağlayacaksın.", "analogRead ile ışığı 0–1023 arası bir sayı olarak okuyacaksın.", "Seri ekranda sayıları izleyip bir eşik seçeceksin."],
        "Akşam olunca kendiliğinden yanan bir sokak lambası yap: LDR ile ışığı ölç; karanlıksa LED yansın, aydınlıksa sönsün.",
        ["Lamba kendini yakıyor!", "Gündüz LDR'nin direnci düşük: A0 yüksek okunur, LED söner. Gece direnç büyür: A0 düşer, LED yanar. Eşiği değiştirerek lambanın ne zaman yanacağını seçersin."]),
      d("sicaklik", "Sıcaklık sensörü (DHT11)", "Kitaplık kullanmak, seri ekran ve karar",
        ["DHT11'i üç kabloyla bağlayacaksın.", "DHT kitaplığıyla sıcaklığı okuyup seri ekrana yazacaksın.", "Hava donluysa uyarı veren bir koşul yazacaksın."],
        "Bir don uyarı cihazı yap: DHT11 sensörüyle sıcaklığı ölç; hava donluysa uyarı LED'i yansın.",
        ["Ölçtün ve karar verdin!", "Dışarısı −12 °C iken LED yandı, içerisi 18 °C iken söndü. Sensör ölçümü sayı olarak gönderir; Arduino \"eğer\" ile karar verir."]),
      d("seviye", "Su seviyesi", "if … else if … else ile üç durum",
        ["Su seviye sensörünü bağlayıp değerini okuyacaksın.", "İki eşikle sayıyı üç duruma ayıracaksın.", "Yeşil, sarı ve kırmızı lambayla durumu göstereceksin."],
        "Bir su deposu için seviye lambası yap: su dolu ise yeşil, azalmışsa sarı, çok azsa kırmızı yansın.",
        ["Seviye lambası çalışıyor!", "Sensörün okuduğu sayıyı iki eşikle üç duruma ayırdın. if … else if … else'te ilk tutan kural çalışır, ötekilere bakılmaz."]),
      d("park", "Ultrasonik park sensörü", "HC-SR04, pulseIn, uzaklık ve buzzer",
        ["Ses dalgasının gidip dönme süresinden uzaklığı hesaplayacaksın.", "pulseIn ile Echo pininin süresini ölçeceksin.", "Engel yaklaştıkça sıklaşan bir bip sesi yapacaksın."],
        "Arabalardaki gibi bir park sensörü yap: engel uzaktayken sus, yaklaştıkça bip sıklaşsın, 10 cm'de sürekli ötsün.",
        ["Park sensörü çalışıyor!", "Ses çarpıp dönene kadar geçen süreyi ölçtün ve uzaklığa çevirdin. Yarasalar ve yunuslar da yolunu böyle bulur."])
    ]
  },
  {
    kimlik: "hareket", ad: "Hareket ve zaman", aciklama: "Servo motor, potansiyometre ve beklemeden zaman ölçmek.", robot: "Arduino Uno", seviyeler: ["ortaokul", "lise"],
    dersler: [
      d("degirmen", "Potansiyometre ve servo", "analogRead, map ve Servo",
        ["Potansiyometreyi gerilim bölücü olarak bağlayacaksın.", "map ile 0–1023 aralığını 0–180 dereceye çevireceksin.", "Servo kitaplığıyla motorun açısını ayarlayacaksın."],
        "Bir su kanalının kapağını düğmeyle ayarlanır yap: potansiyometreyi çevirdikçe kapak (servo) da aynı oranda açılsın.",
        ["Kapak düğmeyi izliyor!", "analogRead düğmenin konumunu 0–1023 arası bir sayıya, map da bu sayıyı 0–180 dereceye çeviriyor."]),
      d("gar", "Hemzemin geçit", "millis ile beklemeden zaman ölçmek",
        ["Servo ile bir bariyeri indirip kaldıracaksın.", "delay'in neden butonu okumayı engellediğini göreceksin.", "millis ile iki lambayı sırayla yakıp söndüreceksin."],
        "Bir tren geçidi yap: raydaki algılayıcı (buton) basılınca bariyer insin ve iki kırmızı lamba sırayla yanıp sönsün; tren geçince bariyer kalksın.",
        ["Geçit çalışıyor!", "millis ile kart beklemeden zamanı ölçtüğü için butonu hep okuyabiliyor: bariyer hiç gecikmiyor."])
    ]
  },
  {
    kimlik: "veri", ad: "Veri ve iletişim", aciklama: "Diziler, LCD ekran ve kızılötesi kumanda.", robot: "Arduino Uno", seviyeler: ["ortaokul", "lise"],
    dersler: [
      d("kaplica", "Dizi ve ortalama", "Dizi, for döngüsü ve ortalama",
        ["On ölçümü bir dizide saklayacaksın.", "for döngüsüyle dizinin kutularını dolaşacaksın.", "Toplayıp ona bölerek ortalamayı bulacaksın."],
        "Bir sıcak su havuzunun sıcaklık günlüğünü tut: DHT11 ile her saniye ölç, on ölçümü bir dizide sakla ve ortalamalarını seri ekrana yaz.",
        ["Günlük tutuluyor!", "Tek ölçüm inip çıksa da on ölçümün ortalaması suyun gerçek sıcaklığını söyler."]),
      d("pano", "LCD ekran ve durum makinesi", "LiquidCrystal_I2C, sayaç ve öncelik",
        ["I2C ile dört kablolu bir LCD bağlayacaksın.", "Mesafe sensörüyle gelenleri bir kez sayacaksın.", "Buton, ışık ve sayaç arasında öncelik sırası kuracaksın."],
        "Divriği Ulu Camii'nin kapısına bir bilgi panosu kur: kimse yokken \"Hos geldiniz\" yazsın, gelenleri saysın, güneş vurunca \"Golge vakti\" desin, butona basınca yapılış yılını göstersin.",
        ["Pano hazır!", "Sensörlerin söylediğini sırayla dinleyen bir program yazdın: önce buton, sonra güneş, sonra ziyaretçi. Buna durum makinesi denir."]),
      d("ezgi", "Kızılötesi kumanda", "IRremote, tuş kodları ve tone",
        ["Kızılötesi alıcıyı bağlayıp kumandanın kodlarını okuyacaksın.", "Her tuşu bir notanın frekansıyla eşleştireceksin.", "tone ile buzzer'dan nota çalacaksın."],
        "Kumandalı bir ezgi kutusu yap: kumandanın 1'den 7'ye tuşları do, re, mi, fa, sol, la, si notalarını çalsın.",
        ["Ezgi kutusu çalıyor!", "Kumandanın gönderdiği görünmez ışığı çözüp her tuşa bir nota bağladın."])
    ]
  },
  {
    kimlik: "mbot", ad: "mBot'u Arduino ile kodla", aciklama: "Motorlar, çizgi sensörü ve ultrasonik göz: robot programlamak.", robot: "mBot", seviyeler: ["ortaokul", "lise"],
    dersler: [
      d("kongre", "Süreyle rota", "Motorlara güç vermek, süre ve dönüş",
        ["mBot'un iki motorunu ayrı ayrı süreceksin.", "\"2 saniye ileri git, sola dön\" gibi adımlarla rota yazacaksın.", "Dene, bak, süreyi düzelt."],
        "Bir rehber robot programla: yerde çizgi yok; robot girişten kongre salonunun kapısına süreli hareketlerle gitsin, duvara çarpmasın.",
        ["Robot salona vardı!", "Yerde çizgi olmadan da robot, ne kadar süre hangi yöne gideceğini bilirse yolu bulur."]),
      d("labirent", "Dar labirent", "Süreli hareketlerle dolambaçlı yol",
        ["Daha uzun bir rotayı adım adım yazacaksın.", "Dönüş süresini ayarlayarak 90 dereceyi bulacaksın.", "Duvara değmeden istasyona varacaksın."],
        "mBot'u kar duvarlarının arasındaki dar ve dolambaçlı geçitten kapıdan istasyona süreli hareketlerle götür: \"ileri git, sola dön, ileri git…\"",
        ["İstasyona vardın!", "Süreyle hareket, yolu önceden bildiğinde işe yarar. Yol değişince program da değişmeli: sensörler bunun için var."]),
      d("cizgi", "Çizgi izleme", "Çizgi sensörü ve dört durum",
        ["Çizgi sensörünün iki gözünün dört durumunu tanıyacaksın.", "Her duruma göre motorlara farklı güç vereceksin.", "Robotu pistin sonuna kadar götüreceksin."],
        "mBot'a çizgi izlemeyi öğret: pistteki siyah çizgiden ayrılmadan sonuna kadar gitsin.",
        ["mBot çizgiyi izledi!", "Robot her an sensörüne bakıp karar verdi. Pist ne kadar kıvrılırsa kıvrılsın aynı program işe yarar."]),
      d("tunel", "Ultrasonikle durmak", "Ultrasonik sensör ve sensörle karar",
        ["Ultrasonik sensörle öndeki engelin uzaklığını okuyacaksın.", "Süreyle yazılan programın neden yalnız bir tünele uyduğunu göreceksin.", "Uzunluğu bilinmeyen üç tünelde de engelin önünde duracaksın."],
        "Uzunlukları farklı üç tünelin sonunda birer engel var. mBot her tünelde engele çarpmadan önünde dursun.",
        ["Üç tünelde de durdu!", "Sensörle karar veren program tünel ne kadar uzun olursa olsun engelin önünde durur: robot yolu ölçerek bulur."]),
      d("sumo", "Sumo robotu", "Öncelik sırası: kenar, rakip, arama",
        ["Çizgi sensörüyle ringin beyaz kenarını göreceksin.", "Ultrasonik sensörle rakibi bulup iteceksin.", "Hazır rakiplere karşı maç yapacaksın."],
        "77 cm'lik siyah ringin kenarı beyaz. Robotun rakibi ringden itmeli ama kendisi düşmemeli: kenarı görünce geri dön, rakibi görünce saldır, görmüyorsan dönerek ara.",
        ["Robotun maçı kazandı!", "Kenarı gören, rakibi arayan ve görünce saldıran bir sumo robotu yazdın. \"Rakip\" seçeneğinden Kaçan'ı ve Saldıran'ı da dene."])
    ]
  }
];

export const ARDUINO_DERSLERI: ArduinoDersi[] = ARDUINO_MODULLERI.flatMap((m) => m.dersler);
export const arduinoDersi = (kimlik: string) => ARDUINO_DERSLERI.find((x) => x.kimlik === kimlik);
/** sıradaki ders (yoksa null) */
export const arduinoSonraki = (kimlik: string) => { const i = ARDUINO_DERSLERI.findIndex((x) => x.kimlik === kimlik); return i >= 0 ? ARDUINO_DERSLERI[i + 1] ?? null : null; };

/** Portalın atölye sayfası için: dersler oyunun atölye sayfasında açılır */
export const ARDUINO: Atolye = {
  kimlik: "arduino",
  ad: "Arduino",
  aciklama: "Breadboard'da devre kur, bloklarla ya da C++ ile programla, karta yükle: LED'den sensörlere, LCD'den mBot'a.",
  moduller: ARDUINO_MODULLERI.map((m) => ({
    kimlik: m.kimlik, ad: m.ad, aciklama: m.aciklama, robot: m.robot, seviyeler: m.seviyeler,
    dersler: m.dersler.map((x) => ({ kimlik: x.kimlik, ad: x.ad, ogretir: x.ogretir, tur: "gorev" as const, adres: `oyun/atolye.html#${x.kimlik}`, enCokYildiz: 3, anahtar: x.kimlik }))
  }))
};

/** Atölyenin kaydı: { gorevler: { fener: { yildiz: 3 } }, programlar: { … } } → ortak ilerleme kaydı */
export function arduinoKaydiOku(ham: string | null | undefined): IlerlemeKaydi {
  const bos: IlerlemeKaydi = { gorevler: {}, bayrak: {}, lig: null };
  if (!ham) return bos;
  try {
    const v = JSON.parse(ham);
    const gorevler: IlerlemeKaydi["gorevler"] = {};
    if (v?.gorevler && typeof v.gorevler === "object") for (const [k, g] of Object.entries(v.gorevler)) {
      const y = Number((g as { yildiz?: unknown })?.yildiz);
      if (Number.isFinite(y)) gorevler[k] = { yildiz: Math.max(0, Math.min(3, Math.floor(y))) };
    }
    return { gorevler, bayrak: {}, lig: null };
  } catch { return bos; }
}

/** Atölyenin cihazda ve bulutta saklanan kaydı: ders yıldızları ve masadaki son program (devre + kod) */
export interface ArduinoKaydi { gorevler: Record<string, { yildiz: number }>; programlar: Record<string, unknown> }

const yildizDegeri = (g: unknown) => { const y = Number((g as { yildiz?: unknown } | null)?.yildiz); return Number.isFinite(y) ? Math.max(0, Math.min(3, Math.floor(y))) : 0; };

/** İki cihazın kaydını birleştirir: her derste yüksek yıldız kalır; program bu cihazda varsa o, yoksa öbürü */
export function arduinoBirlestir(yerel: ArduinoKaydi, uzak: Partial<ArduinoKaydi> | null | undefined): ArduinoKaydi {
  const gorevler: ArduinoKaydi["gorevler"] = {};
  for (const [k, g] of Object.entries(yerel.gorevler ?? {})) gorevler[k] = { yildiz: yildizDegeri(g) };
  if (uzak?.gorevler && typeof uzak.gorevler === "object") for (const [k, g] of Object.entries(uzak.gorevler)) {
    const y = yildizDegeri(g);
    if (y > (gorevler[k]?.yildiz ?? 0)) gorevler[k] = { yildiz: y };
  }
  const programlar = { ...(uzak?.programlar && typeof uzak.programlar === "object" ? uzak.programlar : {}), ...(yerel.programlar ?? {}) };
  return { gorevler, programlar };
}

export interface ArduinoOgrenciSatiri {
  /** modül kimliği → bitirilen ders sayısı */
  moduller: Record<string, number>;
  biten: number;
  yildiz: number;
  /** sıradaki ders (hepsi bittiyse null) */
  siradaki: ArduinoDersi | null;
}

/** Sınıf raporu için bir öğrencinin Arduino Atölyesi özeti (rapordaki ham kayıttan) */
export function arduinoOgrenciOzeti(kayit: unknown): ArduinoOgrenciSatiri {
  const g = (kayit as { gorevler?: Record<string, unknown> } | null)?.gorevler ?? {};
  const yildiz = (k: string) => yildizDegeri(g[k]);
  const moduller: Record<string, number> = {};
  for (const m of ARDUINO_MODULLERI) moduller[m.kimlik] = m.dersler.filter((d) => yildiz(d.kimlik) > 0).length;
  return {
    moduller,
    biten: ARDUINO_DERSLERI.filter((d) => yildiz(d.kimlik) > 0).length,
    yildiz: ARDUINO_DERSLERI.reduce((t, d) => t + yildiz(d.kimlik), 0),
    siradaki: ARDUINO_DERSLERI.find((d) => yildiz(d.kimlik) === 0) ?? null
  };
}
