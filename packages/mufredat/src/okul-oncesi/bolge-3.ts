/* Okul öncesi · Robi ile Yol Bul · Bölge 3: Tekrar (Tarla). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_3: OoBolgeGirdisi = {
  no: 3,
  ad: "Tekrar",
  yer: "Tarla",
  dost: "Pıtırcık",
  dostTanim: "kirpi",
  izgara: "4×4",
  hedefNesne: "elma",
  varisNesne: "Pıtırcık'ın yuvası",
  hikaye: ["Pıtırcık elmalara yetişemiyor!", "Aynı adımı kaç kez atmalı? Noktaları sayalım."],
  sevinc: "Ne çok elma! Kışa hazırım, teşekkürler!",
  palet: ["R", "L", "U", "D", "tekrar"],
  gorseller: [{ad: "bg-tarla", tanim: "Tarla (ekin sıraları, korkuluk)"}, {ad: "pitircik-bekliyor", tanim: "Pıtırcık: burnunu kaldırmış bekliyor"}, {ad: "pitircik-seviniyor", tanim: "Pıtırcık: sırtında elmalarla seviniyor"}, {ad: "nesne-elma", tanim: "Elma"}, {ad: "engel-saman", tanim: "Engel: saman balyası"}, {ad: "yuva-kirpi", tanim: "Kirpi yuvası (varış)"}, {ad: "blok-tekrar", tanim: "Tekrar bloğu: içine ok konan halka, üstünde 2-4 nokta"}, {ad: "ritim-nokta", tanim: "Nokta kartları: 2, 3, 4 nokta"}, {ad: "ritim-animasyon", tanim: "Robi alkışlıyor ve zıplıyor (ritim animasyonu)"}],
  bolumler: [
    {no: 1, tur: "ritim", rol: "tanisma", ad: "Alkış", yonerge: "Robi alkışlayacak, dikkatle dinle. Kaç alkış duyduysan o kadar noktalı karta dokun.", yardim: "Bir daha dinleyelim. Parmaklarınla say.", sorular: [2, 3, 2], secenekler: [2, 3, 4], hareket: "alkis"},
    {no: 2, tur: "ritim", rol: "oyun", ad: "Zıplama", yonerge: "Robi zıplayacak, dikkatle izle. Kaç zıplama gördüysen o kadar noktalı karta dokun.", yardim: "Robi yavaşça bir daha zıplıyor. Birlikte sayalım.", sorular: [3, 4, 2, 4], secenekler: [2, 3, 4], hareket: "ziplama"},
    {no: 3, tur: "ritim", rol: "oyun", ad: "Sen alkışla", yonerge: "Karttaki noktaları say. Robi'nin elmasına o kadar dokun.", yardim: "Her noktaya bir kez dokunalım.", sorular: [3, 2, 4], secenekler: [2, 3, 4], hareket: "dokun", tersYon: true},
    {no: 4, tur: "yol", rol: "tanisma", ad: "Tekrar bloğu", yonerge: "Yeni blok: tekrar! İçine bir ok koy, noktalar kadar tekrar eder.", yardim: "Sağ oku halkanın içine koy. Noktaya dokunarak iki nokta yap.", harita: ["R H ", "    ", "    ", "    "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(R)", tepsi: {R: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 5, tur: "yol", rol: "oyun", ad: "Yukarı tırman", yonerge: "Elma tarlanın tepesinde. Tek ok ve tekrar bloğuyla git.", yardim: "Yukarı oku halkaya koy, üç nokta yap.", harita: ["H   ", "    ", "    ", "R   "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(U)", tepsi: {U: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 6, tur: "yol", rol: "oyun", ad: "Sola koş", yonerge: "Elma solda. Tekrar bloğunun noktalarını doğru ayarla.", yardim: "Sol ok ve üç nokta.", harita: ["    ", "H  R", "    ", "    "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(L)", tepsi: {L: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 7, tur: "yol", rol: "oyun", ad: "Aşağı in", yonerge: "Elma aşağıda. Kaç nokta gerekiyor?", yardim: "Aşağı ok ve iki nokta.", harita: [" R  ", "    ", " H  ", "    "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(D)", tepsi: {D: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 8, tur: "yol", rol: "oyun", ad: "Ekin sırası", yonerge: "Saman balyalarının arasından elmaya koş.", yardim: "Sağ ok ve üç nokta.", harita: ["####", "    ", "R  H", "####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(R)", tepsi: {R: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 9, tur: "yol", rol: "oyun", ad: "Tekrar ve bir ok", yonerge: "Önce aşağı in, sonra bir adım sağa. Tekrar bloğundan sonra bir ok daha koy.", yardim: "Aşağı ok üç kez tekrar, sonra bir sağ ok.", harita: ["R#  ", " #  ", " #  ", " H  "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(D)R", tepsi: {D: 1, R: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 10, tur: "yol", rol: "hata", ad: "Eksik nokta", yonerge: "Robi elmaya varmadan duruyor: tekrar bloğunda bir nokta eksik. Noktayı düzelt.", yardim: "Kareleri say. Kaç nokta gerekiyor?", harita: ["####", "    ", "R  H", "####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(R)", baslangic: "2(R)", tepsi: {R: 1, tekrar: 1}, degisiklik: 1},
    {no: 11, tur: "yol", rol: "oyun", ad: "İki tekrar", yonerge: "Önce sağa, sonra aşağı. İki tekrar bloğunu arka arkaya koy.", yardim: "Sağ ok üç kez, aşağı ok üç kez.", harita: ["R   ", "### ", "### ", "   H"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(R)3(D)", tepsi: {R: 1, D: 1, tekrar: 2}, tekrarZorunlu: true},
    {no: 12, tur: "yol", rol: "oyun", ad: "Önce aşağı", yonerge: "Bu kez önce aşağı inmelisin. İki tekrar bloğunun noktalarını ayarla.", yardim: "Aşağı ok iki kez, sağ ok üç kez.", harita: ["R## ", " ## ", "   H", "    "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(D)3(R)", tepsi: {D: 1, R: 1, tekrar: 2}, tekrarZorunlu: true},
    {no: 13, tur: "yol", rol: "senlik", ad: "Şenlik: elma yuvaya", yonerge: "Elmayı al ve Pıtırcık'ın yuvasına götür.", yardim: "Sağ ok iki kez, aşağı ok üç kez.", harita: ["RH  ", "## #", "## #", "##F#"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(R)3(D)", tepsi: {R: 1, D: 1, tekrar: 2}, tekrarZorunlu: true},
  ],
};
