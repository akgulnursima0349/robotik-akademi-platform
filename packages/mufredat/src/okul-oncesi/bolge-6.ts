/* Okul öncesi · Robi ile Yol Bul · Bölge 6: Hata avı (Değirmen). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_6: OoBolgeGirdisi = {
  no: 6,
  ad: "Hata avı",
  yer: "Değirmen",
  dost: "Bilge",
  dostTanim: "baykuş",
  izgara: "5×4",
  hedefNesne: "un çuvalı",
  varisNesne: "değirmen",
  hikaye: ["Değirmenin çarkı durdu! Robi'nin programı karışmış.", "Robi'yi dikkatle izle; yanlış adımı bulunca dur de."],
  sevinc: "Çark yine dönüyor! Sen gerçek bir hata avcısısın!",
  palet: ["R", "L", "U", "D", "tekrar"],
  gorseller: [{ad: "bg-degirmen", tanim: "Değirmen (dönen çark, dere)"}, {ad: "bilge-bekliyor", tanim: "Bilge: gözlüğünü düzeltiyor"}, {ad: "bilge-seviniyor", tanim: "Bilge: kanatlarını açıyor"}, {ad: "cark-animasyon", tanim: "Dönen değirmen çarkı"}, {ad: "dur-isareti", tanim: "Büyük kırmızı dur düğmesi (sekizgen)"}, {ad: "degirmen-kapi", tanim: "Değirmen kapısı (varış)"}, {ad: "nesne-cuval", tanim: "Un çuvalı"}, {ad: "engel-cit", tanim: "Engel: çit"}, {ad: "meydan-senlik", tanim: "Köy meydanı şenliği: altı dost, bayraklar"}, {ad: "robi-dans", tanim: "Robi ve altı dost dans ediyor (animasyon)"}, {ad: "belge-okul-oncesi", tanim: "Basılabilir belge: çocuğun adı, altı dostun resmi"}],
  bolumler: [
    {no: 1, tur: "adim-izle", rol: "tanisma", ad: "Dur de!", yonerge: "Robi değirmene gidiyor ama bir adımda şaşırıyor. Yanlış adımı görünce dur düğmesine bas.", yardim: "Robi değirmenden uzaklaştığı an dur de.", harita: ["R   F", "     ", "     ", "     "], program: "RRDRR", yanlisAdim: 3},
    {no: 2, tur: "adim-izle", rol: "oyun", ad: "Çite dikkat", yonerge: "Robi'yi izle. Çite doğru gittiği an dur düğmesine bas.", yardim: "Robi hangi adımda çite çarpacak? Bir adım önce bak.", harita: ["R ###", "  ###", "    F", "#####"], program: "DRRRR", yanlisAdim: 3},
    {no: 3, tur: "adim-izle", rol: "oyun", ad: "Uzun yol", yonerge: "Yol uzun, Robi bir yerde şaşıyor. Yanlış adımda dur düğmesine bas.", yardim: "Robi çitin yanından mı geçiyor, çitin içine mi gidiyor?", harita: ["R # F", "  #  ", "     ", "     "], program: "DDRRUUUR", yanlisAdim: 5},
    {no: 4, tur: "yol", rol: "tanisma", ad: "Oku değiştir", yonerge: "Robi değirmene varamıyor: bir ok yanlış. Yanlış oka dokun, doğru yönü seç.", yardim: "Değirmen tam karşıda. Aşağı giden ok gerekli mi?", harita: ["R   F", "     ", "     ", "     "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRRR", baslangic: "RRDR", degisiklik: 1},
    {no: 5, tur: "yol", rol: "oyun", ad: "Son ok", yonerge: "Robi en son yanlış yöne gidiyor. O oku düzelt.", yardim: "Değirmen hangi tarafta kaldı?", harita: ["R####", "   ##", "## ##", "## F "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "DRRDDR", baslangic: "DRRDDL", degisiklik: 1},
    {no: 6, tur: "yol", rol: "oyun", ad: "Çuvalı al", yonerge: "Robi çite çarpıyor. Yanlış oku bul ve değiştir.", yardim: "Robi yukarı çıktıktan sonra hangi yöne dönmeli?", harita: ["F  ##", "##   ", "     ", "R  ##"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "URRUULL", baslangic: "URRUURL", degisiklik: 1},
    {no: 7, tur: "yol", rol: "oyun", ad: "Köşeyi dön", yonerge: "Robi köşede şaşırıyor. Yanlış oku bul ve değiştir.", yardim: "Aşağı indikten sonra değirmen hangi tarafta?", harita: ["R  ##", "## ##", "F  ##", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRDDLL", baslangic: "RRDDRL", degisiklik: 1},
    {no: 8, tur: "yol", rol: "oyun", ad: "Tekrarın içi", yonerge: "Tekrar bloğunun içindeki ok yanlış. Onu değiştir.", yardim: "Merdiven aşağı ve sağa iniyor.", harita: ["R####", "  ###", "#  ##", "## F#"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(DR)", baslangic: "3(DL)", degisiklik: 1},
    {no: 9, tur: "yol", rol: "hata", ad: "Eksik ok", yonerge: "Robi'nin programında bir ok eksik. Eksik oku bul ve ekle.", yardim: "Robi kaç kez aşağı inmeli? Say.", harita: ["R####", "   ##", "## ##", "## F "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "DRRDDR", baslangic: "DRRDR", degisiklik: 1},
    {no: 10, tur: "yol", rol: "hata", ad: "Fazla ok", yonerge: "Robi'nin programında bir ok fazla. Fazla oku çıkar.", yardim: "Robi kaç kez sağa gitmeli? İki mi, üç mü?", harita: ["R  ##", "## ##", "F  ##", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRDDLL", baslangic: "RRRDDLL", degisiklik: 1},
    {no: 11, tur: "yol", rol: "oyun", ad: "İki hata", yonerge: "Bu programda iki yanlış ok var. İkisini de bul.", yardim: "Önce Robi'nin ilk şaşırdığı yeri düzelt, sonra yeniden çalıştır.", harita: ["F  ##", "##   ", "     ", "R  ##"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "URRUULL", baslangic: "URLUULR", degisiklik: 2},
    {no: 12, tur: "yol", rol: "oyun", ad: "Tekrarda iki hata", yonerge: "Tekrar bloğunda iki şey yanlış: ok ve nokta. İkisini de düzelt.", yardim: "Değirmen sağda, dört kare ötede.", harita: ["R   F", "     ", "     ", "     "], palet: ["R", "L", "U", "D", "tekrar"], cozum: "4(R)", baslangic: "3(D)", tepsi: {R: 1, D: 1, tekrar: 1}, degisiklik: 2},
    {no: 13, tur: "final", rol: "senlik", ad: "Final: köy meydanı şenliği", yonerge: "Altı dost meydanda seni bekliyor. Her biri sana küçük bir görev verecek.", yardim: "Dostun söylediği görevi dinle; o bölgede ne yapmıştık?", gorevler: [{dost: "Karabaş", gorev: "Kemiği al.", harita: ["R H", "   "], palet: ["R", "D"], cozum: "RR"}, {dost: "Lale", gorev: "Ağacın etrafından dala uç.", harita: ["R#H", "   "], palet: ["R", "L", "U", "D"], cozum: "DRRU"}, {dost: "Pıtırcık", gorev: "Tek tekrar bloğuyla elmaya git.", harita: ["R  H"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(R)", tepsi: {R: 1, tekrar: 1}, tekrarZorunlu: true}, {dost: "Pul", gorev: "Taşı koy, arkadaşa git.", harita: ["R~F"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RR", tasSayisi: 1, taslar: [[1, 0]]}, {dost: "Minnoş", gorev: "Merdiveni tekrar bloğuyla in.", harita: ["R ##", "#  #", "##F#"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(RD)", tepsi: {R: 1, D: 1, tekrar: 1}, tekrarZorunlu: true}, {dost: "Bilge", gorev: "Ters oku düzelt.", harita: ["R  ", "##F"], palet: ["R", "L", "U", "D"], cozum: "RRD", baslangic: "RRU", degisiklik: 1}]},
  ],
};
