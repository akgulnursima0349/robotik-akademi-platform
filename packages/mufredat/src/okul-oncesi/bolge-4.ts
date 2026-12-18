/* Okul öncesi · Robi ile Yol Bul · Bölge 4: Yol kur (Irmak kıyısı). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_4: OoBolgeGirdisi = {
  no: 4,
  ad: "Yol kur",
  yer: "Irmak kıyısı",
  dost: "Pul",
  dostTanim: "balık",
  izgara: "5×4",
  hedefNesne: "mektup",
  varisNesne: "karşı kıyıdaki arkadaş",
  hikaye: ["Köprü yıkılmış! Pul karşı kıyıdaki arkadaşına mektup gönderemiyor.", "Önce taşlarla yolu kuralım, sonra yürüyelim."],
  sevinc: "Mektubum arkadaşıma ulaştı! Su gibi sevindim!",
  palet: ["R", "L", "U", "D", "tekrar"],
  gorseller: [{ad: "bg-irmak", tanim: "Kızılırmak kıyısı (kamışlar, karşı kıyı)"}, {ad: "pul-bekliyor", tanim: "Pul: sudan başını çıkarmış bekliyor"}, {ad: "pul-seviniyor", tanim: "Pul: sudan sıçrıyor"}, {ad: "kopru-tasi", tanim: "Köprü taşı (suya konunca basılabilir)"}, {ad: "su-animasyon", tanim: "Su hücresi (dalgalanan)"}, {ad: "nesne-mektup", tanim: "Mektup"}, {ad: "pul-arkadas", tanim: "Pul'un arkadaşı (varış)"}, {ad: "engel-kaya", tanim: "Engel: kaya"}],
  bolumler: [
    {no: 1, tur: "tas", rol: "tanisma", ad: "İlk taş", yonerge: "Robi suya giremez. Taşı suya koy, sonra yeşil düğmeye bas.", yardim: "Taşı Robi'nin geçeceği yere, tam önüne koy.", harita: ["  ~  ", "R ~ F", "  ~  ", "  ~  "], palet: ["R", "L", "U", "D"], cozum: "RRRR", tasSayisi: 1, taslar: [[2, 1]], kilitli: true},
    {no: 2, tur: "tas", rol: "oyun", ad: "Geniş ırmak", yonerge: "Irmak bu kez geniş. Robi'nin yoluna iki taş koy.", yardim: "Robi düz gidecek; onun sırasındaki iki suya taş koy.", harita: ["  ~~ ", "R ~~F", "  ~~ ", "  ~~ "], palet: ["R", "L", "U", "D"], cozum: "RRRR", tasSayisi: 2, taslar: [[2, 1], [3, 1]], kilitli: true},
    {no: 3, tur: "tas", rol: "oyun", ad: "Aşağı geçit", yonerge: "Robi aşağı yürüyecek. Taşları onun yoluna koy.", yardim: "Robi'nin altındaki iki suya taş koy.", harita: ["  R  ", "~~~~~", "~~~~~", "  F  "], palet: ["R", "L", "U", "D"], cozum: "DDD", tasSayisi: 2, taslar: [[2, 1], [2, 2]], kilitli: true},
    {no: 4, tur: "tas", rol: "oyun", ad: "Dönen yol", yonerge: "Robi önce sağa, sonra aşağı yürüyecek. Oklara bak, taşları yerine koy.", yardim: "Okları parmağınla izle. Robi hangi suyun üstünden geçiyor?", harita: ["R ~  ", "  ~  ", "  ~~~", "  ~ F"], palet: ["R", "L", "U", "D"], cozum: "RRRRDDD", tasSayisi: 2, taslar: [[2, 0], [4, 2]], kilitli: true},
    {no: 5, tur: "tas", rol: "hata", ad: "Yanlış taş", yonerge: "Bir taş yanlış yerde, Robi suyun kenarında duruyor. Yanlış taşı doğru yere taşı.", yardim: "Robi'nin yürüdüğü sıraya bak. Hangi taş o sırada değil?", harita: ["  ~~ ", "R ~~F", "  ~~ ", "  ~~ "], palet: ["R", "L", "U", "D"], cozum: "RRRR", tasSayisi: 2, taslar: [[2, 1], [3, 1]], kilitli: true, baslangicTaslar: [[2, 1], [3, 2]]},
    {no: 6, tur: "tas", rol: "tanisma", ad: "Taş ve ok", yonerge: "Şimdi okları da sen koy. Önce taşı koy, sonra yolu kur.", yardim: "Taşı Robi'nin sırasına koy. Sonra sağ oku tekrar bloğuna koy.", harita: ["  ~  ", "R ~ F", "  ~  ", "  ~  "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "4(R)", tasSayisi: 1, taslar: [[2, 1]]},
    {no: 7, tur: "tas", rol: "oyun", ad: "Nereden geçelim?", yonerge: "Irmaktan nereden geçeceğini sen seç. Bir taşın var.", yardim: "Aşağı in, taşı koyduğun yerden sağa geç.", harita: ["R ~ #", "  ~ #", "  ~  ", "# ~ F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(D)4(R)D", tasSayisi: 1, taslar: [[2, 2]]},
    {no: 8, tur: "tas", rol: "oyun", ad: "İki sıra su", yonerge: "İki sıra su var. İki taşla bir geçit kur.", yardim: "Sağa git, sonra iki taşın üstünden aşağı in.", harita: ["R    ", "~~~~~", "~~~~~", "    F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "4(R)3(D)", tasSayisi: 2, taslar: [[4, 1], [4, 2]]},
    {no: 9, tur: "tas", rol: "oyun", ad: "Kayaların arası", yonerge: "Kayalara çarpmadan ırmaktan geç.", yardim: "Üç kez sağa, iki kez aşağı, bir kez sağa.", harita: [" #~  ", "R ~ #", "# ~  ", "  ~ F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(R)2(D)R", tasSayisi: 1, taslar: [[2, 1]]},
    {no: 10, tur: "tas", rol: "hata", ad: "Suya giden ok", yonerge: "Taş yerinde ama Robi suyun kenarında duruyor. Yanlış oku bul ve değiştir.", yardim: "Robi taşın üstünden geçiyor mu? Üçüncü oka bak.", harita: [" #~  ", "R ~ #", "# ~  ", "  ~ F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRRDDR", tasSayisi: 1, taslar: [[2, 1]], baslangic: "RRDDDR", baslangicTaslar: [[2, 1]], degisiklik: 1},
    {no: 11, tur: "tas", rol: "oyun", ad: "İki ırmak", yonerge: "Önünde iki ırmak var. Her birine bir taş koy.", yardim: "Robi düz gidecek; iki ırmağa da onun sırasında taş koy.", harita: [" ~ ~ ", "R~ ~F", " ~ ~ ", " ~ ~ "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "4(R)", tasSayisi: 2, taslar: [[1, 1], [3, 1]]},
    {no: 12, tur: "tas", rol: "oyun", ad: "İki köprü", yonerge: "Arkadaş aşağıda bekliyor. İki köprü kur ve yolu sen diz.", yardim: "Önce sağa, iki taşın üstünden geç. Sonra aşağı in.", harita: [" ~ ~ ", "R~ ~ ", " ~ ~ ", " ~ ~F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "4(R)2(D)", tasSayisi: 2, taslar: [[1, 1], [3, 1]]},
    {no: 13, tur: "tas", rol: "senlik", ad: "Şenlik: mektup", yonerge: "Mektubu al ve karşı kıyıdaki arkadaşa götür. Bir taşın var.", yardim: "Aşağı inerken mektubu alırsın. Sonra taşın üstünden sağa geç.", harita: ["R ~  ", "  ~  ", "H ~  ", "  ~ F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(D)4(R)", tasSayisi: 1, taslar: [[2, 3]]},
  ],
};
