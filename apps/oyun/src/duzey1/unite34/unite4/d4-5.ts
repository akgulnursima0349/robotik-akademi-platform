import { mbot, eger, hareket, dur, cizgi } from "../dsl";
import type { Ders } from "../tipler";
import { MEB4, kit, GUVENLIK_MBOT, izle } from "./ortak";

const BLOK = ["mbot_hareket", "mbot_dur", "mbot_cizgi", "controls_if", "kontrol_surekli"];
const DUZ = mbot([], [eger([[cizgi("ikisi-siyah"), [hareket("ileri", 50)]]], [dur()])]);

const ders: Ders = {
  kimlik: "d1-4-5", no: "4.5", ad: "Çizgi izleyen robot 1", unite: 4,
  hedef: "mBot'un iki çizgi sensörünün okuduğu dört durumu tanır; düz ve kavisli pistte robotu siyah çizginin üstünde tutan programı yazar; sensörlerin ters bağlanmasının etkisini açıklar.",
  mebKod: MEB4,
  hikaye: ["Değirmenden meydana un taşıyan robot yolu hep kaçırıyor.", "Yere siyah bir çizgi çektik. Robot çizgiyi izlerse hiç kaybolmaz!"],
  kavram: [
    "mBot'un altında iki çizgi sensörü vardır: sol ve sağ. Her biri altındaki yerin siyah mı beyaz mı olduğunu söyler.",
    "Dört durum vardır: ikisi siyah, yalnız sol siyah, yalnız sağ siyah, ikisi beyaz.",
    "İkisi siyahsa robot çizginin tam üstündedir: ileri gider. Yalnız sol siyahsa çizgi solda kalmıştır: sola döner. Yalnız sağ siyahsa sağa döner.",
    "Robot bu soruları saniyede pek çok kez sorar; küçük düzeltmelerle çizgide kalır."
  ],
  biliyor: "Büyük fabrikalarda ve hastanelerde malzeme taşıyan robotlar da yerdeki çizgileri ya da manyetik şeritleri izler.",
  etkinlik: [
    "Yere bantla bir çizgi çekilir. Bir öğrenci gözleri bağlı \"robot\" olur, iki arkadaşı \"sol sensör\" ve \"sağ sensör\" olup yalnız \"siyah\" ya da \"beyaz\" der.",
    "Robot yalnız sensörlerin sözüne göre adım atar: ikisi siyahsa ileri, sol siyahsa sola.",
    "İkinci turda sensörler yer değiştirir (sol sensör sağa geçer). Robotun neden çizgiden kaçtığı konuşulur."
  ],
  ogretmen: [
    "Benzetimde üç pist var: düz, hafif kavisli ve depodaki masa pisti (çizgide kesik yerler olan). Pist tarifleri 04 §6'da.",
    "Düz pistte yalnız \"ikisi siyahsa ileri\" kuralı yeter; kavisli pistte üç kural gerekir; masa pistinde dördüncü kural (ikisi beyazsa ileri) gerekir.",
    "8. sahnedeki hata: sol siyahken sağa, sağ siyahken sola dönülüyor; bu, sensörler ters takılmış gibi davranır."
  ],
  gorseller: [
    ["cizgi-pisti", "Çizgi pisti (depodaki 3B model): düz, kavisli ve masa pistleri"],
    ["cizgi-sensoru-foto", "mBot'un altındaki çizgi sensörü fotoğrafı ve iki ışık noktası"],
    ["cizgi-sensoru-sembol", "Dört durum kartı: iki daire (sol, sağ) siyah ya da beyaz"],
    ["un-robotu", "Değirmenden meydana un çuvalı taşıyan mBot"],
    ["durum-ikisi-siyah", "Durum kartı: robot çizginin üstünde, iki sensör siyah"],
    ["durum-sol-siyah", "Durum kartı: çizgi solda, yalnız sol sensör siyah"],
    ["durum-sag-siyah", "Durum kartı: çizgi sağda, yalnız sağ sensör siyah"],
    ["durum-ikisi-beyaz", "Durum kartı: robot çizginin dışında, iki sensör beyaz"],
    ["kavis-sol", "Sola kıvrılan çizgi ve sol sensörün çizgiye değdiği an"]
  ],
  yeniBloklar: ["mbot_cizgi"],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Sensör ne görüyor?", yonerge: "Robi çizgi sensörünün okuduklarını gösteriyor. Her resimde sensörlerin ne okuduğunu seç.",
      veri: { tur: "sec", onGosteri: ["cizgi-sensoru-foto: sensörün iki ışık noktası yanar.", "cizgi-sensoru-sembol: robot çizgide kayarken daireler siyah ve beyaz olur.", "cizgi-pisti: robot pistte düz bölümden kavise doğru ilerler."], sorular: [
        { soru: "Robot çizginin tam üstünde. Sensörler ne okur?", resim: "durum-ikisi-siyah", secenekler: ["İkisi siyah", "Yalnız sol siyah", "İkisi beyaz"], dogru: 0, aciklama: "Çizgi iki sensörün de altında." },
        { soru: "Robot biraz sağa kaymış, çizgi solunda kalmış. Sensörler ne okur?", resim: "durum-sol-siyah", secenekler: ["Yalnız sağ siyah", "Yalnız sol siyah", "İkisi siyah"], dogru: 1, aciklama: "Çizgi yalnız sol sensörün altında." },
        { soru: "Robot çizgiden tamamen çıkmış. Sensörler ne okur?", resim: "durum-ikisi-beyaz", secenekler: ["İkisi siyah", "İkisi beyaz", "Yalnız sağ siyah"], dogru: 1, aciklama: "İki sensörün altı da beyaz zemin." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Hangi yöne?", yonerge: "Her durumda robot ne yapmalı? Durum kartlarını doğru harekete taşı.",
      veri: { tur: "ayir", kutular: ["İleri git", "Sola dön", "Sağa dön"], kartlar: [
        { ad: "İkisi siyah", simge: "durum-ikisi-siyah", kutu: "İleri git", neden: "Robot çizginin üstünde." },
        { ad: "Yalnız sol siyah", simge: "durum-sol-siyah", kutu: "Sola dön", neden: "Çizgi solda kaldı; sola dönerek geri döneriz." },
        { ad: "Yalnız sağ siyah", simge: "durum-sag-siyah", kutu: "Sağa dön", neden: "Çizgi sağda kaldı." },
        { ad: "Yol sola kıvrılıyor, sol sensör siyah", simge: "kavis-sol", kutu: "Sola dön", neden: "Kavis başlayınca önce sol sensör çizgiyi görür." }
      ] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Çizgi izleme şeması", yonerge: "Çizgi izleyen robotun akış şemasını tamamla.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "k1", tur: "karar", yazi: "İkisi siyah mı?" }, { kimlik: "i", tur: "is", yazi: null },
        { kimlik: "k2", tur: "karar", yazi: null }, { kimlik: "sl", tur: "is", yazi: null }, { kimlik: "sg", tur: "is", yazi: "Sağa dön" }
      ], oklar: [["b", "k1"], ["k1", "i", "evet"], ["k1", "k2", "hayır"], ["k2", "sl", "evet"], ["k2", "sg", "hayır"], ["i", "k1"], ["sl", "k1"], ["sg", "k1"]],
      kartlar: ["İleri git", "Yalnız sol siyah mı?", "Sola dön", "Dur", "Geri git"], dogru: { i: "İleri git", k2: "Yalnız sol siyah mı?", sl: "Sola dön" } } },
    { no: 4, rol: "rehberli", tur: "mbot", pist: "duz", ad: "Düz çizgi", yonerge: "Robot düz çizginin başında. İki sensör siyahsa ileri gitsin, değilse dursun.", ipucu: "Eğer bloğuna çizgi sensörü \"ikisi siyah\" koy.",
      bloklar: BLOK, baslangic: mbot([], [eger([[cizgi("ikisi-siyah"), []]], [dur()])]), cozum: DUZ, basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "geri", prog: mbot([], [hareket("geri", 50)]) }] },
    { no: 5, rol: "rehberli", tur: "mbot", pist: "kavis", ad: "Hafif kavis", yonerge: "Yol önce sola, sonra sağa kıvrılıyor. Sağ sensör siyahsa sağa dönme kuralını ekle.", ipucu: "Değilse eğer: yalnız sağ siyah ise sağa 40 güçle dön.",
      bloklar: BLOK, baslangic: izle(50, 40, { sagYok: true }), cozum: izle(), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "yalnız sola dönüyor", prog: izle(50, 40, { sagYok: true }) }, { ad: "hep ileri", prog: mbot([], [hareket("ileri", 50)]) }] },
    { no: 6, rol: "serbest", tur: "mbot", pist: "kavis", ad: "Kendin yaz", yonerge: "Program alanı boş. Üç kuralı kendin yazarak robotu kavisli pistin sonuna götür.",
      bloklar: BLOK, baslangic: mbot([], []), cozum: izle(), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "dönüşler yok", prog: DUZ }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Robotu pistte gözledik. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Sensörler", "Robot ne yapmalı", "Gördüğüm"], satirlar: [
        { ad: "ikisi", girdi: "İkisi siyah", islem: null, cikti: "İleri gitti", secenekler: ["İleri gider", "Sola döner", "Durur"], dogru: "İleri gider" },
        { ad: "sol", girdi: "Yalnız sol siyah", islem: "Sola döner", cikti: null, secenekler: ["Sola döndü", "Pistten çıktı", "Geri gitti"], dogru: "Sola döndü" },
        { ad: "sag", girdi: null, islem: "Sağa döner", cikti: "Sağa döndü", secenekler: ["Yalnız sağ siyah", "İkisi beyaz", "İkisi siyah"], dogru: "Yalnız sağ siyah" }
      ] } },
    { no: 8, rol: "hata", tur: "mbot", pist: "kavis", ad: "Sensörler ters", yonerge: "Robot ilk kavişte çizgiden kaçıyor; sanki sensörleri ters takılmış. Programdaki hatayı bul.", ipucu: "Sol sensör siyahsa çizgi hangi tarafta kalmıştır?",
      bloklar: BLOK, baslangic: izle(50, 40, { ters: true }), cozum: izle(), basari: { sonuc: "tamam" }, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "mbot", pist: "masa", ad: "Kesik çizgi", yonerge: "Masa pistinde çizginin kesik olduğu yerler var; orada iki sensör de beyaz görür. Robot kesik yerlerde de ileri gitsin.", ipucu: "Dördüncü kural: ikisi beyazsa ileri.",
      bloklar: BLOK, baslangic: izle(), cozum: izle(50, 40, { beyaz: true }), basari: { sonuc: "tamam" },
      yanlislar: [{ ad: "dördüncü kural yok", prog: izle() }] },
    kit(10, "Gerçek pistte", "Sınıftaki çizgi pistinde gerçek mBot'u dene. Öğretmenin 6. sahnedeki programı mBot'a yüklesin.", 6, [["mbot", 1], ["cizgi-pisti", 1]],
      ["mBot'un anahtarını kapalıyken pistin başına, çizginin tam üstüne koy.", "Öğretmenin 6. sahnenin programını mBot'a yüklesin.", "Anahtarı aç ve robotu izle: kavisleri dönebiliyor mu?", "Robot çizgiden çıkarsa hızı (güç sayısını) azaltıp yeniden dene."],
      GUVENLIK_MBOT, "ogretmen")
  ]
};
export default ders;
