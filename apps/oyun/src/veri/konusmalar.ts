/* Kişiler ve konuşmalar. Görev adımları konuşmaları kimlikleriyle çağırır. */
import type { Kisi, Konusma } from "../gorev/tipler";

export const KISILER: Record<string, Kisi> = {
  anlatici: { id: "anlatici", ad: "", renk: "#5b4fc4" },
  kahraman: { id: "kahraman", ad: "Sen", renk: "#e8590c" },
  karabas: { id: "karabas", ad: "Karabaş", renk: "#8a5a2b" },
  hoca: { id: "hoca", ad: "Selim Hoca", renk: "#1f7a5a" },
  halil: { id: "halil", ad: "Halil Dayı", renk: "#9a5b2e" },
  bekci: { id: "bekci", ad: "Bekçi Kemal Amca", renk: "#2f5f8a" },
  balikci: { id: "balikci", ad: "Balıkçı Rıza Amca", renk: "#3d6b5a" },
  makasci: { id: "makasci", ad: "Makasçı Ahmet Usta", renk: "#2a3550" },
  degirmenci: { id: "degirmenci", ad: "Değirmenci Hasan Dayı", renk: "#8a6a44" },
  "cini-ustasi": { id: "cini-ustasi", ad: "Çini ustası Zehra Hanım", renk: "#1f8f8a" },
  gorevli: { id: "gorevli", ad: "Müze görevlisi Elif Hanım", renk: "#7a2e3e" }
};

export const KONUSMALAR: Record<string, Konusma[]> = {
  karabas: [
    { kisi: "karabas", metin: "Hav! Hav!" },
    { kisi: "halil", ifade: "gulumse", metin: "Bu Karabaş. Anası sürümü bekler, o da büyüyünce bekleyecek. Seni sevdi galiba." },
    { kisi: "kahraman", ifade: "gulumse", metin: "Karabaş! Benimle gelir misin? Yolda bir dostum olsun." },
    { kisi: "halil", metin: "Götür. Kangal köpeği hem yol bilir hem sürü korur; seni de korur." }
  ],
  cadir: [
    { kisi: "halil", ifade: "dusunceli", metin: "Gece sürünün başında fenerle beklerim. Ama fenerin ampulü yandı, köyde yenisi yok." },
    { kisi: "kahraman", ifade: "dusunceli", metin: "Masada bir Arduino, bir LED ve birkaç direnç var. Feneri LED'le yeniden yapabilirim." }
  ],
  fener: [
    { kisi: "halil", ifade: "gulumse", metin: "Eline sağlık. Al, bu küçüğü de sen kullan: yolda lazım olur." }
  ],
  "fener-bozuk": [
    { kisi: "halil", ifade: "dusunceli", metin: "Fener bir yanıyor bir sönüyor. Masaya dönüp koduna bir bakar mısın?" }
  ],
  bekci: [
    { kisi: "bekci", ifade: "gulumse", metin: "Hoş geldin evlat. Köprünün ortasında taş onarımı var, usta karşı yakada çalışıyor." },
    { kisi: "bekci", ifade: "dusunceli", metin: "Geçmek için ustanın izni lazım. Telsizimiz bozuldu; ustayla ışıkla, Mors alfabesiyle anlaşıyoruz." },
    { kisi: "kahraman", ifade: "saskin", metin: "Mors alfabesi mi?" },
    { kisi: "bekci", metin: "Her harf kısa ve uzun ışıklardan oluşur. Kısaya \"nokta\", uzuna \"çizgi\" denir. Bir buton ve bir LED'le kendi Mors fenerini kurarsan ustaya cevap verebilirsin." }
  ],
  mors: [
    { kisi: "anlatici", metin: "Butona bastıkça LED yanıyor. Artık ışıkla konuşabilirsin." }
  ],
  "mors-cevap": [
    { kisi: "bekci", metin: "Bak, usta bir şey soruyor: uzun, kısa, uzun. Bu \"K\" harfi; \"hazır mısın?\" demek." },
    { kisi: "bekci", ifade: "gulumse", metin: "Aynısını geri gönder: uzun, kısa, uzun. Butona (E) basılı tut, bırak." }
  ],
  "mors-yanlis": [
    { kisi: "bekci", ifade: "dusunceli", metin: "Olmadı; usta anlamadı. Uzun ışık kısanın üç katı kadar sürmeli. Bir daha dene." }
  ],
  orman: [
    { kisi: "anlatici", metin: "Pusulan kuzeyi gösteriyor. Taş köprüden geç; kulübe kıyı ormanının ve korunun ötesinde, yamaçta. Yanlış yöne saparsan Karabaş havlayarak seni uyarır." }
  ],
  balikci: [
    { kisi: "balikci", ifade: "gulumse", metin: "Hoş geldin! Selim Hoca seni anlatmıştı. Ben bu gölde kırk yıldır balık tutarım." },
    { kisi: "balikci", ifade: "dusunceli", metin: "Akşam olunca iskelenin feneri yanmalı; kayıklar karanlıkta kıyıyı bulsun. Ama ben her akşam yakmayı unutuyorum." },
    { kisi: "kahraman", ifade: "dusunceli", metin: "Fener kendiliğinden yansa? Işığı ölçen bir sensörle yapabilirim." },
    { kisi: "balikci", ifade: "gulumse", metin: "Masada bir LDR var, ışık sensörü. Hava kararınca kendi kendine yanan bir fener kurarsan gölün bütün balıkçıları sana teşekkür eder." }
  ],
  "iskele-aksam": [
    { kisi: "balikci", metin: "Şimdi oturup akşamı bekleyelim. Bakalım fenerin kendiliğinden yanacak mı?" }
  ],
  "iskele-yandi": [
    { kisi: "balikci", ifade: "gulumse", metin: "Gördün mü! Artık hiç unutmayacağım. Sivas dolmuşu, yolun başındaki duraktan kalkar; yolun açık olsun." }
  ],
  "iskele-erken": [
    { kisi: "balikci", ifade: "dusunceli", metin: "Fener daha güneş batmadan yandı. Eşiği biraz düşürmek gerek; masaya dönüp bakar mısın?" }
  ],
  "iskele-yanmadi": [
    { kisi: "balikci", ifade: "dusunceli", metin: "Hava karardı ama fener yanmadı. Eşik çok düşük olabilir ya da devrede bir sorun var; masaya dönüp bakalım." }
  ],
  /* yan görevler */
  "kuzu-1": [
    { kisi: "halil", ifade: "dusunceli", metin: "Akşam sürüyü sayarken bir kuzu eksik çıktı. Köyün evleri arasına kaçmış olmalı. Görürsen bana getirir misin?" }
  ],
  "kuzu-3": [
    { kisi: "halil", ifade: "gulumse", metin: "Aferin! Bizim köyde evlerin damı topraktır; üstünde ot biter, kuzular da çok sever. Al bakalım, bu kart senin." }
  ],
  "kemer-1": [
    { kisi: "bekci", ifade: "gulumse", metin: "Bu köprü yüzyıllardır ayakta. Kemerlerini hiç saydın mı? Kıyıya in, say bakalım; doğru bilirsen sana köprünün kartını vereyim." }
  ],
  kulube: [
    { kisi: "hoca", ifade: "gulumse", metin: "Hoş geldin! Akademiden geleceğini biliyordum. Ben Selim; yayladaki eski madende robotlarla çalışıyorum." },
    { kisi: "hoca", ifade: "dusunceli", metin: "Ama dışarısı dondurucu. Yola çıkmadan önce havanın sıcaklığını ölçmeliyiz. Masadaki DHT11 sensörünü bağlar mısın?" }
  ],
  bere: [
    { kisi: "hoca", ifade: "saskin", metin: "Eksi on iki derece! Bu soğukta bere ve atkı olmadan yaylada çok çabuk üşürsün. Al, bunlar senin." },
    { kisi: "hoca", ifade: "gulumse", metin: "Önce Hafik Gölü'ne uğra; iskelenin balıkçısının sana ihtiyacı var. Oradan dolmuşla Sivas'a geç: şehirdeki ustalara yardım edersen robotun için parça verirler. Sonra Divriği trenine bin; maden istasyonunda seni bekliyorum." }
  ],
  istasyon: [
    { kisi: "hoca", ifade: "gulumse", metin: "Geldin! Büyük mBot'u madene götürmemiz lazım ama yol karla kapandı. Yalnız yerdeki siyah iz hâlâ görünüyor." },
    { kisi: "hoca", ifade: "dusunceli", metin: "mBot'a çizgi izlemeyi öğret: iki gözü neyi görürse ne yapacağını kurallarla yaz. Önce masadaki küçük pistte dene." }
  ],
  surus: [
    { kisi: "hoca", ifade: "gulumse", metin: "Programın büyük mBot'a yüklendi. Sıkı tutun!" }
  ],
  /* 2. perde: Sivas şehri */
  makasci: [
    { kisi: "makasci", ifade: "gulumse", metin: "Hoş geldin! Ben makasçı Ahmet Usta. Selim Hoca seni anlattı; ama önce bir derdimizi dinle." },
    { kisi: "makasci", ifade: "dusunceli", metin: "Şu hemzemin geçidin bariyeri bozuldu. Tren gelince bariyer inmeli, iki kırmızı lamba da sırayla yanıp sönmeli; yoksa yoldan geçen treni görmeyebilir." },
    { kisi: "kahraman", ifade: "dusunceli", metin: "Bariyeri bir servo motorla indirebilirim. Trenin geldiğini nereden anlarız?" },
    { kisi: "makasci", ifade: "gulumse", metin: "Rayın üstünde bir pedal var; tren üstünden geçerken basılır, buton gibi. Masada kartın, servon ve iki lamban hazır." }
  ],
  "gar-bekle": [
    { kisi: "makasci", metin: "Düzeneği geçide taktık. Gel, geçidin yanında bekleyelim; Divriği'den gelen yolcu treni birazdan burada." }
  ],
  "gar-tamam": [
    { kisi: "makasci", ifade: "gulumse", metin: "Tam zamanında indi, tam zamanında kalktı! Al bu servoyu, robotunda lazım olur." },
    { kisi: "makasci", metin: "Değirmenci Hasan Dayı kanalının kapağından şikâyetçiydi. Değirmeni şehrin güneyinde, Mısmılırmak çayının kıyısında." }
  ],
  "gar-gec": [
    { kisi: "makasci", ifade: "saskin", metin: "Tren geldiğinde bariyer inmemişti; makinist frene bastı! Pedal basılınca bariyer hemen inmeli. Masaya dönüp programa bakalım." }
  ],
  "gar-lamba": [
    { kisi: "makasci", ifade: "dusunceli", metin: "Bariyer indi ama lambalar sırayla yanıp sönmedi. Biri yanarken öbürü sönmeli. Masaya dönelim." }
  ],
  "gar-kalkmadi": [
    { kisi: "makasci", ifade: "dusunceli", metin: "Tren geçti ama bariyer kalkmadı; arabalar bekliyor. Pedal bırakılınca bariyer 90 dereceye dönmeli." }
  ],
  degirmenci: [
    { kisi: "degirmenci", ifade: "gulumse", metin: "Gel evlat, gel! Ben Hasan; bu değirmen dedemden kaldı. Su şu ahşap arktan akar, çarkı çevirir; çark da içerideki taşları döndürür, buğday un olur." },
    { kisi: "degirmenci", ifade: "dusunceli", metin: "Ama kanalın kapağı sıkıştı. Çok açarsam su çarkı zorlar, az açarsam çark dönmez. Kapağı bir düğmeyle ayarlayabilsem…" },
    { kisi: "kahraman", ifade: "gulumse", metin: "Bir potansiyometreyle yaparız! Düğmeyi ne kadar çevirirsen servo kapağı o kadar açar." }
  ],
  "degirmen-kanal": [
    { kisi: "degirmenci", metin: "Düzeneği kapağa taktık. Kanalın başına gel, düğmeyi sen çevir: çark ne yavaş ne hızlı dönsün." }
  ],
  "degirmen-tamam": [
    { kisi: "degirmenci", ifade: "gulumse", metin: "İşte böyle! Çark türkü söyler gibi dönüyor. Al şu potansiyometreyi, bende fazlası var." },
    { kisi: "degirmenci", metin: "Gök Medrese'deki çini ustası Zehra Hanım ışıkla renk deniyormuş. Şehir merkezine çıkan yol değirmenin kuzeyinden geçer." }
  ],
  "degirmen-donmuyor": [
    { kisi: "degirmenci", ifade: "dusunceli", metin: "Düğmeyi çevirdin ama kapak kıpırdamadı. Programı masada bir daha deneyelim: kapak düğmeyi izlemeli." }
  ],
  "cini-ustasi": [
    { kisi: "cini-ustasi", ifade: "gulumse", metin: "Hoş geldin! Ben Zehra; Gök Medrese'nin çinilerini onarıyoruz. Bu medrese 1271'de yapıldı; adını firuze renkli çinilerinden alır." },
    { kisi: "cini-ustasi", ifade: "dusunceli", metin: "Panodaki üç çini kırılmış. Yenisini fırınlamadan önce renklerini ışıkla deniyorum: firuze, lacivert ve beyaz." },
    { kisi: "kahraman", ifade: "gulumse", metin: "RGB LED'le her rengi yapabilirim! Kırmızı, yeşil ve mavi ışığı karıştırırım." },
    { kisi: "cini-ustasi", ifade: "gulumse", metin: "O zaman masaya buyur. Renkleri tutturursan ışığı panoya birlikte tutarız." }
  ],
  "medrese-pano": [
    { kisi: "cini-ustasi", metin: "Işığı panoya tutalım; bakalım renkler eksik çinilere uyacak mı?" }
  ],
  "medrese-tamam": [
    { kisi: "cini-ustasi", ifade: "gulumse", metin: "Üçü de tuttu! Panonun eksikleri tamamlandı. Al, bu RGB LED senin." },
    { kisi: "cini-ustasi", metin: "Kongre Binası'ndaki müzenin rehber robotu bozulmuş; görevli Elif Hanım yardım arıyordu. Bina caddenin kuzey ucunda." }
  ],
  "medrese-eksik": [
    { kisi: "cini-ustasi", ifade: "dusunceli", metin: "Bazı renkler tutmadı. Firuze az kırmızı, çok yeşil, çok mavidir; lacivert neredeyse yalnız mavi. Masaya dönelim." }
  ],
  gorevli: [
    { kisi: "gorevli", ifade: "gulumse", metin: "Merhaba! Ben Elif, müzenin görevlisiyim. Bu bina 1892'de lise olarak yapıldı; 1919'da Sivas Kongresi burada toplandı." },
    { kisi: "gorevli", ifade: "dusunceli", metin: "Rehber robotumuz ziyaretçileri girişten kongre salonuna götürürdü, ama programı silindi. Yerde çizgi yok; robot yolunu süreyle bulmalı." },
    { kisi: "kahraman", ifade: "gulumse", metin: "Derste yaptığımız gibi: iki saniye ileri git, sola dön, sonra yine ileri… Deneye deneye süreleri bulurum." }
  ],
  "kongre-tur": [
    { kisi: "gorevli", metin: "Rotayı yükledik. Meydana müzenin katını çizdik; robot ziyaretçi gibi kapıya kadar gitsin bakalım." }
  ],
  "kongre-tamam": [
    { kisi: "gorevli", ifade: "gulumse", metin: "Harika! Robot tam kapıda durdu. Al bu tekerlek takımını; robotun için." },
    { kisi: "gorevli", metin: "Selim Hoca da aradı: Divriği treni gardan kalkmak üzere. Gara giden yol caddenin ortasından ayrılır." }
  ],
  "kongre-cikti": [
    { kisi: "gorevli", ifade: "dusunceli", metin: "Robot duvara değdi. Dönme süresini ya da ileri gitme süresini biraz değiştirip masada yeniden dene." }
  ]
};
