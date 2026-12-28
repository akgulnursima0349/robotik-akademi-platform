/* Etkinlik derslerinin "Önce öğren" bölümleri: oyundan önce okunan (ve dinlenen) kısa konu anlatımı.
   metin: iki-üç kısa paragraf; adimlar: varsa sırayla yapılacaklar; biliyor: "Biliyor muydun?" notu.
   Okul öncesi dersleri kısa tutulur (bir öğretmen ya da veli sesli okur); ilkokul dersleri konuyu oyundan önce anlatır. */

export interface EtkinlikOgren {
  metin: string[];
  adimlar?: string[];
  biliyor?: string;
  /** konu çizimi: portalın gorseller/ klasöründeki dosyanın adı (uzantısız) */
  gorsel?: string;
}

export const ETKINLIK_OGREN: Record<string, EtkinlikOgren> = {
  /* ---------- Fareyle tanış (okul öncesi) ---------- */
  balonlar: {
    metin: ["Fare, masadaki küçük bir yardımcıdır. Onu kaydırınca ekrandaki ok da aynı yöne gider.", "Okun ucu bir şeyin üstündeyken parmağınla sol düğmeye bir kez bas: tık! Buna tıklamak denir."],
    biliyor: "Fareye bu adı, kablosu küçük bir farenin kuyruğuna benzediği için vermişler."
  },
  hediyeler: {
    metin: ["Bazı şeyleri açmak için iki kez, hızlıca tıklarız: tık tık! Buna çift tıklamak denir.", "İki tık arasında çok bekleme; yoksa bilgisayar onları iki ayrı tık sanır."]
  },
  meyveler: {
    metin: ["Bir şeyi taşımak için önce üstüne bas, parmağını kaldırmadan fareyi kaydır, sonra bırak. Buna sürükleyip bırakmak denir.", "Tablette parmağınla basılı tutup kaydırman yeterli."]
  },
  "fare-yolu": {
    metin: ["Fareyi yavaş ve dikkatli hareket ettirmek de bir beceridir.", "Bileğini masaya koy, fareyi parmaklarınla küçük küçük kaydır. Acele etme, yoldan çıkmamak hızdan önemlidir."]
  },

  /* ---------- Bilgisayarın içi ---------- */
  "girdi-cikti": {
    gorsel: "bil-parcalar",
    metin: [
      "Bilgisayar üç iş yapar: bilgi alır, işler ve sonucu verir. Bilgisayara bilgi veren aygıtlara girdi aygıtı denir: klavye, fare, mikrofon, kamera, dokunmatik ekran.",
      "Bilgisayarın bize sonuç gösterdiği aygıtlar çıktı aygıtıdır: ekran, hoparlör, yazıcı, kulaklık. Bir de bilgiyi saklayan depolama aygıtları vardır: sabit disk, USB bellek, hafıza kartı.",
      "Bir aygıtın hangi grupta olduğunu anlamak için şunu sor: bilgi bilgisayara mı giriyor, bilgisayardan mı çıkıyor, yoksa bir yerde mi saklanıyor?"
    ],
    biliyor: "Dokunmatik ekran hem girdi hem çıktı aygıtıdır: dokunuşunu alır, görüntüyü gösterir."
  },
  "bilgisayarin-beyni": {
    gorsel: "bil-parcalar",
    metin: [
      "İşlemci (CPU) bilgisayarın beynidir: bütün hesapları o yapar ve saniyede milyarlarca küçük işlem bitirebilir.",
      "RAM, bilgisayarın çalışma masası gibidir. Açık programlar ve üzerinde çalıştığın dosya burada durur. Hızlıdır ama bilgisayar kapanınca içi boşalır.",
      "Depolama (SSD ya da sabit disk) bir dolap gibidir: kaydettiğin fotoğraflar, ödevler ve programlar bilgisayar kapansa da burada kalır. Bu yüzden çalışırken sık sık kaydederiz."
    ],
    biliyor: "İlk bilgisayarlardan biri olan ENIAC bir oda kadar büyüktü; bugün bir telefonun işlemcisi ondan milyonlarca kat hızlı."
  },

  /* ---------- Klavye ---------- */
  harfler: {
    gorsel: "bil-klavye",
    metin: [
      "Klavyede harfler alfabe sırasıyla değil, en çok kullanılanlar parmaklarına yakın olacak şekilde dizilir. Türkçede yaygın olan bu düzene Q klavye denir.",
      "F ve J tuşlarının üstünde küçük çıkıntılar vardır. İşaret parmaklarını bu çıkıntılara koyarsan ekrana bakmadan da ellerinin doğru yerde olduğunu anlarsın. Buna temel sıra denir."
    ],
    adimlar: ["İki işaret parmağını F ve J'ye koy.", "Öteki parmakları yanlarındaki tuşlara yerleştir.", "Bir tuşa bastıktan sonra parmağını temel sıraya geri getir."],
    biliyor: "On parmakla yazmayı öğrenenler zamanla klavyeye hiç bakmadan dakikada 40 kelimeden fazla yazabilir."
  },
  kelimeler: {
    gorsel: "bil-klavye",
    metin: [
      "Türkçede ç, ğ, ı, ö, ş, ü harfleri vardır. Bunlar Türkçe Q klavyede ayrı tuşlardadır; örneğin ğ ve ü, P harfinin sağındadır.",
      "Büyük harf yazmak için Shift tuşunu basılı tutup harfe basarız. Özel isimler (Sivas, Ayşe) ve cümlenin ilk harfi büyük yazılır.",
      "Caps Lock tuşu bütün harfleri büyük yapar ve açık kalır; işin bitince kapatmayı unutma."
    ]
  },
  duzelt: {
    metin: [
      "Yazarken hata yapmak çok normaldir; önemli olan düzeltmeyi bilmektir. Backspace (←) imlecin solundaki harfi, Delete sağındakini siler.",
      "Ok tuşlarıyla imleci yazının içinde sağa sola götürebilir, hatanın olduğu yere gidebilirsin. Boşluk tuşu iki kelimeyi ayırır, Enter yeni satıra geçer ya da yazdığını gönderir."
    ],
    adimlar: ["Hatayı bul.", "İmleci ok tuşlarıyla hatanın yanına götür.", "Yanlış harfi sil, doğrusunu yaz.", "Bitince Enter'a bas."]
  },
  kisayollar: {
    gorsel: "bil-klavye",
    metin: [
      "Kısayol, fareyle birkaç tıklamada yapılan bir işi tek hamlede yapmanın yoludur. Çoğu kısayolda Ctrl tuşunu basılı tutup bir harfe basarız.",
      "En çok kullanılanlar: Ctrl+C kopyalar, Ctrl+V yapıştırır, Ctrl+X keser, Ctrl+Z son yaptığını geri alır, Ctrl+A her şeyi seçer, Ctrl+S kaydeder, Ctrl+F sayfada arar.",
      "Harfleri hatırlamanın bir yolu: S kaydet (save), F bul (find), A hepsi (all). C, X ve V klavyede yan yana durur, bu yüzden kopyala, kes ve yapıştır onlara verilmiştir."
    ],
    biliyor: "Mac bilgisayarlarda Ctrl yerine çoğunlukla ⌘ (Command) tuşu kullanılır: ⌘+C, ⌘+V."
  },

  /* ---------- Dosyalar ve klasörler ---------- */
  klasorler: {
    gorsel: "bil-dosya",
    metin: [
      "Bilgisayarda yaptığın her şey bir dosyada saklanır: bir resim, bir şarkı, bir ödev. Klasörler ise dosyaları düzenli tutmak için kullandığımız kutulardır.",
      "Dosyaları türüne ya da konusuna göre klasörlere koyarsan aradığını çabuk bulursun. Dosyalara da ne olduklarını anlatan adlar vermek iyi bir alışkanlıktır: “resim1” yerine “kale-çizimi”."
    ]
  },
  "cop-kutusu": {
    gorsel: "bil-dosya",
    metin: [
      "Bir dosyayı sildiğinde çoğu zaman hemen yok olmaz, önce Çöp Kutusu'na (Geri Dönüşüm Kutusu) gider.",
      "Yanlışlıkla sildiğin bir dosyayı Çöp Kutusu'nu açıp “Geri yükle” diyerek eski yerine döndürebilirsin. Çöp Kutusu boşaltılınca dosyalar tamamen silinir, bu yüzden boşaltmadan önce içine bir göz at."
    ]
  },
  "uzanti-dedektifi": {
    gorsel: "bil-dosya",
    metin: [
      "Dosya adının sonundaki noktadan sonraki kısma uzantı denir. Uzantı, dosyanın türünü ve hangi programla açılacağını söyler.",
      "Birkaç örnek: .png ve .jpg resim, .mp3 ses, .mp4 video, .docx yazı belgesi, .xlsx tablo, .pptx sunum, .py Python kodu, .zip sıkıştırılmış dosyadır. Bir .zip dosyasının içinde birçok dosya olabilir.",
      "Tanımadığın bir uzantıyı, özellikle .exe gibi program dosyalarını, internetten indirdiysen açmadan önce bir büyüğüne sor."
    ],
    biliyor: "Bazı bilgisayarlar uzantıları gizler. Dosya Gezgini'nin Görünüm menüsünden onları görünür yapabilirsin."
  },
  "dosya-yolu": {
    gorsel: "bil-dosya",
    metin: [
      "Klasörlerin içinde başka klasörler olabilir. Bir dosyanın hangi klasörlerin içinden geçilerek bulunduğunu gösteren yazıya dosya yolu denir.",
      "Örneğin Belgeler / Okul / Fen / deney.docx yolu şunu söyler: Belgeler'i aç, içinde Okul'u aç, onun içinde Fen'i aç; deney.docx orada.",
      "Yoldaki her eğik çizgi bir klasörden bir sonrakine geçmek demektir. Yolu soldan sağa okumak, dosyayı bulmak için izlenecek adımları okumaktır."
    ]
  },

  /* ---------- İnternette araştırma ---------- */
  "anahtar-kelime": {
    gorsel: "bil-arama",
    metin: [
      "Arama motoru cümleni anlamaya çalışsa da en iyi sonuçları önemli kelimelerden bulur. Bu kelimelere anahtar kelime denir.",
      "“Benim ödevim için Kızılırmak nehri nereden doğuyor acaba” yerine “Kızılırmak nereden doğar” yazmak daha iyi sonuç verir. Konuyu ve ne öğrenmek istediğini söyleyen kelimeleri seç, gerisini at.",
      "İlk sonuçlar aradığın değilse kelimeleri değiştir ya da bir kelime ekle: “Kızılırmak kaynağı Sivas”. Sonuçların en üstünde “Sponsorlu” yazanlar ise para verilerek öne çıkarılmış reklamlardır."
    ],
    adimlar: ["Sorunun konusunu bul.", "Ne öğrenmek istediğini söyleyen kelimeyi ekle.", "Gereksiz kelimeleri çıkar.", "Sonuç kötüyse kelimeleri değiştir."]
  },
  "guvenilir-kaynak": {
    gorsel: "bil-arama",
    metin: [
      "İnternette herkes bir şey yazabilir, bu yüzden her bilgi doğru değildir. Bir kaynağın güvenilir olup olmadığını anlamak için birkaç soru sorarız.",
      "Kim yazmış? Bir bakanlık, üniversite, müze ya da ansiklopedi mi, yoksa adı belli olmayan biri mi? Ne zaman yazılmış? Başka güvenilir kaynaklar da aynı şeyi söylüyor mu?",
      "“Herkes bunu paylaşmalı!” gibi bağıran başlıklar ve kaynağı belli olmayan ekran görüntüleri dikkat etmen gereken işaretlerdir."
    ]
  },
  "gercek-mi-fikir-mi": {
    gorsel: "bil-arama",
    metin: [
      "Gerçek, doğru olup olmadığı kontrol edilebilen bilgidir: “Kızılırmak Türkiye'nin en uzun nehridir.” Fikir ise birinin düşüncesi ya da duygusudur: “Kızılırmak en güzel nehirdir.”",
      "Fikirlerde çoğu zaman “bence”, “en güzel”, “harika”, “sıkıcı” gibi kelimeler geçer. Bir yazıyı okurken hangi cümlelerin gerçek, hangilerinin fikir olduğunu ayırmak doğru karar vermene yardım eder."
    ]
  },

  /* ---------- İnternette güvenlik ---------- */
  sifre: {
    gorsel: "bil-guvenlik",
    metin: [
      "Şifre hesabının anahtarıdır. Güçlü bir şifre uzundur ve tahmin edilemez: adın, doğum günün ya da 123456 gibi şifreler saniyeler içinde bulunur.",
      "Kolay hatırlanan ama güçlü bir şifre için birkaç ilgisiz kelimeyi birleştirip araya rakam ve işaret ekleyebilirsin: Bulut7-Kalem!Elma gibi.",
      "Şifreni arkadaşlarınla bile paylaşma, sadece ailenle paylaş. Her hesap için farklı şifre kullanmak, biri ele geçirilirse ötekileri korur."
    ],
    biliyor: "Bir şifreye tek bir karakter eklemek, onu tahmin etmek için gereken denemeyi onlarca kat artırır."
  },
  "kisisel-bilgi": {
    gorsel: "bil-guvenlik",
    metin: [
      "Kişisel bilgi seni bulmayı ya da tanımayı sağlayan bilgidir: tam adın, ev adresin, okulun, telefon numaran, şifren, nerede olduğun.",
      "İnternette tanımadığın kişilerle bu bilgileri paylaşma. En sevdiğin renk, sevdiğin oyun ya da bir çizim gibi seni bulmaya yaramayan şeyler paylaşılabilir.",
      "Emin olmadığında kendine sor: “Bunu tanımadığım biri görse bana ulaşabilir mi?” Cevap evetse paylaşma ve bir büyüğüne danış."
    ]
  },
  "supheli-mesaj": {
    gorsel: "bil-guvenlik",
    metin: [
      "Bazı mesajlar seni kandırıp şifreni ya da bilgilerini almak için yazılır. Bunlara oltalama denir.",
      "Şüpheli mesajlarda çoğu zaman acele ettirme (“hemen tıkla!”), büyük ödül (“bedava telefon kazandın!”), korkutma (“hesabın kapanacak!”) ve şifre isteme vardır.",
      "Böyle bir mesaj gelince bağlantıya tıklama, cevap verme ve bir büyüğüne göster. Gerçek şirketler şifreni mesajla istemez."
    ]
  },
  "sahte-site": {
    gorsel: "bil-guvenlik",
    metin: [
      "Sahte siteler gerçeklerine çok benzer; en kolay ayırt etme yolu adres çubuğunu okumaktır.",
      "Adresin asıl adını, ilk eğik çizgiden (/) hemen önce gelen kısımda ara: giris.okulum.gov.tr'de asıl ad okulum.gov.tr'dir. okulum-giris.xyz ya da okuIum.gov.tr (küçük l yerine büyük I) gibi küçük farklar bir uyarıdır.",
      "Adres çubuğundaki kilit simgesi bağlantının şifreli olduğunu gösterir ama sitenin gerçek olduğunu garanti etmez. Şüphelendiğinde siteyi kendin yazarak aç."
    ]
  },

  /* ---------- Robotla tanış (okul öncesi) ---------- */
  "robot-parcalari": {
    metin: ["Robot da bizim gibi parçalardan oluşur. Gözleri sensörlerdir, etrafı görür. Tekerlekleri onu yürütür.", "Beyni küçük bir bilgisayardır, ne yapacağına o karar verir. Pili de ona enerji verir, tıpkı yemeğin bize verdiği gibi."]
  },
  "robot-yonleri": {
    metin: ["Robot ne yapacağını kendi bilmez; ona adım adım söyleriz. Bu adımların sırasına program denir.", "İleri, sağa, sola, aşağı: her ok robota bir adım söyler. Sıra yanlış olursa robot da yanlış yere gider."]
  },
  "robot-duyulari": {
    metin: ["Biz gözümüzle görür, kulağımızla duyarız. Robot bunları sensörleriyle yapar.", "Işık sensörü aydınlığı, ses sensörü sesi, engel sensörü önündeki duvarı hisseder."]
  },
  "robot-dansi": {
    metin: ["Tekrar eden sıraya örüntü denir: sağ, sol, sağ, sol…", "Örüntüyü bulursan sıradakini tahmin edebilirsin. Robotlar da tekrar eden işleri böyle yapar."]
  }
};
