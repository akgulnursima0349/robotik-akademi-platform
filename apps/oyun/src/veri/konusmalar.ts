/* Kişiler ve konuşmalar. Görev adımları konuşmaları kimlikleriyle çağırır. */
import type { Kisi, Konusma } from "../gorev/tipler";

export const KISILER: Record<string, Kisi> = {
  anlatici: { id: "anlatici", ad: "", renk: "#5b4fc4" },
  kahraman: { id: "kahraman", ad: "Sen", renk: "#e8590c" },
  karabas: { id: "karabas", ad: "Karabaş", renk: "#8a5a2b" },
  hoca: { id: "hoca", ad: "Selim Hoca", renk: "#1f7a5a" },
  halil: { id: "halil", ad: "Halil Dayı", renk: "#9a5b2e" },
  bekci: { id: "bekci", ad: "Bekçi Kemal Amca", renk: "#2f5f8a" }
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
    { kisi: "hoca", ifade: "gulumse", metin: "Divriği kapısından geçince yaylaya çıkarsın. Maden istasyonunda seni bekliyorum." }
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
