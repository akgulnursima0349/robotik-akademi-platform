/* Okul öncesi · Robi ile Yol Bul · Bölge 2: Sağa-sola (Köy yolu). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_2: OoBolgeGirdisi = {
  no: 2,
  ad: "Sağa-sola",
  yer: "Köy yolu",
  dost: "Lale",
  dostTanim: "leylek",
  izgara: "4×3",
  hedefNesne: "dal",
  varisNesne: "Lale'nin yuvası",
  hikaye: ["Lale yuvasını kaybetti!", "Hangi yöne uçmalı? Sağı soldan ayırmayı birlikte öğrenelim."],
  sevinc: "Yuvamı buldum! Leyleklerim çok mutlu!",
  palet: ["R", "L", "U", "D"],
  gorseller: [{ad: "bg-koy-yolu", tanim: "Köy yolu (taş evler, çeşme, kavaklar)"}, {ad: "lale-bekliyor", tanim: "Lale: tek ayak üstünde bekliyor"}, {ad: "lale-seviniyor", tanim: "Lale: kanat çırpıyor"}, {ad: "yuva", tanim: "Leylek yuvası (direğin üstünde; varış)"}, {ad: "nesne-dal", tanim: "Yuva dalı"}, {ad: "engel-agac", tanim: "Engel: ağaç"}, {ad: "robi-sag-el", tanim: "Robi arkadan: sağ elini kaldırmış"}, {ad: "robi-sol-el", tanim: "Robi arkadan: sol elini kaldırmış"}, {ad: "robi-yukari", tanim: "Robi arkadan: yukarıyı gösteriyor"}, {ad: "robi-asagi", tanim: "Robi arkadan: aşağıyı gösteriyor"}],
  bolumler: [
    {no: 1, tur: "ok-sec", rol: "tanisma", ad: "Robi der ki", yonerge: "Robi bir elini kaldıracak. O yöndeki büyük oka dokun.", yardim: "Robi'nin kaldırdığı el hangi tarafta? Sen de o elini kaldır.", sorular: ["R", "L", "R", "L"]},
    {no: 2, tur: "ok-sec", rol: "oyun", ad: "Dört yön", yonerge: "Robi bir yönü gösterecek. O yöndeki büyük oka dokun.", yardim: "Robi'nin eline bak, oku da o yönde ara.", sorular: ["U", "D", "R", "L", "D", "U"]},
    {no: 3, tur: "yol", rol: "tanisma", ad: "Sola uç", yonerge: "Yeni ok: sol! Dal Robi'nin solunda.", yardim: "Sol ok, sol elinin tarafı. İki sol ok koy.", harita: ["    ", "H R ", "    "], palet: ["R", "L", "U", "D"], cozum: "LL"},
    {no: 4, tur: "yol", rol: "oyun", ad: "Sağa uç", yonerge: "Dal bu kez sağda. Robi kaç adım gitmeli?", yardim: "Kareleri say: üç sağ ok.", harita: ["    ", "R  H", "    "], palet: ["R", "L", "U", "D"], cozum: "RRR"},
    {no: 5, tur: "yol", rol: "oyun", ad: "İki dal", yonerge: "Bir dal solda, bir dal sağda. İkisini de topla.", yardim: "Önce soldakini al, sonra sağa dön.", harita: ["    ", "HR H", "    "], palet: ["R", "L", "U", "D"], cozum: "LRRR"},
    {no: 6, tur: "yol", rol: "oyun", ad: "Uzaktaki dal", yonerge: "Dal yolun öbür ucunda. Doğru yöne doğru sayıda ok koy.", yardim: "Dal solda; üç sol ok.", harita: ["    ", "H  R", "    "], palet: ["R", "L", "U", "D"], cozum: "LLL"},
    {no: 7, tur: "yol", rol: "tanisma", ad: "Yukarı ok", yonerge: "Yeni ok: yukarı! Ağacın yanından geçip dala ulaş.", yardim: "Önce yukarı çık, sonra sağa git.", harita: ["  H ", "  # ", "R   "], palet: ["R", "L", "U", "D"], cozum: "UURR"},
    {no: 8, tur: "yol", rol: "oyun", ad: "Ağaçların arkası", yonerge: "Ağaçlara çarpmadan dala git.", yardim: "İki aşağı, sonra sağa.", harita: ["R # ", "  # ", "   H"], palet: ["R", "L", "U", "D"], cozum: "DDRRR"},
    {no: 9, tur: "yol", rol: "oyun", ad: "Köşedeki dal", yonerge: "Dal en üst köşede. Robi sola gidip yukarı çıkmalı.", yardim: "Üç sol, iki yukarı.", harita: ["H  #", " ## ", "   R"], palet: ["R", "L", "U", "D"], cozum: "LLLUU"},
    {no: 10, tur: "yol", rol: "hata", ad: "Ters ok", yonerge: "Robi dala varamıyor: bir ok ters dönmüş. Ters oku bul ve çevir.", yardim: "Son oka bak. Dal hangi tarafta?", harita: ["  H ", "  # ", "R   "], palet: ["R", "L", "U", "D"], cozum: "UURR", baslangic: "UURL", degisiklik: 1},
    {no: 11, tur: "yol", rol: "oyun", ad: "Ağacın etrafı", yonerge: "Robi ile dal arasında ağaç var. Ağacın etrafından dolaş.", yardim: "Önce aşağı in, ağacın altından geç, sonra yukarı çık.", harita: ["R#H ", "    ", "    "], palet: ["R", "L", "U", "D"], cozum: "DRRU"},
    {no: 12, tur: "yol", rol: "oyun", ad: "İki ağaç", yonerge: "İki ağacın arasından dolaşıp dala ulaş.", yardim: "Sağa git, aşağı in, sonra sola dön.", harita: ["R  #", "##  ", "H   "], palet: ["R", "L", "U", "D"], cozum: "RRDDLL"},
    {no: 13, tur: "yol", rol: "senlik", ad: "Şenlik: yuva", yonerge: "İki dalı topla ve Lale'nin yuvasına götür.", yardim: "Dalları sırayla al, en son yuvaya git.", harita: ["RH  ", "##H ", "F   "], palet: ["R", "L", "U", "D"], cozum: "RRDDLL"},
  ],
};
