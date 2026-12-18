/* Okul öncesi · Robi ile Yol Bul · Bölge 1: Sıralama (Bahçe). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_1: OoBolgeGirdisi = {
  no: 1,
  ad: "Sıralama",
  yer: "Bahçe",
  dost: "Karabaş",
  dostTanim: "Kangal yavrusu",
  izgara: "3×3",
  hedefNesne: "kemik",
  varisNesne: "Karabaş'ın kulübesi",
  hikaye: ["Karabaş kemiğini bahçede unuttu!", "Önce ne yapmalıyız? Adım adım bulalım."],
  sevinc: "Kemiğim geldi! Teşekkürler, sen çok iyi bir arkadaşsın!",
  palet: ["R", "D"],
  gorseller: [{ad: "bg-bahce", tanim: "Bahçe arka planı (çimen, çiçek tarhı, çit)"}, {ad: "karabas-bekliyor", tanim: "Karabaş: kuyruğunu sallayıp bekliyor"}, {ad: "karabas-seviniyor", tanim: "Karabaş: zıplayıp seviniyor"}, {ad: "nesne-kemik", tanim: "Kemik"}, {ad: "engel-cicek-tarhi", tanim: "Engel: çiçek tarhı"}, {ad: "kulube-karabas", tanim: "Karabaş'ın kulübesi (varış)"}, {ad: "sira-uyan", tanim: "Sıralama: çocuk yataktan kalkıyor"}, {ad: "sira-yika", tanim: "Sıralama: çocuk yüzünü yıkıyor"}, {ad: "sira-kahvalti", tanim: "Sıralama: çocuk kahvaltı ediyor"}, {ad: "sira-fide", tanim: "Sıralama: fide dikiliyor"}, {ad: "sira-sula", tanim: "Sıralama: fide sulanıyor"}, {ad: "sira-topla", tanim: "Sıralama: domates toplanıyor"}, {ad: "sira-karabas-gor", tanim: "Sıralama: Karabaş kemiği görüyor"}, {ad: "sira-karabas-al", tanim: "Sıralama: Karabaş kemiği ağzına alıyor"}, {ad: "sira-karabas-gotur", tanim: "Sıralama: Karabaş kemiği kulübesine götürüyor"}],
  bolumler: [
    {no: 1, tur: "sirala", rol: "tanisma", ad: "Sabah", yonerge: "Sabah ne yaparız? Resimleri sırayla trene koy.", yardim: "Önce uyanırız. İlk resim hangisi?", kartlar: [{gorsel: "sira-uyan", cumle: "Uyanırım."}, {gorsel: "sira-yika", cumle: "Yüzümü yıkarım."}, {gorsel: "sira-kahvalti", cumle: "Kahvaltı ederim."}], karisik: [2, 0, 1]},
    {no: 2, tur: "sirala", rol: "oyun", ad: "Fide", yonerge: "Bahçede domates yetiştirelim. Resimleri sırayla trene koy.", yardim: "Önce fideyi toprağa dikeriz.", kartlar: [{gorsel: "sira-fide", cumle: "Fideyi dikeriz."}, {gorsel: "sira-sula", cumle: "Sularız."}, {gorsel: "sira-topla", cumle: "Domatesleri toplarız."}], karisik: [1, 2, 0]},
    {no: 3, tur: "sirala", rol: "oyun", ad: "Karabaş'ın kemiği", yonerge: "Karabaş kemiğini kulübesine götürüyor. Resimleri sırayla trene koy.", yardim: "Karabaş önce kemiği görür.", kartlar: [{gorsel: "sira-karabas-gor", cumle: "Kemiği görür."}, {gorsel: "sira-karabas-al", cumle: "Ağzına alır."}, {gorsel: "sira-karabas-gotur", cumle: "Kulübesine götürür."}], karisik: [2, 1, 0]},
    {no: 4, tur: "yol", rol: "tanisma", ad: "Bir adım", yonerge: "Kemik Robi'nin hemen yanında. Sağ oku koy ve Robi'yi yürüt.", yardim: "Bir sağ ok yeter. Oku koy, yeşil düğmeye bas.", harita: ["   ", "RH ", "   "], palet: ["R"], cozum: "R"},
    {no: 5, tur: "yol", rol: "oyun", ad: "İki adım", yonerge: "Kemik biraz uzakta. Robi kaç adım atmalı?", yardim: "Kareleri birlikte sayalım: bir, iki. İki sağ ok koy.", harita: ["   ", "R H", "   "], palet: ["R"], cozum: "RR"},
    {no: 6, tur: "yol", rol: "oyun", ad: "Say ve koy", yonerge: "Tepside üç ok var ama hepsi gerekmiyor. Kareleri say, yeteri kadar ok koy.", yardim: "Robi ile kemik arasında iki kare var. İki ok yeter.", harita: ["R H", "# #", "   "], palet: ["R"], cozum: "RR", tepsi: {R: 3}},
    {no: 7, tur: "yol", rol: "tanisma", ad: "Aşağı ok", yonerge: "Yeni ok: aşağı! Kemik Robi'nin sağında ve aşağısında.", yardim: "Önce sağa, sonra aşağı gidelim.", harita: ["R  ", " H ", "   "], palet: ["R", "D"], cozum: "RD"},
    {no: 8, tur: "yol", rol: "oyun", ad: "Çiçeklere basma", yonerge: "Çiçek tarhına basmadan kemiğe git.", yardim: "Önce iki kez sağa, sonra aşağı.", harita: ["R  ", "# H", "   "], palet: ["R", "D"], cozum: "RRD"},
    {no: 9, tur: "yol", rol: "oyun", ad: "Uzun yol", yonerge: "Kemik bahçenin öbür köşesinde. Robi önce aşağı inmeli.", yardim: "İki aşağı, iki sağ.", harita: ["R #", " # ", "  H"], palet: ["R", "D"], cozum: "DDRR"},
    {no: 10, tur: "yol", rol: "hata", ad: "Bir ok fazla", yonerge: "Robi çite çarpıyor: programda bir ok fazla. Fazla oku çıkar.", yardim: "Robi kemiğe vardıktan sonra hâlâ yürüyor mu? Sondaki oklara bak.", harita: ["R  ", "# H", "   "], palet: ["R", "D"], cozum: "RRD", baslangic: "RRRD", degisiklik: 1},
    {no: 11, tur: "yol", rol: "oyun", ad: "İki kemik", yonerge: "Bahçede iki kemik var. İkisini de topla.", yardim: "Önce yakındaki kemik, sonra öbürü.", harita: ["RH ", "  H", "   "], palet: ["R", "D"], cozum: "RRD"},
    {no: 12, tur: "yol", rol: "oyun", ad: "Köşe köşe", yonerge: "İki kemik de başka köşede. İkisini de topla.", yardim: "Aşağı inerken ilk kemiği alırsın.", harita: ["R  ", "H #", "  H"], palet: ["R", "D"], cozum: "DDRR"},
    {no: 13, tur: "yol", rol: "senlik", ad: "Şenlik: kemik eve", yonerge: "Kemiği al ve Karabaş'ın kulübesine götür.", yardim: "Önce kemiğe, sonra kulübeye.", harita: ["RH ", "#  ", "  F"], palet: ["R", "D"], cozum: "RRDD"},
  ],
};
