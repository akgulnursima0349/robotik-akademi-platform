/* Okul öncesi · Robi ile Yol Bul · Bölge 5: Örüntü (Halı atölyesi). */
import type { OoBolgeGirdisi } from "./tipler";

export const BOLGE_5: OoBolgeGirdisi = {
  no: 5,
  ad: "Örüntü",
  yer: "Halı atölyesi",
  dost: "Minnoş",
  dostTanim: "kedi",
  izgara: "5×4",
  hedefNesne: "ip yumağı",
  varisNesne: "Minnoş'un sepeti",
  hikaye: ["Minnoş halının iplerini karıştırdı!", "Desen nasıl devam ediyor? Sırayı bulursak halı tamamlanır."],
  sevinc: "Halı ne güzel oldu! Bir daha ipleri karıştırmayacağım, söz!",
  palet: ["R", "L", "U", "D", "tekrar"],
  gorseller: [{ad: "bg-atolye", tanim: "Halı atölyesi (tezgâh, renkli ipler)"}, {ad: "minnos-bekliyor", tanim: "Minnoş: yumakla oynuyor"}, {ad: "minnos-seviniyor", tanim: "Minnoş: halının üstünde mırlıyor"}, {ad: "motif-baklava", tanim: "Halı motifi: baklava (bize ait çizim)"}, {ad: "motif-yildiz", tanim: "Halı motifi: yıldız (bize ait çizim)"}, {ad: "motif-kivrim", tanim: "Halı motifi: kıvrım (bize ait çizim)"}, {ad: "renk-kirmizi", tanim: "Kırmızı halı karesi"}, {ad: "renk-lacivert", tanim: "Lacivert halı karesi"}, {ad: "renk-sari", tanim: "Sarı halı karesi"}, {ad: "nesne-yumak", tanim: "İp yumağı"}, {ad: "sepet-minnos", tanim: "Minnoş'un sepeti (varış)"}, {ad: "engel-tezgah", tanim: "Engel: dokuma tezgâhı"}],
  bolumler: [
    {no: 1, tur: "oruntu", rol: "tanisma", ad: "Kırmızı, lacivert", yonerge: "Halının deseni nasıl devam ediyor? Boş karelere doğru rengi koy.", yardim: "Kırmızı, lacivert, kırmızı, lacivert. Sırada ne var?", dizi: ["kirmizi", "lacivert", "kirmizi", "lacivert", null, null], secenekler: ["kirmizi", "lacivert", "sari"], dogru: ["kirmizi", "lacivert"]},
    {no: 2, tur: "oruntu", rol: "oyun", ad: "İki kırmızı bir sarı", yonerge: "Bu desende bir renk iki kez geliyor. Boş kareleri doldur.", yardim: "Kırmızı, kırmızı, sarı. Yüksek sesle söyleyelim.", dizi: ["kirmizi", "kirmizi", "sari", "kirmizi", "kirmizi", "sari", "kirmizi", null, null], secenekler: ["kirmizi", "lacivert", "sari"], dogru: ["kirmizi", "sari"]},
    {no: 3, tur: "oruntu", rol: "oyun", ad: "Üç renk", yonerge: "Desende üç renk var. Boş kareleri doldur.", yardim: "Kırmızı, lacivert, sarı; sonra yine baştan.", dizi: ["kirmizi", "lacivert", "sari", "kirmizi", "lacivert", "sari", "kirmizi", null, null], secenekler: ["kirmizi", "lacivert", "sari"], dogru: ["lacivert", "sari"]},
    {no: 4, tur: "oruntu", rol: "oyun", ad: "Motifler", yonerge: "Bu kez renk değil, motif. Desen nasıl devam ediyor?", yardim: "Baklava, yıldız, yıldız. Sonra yine baklava.", dizi: ["motif-baklava", "motif-yildiz", "motif-yildiz", "motif-baklava", "motif-yildiz", "motif-yildiz", null, null, null], secenekler: ["motif-baklava", "motif-yildiz", "motif-kivrim"], dogru: ["motif-baklava", "motif-yildiz", "motif-yildiz"]},
    {no: 5, tur: "oruntu-hata", rol: "hata", ad: "Bozuk desen", yonerge: "Minnoş desende bir kareyi karıştırmış. Yanlış kareyi bul ve düzelt.", yardim: "Kırmızı, lacivert diye sırayla söyle. Nerede şaşırdın?", dizi: ["kirmizi", "lacivert", "kirmizi", "lacivert", "lacivert", "lacivert", "kirmizi", "lacivert"], secenekler: ["kirmizi", "lacivert", "sari"], yanlis: 4, dogruDeger: "kirmizi"},
    {no: 6, tur: "yol", rol: "tanisma", ad: "Merdiven", yonerge: "Yumaklar merdiven gibi dizilmiş: sağ, aşağı, sağ, aşağı. Robi'yi sepete götür.", yardim: "Sağ, aşağı, sağ, aşağı. Söyleyerek koy.", harita: ["R ###", "#  ##", "##F##", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RDRD"},
    {no: 7, tur: "yol", rol: "oyun", ad: "İki sağ bir aşağı", yonerge: "Bu desende iki sağ, bir aşağı var. Sepete giden yolu kur.", yardim: "Sağ, sağ, aşağı; sonra yine aynısı.", harita: ["R  ##", "##   ", "####F", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRDRRD"},
    {no: 8, tur: "yol", rol: "oyun", ad: "Aşağı merdiven", yonerge: "Bu kez önce aşağı: aşağı, sağ, aşağı, sağ. Sepete git.", yardim: "Aşağı, sağ. Üç kez.", harita: ["R####", "  ###", "#  ##", "## F#"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "DRDRDR"},
    {no: 9, tur: "yol", rol: "oyun", ad: "Yukarı merdiven", yonerge: "Robi aşağıda. Sağ, yukarı diye tırmanıp sepete ulaş.", yardim: "Sağ, yukarı. Üç kez.", harita: ["###F#", "##  #", "#  ##", "R  ##"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RURURU"},
    {no: 10, tur: "yol", rol: "hata", ad: "Şaşan desen", yonerge: "Robi tezgâha çarpıyor: desende bir ok yanlış. Yanlış oku bul ve değiştir.", yardim: "Sağ, sağ, aşağı deseni bozulan yeri bul.", harita: ["R  ##", "##   ", "####F", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "RRDRRD", baslangic: "RRDRDD", degisiklik: 1},
    {no: 11, tur: "yol", rol: "tanisma", ad: "Deseni kısalt", yonerge: "Sağ, aşağı iki kez tekrar ediyor. Tekrar bloğuyla kısalt.", yardim: "Sağ ve aşağı oklarını birlikte halkaya koy, iki nokta yap.", harita: ["R ###", "#  ##", "##F##", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(RD)", tepsi: {R: 1, D: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 12, tur: "yol", rol: "oyun", ad: "Uzun merdiven", yonerge: "Aşağı, sağ üç kez tekrar ediyor. Tek tekrar bloğuyla yap.", yardim: "Aşağı ve sağ oklarını halkaya koy, üç nokta yap.", harita: ["R####", "  ###", "#  ##", "## F#"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "3(DR)", tepsi: {R: 1, D: 1, tekrar: 1}, tekrarZorunlu: true},
    {no: 13, tur: "yol", rol: "senlik", ad: "Şenlik: yumaklar", yonerge: "Yumakları topla ve Minnoş'un sepetine götür. Tek tekrar bloğu yeter.", yardim: "Sağ, sağ, aşağı deseni iki kez.", harita: ["R  ##", "##H  ", "####F", "#####"], palet: ["R", "L", "U", "D", "tekrar"], cozum: "2(RRD)", tepsi: {R: 2, D: 1, tekrar: 1}, tekrarZorunlu: true},
  ],
};
