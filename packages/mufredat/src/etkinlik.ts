/* Etkinlik atölyeleri: Bilgisayarla Tanışma (ilkokul; fareyle tanış modülü okul öncesi içindir) ve İlk Robotum (okul öncesi).
   Dersler oyunun etkinlik sayfasında (oyun/etkinlik.html#<kimlik>) açılır: fareyle tıklama, sürükleme, klavye, dosyalar,
   internette güvenlik ve robotun parçaları, yönleri, sensörleri. Her ders üç yıldızlı bir görevdir; yıldız hatalara göre verilir.
   Saf veri ve fonksiyonlar (DOM ve depolama yok). */
import type { Atolye, IlerlemeKaydi, Seviye } from "./model";
export { ETKINLIK_OGREN, type EtkinlikOgren } from "./etkinlik-ogren";

export const ETKINLIK_KAYIT_ANAHTARI = "sra-etkinlik-v1";

/* ---------- etkinlik türleri ---------- */
/** Tıklama: ekrandaki nesnelerin hepsine birer kez tıklanır */
export interface TiklaVerisi { tur: "tikla"; nesne: string; nesneAdi: string; adet: number }
/** Çift tıklama: her kutu hızlıca iki kez tıklanınca açılır */
export interface CiftTiklaVerisi { tur: "cift-tikla"; nesne: string; acilinca: string; nesneAdi: string; adet: number }
/** Ayırma: kartlar sürüklenip (ya da önce kart, sonra kutu seçilip) doğru kutuya bırakılır */
export interface AyirVerisi {
  tur: "ayir"; kutular: { kimlik: string; ad: string; simge: string }[]; kartlar: { ad: string; simge: string; kutu: string; neden?: string }[];
  /** sahne açılırken kartlar bu kutularda hazır durur (hata avı); yanlış yerdekiler taşınır */
  yerlesik?: { kart: string; kutu: string }[];
  /** gösteri: kartlar balonlarla birlikte kendiliğinden kutularına uçar */
  kendiliginden?: boolean;
}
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
export interface SecVerisi {
  tur: "sec"; sorular: { soru: string; mesaj?: string; resim?: string; secenekler: { yazi: string; simge?: string }[]; dogru: number; aciklama: string }[];
  /** üç ve daha çok seçenekli sorularda seçenekleri karıştır (Düzey I oynatıcısı açar) */
  karisik?: boolean;
  /** yanlış cevapta kırmızı işaret yerine nazik açıklama (Düzey I oynatıcısı açar) */
  nazik?: boolean;
}
/** Bulma: resimde söylenen parçaya dokunulur */
export interface BulVerisi {
  tur: "bul";
  /** "robot" ya da görsel kataloğundaki bir ad; tıklanabilir bölgeler `parca` adlarıdır */
  resim: string;
  sorular: { parca: string; soru: string; aciklama: string }[];
  /** bölgeler istenen sırada bulunur; bulunan işaretli kalır, sayaç görünür; boş yere dokunmak hata */
  sirasiz?: boolean;
}
/** Kendi robotunu kur: her kategoriden bir kart seçilir ve robota ad verilir; doğrusu yoktur */
export interface KurVerisi { tur: "kur"; kategoriler: { kimlik: string; ad: string; secenekler: string[] }[]; adEnUzun: number }
/** Doğruların hepsini seç: yanlış işaret ve eksik doğru hata sayılır */
export interface CokluSecVerisi { tur: "coklu-sec"; secenekler: string[]; dogrular: number[]; siralaSonra?: boolean; cikti?: "poster" }
export type DoldurKutusu = "girdi" | "islem" | "cikti";
/** Girdi, işlem, çıktı: her satırda boş kutular seçeneklerden doldurulur */
export interface DoldurVerisi {
  tur: "doldur";
  satirlar: { ad: string; girdi: string | null; islem: string | null; cikti: string | null;
    secenekler: string[] | Partial<Record<DoldurKutusu, string[]>>; dogru: string | Partial<Record<DoldurKutusu, string>> }[];
}
export type AkisOku = [string, string] | [string, string, "evet" | "hayır"];
/** Akış şeması: boş düğümleri doldur, yanlış okları düzelt ya da şemayı senaryolarla adım adım yürüt */
export interface AkisVerisi {
  tur: "akis";
  kip: "yerlestir" | "duzelt" | "calistir";
  dugumler: { kimlik: string; tur: "uc" | "is" | "karar"; yazi: string | null }[];
  oklar: AkisOku[];
  kartlar?: string[];
  dogru?: Record<string, string>;
  dogruOklar?: AkisOku[];
  senaryolar?: { ad: string; cevaplar: ("evet" | "hayır")[]; yol: string[] }[];
}
/** Kısayol: anlatılan iş için doğru Ctrl kısayoluna basılır (ekrandaki Ctrl ve harf tuşlarıyla da olur) */
export interface KisayolVerisi { tur: "kisayol"; gorevler: { durum: string; tus: string; ad: string; aciklama: string }[] }
/** Yön: oklarla robotun programı yazılır, robot hedefe gider */
export interface YonVerisi { tur: "yon"; bolumler: { genislik: number; yukseklik: number; robot: [number, number]; hedef: [number, number]; engeller: [number, number][]; enCokAdim: number }[] }

/** her türe ortak: doluysa sahne açılınca Robi bu cümleleri sırayla söyler, sonra etkinlik başlar */
interface OrtakAlanlar { onGosteri?: string[] }
export type EtkinlikVerisi = (TiklaVerisi | CiftTiklaVerisi | AyirVerisi | YolVerisi | HarfVerisi | KelimeVerisi | DuzeltVerisi | CopVerisi | SecVerisi | BulVerisi | YonVerisi | KisayolVerisi
  | KurVerisi | CokluSecVerisi | DoldurVerisi | AkisVerisi) & OrtakAlanlar;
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
  kimlik: "fare", ad: "Fareyle tanış", aciklama: "Tıkla, iki kez tıkla, sürükle ve yolu izle.", seviyeler: ["okul-oncesi"],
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
const DONANIM: EtkinlikModulu = {
  kimlik: "donanim", ad: "Bilgisayarın içi", aciklama: "Girdi, çıktı, işlemci, bellek ve depolama.", seviyeler: ["ilkokul"],
  dersler: [
    { kimlik: "girdi-cikti", ad: "Girdi mi, çıktı mı?", ogretir: "Girdi, çıktı ve depolama aygıtları",
      yonerge: "Bilgisayara bilgi veren aygıtlar girdi, bilgisayardan bize bilgi getirenler çıktıdır. Bilgiyi saklayanlar ise depolama aygıtıdır. Her aygıtı doğru kutuya sürükle.",
      veri: { tur: "ayir", kutular: [{ kimlik: "girdi", ad: "Girdi", simge: "⬇️" }, { kimlik: "cikti", ad: "Çıktı", simge: "⬆️" }, { kimlik: "depo", ad: "Depolama", simge: "🗄️" }],
        kartlar: [
          { ad: "Klavye", simge: "⌨️", kutu: "girdi", neden: "Klavyeyle bilgisayara harf ve komut gönderirsin." },
          { ad: "Ekran", simge: "🖥️", kutu: "cikti", neden: "Ekran, bilgisayarın sonucunu sana gösterir." },
          { ad: "Mikrofon", simge: "🎙️", kutu: "girdi", neden: "Mikrofon sesini bilgisayara taşır." },
          { ad: "Hoparlör", simge: "🔊", kutu: "cikti", neden: "Hoparlör bilgisayardaki sesi duymanı sağlar." },
          { ad: "USB bellek", simge: "💾", kutu: "depo", neden: "USB bellek dosyaları saklar ve taşır." },
          { ad: "Fare", simge: "🖱️", kutu: "girdi", neden: "Fareyle neyi seçtiğini bilgisayara söylersin." },
          { ad: "Yazıcı", simge: "🖨️", kutu: "cikti", neden: "Yazıcı bilgisayardaki belgeyi kâğıda çıkarır." },
          { ad: "Kamera", simge: "📷", kutu: "girdi", neden: "Kamera görüntüyü bilgisayara gönderir." },
          { ad: "Sabit disk", simge: "🗄️", kutu: "depo", neden: "Bilgisayar kapansa da dosyalar diskte kalır." }] },
      sonuc: "Girdi → işlem → çıktı: her bilgisayar ve her robot bu sırayla çalışır. Robotun sensörü girdi, motoru çıktıdır." },
    { kimlik: "bilgisayarin-beyni", ad: "Bilgisayarın beyni", ogretir: "İşlemci, RAM ve depolama",
      yonerge: "Bilgisayarı bir mutfak gibi düşün: aşçı işlemci, tezgâh RAM, dolap depolamadır. Her soruda doğru cevabı seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Hesapları yapan, komutları çalıştıran parça hangisi?", secenekler: [{ yazi: "İşlemci (CPU)", simge: "🧠" }, { yazi: "Hoparlör", simge: "🔊" }, { yazi: "Fare", simge: "🖱️" }], dogru: 0, aciklama: "İşlemci saniyede milyarlarca işlem yapar; bilgisayarın aşçısıdır." },
        { soru: "Bilgisayar kapanınca içindeki her şey silinen bellek hangisi?", secenekler: [{ yazi: "Sabit disk" }, { yazi: "RAM" }, { yazi: "USB bellek" }], dogru: 1, aciklama: "RAM çalışma tezgâhıdır: hızlıdır ama elektrik gidince boşalır. Bu yüzden işini kaydetmelisin." },
        { soru: "Çok sayıda program aynı anda açılınca bilgisayar yavaşladı. En çok hangisi dolmuş olabilir?", secenekler: [{ yazi: "RAM" }, { yazi: "Klavye" }, { yazi: "Ekran" }], dogru: 0, aciklama: "Açık her program tezgâhta yer kaplar. Tezgâh dolunca işler yavaşlar; kullanmadığın programları kapat." },
        { soru: "Fotoğrafların yıllarca kalması için nereye kaydedilir?", secenekler: [{ yazi: "RAM'e" }, { yazi: "Sabit diske ya da buluta" }, { yazi: "İşlemciye" }], dogru: 1, aciklama: "Depolama dolaba benzer: kalıcıdır. Önemli dosyaların bir kopyasını da başka yerde tut." },
        { soru: "Robotumuzun beyni olan Arduino kartında da işlemci var mı?", secenekler: [{ yazi: "Evet, küçük bir işlemcisi var" }, { yazi: "Hayır, sadece kablo var" }], dogru: 0, aciklama: "Arduino'nun küçük bir işlemcisi (mikrodenetleyici) vardır; yazdığın kodu o çalıştırır." }] },
      sonuc: "İşlemci düşünür, RAM o anki işi tutar, depolama kalıcı olarak saklar." }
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
      sonuc: "Backspace solundakini, Delete sağındakini siler. Enter bitirdiğini söyler." },
    { kimlik: "kisayollar", ad: "Kısayol ustası", ogretir: "Ctrl+C, Ctrl+V, Ctrl+Z ve diğerleri",
      yonerge: "Kısayol, iki tuşa birlikte basarak işi hızlıca yapmaktır. Ctrl tuşunu basılı tut ve harfe bas. Mac'te Ctrl yerine ⌘ Cmd tuşu kullanılır.",
      veri: { tur: "kisayol", gorevler: [
        { durum: "Ödevindeki bir cümleyi seçtin. Onu kopyala.", tus: "c", ad: "Kopyala", aciklama: "Ctrl+C seçtiğini kopyalar; İngilizce copy kelimesinden gelir." },
        { durum: "Kopyaladığın cümleyi yeni yere yapıştır.", tus: "v", ad: "Yapıştır", aciklama: "Ctrl+V kopyalananı imlecin olduğu yere yapıştırır." },
        { durum: "Eyvah, yanlışlıkla bir paragrafı sildin! Geri al.", tus: "z", ad: "Geri al", aciklama: "Ctrl+Z son yaptığını geri alır. En çok işe yarayan kısayoldur." },
        { durum: "Sayfadaki her şeyi seçmek istiyorsun.", tus: "a", ad: "Tümünü seç", aciklama: "Ctrl+A sayfadaki her şeyi seçer (all: hepsi)." },
        { durum: "Bir resmi bulunduğu yerden kesip başka yere taşıyacaksın. Önce kes.", tus: "x", ad: "Kes", aciklama: "Ctrl+X seçtiğini keser; sonra Ctrl+V ile başka yere koyarsın." },
        { durum: "İşini kaybetmemek için kaydet.", tus: "s", ad: "Kaydet", aciklama: "Ctrl+S kaydeder (save). Sık sık kaydetmek iyi bir alışkanlıktır." },
        { durum: "Uzun bir sayfada 'robot' kelimesini arıyorsun.", tus: "f", ad: "Bul", aciklama: "Ctrl+F sayfada kelime arar (find)." }] },
      sonuc: "Kopyala C, yapıştır V, geri al Z, kes X, tümünü seç A, kaydet S, bul F. Artık bir bilgisayar ustası gibi çalışıyorsun!" }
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
      sonuc: "Silinen dosya önce çöp kutusuna gider; çöp kutusu boşaltılana kadar geri getirilebilir." },
    { kimlik: "uzanti-dedektifi", ad: "Uzantı dedektifi", ogretir: "Dosya uzantıları ve dosya türleri",
      yonerge: "Dosya adının sonundaki noktadan sonraki harfler, dosyanın ne olduğunu söyler. Her dosyayı doğru gruba sürükle.",
      veri: { tur: "ayir", kutular: [{ kimlik: "kod", ad: "Kod", simge: "💻" }, { kimlik: "video", ad: "Video", simge: "🎬" }, { kimlik: "tablo", ad: "Tablo ve sunum", simge: "📊" }, { kimlik: "zip", ad: "Sıkıştırılmış", simge: "🗜️" }],
        kartlar: [
          { ad: "robot.py", simge: "📄", kutu: "kod", neden: ".py bir Python programıdır." },
          { ad: "led-yak.ino", simge: "📄", kutu: "kod", neden: ".ino bir Arduino programıdır." },
          { ad: "yarisma.mp4", simge: "🎞️", kutu: "video", neden: ".mp4 bir video dosyasıdır." },
          { ad: "notlar.xlsx", simge: "📊", kutu: "tablo", neden: ".xlsx bir tablo (hesap tablosu) dosyasıdır." },
          { ad: "proje.pptx", simge: "📊", kutu: "tablo", neden: ".pptx bir sunum dosyasıdır." },
          { ad: "fotograflar.zip", simge: "🗜️", kutu: "zip", neden: ".zip birçok dosyayı tek ve küçük bir pakette toplar." },
          { ad: "sumo.mov", simge: "🎞️", kutu: "video", neden: ".mov da bir video dosyasıdır." },
          { ad: "oyun.html", simge: "📄", kutu: "kod", neden: ".html bir web sayfasının kodudur." }] },
      sonuc: "Uzantıya bakarak bir dosyayı açmadan ne olduğunu anlayabilirsin. Tanımadığın uzantıdaki dosyayı (ör. .exe) açmadan önce bir büyüğüne sor." },
    { kimlik: "dosya-yolu", ad: "Dosya nerede?", ogretir: "Klasör içinde klasör ve dosya yolu",
      yonerge: "Klasörler iç içe durur. 'Belgeler › Okul › Fen' yazısı, Belgeler klasörünün içindeki Okul klasörünün içindeki Fen klasörü demektir. Her soruyu cevapla.",
      veri: { tur: "sec", sorular: [
        { soru: "Belgeler › Okul › Fen › deney.docx yolunda deney.docx hangi klasörün içinde?", secenekler: [{ yazi: "Belgeler" }, { yazi: "Okul" }, { yazi: "Fen" }], dogru: 2, aciklama: "Dosya, yoldaki son klasörün içindedir: Fen." },
        { soru: "Fen klasöründen bir üst klasöre çıkınca nereye varırsın?", secenekler: [{ yazi: "Okul" }, { yazi: "Belgeler" }, { yazi: "Masaüstü" }], dogru: 0, aciklama: "Bir üst klasör, yolda bir önceki adımdır." },
        { soru: "Matematik ödevlerini nereye kaydetmek en düzenli olur?", secenekler: [{ yazi: "Masaüstüne, diğer her şeyin yanına" }, { yazi: "Belgeler › Okul › Matematik klasörüne" }, { yazi: "İndirilenler klasörüne" }], dogru: 1, aciklama: "Her konuya bir klasör açarsan dosyalarını saniyeler içinde bulursun." },
        { soru: "Aynı klasörde iki dosyanın adı tamamen aynı olabilir mi?", secenekler: [{ yazi: "Evet" }, { yazi: "Hayır" }], dogru: 1, aciklama: "Bir klasörde her dosyanın adı farklı olmalıdır; aynı adla kaydedersen eskisinin üstüne yazılır." }] },
      sonuc: "Düzenli klasörler, dosyaları kaybetmemenin en kolay yoludur." }
  ]
};
const ARASTIRMA: EtkinlikModulu = {
  kimlik: "arastirma", ad: "İnternette araştırma", aciklama: "Doğru kelimeyle ara, güvenilir kaynağı seç.", seviyeler: ["ilkokul"],
  dersler: [
    { kimlik: "anahtar-kelime", ad: "Akıllı arama", ogretir: "Anahtar kelime seçmek",
      yonerge: "Arama motoruna uzun cümle yerine en önemli kelimeleri yazarsan daha iyi sonuç alırsın. Her soruda en iyi aramayı seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Kızılırmak'ın uzunluğunu öğrenmek istiyorsun. Hangisini yazarsın?", secenekler: [{ yazi: "merhaba bana bir nehir hakkında bilgi verir misin" }, { yazi: "Kızılırmak uzunluğu" }, { yazi: "nehir" }], dogru: 1, aciklama: "Konunun adı ve aradığın bilgi yeterli: kısa ve net." },
        { soru: "Arduino ile LED yakmayı öğrenmek istiyorsun.", secenekler: [{ yazi: "Arduino LED yakma" }, { yazi: "ışık" }, { yazi: "elektrik nedir" }], dogru: 0, aciklama: "Araç adı + yapmak istediğin iş en iyi sonucu getirir." },
        { soru: "Sivas'ta yarın hava nasıl olacak?", secenekler: [{ yazi: "hava" }, { yazi: "Sivas yarın hava durumu" }, { yazi: "bulut" }], dogru: 1, aciklama: "Yer ve zaman eklemek aramayı daraltır." },
        { soru: "Arama sonuçlarının en üstünde 'Sponsorlu' yazan bağlantı nedir?", secenekler: [{ yazi: "En doğru bilgi" }, { yazi: "Para verilerek öne çıkarılmış reklam" }], dogru: 1, aciklama: "Sponsorlu sonuçlar reklamdır; en iyi cevap olmak zorunda değildir." }] },
      sonuc: "İyi arama: konu + aradığın bilgi. Reklamları ayırt et." },
    { kimlik: "guvenilir-kaynak", ad: "Güvenilir mi?", ogretir: "Kaynağı değerlendirmek",
      yonerge: "İnternetteki her bilgi doğru değildir. Her kaynağı sürükle: güvenebileceklerini yeşil kutuya, önce kontrol etmen gerekenleri sarı kutuya bırak.",
      veri: { tur: "ayir", kutular: [{ kimlik: "guven", ad: "Güvenilir", simge: "✅" }, { kimlik: "kontrol", ad: "Önce kontrol et", simge: "⚠️" }],
        kartlar: [
          { ad: "Bakanlığın resmî sitesi (.gov.tr)", simge: "🏛️", kutu: "guven", neden: ".gov.tr uzantılı siteler devlet kurumlarınındır." },
          { ad: "Üniversite sitesi (.edu.tr)", simge: "🎓", kutu: "guven", neden: ".edu.tr uzantılı siteler okullar ve üniversitelerindir." },
          { ad: "\"Şok! Bu bilgiyi kimse bilmiyor!\" başlıklı video", simge: "📢", kutu: "kontrol", neden: "Abartılı başlıklar tıklanmak için yazılır; bilgiyi başka yerden doğrula." },
          { ad: "Adı yazmayan bir blog yazısı", simge: "❔", kutu: "kontrol", neden: "Kimin yazdığını bilmediğin bilgiyi en az iki kaynakla karşılaştır." },
          { ad: "Ansiklopedi", simge: "📚", kutu: "guven", neden: "Ansiklopedilerde bilgiler kaynak gösterilerek yazılır." },
          { ad: "Arkadaş grubunda dolaşan mesaj", simge: "💬", kutu: "kontrol", neden: "Çok paylaşılan bir mesaj doğru olduğu anlamına gelmez." },
          { ad: "Müzenin resmî sitesi", simge: "🏺", kutu: "guven", neden: "Kurumların kendi siteleri kendi konuları için güvenilirdir." }] },
      sonuc: "Kim yazmış? Ne zaman yazmış? Başka kaynak da aynısını söylüyor mu? Bu üç soruyu hep sor." },
    { kimlik: "gercek-mi-fikir-mi", ad: "Gerçek mi, fikir mi?", ogretir: "Bilgi ile görüşü ayırmak",
      yonerge: "Gerçek, kanıtla doğrulanabilen bilgidir. Fikir ise birinin düşüncesidir. Her cümle için doğru olanı seç.",
      veri: { tur: "sec", sorular: [
        { soru: "\"Sivas, Türkiye'nin yüz ölçümü en büyük ikinci ilidir.\"", secenekler: [{ yazi: "Gerçek" }, { yazi: "Fikir" }], dogru: 0, aciklama: "Haritalardan ve resmî kayıtlardan doğrulanabilir." },
        { soru: "\"En güzel oyun Kızılırmak Macerası'dır.\"", secenekler: [{ yazi: "Gerçek" }, { yazi: "Fikir" }], dogru: 1, aciklama: "'En güzel' bir düşüncedir; herkes başka oyunu sevebilir." },
        { soru: "\"Su 100 derecede kaynar.\"", secenekler: [{ yazi: "Gerçek" }, { yazi: "Fikir" }], dogru: 0, aciklama: "Deneyle doğrulanabilir (deniz seviyesinde)." },
        { soru: "\"Robotlar insanlardan daha akıllıdır.\"", secenekler: [{ yazi: "Gerçek" }, { yazi: "Fikir" }], dogru: 1, aciklama: "Bu bir görüştür; robotlar ancak programlandıkları işleri yapar." }] },
      sonuc: "Bir yazıyı okurken hangi cümlenin gerçek, hangisinin fikir olduğunu ayırmak seni iyi bir araştırmacı yapar." }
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
      sonuc: "Şüphelendiğin her şeyi bir büyüğüne göster. Sormak her zaman doğru seçimdir." },
    { kimlik: "sahte-site", ad: "Sahte siteyi yakala", ogretir: "Adres çubuğunu okumak",
      yonerge: "Dolandırıcılar gerçek sitelere çok benzeyen sahte siteler kurar. Adresi harf harf oku ve her soruda gerçek olanı seç.",
      veri: { tur: "sec", sorular: [
        { soru: "Hangisi gerçek e-Okul adresi?", secenekler: [{ yazi: "e-okul.meb.gov.tr" }, { yazi: "e-okul-meb-gov.tr.odul.xyz" }], dogru: 0, aciklama: "Asıl ad, ilk eğik çizgiden (/) önceki en sondaki kısımdır: meb.gov.tr. İkincisi aslında odul.xyz sitesidir." },
        { soru: "Hangisi şüpheli?", secenekler: [{ yazi: "www.youtube.com" }, { yazi: "www.y0utube.com" }], dogru: 1, aciklama: "O harfi yerine sıfır (0) yazılmış. Tek harflik farklar en sık kullanılan tuzaktır." },
        { soru: "Adres çubuğunda kilit simgesi ve https varsa ne anlama gelir?", secenekler: [{ yazi: "Site kesinlikle güvenilirdir" }, { yazi: "Bağlantı şifrelidir ama site yine de sahte olabilir" }], dogru: 1, aciklama: "Kilit yalnızca bağlantının gizli olduğunu söyler. Sitenin kime ait olduğunu adresten kontrol et." },
        { soru: "Bir site, oyun hesabına girmek için annenin telefonuna gelen kodu istiyor. Ne yaparsın?", secenekler: [{ yazi: "Kodu hemen yazarım" }, { yazi: "Annemle birlikte sitenin gerçek olup olmadığına bakarız" }], dogru: 1, aciklama: "Telefona gelen kodlar hesabın anahtarıdır; kimseyle paylaşılmaz." }] },
      sonuc: "Tıklamadan önce adrese bak, emin değilsen bir büyüğüne sor. Sahte siteyi yakalayan dedektif sensin!" }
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
  aciklama: "Bilgisayarın içinden klavye kısayollarına, dosya düzeninden güvenli araştırmaya: bilgisayarı bir usta gibi kullan.",
  moduller: [DONANIM, KLAVYE, DOSYA, ARASTIRMA, GUVENLIK, FARE]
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
/** aynı atölyede sıradaki ders (modül biterse aynı seviyedeki sonraki modülün ilki); atölye bitince undefined.
    Başka seviyenin modülüne geçilmez: ilkokulun güvenlik dersinden okul öncesinin fare dersine atlanmaz. */
export function etkinlikSonraki(kimlik: string): EtkinlikDersi | undefined {
  const y = etkinlikYeri(kimlik);
  if (!y) return undefined;
  if (y.sira + 1 < y.modul.dersler.length) return y.modul.dersler[y.sira + 1];
  const moduller = y.atolye.moduller;
  for (let i = moduller.indexOf(y.modul) + 1; i < moduller.length; i++)
    if (moduller[i].seviyeler.some((s) => y.modul.seviyeler.includes(s))) return moduller[i].dersler[0];
  return undefined;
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
