import { mbot, hareket } from "../dsl";
import type { Ders } from "../tipler";
import { MEB4, kit, GUVENLIK_MBOT, SUMO_TAM, SUMO_ARA, SUMO_KENAR, SUMO_KENARSIZ } from "./ortak";

const BLOK = ["mbot_hareket", "mbot_hareket_sure", "mbot_cizgi", "mbot_uzaklik", "controls_if", "logic_compare", "logic_negate", "kontrol_surekli"];
const ILERI = mbot([], [hareket("ileri", 50)]);
const YALNIZ_DON = mbot([], [hareket("sag", 67)]);

const ders: Ders = {
  kimlik: "d1-4-8", no: "4.8", ad: "Mini sumo", unite: 4,
  hedef: "Çizgi sensörüyle ringin beyaz kenarını algılatıp robotu geri çektirir; dönerek rakibi arayan ve mesafe sensörü rakibi görünce ileri iten programı yazar; kenar kuralının neden önce sorulduğunu açıklar.",
  mebKod: MEB4,
  hikaye: ["Şenliğin en sevilen yarışması başlıyor: robot güreşi!", "Kural tek: rakibini ringin dışına it, ama kendin düşme."],
  kavram: [
    "Sumo ringi siyahtır, kenarında beyaz bir şerit vardır. Çizgi sensörü beyazı görünce robot kenardadır.",
    "Kenardaki robot önce geri çekilir, sonra döner. Bu kural en önce sorulur, çünkü ringden düşen robot hemen kaybeder.",
    "Rakip yoksa robot olduğu yerde döner ve mesafe sensörüyle etrafı tarar.",
    "Mesafe sensörü 50 cm'den yakın bir şey görürse rakip oradadır: robot tam güçle ileri iter."
  ],
  biliyor: "Japonya'daki robot sumo yarışmalarında robotlar saniyenin küçük bir kesrinde karar verir; bazıları rakibin altına girmek için ince bir kepçe taşır.",
  etkinlik: [
    "Yere tebeşir ya da bantla bir daire çizilir. İki öğrenci el ele değil, omuz omuza durup birbirini nazikçe dairenin dışına itmeye çalışır.",
    "Gözü kapalı oyuncuya bir arkadaşı yalnız \"kenar\" ve \"rakip önünde\" der; oyuncu bu iki söze göre hareket eder.",
    "Hangi sözün daha önemli olduğu konuşulur: kenarı duymayan oyuncu daireden çıkar."
  ],
  ogretmen: [
    "Benzetimde dört rakip var: bekleyen (hiç kıpırdamaz), arayan (döner ve görünce iter), kaçan (kenarda dolaşır) ve saldıran (doğrudan gelir).",
    "Ölçütler: \"kal\" ringden düşmemek, \"yen\" en az bir raunt almak, \"maç\" maçı kazanmak.",
    "Tam program (kenar, rakip, değilse dön) dört rakibi de yener. Saldıran rakibe karşı benzetim bir rauntta biter; bu normaldir.",
    "8. sahnedeki hata: kenar kuralı yok; robot rakibi ararken ringin dışına çıkar."
  ],
  gorseller: [
    ["sumo-ringi", "Sumo ringi (depodaki 3B model): siyah daire, beyaz kenar şeridi"],
    ["senlik-bayraklari", "Köy meydanında şenlik bayrakları"],
    ["sumo-kenar", "Durum kartı: robotun çizgi sensörü beyaz kenarın üstünde"],
    ["sumo-rakip-onde", "Durum kartı: rakip robot mesafe sensörünün önünde"],
    ["sumo-bos", "Durum kartı: ring boş görünüyor, rakip yanda"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Sumo kuralları", yonerge: "Robi sumo ringini gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["sumo-ringi: ring siyah, kenarında beyaz şerit var.", "sumo-rakip-onde: mesafe sensörü rakibi görünce sayı küçülür."], sorular: [
        { soru: "Robotun çizgi sensörü beyazı gördü. Robot nerede?", resim: "sumo-kenar", secenekler: ["Ringin kenarında", "Rakibin önünde", "Ringin ortasında"], dogru: 0, aciklama: "Beyaz şerit yalnız kenarda var." },
        { soru: "Mesafe sensörü 20 cm okuyor. Ne demek?", resim: "sumo-rakip-onde", secenekler: ["Önde rakip var", "Ring boş", "Robot düştü"], dogru: 0, aciklama: "Yakında bir şey var: rakip." },
        { soru: "Önde rakip yok. Robot ne yapmalı?", resim: "sumo-bos", secenekler: ["Dönerek aramalı", "Durmalı", "Hep geri gitmeli"], dogru: 0, aciklama: "Dönerken sensör etrafı tarar." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Sumo şeması", yonerge: "Sumo robotunun akış şemasını tamamla. Önce hangi soru sorulmalı?",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "k1", tur: "karar", yazi: null }, { kimlik: "g", tur: "is", yazi: null },
        { kimlik: "k2", tur: "karar", yazi: "Rakip 50 cm'den yakın mı?" }, { kimlik: "i", tur: "is", yazi: null }, { kimlik: "d", tur: "is", yazi: "Sağa dön (ara)" }
      ], oklar: [["b", "k1"], ["k1", "g", "evet"], ["k1", "k2", "hayır"], ["k2", "i", "evet"], ["k2", "d", "hayır"], ["g", "k1"], ["i", "k1"], ["d", "k1"]],
      kartlar: ["Kenarda mıyım?", "Geri çekil ve dön", "Tam güçle ileri it", "Dur", "Bekle"], dogru: { k1: "Kenarda mıyım?", g: "Geri çekil ve dön", i: "Tam güçle ileri it" } } },
    { no: 3, rol: "rehberli", tur: "sumo", rakip: "bekleyen", olcut: "kal", ad: "Ringde kal", yonerge: "Robot ileri gidiyor ve ringden düşüyor. Kenarı görünce geri çekilip dönsün, değilse ileri gitsin.", ipucu: "Eğer: değil (ikisi siyah) ise geri 78 güçle 0,25 sn, sonra sağa 67 güçle 0,25 sn.",
      bloklar: BLOK, baslangic: ILERI, cozum: SUMO_KENAR, yanlislar: [{ ad: "hep ileri", prog: ILERI }] },
    { no: 4, rol: "rehberli", tur: "sumo", rakip: "bekleyen", olcut: "yen", ad: "Rakibi bul", yonerge: "Robot olduğu yerde dönüyor ama rakibi görse de itmiyor. Rakip 50 cm'den yakınsa tam güçle ileri gitsin.", ipucu: "Eğer: mesafe < 50 ise ileri 100. Değilse sağa 67.",
      bloklar: BLOK, baslangic: YALNIZ_DON, cozum: SUMO_ARA, yanlislar: [{ ad: "yalnız dönüyor", prog: YALNIZ_DON }] },
    { no: 5, rol: "serbest", tur: "sumo", rakip: "arayan", olcut: "yen", ad: "Arayan rakip", yonerge: "Bu rakip de seni arıyor. Kenar, rakip ve arama kurallarını birleştir ve en az bir raunt kazan.", ipucu: "Kenar kuralı en üstte olsun.",
      bloklar: BLOK, baslangic: SUMO_KENAR, cozum: SUMO_TAM, yanlislar: [{ ad: "yalnız kenar", prog: SUMO_KENAR }, { ad: "hep ileri", prog: ILERI }] },
    { no: 6, rol: "serbest", tur: "sumo", rakip: "kacan", olcut: "mac", ad: "Kaçan rakip", yonerge: "Bu rakip kenarda dolaşıp kaçıyor. Program alanı boş; tam programı yazıp maçı kazan.",
      bloklar: BLOK, baslangic: mbot([], []), cozum: SUMO_TAM, yanlislar: [{ ad: "hep ileri", prog: ILERI }, { ad: "yalnız dönüyor", prog: YALNIZ_DON }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Hangi kural?", yonerge: "Her durumda hangi kural çalışır? Durum kartlarını doğru kurala taşı.",
      veri: { tur: "ayir", kutular: ["Kenar kuralı", "Rakip kuralı", "Arama"], kartlar: [
        { ad: "Çizgi sensörü beyaz görüyor", simge: "sumo-kenar", kutu: "Kenar kuralı", neden: "Robot kenarda; geri çekilir." },
        { ad: "Mesafe 20 cm", simge: "sumo-rakip-onde", kutu: "Rakip kuralı", neden: "Rakip önde; ileri iter." },
        { ad: "Mesafe 90 cm, zemin siyah", simge: "sumo-bos", kutu: "Arama", neden: "Rakip görünmüyor; döner." },
        { ad: "Rakip önde ve sensör beyaz görüyor", simge: "sumo-kenar", kutu: "Kenar kuralı", neden: "Kenar kuralı önce sorulur; robot düşmemek için çekilir." }
      ] } },
    { no: 8, rol: "hata", tur: "sumo", rakip: "bekleyen", olcut: "kal", ad: "Kenarda durmuyor", yonerge: "Robot rakibi ararken ringden düşüyor. Programda eksik olan kuralı bul.", ipucu: "Robot beyaz kenarı görünce ne yapmalı?",
      bloklar: BLOK, baslangic: SUMO_KENARSIZ, cozum: SUMO_TAM, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "sumo", rakip: "saldiran", olcut: "mac", ad: "Şampiyon", yonerge: "Son rakip doğrudan üstüne geliyor. Programı baştan yazıp bu maçı kazan.", ipucu: "Program alanı boş. Üç kuralı sırayla yaz: kenar, rakip, arama.",
      bloklar: BLOK, baslangic: mbot([], []), cozum: SUMO_TAM, yanlislar: [{ ad: "yalnız kenar", prog: SUMO_KENAR }, { ad: "hep ileri", prog: ILERI }] },
    kit(10, "Gerçek ringde", "Sınıftaki sumo ringinde iki gerçek mBot'u karşılaştırın. Öğretmenin 5. sahnedeki programı iki robota da yüklesin.", 5, [["mbot", 2], ["sumo-ringi", 1]],
      ["İki robotu ringin karşılıklı iki yanına, birbirine sırtı dönük koy.", "Öğretmenin 5. sahnenin programını iki robota da yüklesin.", "Öğretmen \"başla\" deyince iki robotun anahtarını aynı anda aç.", "Ringden düşen robotu hemen kapat. Üç raunt oynayın."],
      [...GUVENLIK_MBOT, "Maç sırasında ellerini ringin içine sokma; robotu ancak kapattıktan sonra al."], "ogretmen")
  ]
};
export default ders;
