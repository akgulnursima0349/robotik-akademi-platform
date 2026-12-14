/* C++ Atölyesi (ortaokul ve lise): dersler oyunun C++ sayfasında (apps/oyun/cpp.html) açılır. Her ders kısa bir anlatım, çalışan bir
   örnek ve bir görevden oluşur; görev, öğrencinin programını verilen girdilerle çalıştırıp çıktısını beklenenle karşılaştırır.
   Programlar tarayıcıda, Arduino Atölyesi'nin kullandığı C++ yorumlayıcısının konsol kipinde çalışır (int main, cout, cin).
   Saf veri: portal da C++ sayfası da buradan okur. Örnek çözümler ve gerçek derleyiciyle sınama: apps/oyun/test/cpp-dersler.test.ts */
import type { Atolye, IlerlemeKaydi, Seviye } from "./model";
import { arduinoBirlestir, type ArduinoKaydi } from "./arduino";

export const CPP_KAYIT_ANAHTARI = "sra-cpp-v1";

export interface CppTesti { girdi: string; beklenen: string }
export interface CppDersi {
  kimlik: string;
  ad: string;
  /** bir satırda ne öğretir */
  ogretir: string;
  /** anlatım paragrafları; `ters tırnak` arası kod olarak gösterilir */
  anlatim: string[];
  /** anlatımın yanında çalıştırılabilen örnek program */
  ornek: string;
  /** örnek program cin kullanıyorsa girdi kutusuna yazılacak değer */
  ornekGirdi?: string;
  /** görev metni */
  gorev: string;
  /** düzenleyicide ilk açılan kod */
  baslangic: string;
  /** görev denetimi: her testte program bu girdiyle çalışır, çıktı beklenenle aynı olmalı (ilk test görev kartında örnek olarak görünür) */
  testler: CppTesti[];
  ipucu: string;
  /** bitince çıkan kartın başlığı ve metni */
  sonuc: { baslik: string; metin: string };
}
export interface CppModulu { kimlik: string; ad: string; aciklama: string; seviyeler: Seviye[]; dersler: CppDersi[] }

const BASLIK = "#include <iostream>\nusing namespace std;\n\n";
const iskelet = (govde = "  // kodunu buraya yaz\n") => `${BASLIK}int main() {\n${govde}  return 0;\n}\n`;
const t = (girdi: string, beklenen: string): CppTesti => ({ girdi, beklenen });

export const CPP_MODULLERI: CppModulu[] = [
  {
    kimlik: "ilk-adimlar", ad: "İlk adımlar", aciklama: "Ekrana yazmak, değişkenlerle hesap yapmak ve klavyeden sayı okumak.", seviyeler: ["ortaokul", "lise"],
    dersler: [
      {
        kimlik: "merhaba", ad: "Merhaba, C++", ogretir: "cout ve endl ile ekrana yazmak",
        anlatim: [
          "Her C++ programı `main` fonksiyonundan başlar. Bilgisayar süslü parantezlerin içindeki komutları yukarıdan aşağı sırayla çalıştırır.",
          "`cout << \"...\"` tırnak içindeki yazıyı ekrana yazar. `endl` satırı bitirir; sonraki yazı alt satırdan başlar. Her komut noktalı virgülle biter.",
          "`#include <iostream>` satırı cout'u programa getirir; `using namespace std;` sayesinde her seferinde std::cout yazmak gerekmez."
        ],
        ornek: `${BASLIK}int main() {\n  cout << "Sivas Robotik Akademi" << endl;\n  cout << "C++ dersine hoş geldin!" << endl;\n  return 0;\n}\n`,
        gorev: "Robotun açılış ekranını yaz: ilk satırda Merhaba Sivas!, ikinci satırda Robot hazır yazsın.",
        baslangic: iskelet(),
        testler: [t("", "Merhaba Sivas!\nRobot hazır\n")],
        ipucu: "İki ayrı cout satırı yaz; her birinin sonuna << endl ekle. Yazıları tırnak içine al ve büyük-küçük harfe dikkat et.",
        sonuc: { baslik: "İlk programın çalıştı!", metin: "cout ile ekrana yazdın, endl ile satırı bitirdin. Bundan sonraki bütün programlar ekrana böyle yazacak." }
      },
      {
        kimlik: "degiskenler", ad: "Değişkenler ve işlemler", ogretir: "int, double, + − * / ve %",
        anlatim: [
          "Değişken, bir sayıyı saklayan adlı bir kutudur: `int sure = 7;` tam sayı saklar, `double cap = 6.5;` ondalıklı sayı saklar.",
          "Dört işlem `+ - * /` ile yapılır. İki tam sayı bölünürse sonuç da tam sayıdır: `17 / 5` sonucu 3'tür. Kalanı `%` verir: `17 % 5` sonucu 2'dir.",
          "cout'ta yazıları ve değişkenleri `<<` ile art arda ekleyebilirsin: `cout << sure << \" saniye\" << endl;`"
        ],
        ornek: `${BASLIK}int main() {\n  int toplamDakika = 135;\n  int saat = toplamDakika / 60;\n  int dakika = toplamDakika % 60;\n  cout << saat << " saat " << dakika << " dakika" << endl;\n  double ortalama = toplamDakika / 4.0;\n  cout << "Ortalama: " << ortalama << endl;\n  return 0;\n}\n`,
        gorev: "Robot saniyede 18 cm gidiyor ve 7 saniye çalışıyor. Önce gittiği yolu cm olarak yaz (126 cm), sonra bunu metre ve cm olarak yaz (1 metre 26 cm). Hesabı programa yaptır.",
        baslangic: iskelet("  int hiz = 18;\n  int sure = 7;\n  // kodunu buraya yaz\n"),
        testler: [t("", "126 cm\n1 metre 26 cm\n")],
        ipucu: "int yol = hiz * sure; ile yolu bul. Metreyi yol / 100, kalan santimetreyi yol % 100 verir.",
        sonuc: { baslik: "Hesabı program yaptı!", metin: "Tam sayı bölmesi metreyi, % ise kalan santimetreyi verdi. Hız ya da süre değişse de program doğru sonucu bulur." }
      },
      {
        kimlik: "girdi", ad: "Klavyeden okumak", ogretir: "cin ile sayı okumak",
        anlatim: [
          "`cin >> x;` kullanıcının yazdığı sayıyı x değişkenine koyar. Birden çok sayı okumak için `cin >> a >> b;` yazabilirsin; sayılar boşlukla ya da satırla ayrılır.",
          "Sayfada programın üstündeki Girdi kutusuna yazdığın sayılar, program çalışınca cin'e gelir.",
          "Böylece aynı program her seferinde başka sayılarla çalışır: hesabı bir kez yazarsın, sayıları kullanıcı verir."
        ],
        ornek: `${BASLIK}int main() {\n  int yas;\n  cin >> yas;\n  cout << "10 yıl sonra " << yas + 10 << " yaşında olacaksın." << endl;\n  return 0;\n}\n`,
        ornekGirdi: "12",
        gorev: "Robot masasının eni ve boyu cm olarak giriliyor. Masanın alanını ve çevresini yaz.",
        baslangic: iskelet("  int en, boy;\n  // en ve boyu oku, sonra alanı ve çevreyi yaz\n"),
        testler: [t("80 50", "Alan: 4000\nÇevre: 260\n"), t("120 60", "Alan: 7200\nÇevre: 360\n"), t("7 7", "Alan: 49\nÇevre: 28\n")],
        ipucu: "cin >> en >> boy; ile iki sayıyı oku. Alan en * boy, çevre 2 * (en + boy).",
        sonuc: { baslik: "Program her masaya uyuyor!", metin: "Sayıları cin'den okuduğun için program hangi masa girilirse girilsin doğru alanı ve çevreyi buluyor." }
      }
    ]
  },
  {
    kimlik: "karar-dongu", ad: "Karar ve döngü", aciklama: "if ile karar vermek, for ve while ile tekrar etmek.", seviyeler: ["ortaokul", "lise"],
    dersler: [
      {
        kimlik: "tek-cift", ad: "Tek mi, çift mi?", ogretir: "if ve else ile karar vermek",
        anlatim: [
          "`if (kosul) { ... } else { ... }` koşul doğruysa ilk bloğu, yanlışsa else bloğunu çalıştırır.",
          "Karşılaştırmalar: `==` eşit mi, `!=` farklı mı, `<`, `>`, `<=`, `>=`. Dikkat: eşitliği sormak için iki eşittir yazılır; tek eşittir değer atar.",
          "Bir sayının çift olup olmadığını kalanına bakarak anlarsın: `sayi % 2 == 0` ise sayı çifttir."
        ],
        ornek: `${BASLIK}int main() {\n  int sicaklik;\n  cin >> sicaklik;\n  if (sicaklik < 0) {\n    cout << "Hava donlu" << endl;\n  } else {\n    cout << "Don yok" << endl;\n  }\n  return 0;\n}\n`,
        ornekGirdi: "-3",
        gorev: "Bir sayı oku. Sayı çiftse Çift, tekse Tek yaz.",
        baslangic: iskelet("  int sayi;\n  cin >> sayi;\n  // kodunu buraya yaz\n"),
        testler: [t("14", "Çift\n"), t("7", "Tek\n"), t("0", "Çift\n"), t("2025", "Tek\n")],
        ipucu: "if (sayi % 2 == 0) { cout << \"Çift\" << endl; } else { cout << \"Tek\" << endl; }",
        sonuc: { baslik: "Program karar verdi!", metin: "% ile kalanı buldun, if ile iki yoldan birini seçtin. Robotlar da sensörüne bakıp böyle karar verir." }
      },
      {
        kimlik: "engel", ad: "Engel uyarısı", ogretir: "if … else if … else ile üç durum",
        anlatim: [
          "İkiden fazla durum varsa `else if` eklenir. Koşullara yukarıdan aşağı bakılır; ilk doğru olanın bloğu çalışır, ötekilere bakılmaz.",
          "Bu yüzden sıra önemlidir: en dar koşulu en üste yaz. `uzaklik < 10` sorusu `uzaklik < 30` sorusundan önce gelmeli.",
          "Robotların ultrasonik sensörleri öndeki engelin uzaklığını cm olarak verir; program bu sayıya göre ne yapacağını seçer."
        ],
        ornek: `${BASLIK}int main() {\n  int pil;\n  cin >> pil;\n  if (pil > 70) {\n    cout << "Pil dolu" << endl;\n  } else if (pil > 20) {\n    cout << "Pil orta" << endl;\n  } else {\n    cout << "Şarj et" << endl;\n  }\n  return 0;\n}\n`,
        ornekGirdi: "45",
        gorev: "Ultrasonik sensörün ölçtüğü uzaklık cm olarak giriliyor. 10 cm'den yakınsa DUR, 30 cm'den yakınsa YAVAŞLA, değilse İLERİ yaz.",
        baslangic: iskelet("  int uzaklik;\n  cin >> uzaklik;\n  // kodunu buraya yaz\n"),
        testler: [t("5", "DUR\n"), t("25", "YAVAŞLA\n"), t("80", "İLERİ\n"), t("10", "YAVAŞLA\n"), t("30", "İLERİ\n")],
        ipucu: "if (uzaklik < 10) … else if (uzaklik < 30) … else … Tam 10 cm'de YAVAŞLA, tam 30 cm'de İLERİ yazmalı.",
        sonuc: { baslik: "Robot engeli tanıyor!", metin: "Üç durumu sırayla sordun; ilk tutan koşul çalıştı. Sınırdaki uzaklıklarda da program doğru karar verdi." }
      },
      {
        kimlik: "geri-sayim", ad: "Geri sayım", ogretir: "for döngüsüyle tekrar etmek",
        anlatim: [
          "`for (int i = 1; i <= 5; i++) { ... }` bloğu beş kez çalıştırır. Üç parçası vardır: başlangıç (`int i = 1`), devam koşulu (`i <= 5`) ve her turdan sonraki adım (`i++`, yani i bir artar).",
          "Geriye saymak için i'yi büyükten başlatıp `i--` ile azaltırsın.",
          "Döngüde i'yi kullanarak her turda başka bir şey yazdırabilirsin."
        ],
        ornek: `${BASLIK}int main() {\n  for (int i = 1; i <= 5; i++) {\n    cout << i << " x 3 = " << i * 3 << endl;\n  }\n  return 0;\n}\n`,
        gorev: "Roket kalkışı için geri sayım: bir sayı oku, o sayıdan 1'e kadar her sayıyı ayrı satıra yaz, en sonda Kalkış! yaz.",
        baslangic: iskelet("  int n;\n  cin >> n;\n  // kodunu buraya yaz\n"),
        testler: [t("3", "3\n2\n1\nKalkış!\n"), t("5", "5\n4\n3\n2\n1\nKalkış!\n"), t("1", "1\nKalkış!\n")],
        ipucu: "for (int i = n; i >= 1; i--) ile n'den 1'e in; döngü bitince Kalkış! yaz.",
        sonuc: { baslik: "Kalkış!", metin: "for döngüsü aynı komutu her turda başka bir sayıyla çalıştırdı. n ne olursa olsun program doğru sayıyor." }
      },
      {
        kimlik: "olcumler", ad: "Sensör ölçümlerini toplamak", ogretir: "while döngüsü ve sayaç",
        anlatim: [
          "`while (kosul) { ... }` koşul doğru olduğu sürece bloğu tekrar eder. Kaç tur döneceği baştan belli olmadığında while kullanılır.",
          "Bir toplam ve bir sayaç tutmak için döngüden önce ikisini de 0 yaparsın; her turda toplama ekler, sayacı bir artırırsın.",
          "Koşulun bir gün yanlış olması gerekir; yoksa döngü hiç bitmez."
        ],
        ornek: `${BASLIK}int main() {\n  int para = 0;\n  int hafta = 0;\n  while (para < 100) {\n    para = para + 15;\n    hafta++;\n  }\n  cout << hafta << " haftada " << para << " TL birikti." << endl;\n  return 0;\n}\n`,
        gorev: "Robot ölçümlerini gönderiyor; 0 gelince ölçüm bitiyor. 0 gelene kadar sayıları oku. Ölçümlerin toplamını ve kaç ölçüm geldiğini yaz (0 sayılmaz).",
        baslangic: iskelet("  int olcum;\n  int toplam = 0;\n  int adet = 0;\n  cin >> olcum;\n  // kodunu buraya yaz\n"),
        testler: [t("12 7 30 0", "Toplam: 49\nAdet: 3\n"), t("5 0", "Toplam: 5\nAdet: 1\n"), t("0", "Toplam: 0\nAdet: 0\n"), t("100 200 300 400 500 0", "Toplam: 1500\nAdet: 5\n")],
        ipucu: "while (olcum != 0) { toplam = toplam + olcum; adet++; cin >> olcum; } Döngüden sonra iki satırı yaz.",
        sonuc: { baslik: "Ölçümler toplandı!", metin: "Kaç ölçüm geleceğini bilmeden while ile 0 gelene kadar okudun. Hiç ölçüm gelmese bile program doğru sonuç verdi." }
      }
    ]
  },
  {
    kimlik: "fonksiyon-dizi", ad: "Fonksiyon ve dizi", aciklama: "Kendi fonksiyonunu yazmak, dizide çok sayı saklamak ve küçük bir robot projesi.", seviyeler: ["ortaokul", "lise"],
    dersler: [
      {
        kimlik: "fonksiyon", ad: "Kendi fonksiyonun", ogretir: "Parametre alan ve değer döndüren fonksiyon",
        anlatim: [
          "Fonksiyon, bir işe ad verip istediğin yerde çağırmanı sağlar: `int kare(int x) { return x * x; }` Başındaki `int` fonksiyonun döndürdüğü değerin türüdür; parantez içindekiler parametrelerdir.",
          "`return` fonksiyonu bitirir ve değeri çağıran yere gönderir: `cout << kare(4);` 16 yazar.",
          "Fonksiyonu main'den önce yazarsın ki main onu tanısın."
        ],
        ornek: `${BASLIK}int kare(int x) {\n  return x * x;\n}\n\nint main() {\n  for (int i = 1; i <= 4; i++) {\n    cout << i << " sayısının karesi " << kare(i) << endl;\n  }\n  return 0;\n}\n`,
        gorev: "Üç robot yarıştı; puanları giriliyor. Üç sayının en büyüğünü döndüren int enBuyuk(int a, int b, int c) fonksiyonunu yaz ve main'de onu kullanarak kazananın puanını yaz.",
        baslangic: `${BASLIK}int enBuyuk(int a, int b, int c) {\n  // en büyük sayıyı döndür\n  return a;\n}\n\nint main() {\n  int a, b, c;\n  cin >> a >> b >> c;\n  cout << "Kazanan puan: " << enBuyuk(a, b, c) << endl;\n  return 0;\n}\n`,
        testler: [t("7 12 9", "Kazanan puan: 12\n"), t("15 3 8", "Kazanan puan: 15\n"), t("4 6 21", "Kazanan puan: 21\n"), t("5 5 5", "Kazanan puan: 5\n")],
        ipucu: "int enIyi = a; ile başla. if (b > enIyi) enIyi = b; if (c > enIyi) enIyi = c; sonra return enIyi;",
        sonuc: { baslik: "Fonksiyonun çalışıyor!", metin: "En büyüğü bulma işine bir ad verdin. Artık programın her yerinde enBuyuk(...) yazman yeter." }
      },
      {
        kimlik: "dizi", ad: "Diziler", ogretir: "Dizide çok sayı saklamak ve gezmek",
        anlatim: [
          "Dizi, aynı türden birçok değeri tek adla saklar: `int olcum[5];` beş tam sayılık bir dizi. Elemanlara sırayla `olcum[0]`, `olcum[1]` … `olcum[4]` diye ulaşılır; sayma 0'dan başlar.",
          "Diziyi bir for döngüsüyle gezersin: `for (int i = 0; i < 5; i++) cin >> olcum[i];`",
          "En büyüğü bulmak için ilk elemanı en büyük say, sonra kalanlara tek tek bakıp daha büyüğünü görünce değiştir."
        ],
        ornek: `${BASLIK}int main() {\n  int puan[4] = {70, 85, 60, 95};\n  int toplam = 0;\n  for (int i = 0; i < 4; i++) {\n    toplam = toplam + puan[i];\n  }\n  cout << "Ortalama: " << toplam / 4.0 << endl;\n  return 0;\n}\n`,
        gorev: "Robotun ön sensörü 5 ölçüm yaptı. Ölçümleri bir diziye oku. En büyük ölçümü ve kaçıncı ölçüm olduğunu (1'den sayarak) yaz. En büyük birden çok kez geldiyse ilkinin sırasını yaz.",
        baslangic: iskelet("  int olcum[5];\n  // ölçümleri oku, en büyüğü ve sırasını bul\n"),
        testler: [t("40 75 62 18 51", "En büyük: 75\nSıra: 2\n"), t("90 10 20 30 40", "En büyük: 90\nSıra: 1\n"), t("3 8 1 8 5", "En büyük: 8\nSıra: 2\n"), t("1 2 3 4 5", "En büyük: 5\nSıra: 5\n")],
        ipucu: "int enIyi = olcum[0]; int yer = 0; sonra i = 1'den 4'e: if (olcum[i] > enIyi) { enIyi = olcum[i]; yer = i; } Sıra yazarken yer + 1 yaz.",
        sonuc: { baslik: "Dizi elinde!", metin: "Beş ölçümü tek bir dizide sakladın ve döngüyle gezdin. Yüz ölçüm olsa da aynı program işe yarar." }
      },
      {
        kimlik: "kalibrasyon", ad: "Proje: çizgi sensörü", ogretir: "Ortalama, eşik ve karar: hepsi bir arada",
        anlatim: [
          "Çizgi izleyen robotun sensörü siyah zeminde küçük, beyaz zeminde büyük sayı okur. Robotu yeni bir pistte çalıştırmadan önce sensörü ayarlarız: birkaç okuma alıp ortalamasını eşik yaparız.",
          "Ortalamayı ondalıklı bulmak için toplamı `double` bir değişkende tutar ya da `toplam / (double) n` yazarsın.",
          "`cout << fixed << setprecision(1) << x;` sayıyı virgülden sonra tek basamakla yazar. Bunun için `#include <iomanip>` eklenir."
        ],
        ornek: `#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n  double a = 10, b = 3;\n  cout << a / b << endl;\n  cout << fixed << setprecision(2) << a / b << endl;\n  return 0;\n}\n`,
        gorev: "Önce okuma sayısı n (en çok 20), sonra n sensör okuması giriliyor. Eşiği (okumaların ortalaması) bir basamakla yaz. Sonra her okuma için eşikten küçükse S (siyah), değilse B (beyaz) yaz; harfler aynı satırda, aralarında boşlukla.",
        baslangic: `#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  int okuma[20];\n  // okumaları oku, eşiği bul, her okuma için S ya da B yaz\n  return 0;\n}\n`,
        testler: [
          t("4\n200 800 300 900", "Eşik: 550.0\nS B S B\n"),
          t("5\n120 130 870 860 125", "Eşik: 421.0\nS S B B S\n"),
          t("3\n500 500 500", "Eşik: 500.0\nB B B\n"),
          t("6\n90 950 910 85 930 100", "Eşik: 510.8\nS B B S B S\n")
        ],
        ipucu: "Okurken toplamı da tut. double esik = toplam / (double) n; Önce Eşik satırını yaz ve endl ile bitir; sonra for ile her okumaya bak: okuma[i] < esik ise S, değilse B, ardından bir boşluk.",
        sonuc: { baslik: "Sensör ayarlandı!", metin: "Okumaların ortalamasını eşik yaptın ve her okumayı siyah ya da beyaz diye sınıflandırdın. Gerçek çizgi izleyen robotlar pist değişince sensörlerini böyle ayarlar." }
      }
    ]
  },
  {
    kimlik: "algoritmalar", ad: "Algoritmalar", aciklama: "Sıralamak, hızlı aramak ve kendini çağıran fonksiyonlar: bir problemi adım adım çözmek.", seviyeler: ["lise"],
    dersler: [
      {
        kimlik: "siralama", ad: "Kabarcık sıralaması", ogretir: "İç içe döngü ve iki değeri takas etmek",
        anlatim: [
          "Sıralama algoritması karışık sayıları küçükten büyüğe dizer. Kabarcık sıralamasında yan yana iki sayıya bakılır; soldaki büyükse ikisinin yeri değiştirilir (takas). Dizi baştan sona bir kez geçilince en büyük sayı en sona \"kabarcık gibi\" çıkar.",
          "Takas için üçüncü bir değişken gerekir: `int gecici = a[i]; a[i] = a[i + 1]; a[i + 1] = gecici;` Önce birini kenara koymazsan değerlerden biri kaybolur.",
          "n sayı için en çok n − 1 tur yeterlidir. Her turda sondaki sayı zaten yerine oturduğundan iç döngü bir adım kısalabilir: `i < n - 1 - tur`."
        ],
        ornek: `${BASLIK}int main() {\n  int a = 7, b = 3;\n  cout << "Önce: " << a << " " << b << endl;\n  int gecici = a;\n  a = b;\n  b = gecici;\n  cout << "Sonra: " << a << " " << b << endl;\n  return 0;\n}\n`,
        gorev: "Önce sayı adedi n (en çok 20), sonra n sayı giriliyor. Sayıları kabarcık sıralamasıyla küçükten büyüğe sırala. İlk satıra \"Sıralı:\" ve ardından sayıları (her birinin önünde bir boşluk), ikinci satıra yaptığın takas sayısını yaz.",
        baslangic: iskelet("  int n;\n  cin >> n;\n  int a[20];\n  for (int i = 0; i < n; i++) cin >> a[i];\n  int takas = 0;\n  // diziyi sırala ve takasları say\n"),
        testler: [t("5\n8 3 5 1 9", "Sıralı: 1 3 5 8 9\nTakas: 5\n"), t("4\n1 2 3 4", "Sıralı: 1 2 3 4\nTakas: 0\n"), t("6\n6 5 4 3 2 1", "Sıralı: 1 2 3 4 5 6\nTakas: 15\n"), t("5\n4 2 4 1 2", "Sıralı: 1 2 2 4 4\nTakas: 6\n")],
        ipucu: "Dış döngü: for (int tur = 0; tur < n - 1; tur++). İç döngü: for (int i = 0; i < n - 1 - tur; i++) { if (a[i] > a[i + 1]) { takas et; takas++; } } Eşit sayıları takas etme.",
        sonuc: { baslik: "Sayılar sıraya girdi!", metin: "Kabarcık sıralamasını yazdın. Takas sayısı sana algoritmanın ne kadar çalıştığını gösteriyor: ters sıralı 6 sayı için 15 takas gerekti." }
      },
      {
        kimlik: "ikili-arama", ad: "İkili arama", ogretir: "Sıralı dizide yarıya bölerek aramak",
        anlatim: [
          "Sıralı bir dizide aradığını baştan sona tek tek bakmadan bulabilirsin: ortadaki elemana bak; aradığın daha büyükse sağ yarıda, daha küçükse sol yarıda ara. Her bakışta arama alanı yarıya iner.",
          "Alanı iki sınırla tutarsın: `sol` ve `sag`. Ortası `orta = (sol + sag) / 2;` Aradığın büyükse `sol = orta + 1;` küçükse `sag = orta - 1;` `sol > sag` olunca aranan dizide yoktur.",
          "Bin elemanlı sıralı bir dizide ikili arama en çok 10 bakışta sonuca varır; tek tek bakmak bin bakış sürebilir."
        ],
        ornek: `${BASLIK}int main() {\n  int sol = 0, sag = 15;\n  int adim = 0;\n  while (sol < sag) {\n    int orta = (sol + sag) / 2;\n    sag = orta;\n    adim++;\n    cout << adim << ". bakış: " << sag - sol + 1 << " eleman kaldı" << endl;\n  }\n  return 0;\n}\n`,
        gorev: "Önce n (en çok 50), sonra küçükten büyüğe sıralı n sayı, en son aranan sayı giriliyor. İkili aramayla ara: orta = (sol + sag) / 2 al, her ortaya bakışı say. Bulursan \"Bulundu: k. sırada\" (1'den sayarak), bulamazsan \"Bulunamadı\" yaz. İkinci satıra \"Bakılan: \" ve bakış sayısını yaz.",
        baslangic: iskelet("  int n;\n  cin >> n;\n  int a[50];\n  for (int i = 0; i < n; i++) cin >> a[i];\n  int aranan;\n  cin >> aranan;\n  // ikili aramayla ara ve bakışları say\n"),
        testler: [
          t("7\n3 8 15 21 34 50 72\n34", "Bulundu: 5. sırada\nBakılan: 3\n"),
          t("7\n3 8 15 21 34 50 72\n3", "Bulundu: 1. sırada\nBakılan: 3\n"),
          t("7\n3 8 15 21 34 50 72\n40", "Bulunamadı\nBakılan: 3\n"),
          t("10\n2 4 6 8 10 12 14 16 18 20\n20", "Bulundu: 10. sırada\nBakılan: 4\n"),
          t("1\n5\n5", "Bulundu: 1. sırada\nBakılan: 1\n")
        ],
        ipucu: "int sol = 0, sag = n - 1, bakilan = 0, yer = -1; while (sol <= sag) { int orta = (sol + sag) / 2; bakilan++; if (a[orta] == aranan) { yer = orta; break; } else if (a[orta] < aranan) sol = orta + 1; else sag = orta - 1; }",
        sonuc: { baslik: "Yarıya böl, hızlı bul!", metin: "İkili arama sıralı veride aramanın en hızlı yollarından biri. Robotun kalibrasyon tablosunda değer ararken de aynı fikir kullanılır." }
      },
      {
        kimlik: "ozyineleme", ad: "Özyineleme: robot merdiveni", ogretir: "Kendini çağıran fonksiyon ve durma koşulu",
        anlatim: [
          "Özyinelemeli fonksiyon, problemi kendisinin daha küçük bir hâliyle çözer. Örneğin `fakt(n) = n * fakt(n - 1)`.",
          "Her özyinelemenin bir durma koşulu olmalı: `if (n <= 1) return 1;` Durma koşulu yoksa fonksiyon kendini sonsuza kadar çağırır ve program çöker.",
          "Düşünme yolu: \"Son adımı ben atarsam, geriye kalan iş aynı türden ama daha küçük bir iş olur.\""
        ],
        ornek: `${BASLIK}int fakt(int n) {\n  if (n <= 1) return 1;\n  return n * fakt(n - 1);\n}\n\nint main() {\n  for (int i = 1; i <= 6; i++) {\n    cout << i << "! = " << fakt(i) << endl;\n  }\n  return 0;\n}\n`,
        gorev: "Robot bir merdiveni her adımda 1 ya da 2 basamak çıkarak tırmanıyor. n basamaklı merdiveni (n en çok 20) kaç farklı yolla çıkabilir? int yollar(int n) fonksiyonunu özyinelemeyle yaz: 1 basamak için 1, 2 basamak için 2 yol vardır; daha fazlası için son adım ya 1 ya 2 basamaktır. Çıktı: \"n basamak için X yol var\".",
        baslangic: `${BASLIK}int yollar(int n) {\n  // durma koşulları ve özyineleme\n  return 0;\n}\n\nint main() {\n  int n;\n  cin >> n;\n  cout << n << " basamak için " << yollar(n) << " yol var" << endl;\n  return 0;\n}\n`,
        testler: [t("4", "4 basamak için 5 yol var\n"), t("1", "1 basamak için 1 yol var\n"), t("2", "2 basamak için 2 yol var\n"), t("10", "10 basamak için 89 yol var\n"), t("20", "20 basamak için 10946 yol var\n")],
        ipucu: "if (n == 1) return 1; if (n == 2) return 2; return yollar(n - 1) + yollar(n - 2); Son adım 1 basamaksa geriye n − 1, 2 basamaksa n − 2 basamak kalır.",
        sonuc: { baslik: "Fonksiyon kendini çağırdı!", metin: "Bu sayılar Fibonacci dizisi. Özyineleme kısa ve okunaklı; ama aynı alt problemi tekrar tekrar çözdüğü için büyük n'de yavaşlar. Bunu hızlandırmak bir sonraki adım: sonuçları bir dizide saklamak." }
      }
    ]
  },
  {
    kimlik: "gomulu", ad: "Gömülü sistemler", aciklama: "Bitlerle sensör okumak, durum makinesiyle robotu yönetmek ve gürültülü ölçümü süzmek.", seviyeler: ["lise"],
    dersler: [
      {
        kimlik: "bitler", ad: "Bitlerle sensör okumak", ogretir: ">> ve & ile tek tek bitlere bakmak",
        anlatim: [
          "Mikrodenetleyiciler çoğu zaman sekiz sensörün durumunu tek bir bayt (0–255) olarak verir. Her bit bir sensördür: 1 basılı, 0 serbest. En sağdaki bit 0. bit, en soldaki 7. bittir.",
          "`(x >> i) & 1` x'in i. bitini verir: `>>` sayıyı i basamak sağa kaydırır, `& 1` yalnız en sağdaki biti bırakır.",
          "Tek bir biti sınamak için maske kullanılır: `if (x & 1)` 0. bit 1 ise doğrudur. `x & 4` 2. biti, `x & 128` 7. biti sınar."
        ],
        ornek: `${BASLIK}int main() {\n  int x = 13;\n  for (int i = 3; i >= 0; i--) {\n    cout << ((x >> i) & 1);\n  }\n  cout << endl;\n  cout << "x & 4 = " << (x & 4) << endl;\n  return 0;\n}\n`,
        gorev: "Robotun sekiz tamponunun durumu 0–255 arası bir sayı olarak giriliyor. Bitleri 7. bitten 0. bite doğru \"Bitler: \" satırına yaz. İkinci satıra kaç tamponun basılı olduğunu (\"Basılı tampon: \"), üçüncü satıra 0. bite bakarak \"Sol tampon: basılı\" ya da \"Sol tampon: serbest\" yaz.",
        baslangic: iskelet("  int x;\n  cin >> x;\n  // bitleri yaz, basılıları say, 0. bite bak\n"),
        testler: [t("45", "Bitler: 00101101\nBasılı tampon: 4\nSol tampon: basılı\n"), t("0", "Bitler: 00000000\nBasılı tampon: 0\nSol tampon: serbest\n"), t("255", "Bitler: 11111111\nBasılı tampon: 8\nSol tampon: basılı\n"), t("128", "Bitler: 10000000\nBasılı tampon: 1\nSol tampon: serbest\n"), t("6", "Bitler: 00000110\nBasılı tampon: 2\nSol tampon: serbest\n")],
        ipucu: "for (int i = 7; i >= 0; i--) { int bit = (x >> i) & 1; cout << bit; acik += bit; } Sonra endl. Sol tampon için if (x & 1).",
        sonuc: { baslik: "Bitleri okudun!", metin: "Gerçek robotlarda sensör ve motor kayıtları böyle bit bit okunur ve yazılır. Bir baytta sekiz bilgi taşımak belleği ve zamanı korur." }
      },
      {
        kimlik: "durum-makinesi", ad: "Durum makinesi", ogretir: "switch ile durumlar ve geçişler",
        anlatim: [
          "Robot her an bir durumdadır: beklemede, ileri gidiyor ya da dönüyor. Bir olay gelince (engel, düğme) başka bir duruma geçer. Bu düzene durum makinesi denir; Arduino programlarının çoğu böyle yazılır.",
          "Durumlara ad vermek için sabitler kullanılır: `const int BEKLE = 0;` Sonra `switch (durum)` ile her durumda hangi olayın neye yol açtığı yazılır.",
          "`switch` içindeki her `case` bir `break;` ile biter; yoksa program bir sonraki case'e de geçer."
        ],
        ornek: `${BASLIK}int main() {\n  int isik = 0;\n  for (int adim = 0; adim < 4; adim++) {\n    switch (isik) {\n      case 0: cout << "Kırmızı" << endl; isik = 1; break;\n      case 1: cout << "Yeşil" << endl; isik = 2; break;\n      case 2: cout << "Sarı" << endl; isik = 0; break;\n    }\n  }\n  return 0;\n}\n`,
        gorev: "Robot BEKLE durumunda başlar. Olaylar sayı olarak geliyor, 0 gelince program biter: 1 başlat, 2 engel, 3 yol açık, 4 dur. Geçişler: BEKLE'de 1 gelirse İLERİ. İLERİ'de 2 gelirse DÖN, 4 gelirse BEKLE. DÖN'de 3 gelirse İLERİ, 4 gelirse BEKLE. Başka olaylar durumu değiştirmez. Her olaydan sonra yeni durumu (BEKLE, İLERİ ya da DÖN) ayrı satıra yaz.",
        baslangic: `${BASLIK}const int BEKLE = 0;\nconst int ILERI = 1;\nconst int DON = 2;\n\nint main() {\n  int durum = BEKLE;\n  int olay;\n  cin >> olay;\n  while (olay != 0) {\n    // switch (durum) ile geçişleri yaz\n    cin >> olay;\n  }\n  return 0;\n}\n`,
        testler: [t("1 2 3 4 0", "İLERİ\nDÖN\nİLERİ\nBEKLE\n"), t("2 3 1 1 2 2 4 0", "BEKLE\nBEKLE\nİLERİ\nİLERİ\nDÖN\nDÖN\nBEKLE\n"), t("1 4 1 2 4 1 0", "İLERİ\nBEKLE\nİLERİ\nDÖN\nBEKLE\nİLERİ\n")],
        ipucu: "switch (durum) { case BEKLE: if (olay == 1) durum = ILERI; break; case ILERI: ... break; case DON: ... break; } Sonra durumun adını yaz: if (durum == BEKLE) cout << \"BEKLE\" ... ",
        sonuc: { baslik: "Robot kendi kararlarını veriyor!", metin: "Durum makinesi büyük robot programlarını düzenli tutar: yeni bir davranış eklemek için yalnız yeni bir durum ve birkaç geçiş yazarsın." }
      },
      {
        kimlik: "suzgec", ad: "Proje: gürültü süzgeci", ogretir: "Hareketli ortalamayla ölçümü yumuşatmak",
        anlatim: [
          "Sensörler gürültülüdür: mesafe sensörü bazen bir anlığına çok yanlış bir değer verir. Robot bu tek değere göre davranırsa sarsılır.",
          "Hareketli ortalama son birkaç ölçümün ortalamasını alır. Üçlü pencerede her yeni ölçümde son üç ölçüm toplanıp üçe bölünür: `(a[i - 2] + a[i - 1] + a[i]) / 3.0`",
          "İlk iki ölçümde henüz üç ölçüm olmadığından süzülmüş değer üçüncü ölçümden başlar. `/ 3.0` yazmak bölmeyi ondalıklı yapar."
        ],
        ornek: `#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n  int a[4] = {10, 40, 10, 10};\n  cout << fixed << setprecision(1);\n  for (int i = 2; i < 4; i++) {\n    cout << (a[i - 2] + a[i - 1] + a[i]) / 3.0 << endl;\n  }\n  return 0;\n}\n`,
        gorev: "Önce ölçüm sayısı n (3 ile 50 arası), sonra n mesafe ölçümü giriliyor. Üçlü hareketli ortalamaları bir basamakla \"Süzülmüş:\" satırına yaz (her değerin önünde bir boşluk). İkinci satıra süzülmüş değerlerin en büyüğünü \"En yüksek: \" ile yaz.",
        baslangic: `#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n  int n;\n  cin >> n;\n  int okuma[50];\n  for (int i = 0; i < n; i++) cin >> okuma[i];\n  cout << fixed << setprecision(1);\n  // üçlü hareketli ortalamaları ve en yükseğini yaz\n  return 0;\n}\n`,
        testler: [
          t("6\n10 20 30 40 50 60", "Süzülmüş: 20.0 30.0 40.0 50.0\nEn yüksek: 50.0\n"),
          t("5\n100 102 250 101 99", "Süzülmüş: 150.7 151.0 150.0\nEn yüksek: 151.0\n"),
          t("3\n7 8 9", "Süzülmüş: 8.0\nEn yüksek: 8.0\n"),
          t("7\n50 52 49 51 300 50 48", "Süzülmüş: 50.3 50.7 133.3 133.7 132.7\nEn yüksek: 133.7\n")
        ],
        ipucu: "for (int i = 2; i < n; i++) { double ort = (okuma[i - 2] + okuma[i - 1] + okuma[i]) / 3.0; cout << \" \" << ort; if (i == 2 || ort > enYuksek) enYuksek = ort; }",
        sonuc: { baslik: "Gürültü süzüldü!", metin: "Tek bir 300'lük yanlış ölçüm süzgeçten sonra çok daha az etkili oldu. Gerçek robotlarda sensör verisi neredeyse her zaman böyle bir süzgeçten geçer." }
      }
    ]
  }
];

export const CPP_DERSLERI: CppDersi[] = CPP_MODULLERI.flatMap((m) => m.dersler);
export const cppDersi = (kimlik: string) => CPP_DERSLERI.find((x) => x.kimlik === kimlik);
/** sıradaki ders (yoksa null) */
export const cppSonraki = (kimlik: string) => { const i = CPP_DERSLERI.findIndex((x) => x.kimlik === kimlik); return i >= 0 ? CPP_DERSLERI[i + 1] ?? null : null; };

/** Portalın atölye sayfası için: dersler oyunun C++ sayfasında açılır */
export const CPP: Atolye = {
  kimlik: "cpp",
  ad: "C++",
  aciklama: "Robotların ve Arduino'nun dili: ekrana yazmaktan döngülere, fonksiyonlardan dizilere; lisede algoritmalar ve gömülü sistemler. Tarayıcıda yazıp hemen çalıştır.",
  moduller: CPP_MODULLERI.map((m) => ({
    kimlik: m.kimlik, ad: m.ad, aciklama: m.aciklama, seviyeler: m.seviyeler,
    dersler: m.dersler.map((x) => ({ kimlik: x.kimlik, ad: x.ad, ogretir: x.ogretir, tur: "gorev" as const, adres: `oyun/cpp.html#${x.kimlik}`, enCokYildiz: 3, anahtar: x.kimlik }))
  }))
};

/** Atölyenin cihazda ve bulutta saklanan kaydı: ders yıldızları ve her dersteki son program (kaynak kodu) */
export type CppKaydi = ArduinoKaydi;
/** İki cihazın kaydını birleştirir: her derste yüksek yıldız kalır; program bu cihazda varsa o, yoksa öbürü */
export const cppBirlestir: (yerel: CppKaydi, uzak: Partial<CppKaydi> | null | undefined) => CppKaydi = arduinoBirlestir;

const yildizDegeri = (g: unknown) => { const y = Number((g as { yildiz?: unknown } | null)?.yildiz); return Number.isFinite(y) ? Math.max(0, Math.min(3, Math.floor(y))) : 0; };

/** Atölyenin kaydı → ortak ilerleme kaydı (portalın atölye sayfası için) */
export function cppKaydiOku(ham: string | null | undefined): IlerlemeKaydi {
  const bos: IlerlemeKaydi = { gorevler: {}, bayrak: {}, lig: null };
  if (!ham) return bos;
  try {
    const v = JSON.parse(ham);
    const gorevler: IlerlemeKaydi["gorevler"] = {};
    if (v?.gorevler && typeof v.gorevler === "object") for (const [k, g] of Object.entries(v.gorevler)) gorevler[k] = { yildiz: yildizDegeri(g) };
    return { gorevler, bayrak: {}, lig: null };
  } catch { return bos; }
}

export interface CppOgrenciSatiri {
  /** modül kimliği → bitirilen ders sayısı */
  moduller: Record<string, number>;
  biten: number;
  yildiz: number;
  /** sıradaki ders (hepsi bittiyse null) */
  siradaki: CppDersi | null;
}
/** Sınıf raporu için bir öğrencinin C++ Atölyesi özeti (rapordaki ham kayıttan) */
export function cppOgrenciOzeti(kayit: unknown): CppOgrenciSatiri {
  const g = (kayit as { gorevler?: Record<string, unknown> } | null)?.gorevler ?? {};
  const yildiz = (k: string) => yildizDegeri(g[k]);
  const moduller: Record<string, number> = {};
  for (const m of CPP_MODULLERI) moduller[m.kimlik] = m.dersler.filter((d) => yildiz(d.kimlik) > 0).length;
  return {
    moduller,
    biten: CPP_DERSLERI.filter((d) => yildiz(d.kimlik) > 0).length,
    yildiz: CPP_DERSLERI.reduce((t, d) => t + yildiz(d.kimlik), 0),
    siradaki: CPP_DERSLERI.find((d) => yildiz(d.kimlik) === 0) ?? null
  };
}
