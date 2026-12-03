/* Kişiler ve konuşmalar. Görev adımları konuşmaları kimlikleriyle çağırır. */
import type { Kisi, Konusma } from "../gorev/tipler";

export const KISILER: Record<string, Kisi> = {
  anlatici: { id: "anlatici", ad: "", renk: "#5b4fc4" },
  kahraman: { id: "kahraman", ad: "Sen", renk: "#e8590c" },
  karabas: { id: "karabas", ad: "Karabaş", renk: "#8a5a2b" },
  hoca: { id: "hoca", ad: "Selim Hoca", renk: "#1f7a5a" }
};

export const KONUSMALAR: Record<string, Konusma[]> = {
  giris: [
    { kisi: "anlatici", metin: "Kızılırmak'ın kıyısında bir sonbahar akşamüstü. Akademideki hocan, yaylada çalışan bir bilim insanına parça götürmeni istedi." },
    { kisi: "anlatici", metin: "Yol uzun: önce ormanı geçip kulübeye, sonra karlı yaylaya. Yalnız gitme; nehir kıyısında seni bekleyen biri var." }
  ],
  karabas: [
    { kisi: "karabas", metin: "Hav! Hav!" },
    { kisi: "kahraman", ifade: "gulumse", metin: "Karabaş! Benimle gelir misin? Ormanda bir dostum olsun." },
    { kisi: "anlatici", metin: "Karabaş kuyruğunu sallayıp yanına geldi. Kangal çoban köpekleri yolu ve sürüyü korumakta ustadır." }
  ],
  sandik: [
    { kisi: "anlatici", metin: "Sandığın içinde bir gözlük ve katlanmış bir not var: \"Çadırdaki masada el feneri kurmayı unutma. Orman gece çok karanlık olur.\"" }
  ],
  cadir: [
    { kisi: "kahraman", ifade: "dusunceli", metin: "Hava kararıyor. Masada bir Arduino, bir LED ve birkaç direnç var." },
    { kisi: "kahraman", metin: "Devreyi kurup kodu yazarsam kendi el fenerimi yapabilirim." }
  ],
  fener: [
    { kisi: "anlatici", metin: "LED yandı! Karabaş havlayıp ormanın girişine koştu." }
  ],
  orman: [
    { kisi: "anlatici", metin: "Pusulan kuzeyi gösteriyor. Köprüden geç; kulübe kıyı ormanının ve korunun ötesinde, yamaçta. Yanlış yöne saparsan Karabaş havlayarak seni uyarır." }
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
