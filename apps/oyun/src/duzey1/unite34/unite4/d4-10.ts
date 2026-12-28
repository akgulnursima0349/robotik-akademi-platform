import type { Ders } from "../tipler";
import { MEB4, sinif } from "./ortak";

const ders: Ders = {
  kimlik: "d1-4-10", no: "4.10", ad: "Şenlik: sunum ve turnuva", unite: 4,
  hedef: "Grubunun projesini 3 dakikada sorun, çözüm, nasıl çalıştığı ve test sonuçlarıyla anlatır; arkadaşlarının projesini rubrikle değerlendirir ve nazik, işe yarar bir geri bildirim yazar; sumo ve çizgi izleme turnuvasına katılır.",
  mebKod: MEB4,
  hikaye: ["Köy meydanında şenlik var! Bugün sunucu benim.", "Her grup makinesini gösterecek, sonra robotlar yarışacak. Hazır mısınız?"],
  kavram: [
    "İyi bir sunumun dört parçası vardır: sorun, çözüm, makine nasıl çalışıyor, test ne gösterdi.",
    "3 dakika kısadır. Her parça için bir iki cümle ve bir gösterim yeter.",
    "Rubrik, projeleri aynı ölçütlerle değerlendirmemizi sağlar.",
    "İyi bir geri bildirim önce güzel bir şeyi söyler, sonra bir öneri verir. Kişiyi değil makineyi konuşur."
  ],
  biliyor: "Bilim fuarlarında ve robot yarışmalarında jüriler de projeleri önceden yazılmış bir rubrikle puanlar.",
  etkinlik: [
    "Her grup sunum kartını hazırlar ve bir kez prova yapar; bir arkadaş süre tutar.",
    "Sunumlar sırasında dinleyiciler rubrik kartını doldurur ve bir geri bildirim notu yazar.",
    "Sunumlardan sonra sumo ve çizgi izleme turnuvaları oynanır; sonunda Düzey I belgeleri verilir."
  ],
  ogretmen: [
    "Bu ders sınıfta geçer; ekrandaki sahneler sunum hazırlığı, rubrik ve turnuva tablosudur. Sınıf sahnelerini öğretmen işaretler.",
    "Turnuvada 4.8 ve 4.6'daki programlar kullanılır. Tek eleme yerine her grubun en az iki maç oynadığı bir tablo önerilir.",
    "Akran rubriğinde öğrenciler yalnız yıldız ve bir öneri yazar; sıralama yapılmaz.",
    "5. sahnedeki hata: iki geri bildirim kırıcı ya da işe yaramaz biçimde yazılmış; öğrenciler nazik ve işe yarar olanları ayırır."
  ],
  gorseller: [
    ["meydan-senligi", "Köy meydanında şenlik: bayraklar, masalarda makineler"],
    ["kursu", "Sunum kürsüsü ve Robi sunucu"],
    ["sunum-karti", "Sunum kartı: sorun, çözüm, nasıl çalışıyor, test sonucu kutuları"],
    ["turnuva-tablosu", "Turnuva tablosu: gruplar, maçlar, puanlar"],
    ["duzey-1-rozeti", "Düzey I rozeti"],
    ["duzey-1-belgesi", "Düzey I belgesi: öğrencinin adı, tamamlanan üniteler, Robi imzası"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "İyi sunum", yonerge: "Robi iyi bir sunumun parçalarını gösteriyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["sunum-karti: dört kutu sırayla parlar: sorun, çözüm, nasıl çalışıyor, test sonucu.", "turnuva-tablosu: gruplar ve maçlar tabloya yazılır.", "duzey-1-belgesi: dört ünite bitince belgen hazır olur."], sorular: [
        { soru: "Sunuma nasıl başlarız?", secenekler: ["Makinenin çözdüğü sorunu söyleyerek", "Kabloların rengini sayarak", "Özür dileyerek"], dogru: 0, aciklama: "Dinleyen önce neden bu makineyi yaptığımızı bilmeli." },
        { soru: "\"Feneri tutunca pencere açıldı\" sunumun hangi parçası?", secenekler: ["Test sonucu", "Sorun", "Amaç"], dogru: 0, aciklama: "Denediğimizi ve gördüğümüzü anlatıyor." },
        { soru: "3 dakikalık sunumda en iyisi hangisi?", secenekler: ["Makineyi çalıştırıp göstermek", "Programın her bloğunu okumak"], dogru: 0, aciklama: "Bir gösterim pek çok cümleden iyi anlatır." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Sunumda ne söylenir?", yonerge: "Kartları iki kutuya ayır: sunumda söylenir ya da söylenmez.",
      veri: { tur: "ayir", kutular: ["Söylenir", "Söylenmez"], kartlar: [
        { ad: "Makinemiz fidelerin gece ışıksız kalmasını çözüyor.", simge: "sunum-karti", kutu: "Söylenir", neden: "Sorunu anlatıyor." },
        { ad: "Işık sensörü karanlığı görünce lamba yanıyor.", simge: "sunum-karti", kutu: "Söylenir", neden: "Nasıl çalıştığını anlatıyor." },
        { ad: "Testte pencere bir kez geç açıldı, eşiği değiştirdik.", simge: "sunum-karti", kutu: "Söylenir", neden: "Test sonucu ve düzeltme." },
        { ad: "Ali kabloları yanlış taktı, hep onun yüzünden.", simge: "sunum-karti", kutu: "Söylenmez", neden: "Arkadaşını suçlamak sunumun parçası değil." },
        { ad: "Programdaki her bloğun adını tek tek okuyalım.", simge: "sunum-karti", kutu: "Söylenmez", neden: "Süreyi doldurur, dinleyene bir şey anlatmaz." }
      ] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Sunum kartı", yonerge: "Sera grubunun sunum kartında boşluklar var. Her satırı tamamla.",
      veri: { tur: "doldur", basliklar: ["Parça", "Ne diyeceğiz", "Ne göstereceğiz"], satirlar: [
        { ad: "sorun", girdi: "Sorun", islem: null, cikti: "Karanlık seranın resmi", secenekler: ["Fideler gece ışıksız kalıyor", "Traktör çarpıyor", "Kanal taşıyor"], dogru: "Fideler gece ışıksız kalıyor" },
        { ad: "nasil", girdi: "Nasıl çalışıyor", islem: "Karanlıkta lamba yanıyor", cikti: null, secenekler: ["LDR'yi elle kapatıp lambayı yakmak", "Kutuyu açıp kabloları göstermek", "Hiçbir şey"], dogru: "LDR'yi elle kapatıp lambayı yakmak" },
        { ad: "test", girdi: null, islem: "Dört testten dördü geçti", cikti: "Test tablosu", secenekler: ["Test sonucu", "Malzeme", "İş bölümü"], dogru: "Test sonucu" }
      ] } },
    { no: 4, rol: "serbest", tur: "kart", ad: "Akran rubriği", yonerge: "Arkadaşlarının projesini değerlendirirken bakacağın ölçütleri seç.",
      veri: { tur: "coklu-sec", onGosteri: ["rubrik-karti: dört ölçüt, üç yıldız."], secenekler: ["Makine sorunu çözüyor mu?", "Grubun kaç kişiden oluştuğu", "Test sonuçları anlatıldı mı?", "Nasıl çalıştığı anlaşıldı mı?", "Sunucunun kıyafeti", "Grup işi paylaştı mı?"], dogrular: [0, 2, 3, 5] } },
    { no: 5, rol: "hata", tur: "kart", ad: "Nazik geri bildirim", yonerge: "Robi geri bildirimleri iki kutuya ayırmış ama iki kart yanlış kutuda. Yanlışları bulup doğru kutuya taşı.",
      veri: { tur: "ayir", kutular: ["Nazik ve işe yarar", "Kırıcı ya da işe yaramaz"], kartlar: [
        { ad: "Pencerenin açılması çok güzeldi. Eşiği biraz düşürürseniz bulutlu günde de açılabilir.", simge: "kursu", kutu: "Nazik ve işe yarar", neden: "Önce güzel bir şey, sonra bir öneri." },
        { ad: "Sesli uyarı fikri harika. Bip biraz yüksek, sesi kısabilirsiniz.", simge: "kursu", kutu: "Nazik ve işe yarar", neden: "Makineyi konuşuyor ve öneri veriyor." },
        { ad: "Bu proje çok kötü olmuş.", simge: "kursu", kutu: "Kırıcı ya da işe yaramaz", neden: "Ne düzeltileceğini söylemiyor ve kırıcı." },
        { ad: "Güzel.", simge: "kursu", kutu: "Kırıcı ya da işe yaramaz", neden: "Kibar ama bir öneri vermiyor." },
        { ad: "Siz hiç çalışmamışsınız.", simge: "kursu", kutu: "Kırıcı ya da işe yaramaz", neden: "Makineyi değil kişileri konuşuyor." }
      ], yerlesik: [
        { kart: "Pencerenin açılması çok güzeldi. Eşiği biraz düşürürseniz bulutlu günde de açılabilir.", kutu: "Nazik ve işe yarar" },
        { kart: "Sesli uyarı fikri harika. Bip biraz yüksek, sesi kısabilirsiniz.", kutu: "Kırıcı ya da işe yaramaz" },
        { kart: "Bu proje çok kötü olmuş.", kutu: "Kırıcı ya da işe yaramaz" },
        { kart: "Güzel.", kutu: "Nazik ve işe yarar" },
        { kart: "Siz hiç çalışmamışsınız.", kutu: "Kırıcı ya da işe yaramaz" }
      ], yanlisSayisi: 2 } },
    sinif(6, "serbest", "Prova", "Grubunla sunumu bir kez prova et. Bir arkadaşın süre tutsun, öğretmen işaretlesin.", [
      "Sunum kartı dolduruldu.",
      "Sunum 3 dakikayı geçmedi.",
      "Sorun, çözüm, nasıl çalıştığı ve test sonucu söylendi.",
      "Makine sunum sırasında çalıştırılıp gösterildi.",
      "Gruptaki herkes bir parçayı anlattı."
    ]),
    sinif(7, "serbest", "Akran rubriği", "Her sunumdan sonra o grubun rubrik kartını doldur ve bir geri bildirim notu yaz.", [
      "Her ölçüte yıldız verildi.",
      "Not önce güzel bir şeyi söylüyor.",
      "Not bir öneri veriyor.",
      "Not makineyi konuşuyor, kişileri değil.",
      "Kart sunan gruba verildi."
    ]),
    sinif(8, "serbest", "Sumo turnuvası", "Gruplar 4.8'deki programlarıyla sumo turnuvasında yarışıyor. Öğretmen sonuçları tabloya yazsın.", [
      "Turnuva tablosu tahtaya çizildi.",
      "Her grup en az iki maç oynadı.",
      "Her maç üç raunt oynandı.",
      "Ringden düşen robot hemen kapatıldı.",
      "Sonuçlar tabloya yazıldı."
    ]),
    sinif(9, "meydan", "Çizgi turnuvası", "Gruplar 4.6'daki programlarıyla çizgi pistinde süre yarışı yapıyor. Robot pistten çıkmadan en kısa sürede bitiren kazanır.", [
      "Her grubun robotu iki kez koştu.",
      "Süreler tabloya yazıldı.",
      "Pistten çıkan robotun turu geçersiz sayıldı.",
      "Gruplar hızı değiştirip ikinci turu denedi."
    ], "Daha hızlı robot her zaman kazanmaz: çok hızlı giden robot keskin dönüşte çizgiyi kaybedebilir."),
    sinif(10, "kit", "Düzey I belgesi", "Tebrikler, Düzey I'i bitirdin! Öğretmen belgeni ve rozetini versin.", [
      "Dört ünitenin dersleri tamamlandı.",
      "Grup projesi şenlikte sunuldu.",
      "Akran rubriği dolduruldu.",
      "Öğrenci Düzey I belgesini ve rozetini aldı."
    ])
  ]
};
export default ders;
