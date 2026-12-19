import type { Ders } from "../tipler";
import { MEB4, sinif } from "./ortak";

const ders: Ders = {
  kimlik: "d1-4-1", no: "4.1", ad: "Proje nasıl planlanır", unite: 4,
  hedef: "Bir sorunu proje planına çevirir: amacı yazar, malzemeyi seçer, akış şemasını çizer, test planını ve iş bölümünü yapar; projenin hangi ölçütlerle değerlendirileceğini bilir.",
  mebKod: MEB4,
  hikaye: ["Köy şenliğe hazırlanıyor. Muhtar her gruptan köye bir makine istiyor.", "Hemen kurmaya başlamayalım: önce plan! İyi bir plan işin yarısıdır."],
  kavram: [
    "Bir proje planının beş parçası vardır: amaç, malzeme listesi, akış şeması, test planı ve iş bölümü.",
    "Amaç bir cümledir: makine kimin hangi sorununu nasıl çözecek?",
    "Test planı, makine bitince neyi deneyeceğimizi ve ne olmasını beklediğimizi önceden yazar.",
    "Rubrik, projenin hangi ölçütlerle değerlendirileceğini gösteren tablodur. Baştan bilinirse herkes neye çalışacağını bilir."
  ],
  biliyor: "Mühendisler bir köprü yapmadan önce aylarca plan çizer; inşaat, planın yalnız son adımıdır.",
  etkinlik: [
    "Sınıf 3-4 kişilik gruplara ayrılır. Her grup kutudan bir sorun kartı çeker (ör. \"Traktör ahıra girerken çarpıyor\").",
    "Gruplar proje planı şablonunun ilk iki satırını (amaç, malzeme) kartona yazar.",
    "Her grup planını 1 dakikada sınıfa okur; diğer gruplar bir soru sorar."
  ],
  ogretmen: [
    "Bu ders 4.2-4.8'deki proje derslerinin kalıbını tanıtır: her proje dersinde sorun, malzeme, akış şeması, parça parça kurma, test tablosu, hata avı ve geliştirme sahneleri sırayla gelir.",
    "Sorun kartları 4.9'da grubun kendi projesi için yeniden kullanılır; kartları saklayın.",
    "10. sahnede her grubun planını onaylayın; onay işareti 4.9'un ilk sahnesinde görünür."
  ],
  gorseller: [
    ["proje-plani-sablonu", "Proje planı şablonu: amaç, malzeme, akış şeması, test planı, iş bölümü kutuları"],
    ["rubrik-karti", "Rubrik kartı: dört ölçüt, üç düzey (yıldızlarla)"],
    ["muhtar-meydan", "Muhtar köy meydanında, arkada şenlik hazırlığı"],
    ["sorun-kartlari", "Altı sorun kartı: ahır, köprü, sera, değirmen, kanal, kümes"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Planın parçaları", yonerge: "Robi bir proje planının parçalarını gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["proje-plani-sablonu: beş kutu sırayla parlar ve adları okunur."], sorular: [
        { soru: "\"Gece kümesin kapısı kendi kapansın\" planın hangi parçası?", secenekler: ["Amaç", "Malzeme listesi", "Test planı"], dogru: 0, aciklama: "Amaç, makinenin hangi sorunu çözeceğini söyler." },
        { soru: "\"1 servo, 1 LDR, 1 Arduino\" planın hangi parçası?", secenekler: ["İş bölümü", "Malzeme listesi", "Amaç"], dogru: 1, aciklama: "Kullanacağımız parçaların listesi malzeme listesidir." },
        { soru: "\"Elimle sensörü kapatınca kapı kapanmalı\" planın hangi parçası?", secenekler: ["Test planı", "Akış şeması", "Amaç"], dogru: 0, aciklama: "Neyi deneyeceğimizi ve ne beklediğimizi test planı yazar." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Örnek planı ayır", yonerge: "Kümes kapısı projesinin plan parçaları karışmış. Her kartı doğru kutuya taşı.",
      veri: { tur: "ayir", kutular: ["Amaç", "Malzeme", "Test", "İş bölümü"], kartlar: [
        { ad: "Gece olunca kapı kendiliğinden kapansın", simge: "hedef", kutu: "Amaç", neden: "Makinenin çözeceği sorun." },
        { ad: "Servo motor", simge: "servo", kutu: "Malzeme", neden: "Kapıyı çevirecek parça." },
        { ad: "Işık sensörü (LDR)", simge: "ldr", kutu: "Malzeme", neden: "Gece olduğunu anlayacak parça." },
        { ad: "Sensörü elimle kapatınca kapı kapanmalı", simge: "el", kutu: "Test", neden: "Neyi deneyeceğimizi ve ne beklediğimizi söyler." },
        { ad: "Elif devreyi kurar, Can programı yazar", simge: "kisiler", kutu: "İş bölümü", neden: "Kimin ne yapacağı." },
        { ad: "Feneri açınca kapı açılmalı", simge: "fener", kutu: "Test", neden: "İkinci deneme: gündüz olunca kapı açılıyor mu?" }
      ] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Akış şemasını kur", yonerge: "Kümes kapısının akış şeması yarım kalmış. Kartları boş kutulara yerleştir.", ipucu: "Elmas bir sorudur; evet ve hayır okları iki farklı işe gider.",
      veri: { tur: "akis", kip: "yerlestir", onGosteri: ["akış şeması sembolleri: oval başla, dikdörtgen iş, elmas soru."], dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "o", tur: "is", yazi: null }, { kimlik: "k", tur: "karar", yazi: null },
        { kimlik: "a", tur: "is", yazi: null }, { kimlik: "c", tur: "is", yazi: "Kapıyı aç" }
      ], oklar: [["b", "o"], ["o", "k"], ["k", "a", "evet"], ["k", "c", "hayır"], ["a", "o"], ["c", "o"]],
      kartlar: ["Işığı oku", "Hava karanlık mı?", "Kapıyı kapat", "Zil çal"], dogru: { o: "Işığı oku", k: "Hava karanlık mı?", a: "Kapıyı kapat" } } },
    { no: 4, rol: "serbest", tur: "kart", ad: "Eksik planı tamamla", yonerge: "Üç grubun planında birer kutu boş kalmış. Her satırı tamamla.",
      veri: { tur: "doldur", basliklar: ["Sorun", "Sensör", "Ne yapacak"], satirlar: [
        { ad: "ahir", girdi: "Traktör ahıra girerken çarpıyor", islem: null, cikti: "Yaklaştıkça bip sesi", secenekler: ["Mesafe sensörü", "Işık sensörü", "Su sensörü"], dogru: "Mesafe sensörü" },
        { ad: "kanal", girdi: "Kanal yağmurda taşıyor", islem: "Su sensörü", cikti: null, secenekler: ["Kapak açılır", "Lamba yanar", "Fan döner"], dogru: "Kapak açılır" },
        { ad: "sera", girdi: null, islem: "Işık sensörü", cikti: "Gece lamba yanar", secenekler: ["Fideler gece ışıksız kalıyor", "Traktör çarpıyor", "Kanal taşıyor"], dogru: "Fideler gece ışıksız kalıyor" }
      ] } },
    { no: 5, rol: "hata", tur: "kart", ad: "Karışık plan", yonerge: "Bir grubun planında iki kart yanlış kutuda. Yanlışları bulup doğru kutuya taşı.",
      veri: { tur: "ayir", kutular: ["Amaç", "Malzeme", "Test"], kartlar: [
        { ad: "Traktör yaklaşınca uyarı versin", simge: "hedef", kutu: "Amaç", neden: "Çözülecek sorun." },
        { ad: "HC-SR04 mesafe sensörü", simge: "hcsr04", kutu: "Malzeme", neden: "Mesafeyi ölçen parça." },
        { ad: "Buzzer", simge: "buzzer", kutu: "Malzeme", neden: "Uyarı sesini çıkaran parça." },
        { ad: "Elimi 10 cm'ye getirince bip hızlanmalı", simge: "el", kutu: "Test", neden: "Deneme ve beklenen sonuç." },
        { ad: "Elimi uzaklaştırınca ses kesilmeli", simge: "el", kutu: "Test", neden: "İkinci deneme." }
      ], yerlesik: [
        { kart: "Traktör yaklaşınca uyarı versin", kutu: "Amaç" }, { kart: "HC-SR04 mesafe sensörü", kutu: "Malzeme" },
        { kart: "Buzzer", kutu: "Test" }, { kart: "Elimi 10 cm'ye getirince bip hızlanmalı", kutu: "Malzeme" }, { kart: "Elimi uzaklaştırınca ses kesilmeli", kutu: "Test" }
      ], yanlisSayisi: 2 } },
    { no: 6, rol: "serbest", tur: "kart", ad: "İş bölümü", yonerge: "Dört kişilik grupta her işin bir sorumlusu olsun. Görevleri rollere dağıt.",
      veri: { tur: "ayir", kutular: ["Kurucu", "Kodcu", "Testçi", "Sunucu"], kartlar: [
        { ad: "Parçaları breadboard'a takar", simge: "breadboard", kutu: "Kurucu", neden: "Devreyi kurmak kurucunun işi." },
        { ad: "Kabloları şemayla karşılaştırır", simge: "kablo", kutu: "Kurucu", neden: "Kurulan devreyi şemayla denetler." },
        { ad: "Blokları yerleştirir", simge: "blok", kutu: "Kodcu", neden: "Programı yazmak kodcunun işi." },
        { ad: "Test tablosunu doldurur", simge: "tablo", kutu: "Testçi", neden: "Her denemeyi ve sonucunu yazar." },
        { ad: "Hata günlüğünü tutar", simge: "defter", kutu: "Testçi", neden: "Bulunan hataları ve çözümleri not eder." },
        { ad: "Şenlikte projeyi anlatır", simge: "mikrofon", kutu: "Sunucu", neden: "Projeyi sınıfa tanıtmak sunucunun işi." }
      ] } },
    { no: 7, rol: "serbest", tur: "kart", ad: "İyi test hangisi?", yonerge: "Her soruda daha iyi yazılmış testi seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Park sensörü için hangisi daha iyi bir test?", secenekler: ["Çalışıyor mu bak", "Elimi 10 cm'ye getirince kırmızı LED yanmalı"], dogru: 1, aciklama: "İyi test ne yapacağımızı ve ne beklediğimizi açıkça yazar." },
        { soru: "Sera için hangisi daha iyi bir test?", secenekler: ["Feneri sensöre tutunca pencere açılmalı", "Pencereye bak"], dogru: 0, aciklama: "Deneme ve beklenen sonuç birlikte yazılmalı." },
        { soru: "Bir test başarısız olursa ne yaparız?", secenekler: ["Testi tablodan sileriz", "Hata günlüğüne yazar, düzeltip yeniden deneriz", "Projeyi bırakırız"], dogru: 1, aciklama: "Başarısız test bir hatayı gösterir; düzeltir ve yeniden deneriz." }
      ] } },
    { no: 8, rol: "serbest", tur: "kart", ad: "Rubriği tanı", yonerge: "Robi şenlikte projelerin nasıl değerlendirileceğini gösteriyor. Rubrikte olan dört ölçütü seç.",
      veri: { tur: "coklu-sec", onGosteri: ["rubrik-karti: dört ölçüt satırı ve üç yıldız sütunu."], secenekler: ["Makine sorunu çözüyor mu?", "Test tablosu dolu mu?", "Kutunun rengi güzel mi?", "Grup işi paylaştı mı?", "Sunumda nasıl çalıştığı anlatıldı mı?", "En pahalı parçalar kullanıldı mı?"], dogrular: [0, 1, 3, 4] } },
    { no: 9, rol: "meydan", tur: "kart", ad: "İki soruluk şema", yonerge: "Kanal kapağı hem suya hem gündüze bakacak. Şemayı tamamla.", ipucu: "Önce su yüksek mi diye sor; hayırsa kapak kapanır.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "o", tur: "is", yazi: "Su ve ışığı oku" },
        { kimlik: "k1", tur: "karar", yazi: null }, { kimlik: "k2", tur: "karar", yazi: null },
        { kimlik: "ac", tur: "is", yazi: null }, { kimlik: "kapa", tur: "is", yazi: null }
      ], oklar: [["b", "o"], ["o", "k1"], ["k1", "k2", "evet"], ["k1", "kapa", "hayır"], ["k2", "ac", "evet"], ["k2", "kapa", "hayır"], ["ac", "o"], ["kapa", "o"]],
      kartlar: ["Su yüksek mi?", "Gündüz mü?", "Kapağı aç", "Kapağı kapat", "Zil çal"], dogru: { k1: "Su yüksek mi?", k2: "Gündüz mü?", ac: "Kapağı aç", kapa: "Kapağı kapat" } } },
    sinif(10, "serbest", "Grubun planı", "Grubunla sorun kartını çek ve planı birlikte yaz. Öğretmenin planı onaylasın.", [
      "Grup kuruldu ve sorun kartı çekildi.",
      "Amaç bir cümleyle yazıldı.",
      "Malzeme listesi yazıldı.",
      "Akış şeması çizildi.",
      "En az iki test yazıldı (ne yapacağız, ne bekliyoruz).",
      "Her üyenin rolü yazıldı.",
      "Öğretmen planı onayladı."
    ])
  ]
};
export default ders;
