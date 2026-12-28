import { Kur, ard, pinMod, yaz, bekle, eger, kars, oku, seviye, ata, dg, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import { MEB4, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk } from "./ortak";

const OUT = (...p: number[]) => p.map((x) => pinMod(x, "OUTPUT"));
/* kırmızı 13 (üst 0), sarı 12 (üst 6), yeşil 11 (alt 0); yaya butonu 2 (13. sütun) */
const uc = new Kur().led("13", 0, "kirmizi", "ust", { id: "kirmizi" }).led("12", 6, "sari", "ust", { id: "sari" }).led("11", 0, "yesil", "alt", { id: "yesil" }).devre();
const yalnizKirmizi = new Kur().led("13", 0, "kirmizi", "ust", { id: "kirmizi" }).devre();
const yerDegismis = new Kur().led("13", 0, "kirmizi", "ust", { id: "kirmizi" }).led("11", 6, "sari", "ust", { id: "sari" }).led("12", 0, "yesil", "alt", { id: "yesil" }).devre();
const butonlu = new Kur().led("13", 0, "kirmizi", "ust", { id: "kirmizi" }).led("12", 6, "sari", "ust", { id: "sari" }).led("11", 0, "yesil", "alt", { id: "yesil" }).buton("2", 13).devre();
/* iki yön: A üstte 13-12-11, B altta 10-9-8 */
const ikiYon = new Kur().led("13", 0, "kirmizi", "ust", { id: "kA" }).led("12", 6, "sari", "ust", { id: "sA" }).led("11", 12, "yesil", "ust", { id: "yA" })
  .led("10", 0, "kirmizi", "alt", { id: "kB" }).led("9", 6, "sari", "alt", { id: "sB" }).led("8", 12, "yesil", "alt", { id: "yB" }).devre();

const dongu = (kirmizi: B, yesil: B, sari: B = bekle(600)): B[] => [yaz(13, "HIGH"), kirmizi, yaz(13, "LOW"), yaz(11, "HIGH"), yesil, yaz(11, "LOW"), yaz(12, "HIGH"), sari, yaz(12, "LOW")];
const SIRA = ard(OUT(13, 12, 11), dongu(bekle(2000), bekle(2000)));
const adim = (yan: string, ms: number) => ({ beklenen: [yanik(yan), ...["kirmizi", "sari", "yesil"].filter((x) => x !== yan).map((x) => sonuk(x))], enAz: ms * 0.8, enCok: ms * 1.2 });
const SIRA_OLCUT = (ms = 2000): HerOlcut[] => [{ t: "sira", adimlar: [adim("kirmizi", ms), adim("yesil", ms), adim("sari", 600)], tur: 2 }];
const SURE = ard([...OUT(13, 12, 11), ata("sure", 3000)], dongu(bekle(dg("sure")), bekle(dg("sure"))));
const basik = (p: number) => kars(oku(p), "==", seviye("LOW"));
const YAYA = ard([...OUT(13, 12, 11), pinMod(2, "INPUT_PULLUP")], [yaz(11, "HIGH"), eger([[basik(2), [yaz(11, "LOW"), yaz(12, "HIGH"), bekle(600), yaz(12, "LOW"), yaz(13, "HIGH"), bekle(2000), yaz(13, "LOW")]]])]);
const YAYA_OLCUT: HerOlcut[] = [
  { t: "durum", kosul: { buton: "birakik" }, beklenen: [yanik("yesil"), sonuk("kirmizi")], sure: 1000 },
  { t: "sira", adimlar: [{ beklenen: [yanik("sari"), sonuk("yesil")], enAz: 480, enCok: 720 }, { beklenen: [yanik("kirmizi"), sonuk("yesil")], enAz: 1600, enCok: 2400 }] }
];
/* iki yön: A yeşil–B kırmızı, A sarı, A kırmızı–B yeşil, B sarı */
const IKI = (hata = false) => ard(OUT(13, 12, 11, 10, 9, 8), [
  yaz(11, "HIGH"), yaz(hata ? 8 : 10, "HIGH"), bekle(2000), yaz(11, "LOW"), yaz(12, "HIGH"), bekle(600), yaz(12, "LOW"), yaz(13, "HIGH"),
  ...(hata ? [] : [yaz(10, "LOW")]), yaz(8, "HIGH"), bekle(2000), yaz(8, "LOW"), yaz(9, "HIGH"), bekle(600), yaz(9, "LOW"), yaz(13, "LOW")]);
const faz = (yan: string[], son: string[], ms: number) => ({ beklenen: [...yan.map((x) => yanik(x)), ...son.map((x) => sonuk(x))], enAz: ms * 0.8, enCok: ms * 1.2 });
const IKI_OLCUT: HerOlcut[] = [{ t: "sira", adimlar: [faz(["yA", "kB"], ["yB", "kA"], 2000), faz(["sA", "kB"], ["yA", "yB"], 600), faz(["kA", "yB"], ["yA", "kB"], 2000), faz(["sB", "kA"], ["yA", "yB"], 600)], tur: 2 }];
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "kontrol_surekli"];

const ders: Ders = {
  kimlik: "d1-4-2", no: "4.2", ad: "Trafik ışığı", unite: 4,
  hedef: "Üç LED'i doğru sıra ve sürelerle yakan bir trafik ışığı kurar; süreyi bir değişkenle yönetir; yaya butonu ekler; iki yönlü ışıkta iki yönün aynı anda yeşil yanmaması gerektiğini açıklar.",
  mebKod: MEB4,
  hikaye: ["Köprü tek şeritli; iki yandan gelen arabalar burun buruna geliyor.", "Köprüye bir trafik ışığı yapalım! Sıra ve süreler çok önemli."],
  kavram: [
    "Trafik ışığı sırayla çalışır: kırmızıda dur, yeşilde geç, sarıda hazırlan. Bu projede sıra kırmızı, yeşil, sarı.",
    "Her ışığın ne kadar yanacağı bekle bloğuyla belirlenir.",
    "Süreyi bir değişkende tutarsak tek bir sayıyı değiştirerek bütün ışıkları ayarlayabiliriz.",
    "İki yönlü ışıkta bir yön yeşilken öbür yön mutlaka kırmızı olmalıdır."
  ],
  biliyor: "Dünyanın ilk elektrikli trafik ışığı 1914'te ABD'de kuruldu; yalnız kırmızı ve yeşil vardı.",
  etkinlik: [
    "Üç öğrenci kırmızı, sarı ve yeşil kartonlarla ışık olur; öğretmen süreleri söyler, sınıf \"arabalar\" olarak yürür ya da durur.",
    "İkinci turda iki yönden araba grupları olur; öğretmen bilerek iki yönü aynı anda yeşil yaptırır. Sınıf ne olduğunu tartışır.",
    "Gruplar köprü ışığı için süreler önerir ve nedenini söyler."
  ],
  ogretmen: [
    "Sahnelerde süreler kısaltıldı (kırmızı ve yeşil 2 sn, sarı 0,6 sn); gerçek ışıklarda süreler çok daha uzundur.",
    "Türkiye'deki gerçek sıra (yeşil, sarı, kırmızı, kırmızı-sarı, yeşil) burada sadeleştirildi; isteyen grup 9. sahneden sonra kırmızı-sarı adımını ekleyebilir.",
    "8. sahnedeki hata: B yönünün kırmızısı yerine yeşili yakılıyor (8. pin, 10. pin yerine).",
    "Kit sahnesinde üç LED'in dirençleri unutulmasın; koruma kipi benzetimde uyarır ama gerçek kitte LED zarar görür."
  ],
  gorseller: [
    ["kopru-iki-yon", "Tek şeritli köprü, iki yanda bekleyen traktör ve araba"],
    ["trafik-isigi-proje-karti", "Trafik ışığı proje kartı: amaç, malzeme, akış şeması küçük resmi"],
    ["isik-zaman-cizelgesi", "Zaman çizelgesi: kırmızı, yeşil, sarı çubukları sürelerle"],
    ["yaya-butonu", "Yaya butonu ve bekleyen çocuk çizimi"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Köprüdeki sorun", yonerge: "Robi köprüdeki sorunu anlatıyor. Soruları cevapla.",
      veri: { tur: "sec", onGosteri: ["kopru-iki-yon: iki araç köprünün ortasında karşılaşır.", "isik-zaman-cizelgesi: kırmızı, yeşil, sarı çubukları sırayla dolar.", "trafik-isigi-proje-karti: proje kartında amaç, malzeme ve akış şeması yer alır."], sorular: [
        { soru: "Köprüdeki sorun ne?", secenekler: ["İki yönden gelen araçlar aynı anda köprüye giriyor", "Köprü çok uzun", "Köprüde ışık yok, hava karanlık"], dogru: 0, aciklama: "Tek şeritte iki yön sırayla geçmeli." },
        { soru: "Bu projede ışık hangi sırayla yanar?", secenekler: ["Kırmızı, yeşil, sarı", "Sarı, sarı, yeşil", "Yeşil, kırmızı, yeşil"], dogru: 0, aciklama: "Kırmızıda dur, yeşilde geç, sarıda hazırlan; sonra yeniden kırmızı." },
        { soru: "Hangi durum asla olmamalı?", secenekler: ["İki yön aynı anda kırmızı", "İki yön aynı anda yeşil", "Bir yön sarı"], dogru: 1, aciklama: "İki yön aynı anda yeşil olursa araçlar köprünün ortasında karşılaşır." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Malzeme listesi", yonerge: "Tek yönlü trafik ışığı ve yaya butonu için gereken malzemeleri seç.",
      veri: { tur: "coklu-sec", secenekler: ["Kırmızı LED", "Sarı LED", "Yeşil LED", "3 tane 220 Ω direnç", "Buton", "Servo motor", "Mesafe sensörü", "Kablolar"], dogrular: [0, 1, 2, 3, 4, 7] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Yaya butonunun şeması", yonerge: "Yeşil yanarken yaya butona basarsa ışık önce sarı sonra kırmızı olsun. Şemayı tamamla.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "y", tur: "is", yazi: null }, { kimlik: "k", tur: "karar", yazi: null },
        { kimlik: "s", tur: "is", yazi: null }, { kimlik: "r", tur: "is", yazi: "Kırmızıyı yak, 2 sn bekle" }
      ], oklar: [["b", "y"], ["y", "k"], ["k", "s", "evet"], ["k", "y", "hayır"], ["s", "r"], ["r", "y"]],
      kartlar: ["Yeşili yak", "Butona basıldı mı?", "Sarıyı yak, 0,6 sn bekle", "Hepsini söndür"], dogru: { y: "Yeşili yak", k: "Butona basıldı mı?", s: "Sarıyı yak, 0,6 sn bekle" } } },
    { no: 4, rol: "rehberli", tur: "devre", kip: "kur", ad: "Üç ışığı kur", yonerge: "Kırmızı LED 13. pinde hazır. Sarı LED'i 12. pine, yeşil LED'i 11. pine dirençleriyle bağla.", ipucu: "Sarıyı üst yarıda 6. sütuna, yeşili alt yarıda 0. sütuna koy; her LED'in yanına 220 Ω direnç.",
      tepsi: tepsi(uc, yalnizKirmizi), hazirDevre: yalnizKirmizi, baslangic: SIRA, programKilitli: true,
      cozumDevre: uc, cozum: SIRA, basari: SIRA_OLCUT(), senaryo: { sure: 11000 },
      yanlislar: [{ ad: "sarı ile yeşil yer değiştirmiş", devre: yerDegismis }, { ad: "yalnız kırmızı", devre: yalnizKirmizi }] },
    { no: 5, rol: "rehberli", tur: "devre", kip: "program", ad: "Işık sırası", yonerge: "Kırmızı 2 saniye yansın, sonra yeşil 2 saniye, sonra sarı 0,6 saniye. Sonra baştan başlasın.", ipucu: "Her ışık için: yak, bekle, söndür.",
      hazirDevre: uc, bloklar: BLOK, baslangic: ard(OUT(13, 12, 11), [yaz(13, "HIGH"), bekle(2000), yaz(13, "LOW")]),
      cozumDevre: uc, cozum: SIRA, basari: SIRA_OLCUT(), senaryo: { sure: 11000 },
      yanlislar: [{ ad: "sarı yeşilden önce", prog: ard(OUT(13, 12, 11), [yaz(13, "HIGH"), bekle(2000), yaz(13, "LOW"), yaz(12, "HIGH"), bekle(600), yaz(12, "LOW"), yaz(11, "HIGH"), bekle(2000), yaz(11, "LOW")]) },
        { ad: "söndürmeyi unutmuş", prog: ard(OUT(13, 12, 11), [yaz(13, "HIGH"), bekle(2000), yaz(11, "HIGH"), bekle(2000), yaz(12, "HIGH"), bekle(600)]) }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "program", ad: "Süre değişkeni", yonerge: "Köprüde araçlar çoğaldı: kırmızı ve yeşil 3 saniye olsun. Süreyi bir değişkene koy, iki bekle bloğunda da onu kullan.", ipucu: "Değişkenler'den \"sure = 3000 yap\" bloğunu başa koy.",
      hazirDevre: uc, bloklar: [...BLOK, "DEGISKENLER"], baslangic: SIRA,
      cozumDevre: uc, cozum: SURE, basari: SIRA_OLCUT(3000), senaryo: { sure: 15000 },
      yanlislar: [{ ad: "süre değişmemiş", prog: SIRA }, { ad: "yalnız kırmızı değişmiş", prog: ard(OUT(13, 12, 11), dongu(bekle(3000), bekle(2000))) }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Trafik ışığının test tablosunda beklenen sonuçlar eksik. Boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Test", "Beklenen", "Gördüğüm"], satirlar: [
        { ad: "sira", girdi: "Programı başlat", islem: null, cikti: "Doğru", secenekler: ["Kırmızı, yeşil, sarı sırayla yanar", "Üçü birden yanar", "Hiçbiri yanmaz"], dogru: "Kırmızı, yeşil, sarı sırayla yanar" },
        { ad: "sure", girdi: "Kırmızıyı saatle ölç", islem: null, cikti: "3 saniye", secenekler: ["3 saniye", "0,6 saniye", "Hiç sönmez"], dogru: "3 saniye" },
        { ad: "yaya", girdi: null, islem: "Önce sarı, sonra kırmızı", cikti: "Doğru", secenekler: ["Yeşilde yaya butonuna bas", "USB'yi çıkar", "Sarı LED'i sök"], dogru: "Yeşilde yaya butonuna bas" }
      ] } },
    { no: 8, rol: "hata", tur: "devre", kip: "program", ad: "İki yön birden yeşil", yonerge: "Köprünün iki yanında ışık var ama ilk adımda iki yön de yeşil yanıyor! Programdaki hatayı bul.", ipucu: "A yönü üstte (13, 12, 11), B yönü altta (10, 9, 8). İlk adımda B'nin hangi ışığı yanmalı?",
      hazirDevre: ikiYon, bloklar: BLOK, baslangic: IKI(true), cozumDevre: ikiYon, cozum: IKI(), basari: IKI_OLCUT, senaryo: { sure: 12000 },
      yanlislar: [{ ad: "B'nin kırmızısı söndürülmemiş", prog: ard(OUT(13, 12, 11, 10, 9, 8), [yaz(11, "HIGH"), yaz(10, "HIGH"), bekle(2000), yaz(11, "LOW"), yaz(12, "HIGH"), bekle(600), yaz(12, "LOW"), yaz(13, "HIGH"), yaz(8, "HIGH"), bekle(2000), yaz(8, "LOW"), yaz(9, "HIGH"), bekle(600), yaz(9, "LOW"), yaz(13, "LOW")]) }] },
    { no: 9, rol: "meydan", tur: "devre", kip: "ikisi", ad: "Yaya butonu", yonerge: "2. pine bir buton ekle. Işık hep yeşil kalsın; yaya butona basınca önce sarı, sonra kırmızı yansın ve yeniden yeşile dönsün.", ipucu: "Butonu 13. sütuna, oyuğun üstüne koy. Pin modu INPUT_PULLUP; basılıyken LOW okunur.",
      tepsi: tepsi(butonlu, uc), hazirDevre: uc, bloklar: [...BLOK, "ard_dijital_oku", "controls_if", "logic_compare"], baslangic: ard(OUT(13, 12, 11), [yaz(11, "HIGH")]), etkilesim: "buton",
      cozumDevre: butonlu, cozum: YAYA, basari: YAYA_OLCUT, senaryo: { sure: 7000, olaylar: [{ bas: 1500, bit: 1800, buton: true }] },
      yanlislar: [{ ad: "sarı yok", prog: ard([...OUT(13, 12, 11), pinMod(2, "INPUT_PULLUP")], [yaz(11, "HIGH"), eger([[basik(2), [yaz(11, "LOW"), yaz(13, "HIGH"), bekle(2000), yaz(13, "LOW")]]])]) },
        { ad: "buton okunmuyor", prog: ard(OUT(13, 12, 11), [yaz(11, "HIGH")]) }, { ad: "buton bağlı değil", devre: uc }] },
    kit(10, "Köprü ışığı", "Yaya butonlu trafik ışığını gerçek kitte kur ve 9. sahnedeki programı yükle. Bir arkadaşın yaya olsun, sen test tablosunu doldur.", 9,
      [...KIT_TEMEL, ["led-kirmizi", 1], ["led-sari", 1], ["led-yesil", 1], ["r220", 3], ["buton", 1], ["kablo", 8]],
      ["4. sahnedeki gibi üç LED'i dirençleriyle kur: kırmızı 13, sarı 12, yeşil 11.", "Butonu oyuğun üstüne tak; bir bacağı 2. pine, karşı bacağı GND'ye.", "Öğretmenin baksın, USB'yi tak ve 9. sahnenin programını yükle.", "Yeşil yanarken butona bas: önce sarı, sonra kırmızı yanıyor mu? Test tablosuna yaz."],
      [...GUVENLIK_TEMEL, "Her LED'in yanında direnç olmalı; dirençsiz LED gerçek kitte bozulur."], "fotograf")
  ]
};
export default ders;
