/* Etkinlik atölyeleri: Bilgisayarla Tanışma (okul öncesi ve ilkokul) ve İlk Robotum (okul öncesi).
   Dersler oyunun etkinlik sayfasında (oyun/etkinlik.html#<kimlik>) açılır: fareyle tıklama, sürükleme, klavye, dosyalar,
   internette güvenlik ve robotun parçaları, yönleri, sensörleri. Her ders üç yıldızlı bir görevdir; yıldız hatalara göre verilir.
   Saf veri ve fonksiyonlar (DOM ve depolama yok). */
import type { Atolye, IlerlemeKaydi, Seviye } from "./model";

export const ETKINLIK_KAYIT_ANAHTARI = "sra-etkinlik-v1";

/* ---------- etkinlik türleri ---------- */
/** Tıklama: ekrandaki nesnelerin hepsine birer kez tıklanır */
export interface TiklaVerisi { tur: "tikla"; nesne: string; nesneAdi: string; adet: number }
/** Çift tıklama: her kutu hızlıca iki kez tıklanınca açılır */
export interface CiftTiklaVerisi { tur: "cift-tikla"; nesne: string; acilinca: string; nesneAdi: string; adet: number }
/** Ayırma: kartlar sürüklenip (ya da önce kart, sonra kutu seçilip) doğru kutuya bırakılır */
export interface AyirVerisi { tur: "ayir"; kutular: { kimlik: string; ad: string; simge: string }[]; kartlar: { ad: string; simge: string; kutu: string; neden?: string }[] }
/** Yol: fare imleci başlangıçtan bitişe yolun dışına çıkmadan götürülür */
export interface YolVerisi { tur: "yol"; genislik: number; yukseklik: number; hucreler: [number, number][]; basSimge: string; sonSimge: string }
/** Harf: ekranda gösterilen tuşa basılır (ekrandaki klavyeyle de olur) */
export interface HarfVerisi { tur: "harf"; harfler: string[] }
/** Kelime: gösterilen kelime aynen yazılır */
export interface KelimeVerisi { tur: "kelime"; kelimeler: { yazi: string; simge: string }[] }
/** Düzeltme: yazıdaki hata klavyeyle düzeltilir */
export interface DuzeltVerisi { tur: "duzelt"; cumleler: { baslangic: string; hedef: string; yonerge: string }[] }
/** Çöp kutusu: bir dosya silinir, yanlışlıkla silinen dosya geri yüklenir */
export interface CopVerisi { tur: "cop"; dosyalar: { ad: string; simge: string }[]; silinecek: string; copteki: { ad: string; simge: string }; geriYuklenecek: string }
/** Seçme: her soruda doğru seçenek seçilir; seçince kısa açıklama görünür */
export interface SecVerisi { tur: "sec"; sorular: { soru: string; mesaj?: string; secenekler: { yazi: string; simge?: string }[]; dogru: number; aciklama: string }[] }
/** Bulma: resimde söylenen parçaya dokunulur */
export interface BulVerisi { tur: "bul"; resim: "robot"; sorular: { parca: string; soru: string; aciklama: string }[] }
/** Yön: oklarla robotun programı yazılır, robot hedefe gider */
export interface YonVerisi { tur: "yon"; bolumler: { genislik: number; yukseklik: number; robot: [number, number]; hedef: [number, number]; engeller: [number, number][]; enCokAdim: number }[] }

export type EtkinlikVerisi = TiklaVerisi | CiftTiklaVerisi | AyirVerisi | YolVerisi | HarfVerisi | KelimeVerisi | DuzeltVerisi | CopVerisi | SecVerisi | BulVerisi | YonVerisi;
export type EtkinlikTuru = EtkinlikVerisi["tur"];

export interface EtkinlikDersi {
  kimlik: string;
  ad: string;
  /** dersin öğrettiği (kısa) */
  ogretir: string;
  /** yönerge: ekranda yazılı, istenince sesli okunur */
  yonerge: string;
  veri: EtkinlikVerisi;
  /** bitince gösterilen kısa not */
  sonuc: string;
}
export interface EtkinlikModulu { kimlik: string; ad: string; aciklama: string; seviyeler: Seviye[]; dersler: EtkinlikDersi[] }
export interface EtkinlikAtolyesi { kimlik: "bilgisayar" | "ilk-robot"; ad: string; aciklama: string; moduller: EtkinlikModulu[] }

/* ---------- Bilgisayarla Tanışma ---------- */
const FARE: EtkinlikModulu = {
  kimlik: "fare", ad: "Fareyle tanış", aciklama: "Tıkla, iki kez tıkla, sürükle ve yolu izle.", seviyeler: ["okul-oncesi", "ilkokul"],
  dersler: [
    { kimlik: "balonlar", ad: "Balonları patlat", ogretir: "Tıklamak", yonerge: "Farenin okunu bir balonun üstüne getir ve bir kez tıkla. Bütün balonları patlat!",
      veri: { tur: "tikla", nesne: "🎈", nesneAdi: "balon", adet: 8 }, sonuc: "Tıklamak, bilgisayara 'bunu seçtim' demektir." },
    { kimlik: "hediyeler", ad: "Hediye kutuları", ogretir: "Çift tıklamak", yonerge: "Kutuları açmak için kutunun üstünde iki kez, hızlıca tıkla: tık tık!",
      veri: { tur: "cift-tikla", nesne: "🎁", acilinca: "⭐", nesneAdi: "kutu", adet: 5 }, sonuc: "Çift tıklama klasörleri ve programları açar." },
    { kimlik: "meyveler", ad: "Meyve sepeti", ogretir: "Sürükleyip bırakmak", yonerge: "Bir meyvenin üstüne bas, basılı tutarak doğru sepete götür ve bırak.",
      veri: { tur: "ayir", kutular: [{ kimlik: "kirmizi", ad: "Kırmızı sepet", simge: "🧺" }, { kimlik: "sari", ad: "Sarı sepet", simge: "🧺" }],
        kartlar: [
          { ad: "Elma", simge: "🍎", kutu: "kirmizi" }, { ad: "Muz", simge: "🍌", kutu: "sari" }, { ad: "Çilek", simge: "🍓", kutu: "kirmizi" },
          { ad: "Limon", simge: "🍋", kutu: "sari" }, { ad: "Kiraz", simge: "🍒", kutu: "kirmizi" }, { ad: "Mısır", simge: "🌽", kutu: "sari" }] },
      sonuc: "Sürükleyip bırakarak dosyaları ve resimleri istediğin yere taşıyabilirsin." },
    { kimlik: "fare-yolu", ad: "Fare yolu", ogretir: "Fareyi dikkatle yönetmek", yonerge: "Robota bas ve basılı tutarak yolu izle. Yoldan çıkmadan pile ulaştır!",
      veri: { tur: "yol", genislik: 7, yukseklik: 5, basSimge: "🤖", sonSimge: "🔋",
        hucreler: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2], [6, 3], [6, 4]] },
      sonuc: "Eline hâkim oldun: fareyi istediğin yere götürebiliyorsun." }
  ]
};
const KLAVYE: EtkinlikModulu = {
  kimlik: "klavye", ad: "Klavye", aciklama: "Harfleri bul, kelime yaz, hataları düzelt.", seviyeler: ["ilkokul"],
  dersler: [
    { kimlik: "harfler", ad: "Harf avı", ogretir: "Tuşların yeri", yonerge: "Ekranda büyük harfle gösterilen tuşa klavyende bas. İşaret parmaklarını F ve J tuşlarındaki çıkıntılara koy.",
      veri: { tur: "harf", harfler: ["f", "j", "d", "k", "s", "l", "a", "ş", "g", "h", "e", "i"] }, sonuc: "F ve J'deki çıkıntılar, parmaklarının evini bulmasına yardım eder." },
    { kimlik: "kelimeler", ad: "Kelime yaz", ogretir: "Türkçe harfler ve büyük harf", yonerge: "Gösterilen kelimeyi aynen yaz. Büyük harf için Shift tuşunu basılı tutarak harfe bas.",
      veri: { tur: "kelime", kelimeler: [{ yazi: "robot", simge: "🤖" }, { yazi: "ağaç", simge: "🌳" }, { yazi: "çiçek", simge: "🌼" }, { yazi: "Sivas", simge: "🏙️" }, { yazi: "şeker", simge: "🍬" }, { yazi: "Güneş", simge: "☀️" }] },
      sonuc: "Ğ, ü, ş, ı, ö, ç Türkçe klavyede kendi tuşlarındadır." },
    { kimlik: "duzelt", ad: "Hataları düzelt", ogretir: "Silme, boşluk ve Enter", yonerge: "Yazıdaki hatayı düzelt ve Enter'a bas. Silmek için Backspace (←) tuşunu kullan.",
      veri: { tur: "duzelt", cumleler: [
        { baslangic: "Robbot hazır", hedef: "Robot hazır", yonerge: "Fazladan yazılmış bir b harfi var. Onu sil." },
        { baslangic: "Sivasgüzel", hedef: "Sivas güzel", yonerge: "İki kelime birleşmiş. Araya boşluk koy." },
        { baslangic: "kenshin kazandı", hedef: "Kenshin kazandı", yonerge: "Robotun adı büyük harfle başlamalı. Baştaki k harfini büyük yap." },
        { baslangic: "Kar yağdı", hedef: "Kar yağıyor", yonerge: "Sondaki 'yağdı' kelimesini silip yerine 'yağıyor' yaz." }] },
      sonuc: "Backspace solundakini, Delete sağındakini siler. Enter bitirdiğini söyler." }
  ]
};
const DOSYA: EtkinlikModulu = {
  kimlik: "dosya", ad: "Dosyalar ve klasörler", aciklama: "Dosyaları düzenle, sileni geri getir.", seviyeler: ["ilkokul"],
  dersler: [
    { kimlik: "klasorler", ad: "Klasörleri düzenle", ogretir: "Dosya türleri ve klasörler", yonerge: "Her dosyayı kendi klasörüne sürükle: resimler Resimler'e, şarkılar Müzik'e, ödevler Ödevler'e.",
      veri: { tur: "ayir", kutular: [{ kimlik: "resim", ad: "Resimler", simge: "📁" }, { kimlik: "muzik", ad: "Müzik", simge: "📁" }, { kimlik: "odev", ad: "Ödevler", simge: "📁" }],
        kartlar: [
          { ad: "kedi.jpg", simge: "🖼️", kutu: "resim", neden: ".jpg bir resim dosyasıdır." },
          { ad: "marş.mp3", simge: "🎵", kutu: "muzik", neden: ".mp3 bir ses dosyasıdır." },
          { ad: "matematik.docx", simge: "📄", kutu: "odev", neden: ".docx bir yazı belgesidir." },
          { ad: "robot.png", simge: "🖼️", kutu: "resim", neden: ".png bir resim dosyasıdır." },
          { ad: "türkü.mp3", simge: "🎵", kutu: "muzik", neden: ".mp3 bir ses dosyasıdır." },
          { ad: "fen-ödevi.pdf", simge: "📄", kutu: "odev", neden: ".pdf bir belgedir." }] },
      sonuc: "Dosya adının sonundaki uzantı (.jpg, .mp3, .docx) dosyanın türünü söyler." },
    { kimlik: "cop-kutusu", ad: "Çöp kutusu", ogretir: "Silmek ve geri yüklemek", yonerge: "Önce eski-çizim.png dosyasını çöp kutusuna at. Sonra çöp kutusunu aç ve yanlışlıkla silinen ödevi geri yükle.",
      veri: { tur: "cop", dosyalar: [{ ad: "eski-çizim.png", simge: "🖼️" }, { ad: "hikâye.docx", simge: "📄" }, { ad: "şarkı.mp3", simge: "🎵" }],
        silinecek: "eski-çizim.png", copteki: { ad: "ödev.docx", simge: "📄" }, geriYuklenecek: "ödev.docx" },
      sonuc: "Silinen dosya önce çöp kutusuna gider; çöp kutusu boşaltılana kadar geri getirilebilir." }
  ]
};
const GUVENLIK: EtkinlikModulu = {
  kimlik: "guvenlik", ad: "İnternette güvenlik", aciklama: "Güçlü şifre, kişisel bilgi ve şüpheli mesajlar.", seviyeler: ["ilkokul"],
  dersler: [
    { kimlik: "sifre", ad: "Güçlü şifre", ogretir: "Tahmin edilemeyen şifre", yonerge: "Her soruda hangi şifrenin daha güçlü olduğunu seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Hangisi daha güçlü bir şifre?", secenekler: [{ yazi: "123456" }, { yazi: "Kar7Kedi!Uçar" }], dogru: 1, aciklama: "Uzun ve harf, rakam, işaret karışık şifreyi tahmin etmek çok zordur." },
        { soru: "Hangisi daha güçlü bir şifre?", secenekler: [{ yazi: "mavi-Bulut-42-Zıpla" }, { yazi: "ahmet2015" }], dogru: 0, aciklama: "Adın ve doğum yılın kolay tahmin edilir; birbiriyle ilgisiz kelimeler daha güvenlidir." },
        { soru: "Hangisi daha güçlü bir şifre?", secenekler: [{ yazi: "sifre" }, { yazi: "Robot#Sivas58Kartal" }], dogru: 1, aciklama: "'sifre' kelimesi en çok denenen şifrelerdendir." },
        { soru: "Şifreni kimlerle paylaşabilirsin?", secenekler: [{ yazi: "En yakın arkadaşımla" }, { yazi: "Yalnızca annem, babam ya da bakan büyüğümle" }, { yazi: "Oyunda tanıştığım biriyle" }], dogru: 1, aciklama: "Şifren yalnızca senin ve aileninindir; arkadaşlarınla bile paylaşma." }] },
      sonuc: "Uzun, karışık ve tahmin edilemeyen şifre seç; kimseyle paylaşma." },
    { kimlik: "kisisel-bilgi", ad: "Paylaşılır mı?", ogretir: "Kişisel bilgiyi korumak", yonerge: "Her kartı sürükle: internette paylaşabileceğin şeyleri yeşil kutuya, paylaşmaman gerekenleri kırmızı kutuya bırak.",
      veri: { tur: "ayir", kutular: [{ kimlik: "evet", ad: "Paylaşabilirim", simge: "✅" }, { kimlik: "hayir", ad: "Paylaşmam", simge: "⛔" }],
        kartlar: [
          { ad: "En sevdiğim renk", simge: "🎨", kutu: "evet", neden: "Sevdiğin renk seni kimseye bulundurmaz." },
          { ad: "Ev adresim", simge: "🏠", kutu: "hayir", neden: "Adresin seni bulmaya yarar; yalnızca güvendiğin büyüklerle paylaşılır." },
          { ad: "Şifrem", simge: "🔑", kutu: "hayir", neden: "Şifre yalnızca sende ve ailende kalır." },
          { ad: "En sevdiğim hayvan", simge: "🐱", kutu: "evet", neden: "Bu seni tanıtmaz, paylaşabilirsin." },
          { ad: "Telefon numaram", simge: "📱", kutu: "hayir", neden: "Numaranı tanımadığın kişiler kullanabilir." },
          { ad: "Okulumun adı ve sınıfım", simge: "🏫", kutu: "hayir", neden: "Okulun nerede olduğunu gösterir." },
          { ad: "Yaptığım robotun resmi", simge: "🤖", kutu: "evet", neden: "Yüzün ve adın görünmüyorsa paylaşabilirsin." }] },
      sonuc: "Adres, telefon, şifre, okul: bunları internette paylaşmadan önce mutlaka bir büyüğüne sor." },
    { kimlik: "supheli-mesaj", ad: "Şüpheli mesaj", ogretir: "Tuzakları fark etmek", yonerge: "Gelen her mesajı oku ve ne yapacağını seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Ne yaparsın?", mesaj: "Tebrikler! 1000 oyun altını kazandın! Almak için şifreni yaz.", secenekler: [{ yazi: "Şifremi yazarım" }, { yazi: "Yazmam, bir büyüğüme gösteririm" }], dogru: 1, aciklama: "Gerçek oyunlar şifreni asla mesajla istemez. Bu bir tuzak." },
        { soru: "Ne yaparsın?", mesaj: "Merhaba, ben de 9 yaşındayım. Adresini söyler misin? Sana hediye göndereceğim.", secenekler: [{ yazi: "Adresimi söylemem ve aileme haber veririm" }, { yazi: "Hediye için adresimi yazarım" }], dogru: 0, aciklama: "İnternette kim olduğunu bilmediğin kişilere adresini verme; aileni hemen haberdar et." },
        { soru: "Ne yaparsın?", mesaj: "Bu bağlantıya tıkla, bedava süper hız kazan: bedava-hiz.xyz", secenekler: [{ yazi: "Hemen tıklarım" }, { yazi: "Tıklamam" }], dogru: 1, aciklama: "Tanımadığın bağlantılar bilgisayarına zarar verebilir." },
        { soru: "Biri seni internette üzecek sözler yazarsa ne yaparsın?", secenekler: [{ yazi: "Ben de kötü sözlerle cevap veririm" }, { yazi: "Cevap vermem, bir büyüğüme söylerim" }], dogru: 1, aciklama: "Cevap vermeden bir büyüğüne göster; birlikte engelleyip bildirebilirsiniz." }] },
      sonuc: "Şüphelendiğin her şeyi bir büyüğüne göster. Sormak her zaman doğru seçimdir." }
  ]
};

/* ---------- İlk Robotum ---------- */
const ROBOTLA_TANIS: EtkinlikModulu = {
  kimlik: "robotla-tanis", ad: "Robotla tanış", aciklama: "Robotun parçaları, yönleri ve duyuları.", seviyeler: ["okul-oncesi"],
  dersler: [
    { kimlik: "robot-parcalari", ad: "Robotun parçaları", ogretir: "Göz, tekerlek, beyin, pil", yonerge: "Söylenen parçaya dokun.",
      veri: { tur: "bul", resim: "robot", sorular: [
        { parca: "goz", soru: "Robotun gözlerine dokun.", aciklama: "Robotun gözleri sensördür: önünü görür." },
        { parca: "tekerlek", soru: "Robotun tekerleklerine dokun.", aciklama: "Tekerlekler robotu ileri geri götürür." },
        { parca: "beyin", soru: "Robotun beynine dokun.", aciklama: "Beyni bir karttır: ne yapacağına o karar verir." },
        { parca: "pil", soru: "Robotun pilini bul.", aciklama: "Pil robota enerji verir. Pil bitince robot durur." },
        { parca: "kol", soru: "Robotun kollarına dokun.", aciklama: "Kollarıyla bir şeyleri tutup taşıyabilir." }] },
      sonuc: "Robotun gözleri görür, beyni karar verir, tekerlekleri yürür." },
    { kimlik: "robot-yonleri", ad: "Robotu havuca götür", ogretir: "Yön okları ve sıra", yonerge: "Okları sırayla seçerek robotun yolunu yaz. Sonra Başlat'a bas.",
      veri: { tur: "yon", bolumler: [
        { genislik: 4, yukseklik: 1, robot: [0, 0], hedef: [3, 0], engeller: [], enCokAdim: 6 },
        { genislik: 3, yukseklik: 3, robot: [0, 2], hedef: [2, 0], engeller: [[0, 0], [1, 1]], enCokAdim: 8 },
        { genislik: 4, yukseklik: 4, robot: [0, 3], hedef: [3, 0], engeller: [[1, 3], [1, 2], [3, 2], [2, 0]], enCokAdim: 10 }] },
      sonuc: "Robot, verdiğin komutları sırayla yapar. Buna program denir." },
    { kimlik: "robot-duyulari", ad: "Robot ne hisseder?", ogretir: "Sensörler", yonerge: "Her resmi sürükle ve onu hissedecek sensörün kutusuna bırak.",
      veri: { tur: "ayir", kutular: [{ kimlik: "isik", ad: "Işık sensörü", simge: "💡" }, { kimlik: "ses", ad: "Ses sensörü", simge: "👂" }, { kimlik: "mesafe", ad: "Engel sensörü", simge: "🧱" }],
        kartlar: [
          { ad: "Güneş", simge: "☀️", kutu: "isik", neden: "Işık sensörü aydınlığı hisseder." },
          { ad: "Alkış", simge: "👏", kutu: "ses", neden: "Ses sensörü sesi duyar." },
          { ad: "Duvar", simge: "🧱", kutu: "mesafe", neden: "Engel sensörü önündeki şeyi fark eder." },
          { ad: "Fener", simge: "🔦", kutu: "isik", neden: "Fenerin ışığını ışık sensörü görür." },
          { ad: "Davul", simge: "🥁", kutu: "ses", neden: "Davulun sesini ses sensörü duyar." },
          { ad: "Kutu", simge: "📦", kutu: "mesafe", neden: "Robot önündeki kutuya çarpmadan durur." }] },
      sonuc: "Sensörler robotun duyularıdır: görür, duyar, hisseder." },
    { kimlik: "robot-dansi", ad: "Robotun dansı", ogretir: "Örüntü", yonerge: "Robot hep aynı sırayla dans ediyor. Sıradaki hareketi seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Sırada hangisi var?  ⬅️ ➡️ ⬅️ ➡️ ⬅️ ❓", secenekler: [{ yazi: "Sağa", simge: "➡️" }, { yazi: "Sola", simge: "⬅️" }, { yazi: "Zıpla", simge: "⬆️" }], dogru: 0, aciklama: "Sola, sağa, sola, sağa: sıradaki sağa." },
        { soru: "Sırada hangisi var?  🔴 🔵 🔴 🔵 ❓", secenekler: [{ yazi: "Mavi", simge: "🔵" }, { yazi: "Kırmızı", simge: "🔴" }, { yazi: "Yeşil", simge: "🟢" }], dogru: 1, aciklama: "Kırmızı, mavi, kırmızı, mavi: sıradaki kırmızı." },
        { soru: "Sırada hangisi var?  ⬆️ ⬆️ 🔄 ⬆️ ⬆️ ❓", secenekler: [{ yazi: "Dön", simge: "🔄" }, { yazi: "Zıpla", simge: "⬆️" }, { yazi: "Dur", simge: "⏹️" }], dogru: 0, aciklama: "İki zıplama, bir dönüş: sıradaki dönüş." },
        { soru: "Sırada hangisi var?  🎵 👏 👏 🎵 👏 ❓", secenekler: [{ yazi: "Müzik", simge: "🎵" }, { yazi: "Alkış", simge: "👏" }], dogru: 1, aciklama: "Bir müzik, iki alkış: sıradaki alkış." }] },
      sonuc: "Tekrar eden sırayı bulmak, robotlara program yazmanın ilk adımıdır." }
  ]
};

export const BILGISAYAR_ATOLYESI: EtkinlikAtolyesi = {
  kimlik: "bilgisayar", ad: "Bilgisayarla Tanışma",
  aciklama: "Fareyle tıklamaktan klavyeye, dosyalardan internette güvenliğe: bilgisayarı oyunla tanı.",
  moduller: [FARE, KLAVYE, DOSYA, GUVENLIK]
};
export const ILK_ROBOT_ATOLYESI: EtkinlikAtolyesi = {
  kimlik: "ilk-robot", ad: "İlk Robotum",
  aciklama: "Robotun parçalarını tanı, ona yol göster, duyularını keşfet.",
  moduller: [ROBOTLA_TANIS]
};
export const ETKINLIK_ATOLYELERI: EtkinlikAtolyesi[] = [BILGISAYAR_ATOLYESI, ILK_ROBOT_ATOLYESI];
export const ETKINLIK_DERSLERI: EtkinlikDersi[] = ETKINLIK_ATOLYELERI.flatMap((a) => a.moduller.flatMap((m) => m.dersler));

export function etkinlikDersi(kimlik: string): EtkinlikDersi | undefined { return ETKINLIK_DERSLERI.find((d) => d.kimlik === kimlik); }
/** dersin atölyesi ve modülü */
export function etkinlikYeri(kimlik: string): { atolye: EtkinlikAtolyesi; modul: EtkinlikModulu; sira: number } | undefined {
  for (const atolye of ETKINLIK_ATOLYELERI) for (const modul of atolye.moduller) {
    const i = modul.dersler.findIndex((d) => d.kimlik === kimlik);
    if (i >= 0) return { atolye, modul, sira: i };
  }
  return undefined;
}
/** aynı atölyede sıradaki ders (modül biterse sonraki modülün ilki); atölye bitince undefined */
export function etkinlikSonraki(kimlik: string): EtkinlikDersi | undefined {
  const y = etkinlikYeri(kimlik);
  if (!y) return undefined;
  const hepsi = y.atolye.moduller.flatMap((m) => m.dersler);
  return hepsi[hepsi.findIndex((d) => d.kimlik === kimlik) + 1];
}

/** Hatalara göre yıldız: hiç ya da bir hata 3, iki-dört hata 2, daha çok 1 */
export function etkinlikYildizi(hata: number): number { return hata <= 1 ? 3 : hata <= 4 ? 2 : 1; }

/** Portalın atölye sayfası için ortak model */
const atolyeModeli = (a: EtkinlikAtolyesi): Atolye => ({
  kimlik: a.kimlik, ad: a.ad, aciklama: a.aciklama,
  moduller: a.moduller.map((m) => ({
    kimlik: m.kimlik, ad: m.ad, aciklama: m.aciklama, seviyeler: m.seviyeler,
    dersler: m.dersler.map((x) => ({ kimlik: x.kimlik, ad: x.ad, ogretir: x.ogretir, tur: "gorev" as const, adres: `oyun/etkinlik.html#${x.kimlik}`, enCokYildiz: 3, anahtar: x.kimlik }))
  }))
});
export const BILGISAYAR: Atolye = atolyeModeli(BILGISAYAR_ATOLYESI);
export const ILK_ROBOT: Atolye = atolyeModeli(ILK_ROBOT_ATOLYESI);

/* ---------- kayıt ---------- */
export interface EtkinlikKaydi { gorevler: Record<string, { yildiz: number }> }
const yildizDegeri = (g: unknown) => { const y = Number((g as { yildiz?: unknown } | null)?.yildiz); return Number.isFinite(y) ? Math.max(0, Math.min(3, Math.floor(y))) : 0; };
/** Ham kaydı doğrular: bilinmeyen alanlar ve geçersiz yıldızlar atılır */
export function etkinlikKaydiDuzelt(v: unknown): EtkinlikKaydi {
  const gorevler: EtkinlikKaydi["gorevler"] = {};
  const g = (v as { gorevler?: unknown } | null)?.gorevler;
  if (g && typeof g === "object") for (const [k, x] of Object.entries(g)) { const y = yildizDegeri(x); if (y > 0) gorevler[k] = { yildiz: y }; }
  return { gorevler };
}
/** İki cihazın kaydını birleştirir: her derste yüksek yıldız kalır */
export function etkinlikBirlestir(yerel: EtkinlikKaydi, uzak: Partial<EtkinlikKaydi> | null | undefined): EtkinlikKaydi {
  const s = etkinlikKaydiDuzelt(yerel), u = etkinlikKaydiDuzelt(uzak);
  for (const [k, x] of Object.entries(u.gorevler)) if (x.yildiz > (s.gorevler[k]?.yildiz ?? 0)) s.gorevler[k] = x;
  return s;
}
/** Kayıt → ortak ilerleme kaydı (portalın atölye sayfası için) */
export function etkinlikKaydiOku(ham: string | null | undefined): IlerlemeKaydi {
  try { return { gorevler: etkinlikKaydiDuzelt(ham ? JSON.parse(ham) : null).gorevler, bayrak: {}, lig: null }; }
  catch { return { gorevler: {}, bayrak: {}, lig: null }; }
}

export interface EtkinlikOgrenciSatiri {
  /** atölye kimliği → { biten, toplam, yildiz } */
  atolyeler: Record<string, { biten: number; toplam: number; yildiz: number }>;
  biten: number;
  /** sıradaki ders (hepsi bittiyse null) */
  siradaki: EtkinlikDersi | null;
}
/** Sınıf raporu için bir öğrencinin etkinlik atölyeleri özeti (rapordaki ham kayıttan) */
export function etkinlikOgrenciOzeti(kayit: unknown): EtkinlikOgrenciSatiri {
  const k = etkinlikKaydiDuzelt(kayit);
  const yildiz = (d: EtkinlikDersi) => k.gorevler[d.kimlik]?.yildiz ?? 0;
  const atolyeler: EtkinlikOgrenciSatiri["atolyeler"] = {};
  for (const a of ETKINLIK_ATOLYELERI) {
    const dersler = a.moduller.flatMap((m) => m.dersler);
    atolyeler[a.kimlik] = { biten: dersler.filter((d) => yildiz(d) > 0).length, toplam: dersler.length, yildiz: dersler.reduce((t, d) => t + yildiz(d), 0) };
  }
  return { atolyeler, biten: ETKINLIK_DERSLERI.filter((d) => yildiz(d) > 0).length, siradaki: ETKINLIK_DERSLERI.find((d) => yildiz(d) === 0) ?? null };
}
