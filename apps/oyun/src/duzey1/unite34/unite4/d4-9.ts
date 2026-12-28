import type { Ders } from "../tipler";
import { MEB4, sinif } from "./ortak";

const ders: Ders = {
  kimlik: "d1-4-9", no: "4.9", ad: "Kendi projen", unite: 4,
  hedef: "4.1'de yazdığı planı uygulayarak grubuyla çalışan bir prototip kurar; devreyi parça parça kurup her adımda dener; test tablosunu ve hata günlüğünü doldurur; bir hatayı nasıl bulup düzelttiğini anlatır.",
  mebKod: MEB4,
  hikaye: ["Muhtar meydanda duyurdu: \"Şenlikte herkes kendi makinesini gösterecek!\"", "Planlar hazır. Şimdi parça parça kurup her adımda deneme zamanı."],
  kavram: [
    "Büyük bir makine bir seferde kurulmaz. Önce bir parça kurulur ve denenir, sonra bir sonraki eklenir.",
    "Her denemenin sonucu test tablosuna yazılır: ne yaptık, ne bekledik, ne gördük.",
    "Beklenen olmazsa hata günlüğüne yazılır: sorun neydi, neyi denedik, nasıl çözdük.",
    "Hata bulmak işin bir parçasıdır. İyi mühendisler hatalarını yazar ve onlardan öğrenir."
  ],
  biliyor: "Uzaya giden araçlar da parça parça kurulur ve her parça yerine takılmadan önce ayrı ayrı denenir.",
  etkinlik: [
    "Gruplar 4.1'deki planlarını masaya koyar ve rollerini hatırlar: kurucu, kodcu, testçi, sunucu.",
    "Kurucu ilk parçayı kurar, kodcu yalnız o parçayı deneyen kısa programı yazar, testçi sonucu tabloya yazar.",
    "Ders sonunda her grup hata günlüğünden bir satırı sınıfa okur."
  ],
  ogretmen: [
    "Bu ders benzetimde değil gerçek kitte geçer; ekrandaki sahneler kontrol listesi ve kart sahneleridir. Sınıf sahnelerini öğretmen işaretler.",
    "Grup projesi tek derse sığmayabilir; 4. ve 5. sahneler gerekirse ikinci ders saatine taşınır.",
    "Plan onayı (4. sahne) verilmeden gruba malzeme kutusu verilmez.",
    "7. sahnedeki hata: hata günlüğünde iki satır yanlış sütunda; öğrenciler sorunu, denemeyi ve çözümü ayırt eder."
  ],
  gorseller: [
    ["bos-proje-karti", "Boş proje kartı: grup adı, makinenin adı, amaç, fotoğraf kutusu"],
    ["kontrol-listesi", "Kontrol listesi: işaret kutuları olan kâğıt"],
    ["hata-gunlugu", "Hata günlüğü sayfası: sorun, denediğim, çözüm sütunları"],
    ["parca-parca", "Üç adımlı resim: önce LED, sonra sensör, sonra servo eklenen devre"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Parça parça kur", yonerge: "Robi bir makinenin nasıl kurulacağını gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["parca-parca: önce LED kurulup denenir, sonra sensör, en son servo eklenir.", "bos-proje-karti: grubunun kartını bu boş kartla doldurursun."], sorular: [
        { soru: "Sera makinesini kurmaya nereden başlarız?", secenekler: ["Bir parçayı kurup deneyerek", "Hepsini bir kerede kurup sonunda deneyerek"], dogru: 0, aciklama: "Tek parçada hata bulmak kolaydır." },
        { soru: "LED denendi ve yandı. Sırada ne var?", secenekler: ["Sensörü ekleyip yeniden denemek", "Projeyi bitmiş saymak", "LED'i sökmek"], dogru: 0, aciklama: "Her yeni parçadan sonra yeniden deneriz." },
        { soru: "Servo dönmedi. İlk ne yaparız?", secenekler: ["Hata günlüğüne yazar, kabloları şemayla karşılaştırırız", "Yeni bir servo isteriz", "Servoyu çıkarıp unuturuz"], dogru: 0, aciklama: "Önce sorunu yazar, sonra en olası nedeni kontrol ederiz." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Planımda neler var?", yonerge: "Kurmaya başlamadan önce planı kontrol et. Bir planda olması gerekenleri seç.",
      veri: { tur: "coklu-sec", onGosteri: ["kontrol-listesi: beş kutu sırayla işaretlenir."], secenekler: ["Amaç cümlesi", "Malzeme listesi", "Akış şeması", "Makinenin satış fiyatı", "Test planı", "Her üyenin rolü", "En sevdiğimiz renk"], dogrular: [0, 1, 2, 4, 5] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Her makinenin şeması", yonerge: "Bizim makinelerin çoğu aynı döngüyle çalışır. Şemayı tamamla.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "o", tur: "is", yazi: null }, { kimlik: "k", tur: "karar", yazi: null },
        { kimlik: "e", tur: "is", yazi: null }, { kimlik: "h", tur: "is", yazi: "Bekleme durumuna dön" }
      ], oklar: [["b", "o"], ["o", "k"], ["k", "e", "evet"], ["k", "h", "hayır"], ["e", "o"], ["h", "o"]],
      kartlar: ["Sensörü oku", "Eşik aşıldı mı?", "Çıkışı çalıştır", "Programı sil", "Kabloyu çıkar"], dogru: { o: "Sensörü oku", k: "Eşik aşıldı mı?", e: "Çıkışı çalıştır" } } },
    sinif(4, "rehberli", "Plan onayı", "Planınızı öğretmeninize gösterin. Öğretmen her satırı kontrol edip onaylasın.", [
      "Amaç bir cümleyle yazılmış.",
      "Malzeme listesi kitteki parçalarla yapılabilir.",
      "Akış şemasında her karar kutusunun evet ve hayır oku var.",
      "En az iki test yazılmış.",
      "Her üyenin rolü belli.",
      "Öğretmen planı onayladı ve malzeme kutusunu verdi."
    ]),
    sinif(5, "serbest", "Parça parça kurma", "Planınızdaki parçaları birer birer kurun ve her parçadan sonra deneyin. Öğretmen her adımı işaretlesin.", [
      "İlk çıkış (LED, buzzer ya da servo) kuruldu ve kısa programla denendi.",
      "Sensör eklendi; seri ekranda değerleri okundu.",
      "Sensör ve çıkış birlikte çalışan program yüklendi.",
      "Öğretmen devreyi USB takılmadan önce kontrol etti.",
      "Devre çalışıyor ya da sorun hata günlüğüne yazıldı."
    ], "Bir parça çalışmazsa bir sonrakine geçme; önce hata günlüğüne yaz."),
    { no: 6, rol: "serbest", tur: "kart", ad: "Test tablosu örneği", yonerge: "Bir grubun test tablosunda boşluklar var. Her satırı tamamla.",
      veri: { tur: "doldur", basliklar: ["Ne yaptık", "Ne bekledik", "Ne gördük"], satirlar: [
        { ad: "fener", girdi: "Feneri LDR'ye tuttuk", islem: null, cikti: "Pencere açıldı", secenekler: ["Pencere açılmalı", "Lamba yanmalı", "Ses çıkmalı"], dogru: "Pencere açılmalı" },
        { ad: "kapat", girdi: "LDR'yi elimizle kapattık", islem: "Lamba yanmalı", cikti: null, secenekler: ["Lamba yandı", "Pencere açıldı", "Robot yürüdü"], dogru: "Lamba yandı" },
        { ad: "el", girdi: null, islem: "Bip hızlanmalı", cikti: "Bip hızlandı", secenekler: ["Elimizi sensöre yaklaştırdık", "Feneri söndürdük", "Butona bastık"], dogru: "Elimizi sensöre yaklaştırdık" }
      ] } },
    { no: 7, rol: "hata", tur: "kart", ad: "Karışık hata günlüğü", yonerge: "Bir grubun hata günlüğünde iki kart yanlış sütuna yazılmış. Yanlışları bulup doğru sütuna taşı.",
      veri: { tur: "ayir", kutular: ["Sorun", "Denediğimiz", "Çözüm"], kartlar: [
        { ad: "Servo hiç dönmüyor", simge: "hata-gunlugu", kutu: "Sorun", neden: "Gözlenen hata." },
        { ad: "Kabloları şemayla karşılaştırdık", simge: "hata-gunlugu", kutu: "Denediğimiz", neden: "Nedeni bulmak için yapılan kontrol." },
        { ad: "Sinyal kablosunu 9 numaralı pine taktık", simge: "hata-gunlugu", kutu: "Çözüm", neden: "Sorunu gideren değişiklik." },
        { ad: "LED gündüz de yanıyor", simge: "hata-gunlugu", kutu: "Sorun", neden: "Gözlenen ikinci hata." },
        { ad: "Değilse kısmına LED'i söndür ekledik", simge: "hata-gunlugu", kutu: "Çözüm", neden: "Programdaki eksik dal tamamlandı." }
      ], yerlesik: [
        { kart: "Servo hiç dönmüyor", kutu: "Sorun" }, { kart: "Kabloları şemayla karşılaştırdık", kutu: "Denediğimiz" },
        { kart: "Sinyal kablosunu 9 numaralı pine taktık", kutu: "Sorun" }, { kart: "LED gündüz de yanıyor", kutu: "Çözüm" },
        { kart: "Değilse kısmına LED'i söndür ekledik", kutu: "Çözüm" }
      ], yanlisSayisi: 2 } },
    sinif(8, "serbest", "Test tablomuz", "Planınızdaki testleri gerçek makinede yapın ve tabloya yazın. Öğretmen tabloyu kontrol etsin.", [
      "Plandaki her test denendi.",
      "Her satırda ne yaptık, ne bekledik, ne gördük yazıyor.",
      "Beklenenden farklı çıkan her test hata günlüğüne yazıldı.",
      "Hata günlüğündeki en az bir sorun çözüldü ve test yeniden yapıldı."
    ]),
    sinif(9, "meydan", "Bir adım öteye", "Makineniz çalışıyorsa ona bir özellik ekleyin: ikinci bir sensör, uyarı sesi ya da bir ayar düğmesi. Öğretmen yeni özelliği işaretlesin.", [
      "Eklenecek özellik bir cümleyle yazıldı.",
      "Akış şemasına yeni karar ya da iş kutusu eklendi.",
      "Yeni özellik kuruldu ve denendi.",
      "Test tablosuna yeni özelliğin testi eklendi."
    ], "Yeni özellik eskisini bozmasın: eklemeden önceki testleri yeniden yapın."),
    sinif(10, "kit", "Prototip hazır", "Makinenizi öğretmeninize çalıştırarak gösterin ve proje kartını doldurun.", [
      "Makine öğretmenin önünde çalıştırıldı.",
      "Proje kartında makinenin adı ve amacı yazıyor.",
      "Makinenin fotoğrafı çekildi.",
      "Test tablosu ve hata günlüğü proje kartına eklendi.",
      "Sunucu şenlikte ne anlatacağını biliyor."
    ])
  ]
};
export default ders;
