/* Kişiler ve konuşmalar. Görev adımları konuşmaları kimlikleriyle çağırır. */
import type { Kisi, Konusma } from "../gorev/tipler";

export const KISILER: Record<string, Kisi> = {
  anlatici: { id: "anlatici", ad: "", renk: "#5b4fc4" },
  kahraman: { id: "kahraman", ad: "Sen", renk: "#e8590c" },
  karabas: { id: "karabas", ad: "Karabaş", renk: "#8a5a2b" },
  hoca: { id: "hoca", ad: "Selim Hoca", renk: "#1f7a5a" },
  halil: { id: "halil", ad: "Halil Dayı", renk: "#9a5b2e" },
  bekci: { id: "bekci", ad: "Bekçi Kemal Amca", renk: "#2f5f8a" },
  balikci: { id: "balikci", ad: "Balıkçı Rıza Amca", renk: "#3d6b5a" }
};

export const KONUSMALAR: Record<string, Konusma[]> = {
  giris: [
    { kisi: "anlatici", metin: "Kangal'da, köyün yukarısındaki çoban kampında bir sonbahar akşamüstü. Akademideki hocan, yaylada çalışan Selim Hoca'ya robot parçaları götürmeni istedi." },
    { kisi: "anlatici", metin: "Yol uzun: önce Sivas'a, Kızılırmak'ın kıyısına; sonra ormandaki kulübeye ve Hafik Gölü'ne. Yalnız gitme; kampta seni bekleyen biri var." }
  ],
  karabas: [
    { kisi: "karabas", metin: "Hav! Hav!" },
    { kisi: "halil", ifade: "gulumse", metin: "Bu Karabaş. Anası sürümü bekler, o da büyüyünce bekleyecek. Seni sevdi galiba." },
    { kisi: "kahraman", ifade: "gulumse", metin: "Karabaş! Benimle gelir misin? Yolda bir dostum olsun." },
    { kisi: "halil", metin: "Götür. Kangal köpeği hem yol bilir hem sürü korur; seni de korur." }
  ],
  sandik: [
    { kisi: "anlatici", metin: "Sandığın içinde bir gözlük ve katlanmış bir not var: \"Çobanın fenerine bak. Kulübenin yolu gece çok karanlık olur.\"" }
  ],
  cadir: [
    { kisi: "halil", ifade: "dusunceli", metin: "Gece sürünün başında fenerle beklerim. Ama fenerin ampulü yandı, köyde yenisi yok." },
    { kisi: "kahraman", ifade: "dusunceli", metin: "Masada bir Arduino, bir LED ve birkaç direnç var. Feneri LED'le yeniden yapabilirim." }
  ],
  fener: [
    { kisi: "anlatici", metin: "LED yandı! Halil Dayı feneri tepedeki direğe astı. Kamp, senin yazdığın programla aydınlanıyor." },
    { kisi: "halil", ifade: "gulumse", metin: "Eline sağlık. Al, bu küçüğü de sen kullan: yolda lazım olur." }
  ],
  "fener-bozuk": [
    { kisi: "halil", ifade: "dusunceli", metin: "Fener bir yanıyor bir sönüyor. Masaya dönüp koduna bir bakar mısın?" }
  ],
  "yolculuk-sivas": [
    { kisi: "anlatici", metin: "Köy minibüsü seni ve Karabaş'ı Sivas'a bıraktı. Kızılırmak şehrin hemen dışından akıyor." }
  ],
  "egri-varis": [
    { kisi: "anlatici", metin: "Eğri Köprü, Kızılırmak'ın üstünde yüzyıllardır duruyor. Ortasından kıvrılıp yön değiştiriyor; adını bu kıvrımdan alıyor." }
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
  "mors-dogru": [
    { kisi: "anlatici", metin: "Karşı yakada usta elini salladı ve onarım iskelesini kenara çekti. Yol açık!" }
  ],
  "mors-yanlis": [
    { kisi: "bekci", ifade: "dusunceli", metin: "Olmadı; usta anlamadı. Uzun ışık kısanın üç katı kadar sürmeli. Bir daha dene." }
  ],
  "yolculuk-orman": [
    { kisi: "anlatici", metin: "Kızılırmak boyunca batıya yürüdün. Hava karardı; kıyıdaki ormanın ötesinde, yamaçta bir kulübenin ışığı yanıyor." }
  ],
  orman: [
    { kisi: "anlatici", metin: "Pusulan kuzeyi gösteriyor. Taş köprüden geç; kulübe kıyı ormanının ve korunun ötesinde, yamaçta. Yanlış yöne saparsan Karabaş havlayarak seni uyarır." }
  ],
  "yolculuk-hafik": [
    { kisi: "anlatici", metin: "Ertesi gün Selim Hoca'nın gösterdiği yoldan Hafik'e yürüdün. Gölün kıyısında, iskelenin başında yaşlı bir balıkçı ağlarını topluyor." }
  ],
  balikci: [
    { kisi: "balikci", ifade: "gulumse", metin: "Hoş geldin! Selim Hoca seni anlatmıştı. Ben bu gölde kırk yıldır balık tutarım." },
    { kisi: "balikci", ifade: "dusunceli", metin: "Akşam olunca iskelenin feneri yanmalı; kayıklar karanlıkta kıyıyı bulsun. Ama ben her akşam yakmayı unutuyorum." },
    { kisi: "kahraman", ifade: "dusunceli", metin: "Fener kendiliğinden yansa? Işığı ölçen bir sensörle yapabilirim." },
    { kisi: "balikci", ifade: "gulumse", metin: "Masada bir LDR var, ışık sensörü. Hava kararınca kendi kendine yanan bir fener kurarsan gölün bütün balıkçıları sana teşekkür eder." }
  ],
  iskele: [
    { kisi: "anlatici", metin: "LED karanlıkta yandı, aydınlıkta söndü. Rıza Amca feneri iskelenin başındaki direğe astı." }
  ],
  "iskele-aksam": [
    { kisi: "balikci", metin: "Şimdi oturup akşamı bekleyelim. Bakalım fenerin kendiliğinden yanacak mı?" }
  ],
  "iskele-yandi": [
    { kisi: "anlatici", metin: "Güneş batarken fener kendiliğinden yandı. Gölün öbür ucundaki kayıklar ışığa doğru dönmeye başladı." },
    { kisi: "balikci", ifade: "gulumse", metin: "Gördün mü! Artık hiç unutmayacağım. Divriği kapısı gölün güneybatısındaki tepede; yolun açık olsun." }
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
  "kuzu-2": [
    { kisi: "anlatici", metin: "Kuzu bir evin dibinde, toprak damdan sarkan otları yiyordu. Kucağına aldın." }
  ],
  "kuzu-3": [
    { kisi: "halil", ifade: "gulumse", metin: "Aferin! Bizim köyde evlerin damı topraktır; üstünde ot biter, kuzular da çok sever. Al bakalım, bu kart senin." }
  ],
  "kemer-1": [
    { kisi: "bekci", ifade: "gulumse", metin: "Bu köprü yüzyıllardır ayakta. Kemerlerini hiç saydın mı? Kıyıya in, say bakalım; doğru bilirsen sana köprünün kartını vereyim." }
  ],
  "kemer-2": [
    { kisi: "anlatici", metin: "Bekçi Kemal Amca uzaktan el salladı: doğru saydın!" }
  ],
  "hoyuk-1": [
    { kisi: "anlatici", metin: "Dürbünle gölün kıyısındaki tepeye baktın: Pılır Höyük. Binlerce yıl önce insanlar burada, suya çakılan ahşap kazıkların üstüne evler kurmuş." }
  ],
  "kulube-kapi": [
    { kisi: "anlatici", metin: "Kapıyı yaşlı bir bilim insanı açtı." }
  ],
  "kulube-karabas": [
    { kisi: "anlatici", metin: "Karabaş ateşin yanına kıvrıldı bile." }
  ],
  kulube: [
    { kisi: "hoca", ifade: "gulumse", metin: "Hoş geldin! Akademiden geleceğini biliyordum. Ben Selim; yayladaki eski madende robotlarla çalışıyorum." },
    { kisi: "hoca", ifade: "dusunceli", metin: "Ama dışarısı dondurucu. Yola çıkmadan önce havanın sıcaklığını ölçmeliyiz. Masadaki DHT11 sensörünü bağlar mısın?" }
  ],
  bere: [
    { kisi: "hoca", ifade: "saskin", metin: "Eksi on iki derece! Bu soğukta bere ve atkı olmadan yaylada çok çabuk üşürsün. Al, bunlar senin." },
    { kisi: "hoca", ifade: "gulumse", metin: "Önce Hafik Gölü'ne uğra; iskele bekçisinin sana ihtiyacı var. Gölün öbür ucundaki Divriği kapısından yaylaya çıkarsın. Maden istasyonunda seni bekliyorum." }
  ],
  yayla: [
    { kisi: "anlatici", metin: "Yayla karla kaplı. Eski maden izi karın altında kaybolmuş; istasyon tepenin yamacında." }
  ],
  istasyon: [
    { kisi: "hoca", ifade: "gulumse", metin: "Geldin! Büyük mBot'u madene götürmemiz lazım ama yol karla kapandı. Yalnız yerdeki siyah iz hâlâ görünüyor." },
    { kisi: "hoca", ifade: "dusunceli", metin: "mBot'a çizgi izlemeyi öğret: iki gözü neyi görürse ne yapacağını kurallarla yaz. Önce masadaki küçük pistte dene." }
  ],
  surus: [
    { kisi: "hoca", ifade: "gulumse", metin: "Programın büyük mBot'a yüklendi. Sıkı tutun!" }
  ]
};
