/* Okul öncesi · Modül 1 · Fareyi Öğreniyorum: öğretmen için 15 ders kartı.
   Oyunun kendisi kurslar/fare alt modülündedir; burada yalnız öğretmenin derste kullandığı bilgi var. */

export interface FareKarti {
  seviye: number; ad: string; beceri: string; hedef: string; isinma: string; gozlem: string[]; takilma: string;
  /** oyunun voice-lines.js dosyasındaki cümle kimlikleri */
  sesler: string[];
  /** seviyenin oyundaki giriş cümlesi (lvN_intro) */
  giris: string;
}

export const FARE_KARTLARI: readonly FareKarti[] = [
  { seviye: 1, ad: "Yıldızları topla", beceri: "Fareyi gezdirmek", hedef: "Çocuk fareyi masada kaydırıp imleci istediği yere götürür.", isinma: "Elini fare gibi masada kaydır; öğretmen “yukarı, sağa” der.",
    gozlem: ["İmleci ekranda gözle izliyor mu.", "Fareyi masadan kaldırıyor mu."], takilma: "Fareyi havaya kaldırır: elini fareyle birlikte masaya yasla.",
    sesler: ["lv1_intro", "lv1_hint"], giris: "Fareyi hareket ettir! Okun yıldızların üstüne gelsin. Tıklamana gerek yok!" },
  { seviye: 2, ad: "Balon patlat", beceri: "Tek tık", hedef: "Sol tuşa bir kez basıp bırakır.", isinma: "Parmakla masaya “tık” diye bir kez vur.",
    gozlem: ["Tıklarken fare kayıyor mu."], takilma: "Basılı tutar: “bas ve hemen bırak” de, birlikte say.",
    sesler: ["lv2_intro", "lv2_hint"], giris: "Balonları patlat! Balonun üstüne gel ve sol tuşa bas." },
  { seviye: 3, ad: "Hediyeyi aç", beceri: "Çift tık", hedef: "Sol tuşa hızlıca iki kez basar.", isinma: "“Tık tık” ritmiyle iki kez el çırp.",
    gozlem: ["İki tık arası uzun mu.", "Fare kıpırdıyor mu."], takilma: "Yavaş basar: öğretmen ayarlardan değil, ritimle çalıştırır.",
    sesler: ["lv3_intro", "lv3_hint", "lv3_single"], giris: "Hediye kutusunu aç! Sol tuşa hızlıca iki kere bas." },
  { seviye: 4, ad: "Meyve sepeti", beceri: "Sürükle-bırak", hedef: "Basılı tutarak nesneyi taşıyıp bırakır.", isinma: "Kalemi parmakla tutup başka yere taşı.",
    gozlem: ["Yolda tuşu bırakıyor mu."], takilma: "Erken bırakır: “sepete gelene kadar sıkı tut” de.",
    sesler: ["lv4_intro", "lv4_hint", "lv4_wrong"], giris: "Meyveleri sepete koy! Meyveye bas, basılı tut, sepete götür." },
  { seviye: 5, ad: "Sihirli renk", beceri: "Sağ tık", hedef: "Sağ tuşla menü açar, rengi sol tuşla seçer.", isinma: "Sağ el, sol el oyunu: öğretmen “sağ” deyince sağ el kalkar.",
    gozlem: ["Sağ ve sol tuşu karıştırıyor mu."], takilma: "Hep sol tıklar: sağ tuşa küçük bir çıkartma yapıştır.",
    sesler: ["lv5_intro", "lv5_hint", "lv5_left", "lv5_blue", "lv5_yellow", "lv5_green", "lv5_wrongcolor"], giris: "Topun üstünde sağ tuşa bas! Renkler çıkacak." },
  { seviye: 6, ad: "Dağa tırman", beceri: "Tekerlek", hedef: "Tekerleği iki yöne çevirir.", isinma: "Parmakla masada küçük daireler çiz.",
    gozlem: ["Tekerleği parmak ucuyla mı çeviriyor."], takilma: "Tuşa basar: tekerleği göster, parmağını üstüne koy.",
    sesler: ["lv6_intro", "lv6_hint", "lv6_top"], giris: "Tekerleği çevir ve bulutlara tırman! Hazineyi bul." },
  { seviye: 7, ad: "Kopyala yapıştır", beceri: "Seç, kopyala, yapıştır", hedef: "Nesneyi seçip kopyalar, yapıştırarak çoğaltır.", isinma: "Bir şekli tahtaya çiz, “aynısından bir tane daha” diyerek yanına çiz.",
    gozlem: ["Sırayı (seç → kopyala → yapıştır) koruyor mu."], takilma: "Önce Yapıştır'a basar: Robi uyarır; sırayı parmakla say.",
    sesler: ["lv7_intro", "lv7_hint", "lv7_copied", "lv7_pasted"], giris: "Bir hayvana tıkla. Sonra kopyala, sonra yapıştır!" },
  { seviye: 8, ad: "Robi'nin kazası", beceri: "Hikâyeye giriş, tek tık tekrarı", hedef: "Hikâyeyi dinler, üç ışığa tıklar.", isinma: "Robi'nin parçalarını (kol, bacak, anten, gövde, kafa) vücudunda göster.",
    gozlem: ["Hikâyeyi dinleyip görevi anlatabiliyor mu."], takilma: "Dinlemeden tıklar: hoparlör düğmesiyle cümleyi tekrar dinlet.",
    sesler: ["lv8_intro", "lv8_hint", "lv8_done"], giris: "Ah hayır! Robi’nin parçaları kaybolmuş! Robi’yi tamir etmek için beş parçayı bulmalıyız. Önce ışıkları yakalım. Üç ışığa tıkla!" },
  { seviye: 9, ad: "Orman yolu", beceri: "Sağ ve sol ok tuşları", hedef: "Klavyede sağ ve sol ok tuşlarını bulur, basılı tutar.", isinma: "Yerde sağa-sola adım: öğretmen ok kartı gösterir.",
    gozlem: ["Ok tuşlarını harf tuşlarından ayırıyor mu."], takilma: "Ekrandaki oklara tıklar: sorun değil, sonra klavyeyi göster.",
    sesler: ["lv9_intro", "lv9_hint", "lv9_arm", "lv9_done"], giris: "Önce Robi’nin kolunu arıyoruz! Orman yolunda yürüyeceğiz. Klavyedeki sağ ve sol ok tuşlarına bas." },
  { seviye: 10, ad: "Nehir köprüsü", beceri: "Hedefli sürükle-bırak", hedef: "Üç tahtayı doğru yuvalara bırakır.", isinma: "Masada üç kalemi bir çizgiye köprü gibi diz.",
    gozlem: ["Bırakmadan önce yuvaya hizalıyor mu."], takilma: "Yuvanın yanına bırakır: tahta geri döner, “tam üstüne” de.",
    sesler: ["lv10_intro", "lv10_hint", "lv10_wrong", "lv10_cross", "lv10_done"], giris: "Şimdi Robi’nin bacağını arıyoruz! Nehrin karşısında olabilir. Tahtaları sürükleyip köprü yapalım." },
  { seviye: 11, ad: "Gizli mağara", beceri: "Hedefli çift tık", hedef: "Küçük hedeflerde çift tıklar.", isinma: "“Tık tık” ritmini bu kez parmak ucuyla, küçük kâğıda.",
    gozlem: ["Çift tıkta fare kayıyor mu."], takilma: "Tek tıklar: seviye 3'teki ritmi hatırlat.",
    sesler: ["lv11_intro", "lv11_hint", "lv11_done"], giris: "Şimdi Robi’nin antenini arıyoruz! Gizli mağaradayız. Taşlara hızlıca iki kere tıkla, altında ne var bakalım." },
  { seviye: 12, ad: "Tamirhane", beceri: "Sağ tık + sürükle", hedef: "Sağ tıkla aleti seçip gövdeye sürükler.", isinma: "“Önce aleti seç, sonra götür”: kalem-silgi ile sırayı canlandır.",
    gozlem: ["İki beceriyi sırayla birleştirebiliyor mu."], takilma: "Yanlış alet: ekrandaki resme baktır.",
    sesler: ["lv12_intro", "lv12_hint", "lv12_left", "lv12_wrong", "lv12_hammer", "lv12_wrench", "lv12_paint", "lv12_done"], giris: "Şimdi Robi’nin gövdesi! Ama bozulmuş, onu tamir edeceğiz. Gövdeye sağ tuşla tıkla, aletler çıksın." },
  { seviye: 13, ad: "Yüksek kule", beceri: "Tekerlek + Boşluk tuşu", hedef: "Tekerlekle tırmanır, engelde Boşluk tuşuna basar.", isinma: "Yerde yürü, öğretmen el çırpınca zıpla.",
    gozlem: ["Boşluk tuşunu buluyor mu (en uzun tuş)."], takilma: "Enter'a basar: Boşluk tuşunu göster, parmağını üstüne koy.",
    sesler: ["lv13_intro", "lv13_hint", "lv13_block", "lv13_done"], giris: "Son parça Robi’nin kafası! Çok yüksekte, kulede. Tekerleği çevir, yukarı tırman." },
  { seviye: 14, ad: "Robi uyanıyor", beceri: "Sürükle-bırak + Enter", hedef: "Parçaları gölgelerine yerleştirip Enter'a basar.", isinma: "Kâğıttan Robi parçalarını yerde birleştir.",
    gozlem: ["Şekil-gölge eşleştirmesini yapıyor mu."], takilma: "Parçayı yanlış gölgeye bırakır: “gölgenin şekline bak” de.",
    sesler: ["lv14_intro", "lv14_hint", "lv14_wrong", "lv14_enter", "lv14_done"], giris: "Bütün parçalar bizde! Parçaları Robi’nin gölgesine sürükle." },
  { seviye: 15, ad: "Robot ordusu", beceri: "Kopyala yapıştır tekrarı", hedef: "Bir robotu kopyalayıp fabrikayı doldurur.", isinma: "Bir el hareketini (alkış) sınıfça “kopyala, yapıştır” diye çoğalt.",
    gozlem: ["Kopyalamayı bir kez yapıp yapıştırmayı tekrarlayabiliyor mu."], takilma: "Her seferinde yeniden kopyalar: sorun değil, ikisi de doğru.",
    sesler: ["lv15_intro", "lv15_hint", "lv15_copied", "lv15_pasted", "lv15_done"], giris: "Robi’nin yardımcı robotlara ihtiyacı var! Yardımcı robota tıkla, kopyala, sonra yapıştır. Fabrikayı doldur!" },
];
