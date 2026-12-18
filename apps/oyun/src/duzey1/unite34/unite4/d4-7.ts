import { mbot, eger, hareket, hareketSure, dur, kars, uzaklik } from "../dsl";
import type { Ders } from "../tipler";
import { MEB4, kit, GUVENLIK_MBOT, labirent } from "./ortak";

const BLOK = ["mbot_hareket", "mbot_hareket_sure", "mbot_uzaklik", "controls_if", "logic_compare", "kontrol_surekli"];
const MEYDAN_BLOK = [...BLOK, "mbot_dur", "mbot_bekle"];
const DUVARDA_DUR = mbot([], [eger([[kars(uzaklik(), "<", 8), [dur()]]], [hareket("ileri", 40)])]);
const YALNIZ_SAGA = mbot([], [eger([[kars(uzaklik(), "<", 8), [hareketSure("sag", 50, 0.36)]]], [hareket("ileri", 40)])]);
const DUZ = mbot([], [hareket("ileri", 40)]);

const ders: Ders = {
  kimlik: "d1-4-7", no: "4.7", ad: "Labirent robotu", unite: 4,
  hedef: "mBot'un mesafe sensörüyle öndeki duvarı algılatır; duvara gelince önce sağa bakan, sağ da kapalıysa sola dönen programla labirentten çıkar; dönüş süresinin kısa kalmasının robotu nasıl duvara sürttüğünü açıklar.",
  mebKod: MEB4,
  hikaye: ["Kale'nin altındaki eski tünellerde bir kuzu kaybolmuş.", "Tüneller dar ve karanlık. Robot duvarları sensörüyle görüp yolu bulacak!"],
  kavram: [
    "mBot'un önündeki mesafe sensörü önündeki duvara kaç santimetre kaldığını söyler.",
    "Labirentte kural basittir: önün açıksa ileri git. Duvara yaklaştıysan dur ve başka yöne dön.",
    "Robot önce sağa döner. Sağ taraf da kapalıysa sola döner; bunun için sağdan iki kat uzun döner.",
    "Dönüş süresi önemlidir: kısa dönen robot yarı yamuk kalır ve duvara sürter."
  ],
  biliyor: "Evleri süpüren robot süpürgeler de mobilyaları ve duvarları sensörleriyle algılayıp yön değiştirir.",
  etkinlik: [
    "Sıralar ve sandalyelerle sınıfta küçük bir labirent kurulur.",
    "Bir öğrenci gözleri kapalı \"robot\" olur. Elini önüne uzatır; eli duvara değince önce sağa, orası da kapalıysa sola döner.",
    "Çıkmaz sokağa giren robotun ne yapması gerektiği konuşulur: iki kez döner ve geri çıkar."
  ],
  ogretmen: [
    "Benzetimdeki labirent depodaki labirent pistidir (04 §6). Robotta yalnız öndeki mesafe sensörü vardır.",
    "İçerik belgesindeki \"sağ duvarı izle\" bu yüzden \"önce sağa bak\" kuralıyla yapılır: duvara gelince sağa döner, sağ da kapalıysa sola döner.",
    "Benzetimde labirent dar bir ayar aralığında geçer: 8 cm eşik ve 0,36 sn dönüş. Eşik 10 cm ya da üstüne çıkınca robot kayar ve çıkar; bu yüzden sahnelerde bu sayılar hazır verilir.",
    "8. sahnedeki hata: dönüş süresi 0,2 sn; robot tam dönemeden ilerler, duvara sürter ve süre biter."
  ],
  gorseller: [
    ["labirent", "Labirent pisti (depodaki 3B model), yukarıdan"],
    ["tunel-kuzu", "Taş tünelin içinde bekleyen kuzu"],
    ["mesafe-sensoru-mbot", "mBot'un önündeki mesafe sensörü ve duvara giden ses dalgası"],
    ["duvar-onde", "Durum kartı: önde duvar, sağ açık"],
    ["duvar-onde-sag-kapali", "Durum kartı: önde ve sağda duvar, sol açık"],
    ["yol-acik", "Durum kartı: önü açık koridor"],
    ["cikmaz-sokak", "Durum kartı: üç yanı kapalı çıkmaz sokak"]
  ],
  yeniBloklar: ["mbot_uzaklik", "mbot_hareket_sure"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Robot duvarı nasıl görür?", yonerge: "Robi mesafe sensörünü gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["mesafe-sensoru-mbot: sensör ses gönderir, ses duvara çarpıp geri döner.", "duvar-onde: robot duvara yaklaştıkça sayı küçülür."], sorular: [
        { soru: "Robot duvara yaklaşıyor. Mesafe sensörünün okuduğu sayı ne olur?", secenekler: ["Küçülür", "Büyür", "Değişmez"], dogru: 0, aciklama: "Duvar yaklaştıkça aradaki santimetre azalır." },
        { soru: "Önü açık uzun bir koridorda sensör ne okur?", resim: "yol-acik", secenekler: ["Büyük bir sayı", "Sıfır", "Hep 8"], dogru: 0, aciklama: "Önde duvar uzaktaysa sayı büyüktür." },
        { soru: "Robot hangi durumda dönmeli?", secenekler: ["Mesafe 8'den küçükken", "Mesafe 50'den büyükken", "Hiç dönmemeli"], dogru: 0, aciklama: "Duvara çok yaklaşınca döneriz." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Labirent şeması", yonerge: "Labirentten çıkan robotun akış şemasını tamamla.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "k1", tur: "karar", yazi: null }, { kimlik: "i", tur: "is", yazi: "İleri git" },
        { kimlik: "sg", tur: "is", yazi: null }, { kimlik: "k2", tur: "karar", yazi: "Sağ da kapalı mı?" }, { kimlik: "sl", tur: "is", yazi: null }
      ], oklar: [["b", "k1"], ["k1", "sg", "evet"], ["k1", "i", "hayır"], ["sg", "k2"], ["k2", "sl", "evet"], ["k2", "k1", "hayır"], ["i", "k1"], ["sl", "k1"]],
      kartlar: ["Önde duvar var mı?", "Sağa dön", "Sola dön (iki kat)", "Dur", "Geri git"], dogru: { k1: "Önde duvar var mı?", sg: "Sağa dön", sl: "Sola dön (iki kat)" } } },
    { no: 3, rol: "rehberli", tur: "mbot", pist: "labirent", ad: "Duvarda dur", yonerge: "Robot tünele giriyor. Önündeki duvar 8 cm'den yakınsa dursun, değilse ileri gitsin.", ipucu: "Eğer bloğuna: mesafe < 8 ise dur. Değilse ileri 40.",
      bloklar: [...BLOK, "mbot_dur"], baslangic: DUZ, cozum: DUVARDA_DUR, basari: { sonuc: "durdu", ilerleme: [0.15, 0.3] },
      yanlislar: [{ ad: "hep ileri", prog: DUZ }] },
    { no: 4, rol: "rehberli", tur: "mbot", pist: "labirent", ad: "Önce sağa bak", yonerge: "Robot duvarda sağa dönüyor ama sağ da kapalıysa takılıyor. Sağ da kapalıysa sola dönme kuralını ekle.", ipucu: "Sağa döndükten sonra: mesafe < 30 ise sola 50 güçle 0,72 saniye dön.",
      bloklar: BLOK, baslangic: YALNIZ_SAGA, cozum: labirent(), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "yalnız sağa", prog: YALNIZ_SAGA }, { ad: "hep ileri", prog: DUZ }] },
    { no: 5, rol: "rehberli", tur: "kart", ad: "Robot ne yapar?", yonerge: "Her durumda robot ne yapar? Durum kartlarını doğru harekete taşı.",
      veri: { tur: "ayir", kutular: ["İleri gider", "Sağa döner", "Sola döner"], kartlar: [
        { ad: "Önü açık", simge: "yol-acik", kutu: "İleri gider", neden: "Mesafe büyük, duvar uzakta." },
        { ad: "Önde duvar, sağ açık", simge: "duvar-onde", kutu: "Sağa döner", neden: "Önce sağa bakar; sağ açık." },
        { ad: "Önde ve sağda duvar", simge: "duvar-onde-sag-kapali", kutu: "Sola döner", neden: "Sağ da kapalı; iki kat dönüp sola geçer." },
        { ad: "Çıkmaz sokak", simge: "cikmaz-sokak", kutu: "Sola döner", neden: "Sola döner, orası da kapalıysa bir daha döner ve geri çıkar." }
      ] } },
    { no: 6, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Robotu labirentte gözledik. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Mesafe", "Robot ne yapmalı", "Gördüğüm"], satirlar: [
        { ad: "uzak", girdi: "40 cm", islem: null, cikti: "İleri gitti", secenekler: ["İleri gider", "Sağa döner", "Durur"], dogru: "İleri gider" },
        { ad: "yakin", girdi: "5 cm, sağ açık", islem: "Sağa döner", cikti: null, secenekler: ["Sağa döndü", "Duvara çarptı", "Geri gitti"], dogru: "Sağa döndü" },
        { ad: "kapali", girdi: null, islem: "Sola döner", cikti: "Sola döndü", secenekler: ["5 cm, sağ da kapalı", "40 cm", "Önü açık"], dogru: "5 cm, sağ da kapalı" }
      ] } },
    { no: 7, rol: "serbest", tur: "mbot", pist: "labirent", ad: "Kuzuyu bul", yonerge: "Program alanı boş. Duvarda önce sağa, sağ kapalıysa sola dönen programı kendin yazıp kuzuya ulaş.", ipucu: "Eşik 8 cm, dönüşler 50 güçle 0,36 ve 0,72 saniye.",
      bloklar: BLOK, baslangic: mbot([], []), cozum: labirent(), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "yalnız sağa", prog: YALNIZ_SAGA }] },
    { no: 8, rol: "hata", tur: "mbot", pist: "labirent", ad: "Duvara sürtüyor", yonerge: "Robot dönüyor ama hep yarı yamuk kalıyor ve duvara sürtüyor. Programdaki hatayı bul.", ipucu: "Dönüş süresine bak: robot tam köşeyi dönebiliyor mu?",
      bloklar: BLOK, baslangic: labirent(8, 0.2), cozum: labirent(), basari: { sonuc: "tamam" }, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "mbot", pist: "labirent", ad: "Nazik dönüş", yonerge: "Kuzu ürkmesin: robot duvara gelince önce dursun ve yarım saniye beklesin, sonra dönsün. Robot yine çıkışa ulaşsın.", ipucu: "Duvar dalının başına dur ve 0,5 saniye bekle bloklarını ekle.",
      bloklar: MEYDAN_BLOK, baslangic: labirent(), cozum: labirent(8, 0.36, { durBak: true }), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "eşik 10 cm", prog: labirent(10) }, { ad: "kısa dönüş", prog: labirent(8, 0.2) }] },
    kit(10, "Karton labirent", "Kartonlarla küçük bir labirent kurun ve gerçek mBot'u deneyin. Öğretmenin 4. sahnedeki programı mBot'a yüklesin.", 4, [["mbot", 1], ["karton", 1]],
      ["Kartonları bantla dikerek koridorları robotun iki katı genişlikte bir labirent kurun.", "Öğretmenin 4. sahnenin programını mBot'a yüklesin.", "Robotu girişe koy, anahtarı aç ve izle.", "Robot duvara sürterse dönüş süresini biraz artırıp yeniden dene."],
      GUVENLIK_MBOT, "ogretmen")
  ]
};
export default ders;
