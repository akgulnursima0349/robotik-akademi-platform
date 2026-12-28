import { Kur, ard, pinMod, yaz, bekle, eger, kars, mesafe, ton, tonDur, ata, dg, islem, type B } from "../dsl";
import type { Ders } from "../tipler";
import type { HerOlcut } from "../tipler";
import { MEB4, tepsi, kit, KIT_TEMEL, GUVENLIK_TEMEL, yanik, sonuk } from "./ortak";

/* HC-SR04 (Trig 8, Echo 9) üst 0-3; yeşil 11 üst 4; sarı 12 üst 10; kırmızı 13 alt 0; buzzer 10 alt 7 */
const sensor = () => new Kur().hcsr04("8", "9", 0, 60);
const ledli = sensor().led("11", 4, "yesil", "ust", { id: "yesil" }).led("12", 10, "sari", "ust", { id: "sari" }).led("13", 0, "kirmizi", "alt", { id: "kirmizi" }).devre();
const yalnizKirmizi = sensor().led("13", 0, "kirmizi", "alt", { id: "kirmizi" }).devre();
const zilli = sensor().led("11", 4, "yesil", "ust", { id: "yesil" }).led("12", 10, "sari", "ust", { id: "sari" }).led("13", 0, "kirmizi", "alt", { id: "kirmizi" }).buzzer("10", 7, "alt").devre();
const terslenmis = new Kur().hcsr04("8", "9", 0, 60, { ters: true }).led("11", 4, "yesil", "ust", { id: "yesil" }).led("12", 10, "sari", "ust", { id: "sari" }).led("13", 0, "kirmizi", "alt", { id: "kirmizi" }).devre();

const OUT = (...p: number[]) => p.map((x) => pinMod(x, "OUTPUT"));
const m = () => mesafe(8, 9);
const yak = (pin: number): B[] => [13, 12, 11].map((p) => yaz(p, p === pin ? "HIGH" : "LOW"));
const bolge = (u: () => B, ek: { kirmizi?: B[]; diger?: B[] } = {}, sirasiz = false): B =>
  eger(sirasiz ? [[kars(u(), "<", 40), [...yak(12), ...(ek.diger ?? [])]], [kars(u(), "<", 20), [...yak(13), ...(ek.kirmizi ?? [])]]]
    : [[kars(u(), "<", 20), [...yak(13), ...(ek.kirmizi ?? [])]], [kars(u(), "<", 40), [...yak(12), ...(ek.diger ?? [])]]], [...yak(11), ...(ek.diger ?? [])]);
const BOLGE = ard(OUT(13, 12, 11), [bolge(m), bekle(50)]);
const CAKISAN = ard(OUT(13, 12, 11), [bolge(m, {}, true), bekle(50)]);
const ZIL = ard(OUT(13, 12, 11), [bolge(m, { kirmizi: [ton(10, 880, 200)], diger: [tonDur(10)] }), bekle(50)]);
const BIP = ard(OUT(13, 12, 11), [ata("uzaklik", m()), bolge(() => dg("uzaklik")), ton(10, 880, 50), bekle(islem(dg("uzaklik"), "*", 10))]);

const tek = (led: string) => [yanik(led), ...["kirmizi", "sari", "yesil"].filter((x) => x !== led).map((x) => sonuk(x))];
const BOLGE_OLCUT: HerOlcut[] = [
  { t: "durum", kosul: { mesafe: [45, 400] }, beklenen: tek("yesil"), sure: 1000 },
  { t: "durum", kosul: { mesafe: [22, 38] }, beklenen: tek("sari"), sure: 1000 },
  { t: "durum", kosul: { mesafe: [2, 18] }, beklenen: tek("kirmizi"), sure: 1000 }
];
const DORT = { sure: 10000, olaylar: [{ bas: 0, bit: 2500, mesafe: 60 }, { bas: 2500, bit: 5000, mesafe: 30 }, { bas: 5000, bit: 7500, mesafe: 10 }, { bas: 7500, bit: 10000, mesafe: 60 }] };
const BLOK = ["ard_pin_mod", "ard_dijital_yaz", "ard_mesafe", "controls_if", "logic_compare", "ard_bekle", "kontrol_surekli"];

const ders: Ders = {
  kimlik: "d1-4-3", no: "4.3", ad: "Park sensörü", unite: 4,
  hedef: "Mesafe sensörü, üç LED ve buzzer'ı birlikte kullanan bir park sensörü yapar; mesafeyi üç bölgeye ayırırken koşulların sırasının önemini açıklar; bip hızını mesafeye bağlar.",
  mebKod: MEB4,
  hikaye: ["Hasan Amca'nın traktörü ahıra geri geri girerken yine duvara çarptı.", "Traktöre bir park sensörü yapalım! Yaklaştıkça ışık değişsin, zil ötsün."],
  kavram: [
    "Park sensörü mesafeyi üç bölgeye ayırır: uzak (yeşil), dikkat (sarı), çok yakın (kırmızı ve zil).",
    "Değilse eğer ile sırayla sorarız: önce en yakın bölgeyi sorarız, çünkü 10 cm hem 20'den hem 40'tan küçüktür.",
    "İlk doğru çıkan soruda program o dalı çalıştırır, aşağıdakilere hiç bakmaz.",
    "Bip hızını mesafeye bağlamak için bekleme süresini mesafeyle çarparız: mesafe küçüldükçe bekleme kısalır."
  ],
  biliyor: "Arabaların park sensörleri de ses dalgasıyla ölçer; çoğu arabada tamponda dört tane vardır.",
  etkinlik: [
    "Sınıfın zeminine bantla üç bölge çizilir (yeşil, sarı, kırmızı). Bir öğrenci geri geri yürür, sınıf bölgeye göre \"yeşil\", \"sarı\", \"bip bip\" der.",
    "Öğretmen tahtaya \"10 cm, 20'den küçük mü? 40'tan küçük mü?\" yazar; iki sorunun da evet olduğu gösterilir.",
    "Gruplar kendi bölge sınırlarını önerir ve nedenini söyler."
  ],
  ogretmen: [
    "Bölgeler: 40 cm ve üstü yeşil, 20-40 arası sarı, 20'nin altı kırmızı. Benzetimde engel kaydırıcısıyla denenir.",
    "8. sahnedeki hata: önce \"40'tan küçük mü\" soruluyor; 10 cm'de de bu soru evet olduğu için kırmızı hiç yanmıyor.",
    "9. sahnede bekleme süresi mesafe × 10 milisaniyedir: 60 cm'de 600 ms, 10 cm'de 100 ms."
  ],
  gorseller: [
    ["ahir-traktor", "Ahıra geri giren traktör, arkasında duvar"],
    ["mesafe-bolgeleri", "Mesafe bölgeleri çizimi: yeşil (40 cm+), sarı (20-40), kırmızı (20 altı)"],
    ["park-sensoru-proje-karti", "Park sensörü proje kartı"],
    ["kosul-sirasi", "İki elek çizimi: büyük delikli elek önce gelirse küçük taşlar da geçer"]
  ],
  yeniBloklar: [],
  sahneler: [
    { no: 1, rol: "gosteri", tur: "kart", ad: "Üç bölge", yonerge: "Robi mesafe bölgelerini gösteriyor. Traktörün her konumunda hangi ışığın yanacağını seç.",
      veri: { tur: "sec", onGosteri: ["mesafe-bolgeleri: traktör geri geri yaklaşırken bölgeler sırayla parlar.", "park-sensoru-proje-karti: park sensörünün kartında amaç ve malzeme sırayla parlar."], sorular: [
        { soru: "Traktör duvara 60 cm uzakta. Hangi ışık yanar?", secenekler: ["Yeşil", "Sarı", "Kırmızı"], dogru: 0, aciklama: "40 cm ve üstü güvenli bölge: yeşil." },
        { soru: "Traktör duvara 30 cm uzakta. Hangi ışık yanar?", secenekler: ["Yeşil", "Sarı", "Kırmızı"], dogru: 1, aciklama: "20 ile 40 arası dikkat bölgesi: sarı." },
        { soru: "Traktör duvara 10 cm uzakta. Ne olur?", secenekler: ["Yeşil yanar", "Kırmızı yanar ve zil öter", "Hiçbir şey"], dogru: 1, aciklama: "20 cm'nin altı tehlike bölgesi." }
      ] } },
    { no: 2, rol: "rehberli", tur: "kart", ad: "Malzeme listesi", yonerge: "Park sensörü için gereken malzemeleri seç.",
      veri: { tur: "coklu-sec", secenekler: ["HC-SR04 mesafe sensörü", "Yeşil, sarı ve kırmızı LED", "3 tane 220 Ω direnç", "Pasif buzzer", "Su seviyesi sensörü", "Servo motor", "Kablolar"], dogrular: [0, 1, 2, 3, 6] } },
    { no: 3, rol: "rehberli", tur: "kart", ad: "Bölge şeması", yonerge: "Park sensörünün akış şemasını tamamla. Önce en yakın bölge sorulmalı.", ipucu: "İlk soru 20 cm, ikinci soru 40 cm.",
      veri: { tur: "akis", kip: "yerlestir", dugumler: [
        { kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "o", tur: "is", yazi: "Mesafeyi ölç" },
        { kimlik: "k1", tur: "karar", yazi: null }, { kimlik: "k2", tur: "karar", yazi: null },
        { kimlik: "r", tur: "is", yazi: null }, { kimlik: "s", tur: "is", yazi: "Sarıyı yak" }, { kimlik: "y", tur: "is", yazi: null }
      ], oklar: [["b", "o"], ["o", "k1"], ["k1", "r", "evet"], ["k1", "k2", "hayır"], ["k2", "s", "evet"], ["k2", "y", "hayır"], ["r", "o"], ["s", "o"], ["y", "o"]],
      kartlar: ["20 cm'den yakın mı?", "40 cm'den yakın mı?", "Kırmızıyı yak, zili çal", "Yeşili yak", "Motoru durdur"], dogru: { k1: "20 cm'den yakın mı?", k2: "40 cm'den yakın mı?", r: "Kırmızıyı yak, zili çal", y: "Yeşili yak" } } },
    { no: 4, rol: "rehberli", tur: "devre", kip: "kur", ad: "Işıkları bağla", yonerge: "Sensör ve kırmızı LED hazır. Yeşil LED'i 11. pine, sarı LED'i 12. pine dirençleriyle bağla.", ipucu: "Yeşil üst yarıda 4. sütundan, sarı 10. sütundan başlasın.",
      tepsi: tepsi(ledli, yalnizKirmizi), hazirDevre: yalnizKirmizi, baslangic: BOLGE, programKilitli: true, etkilesim: "engel kaydırıcısı",
      cozumDevre: ledli, cozum: BOLGE, basari: BOLGE_OLCUT, senaryo: DORT,
      yanlislar: [{ ad: "yalnız kırmızı", devre: yalnizKirmizi }, { ad: "Trig ve Echo ters", devre: terslenmis }] },
    { no: 5, rol: "rehberli", tur: "devre", kip: "program", ad: "Üç bölgeyi programla", yonerge: "Kırmızı için kural hazır. Değilse eğer ile 40 cm'den yakınsa sarıyı, değilse yeşili yak.", ipucu: "Her dalda yalnız bir LED HIGH, öbür ikisi LOW.",
      hazirDevre: ledli, bloklar: BLOK, baslangic: ard(OUT(13, 12, 11), [eger([[kars(m(), "<", 20), yak(13)]], [yaz(13, "LOW")]), bekle(50)]), etkilesim: "engel kaydırıcısı",
      cozumDevre: ledli, cozum: BOLGE, basari: BOLGE_OLCUT, senaryo: DORT,
      yanlislar: [{ ad: "sarıyı söndürmeyi unutmuş", prog: ard(OUT(13, 12, 11), [eger([[kars(m(), "<", 20), [yaz(13, "HIGH"), yaz(11, "LOW")]], [kars(m(), "<", 40), [yaz(12, "HIGH"), yaz(13, "LOW"), yaz(11, "LOW")]]], yak(11)), bekle(50)]) }] },
    { no: 6, rol: "serbest", tur: "devre", kip: "ikisi", ad: "Zil ekle", yonerge: "10. pine bir buzzer ekle. Kırmızı bölgede zil ötsün, öbür bölgelerde sussun.", ipucu: "Buzzer'ı alt yarıda 7. sütuna koy. Kırmızı dalına buzzer çal, öbür dallara buzzer'ı sustur.",
      tepsi: tepsi(zilli, ledli), hazirDevre: ledli, bloklar: [...BLOK, "ard_ton", "ard_ton_dur"], baslangic: BOLGE, etkilesim: "engel kaydırıcısı",
      cozumDevre: zilli, cozum: ZIL,
      basari: [...BOLGE_OLCUT, { t: "durum", kosul: { mesafe: [2, 18] }, beklenen: [{ ses: 880 }], sure: 1000 }, { t: "durum", kosul: { mesafe: [22, 400] }, beklenen: [{ ses: null }], sure: 1000 }],
      senaryo: { sure: 10000, olaylar: [{ bas: 0, bit: 2500, mesafe: 10 }, { bas: 2500, bit: 5000, mesafe: 30 }, { bas: 5000, bit: 7500, mesafe: 60 }, { bas: 7500, bit: 10000, mesafe: 10 }] },
      yanlislar: [{ ad: "zil susmuyor", prog: ard(OUT(13, 12, 11), [bolge(m, { kirmizi: [ton(10, 880, 5000)] }), bekle(50)]) }, { ad: "buzzer yok", devre: ledli }] },
    { no: 7, rol: "serbest", tur: "kart", ad: "Test tablosu", yonerge: "Park sensörünü cetvelle test ettik. Tablodaki boş kutuları doldur.",
      veri: { tur: "doldur", basliklar: ["Engel uzaklığı", "Beklenen", "Gördüğüm"], satirlar: [
        { ad: "uzak", girdi: "60 cm", islem: null, cikti: "Yeşil yandı", secenekler: ["Yeşil yanar", "Sarı yanar", "Kırmızı yanar, zil öter"], dogru: "Yeşil yanar" },
        { ad: "orta", girdi: "30 cm", islem: "Sarı yanar", cikti: null, secenekler: ["Sarı yandı", "Hiçbiri yanmadı", "Zil öttü"], dogru: "Sarı yandı" },
        { ad: "yakin", girdi: null, islem: "Kırmızı yanar, zil öter", cikti: "Kırmızı yandı, zil öttü", secenekler: ["10 cm", "50 cm", "100 cm"], dogru: "10 cm" }
      ] } },
    { no: 8, rol: "hata", tur: "devre", kip: "program", ad: "Bölgeler çakışıyor", yonerge: "Traktör duvara 10 cm yaklaştığında bile sarı yanıyor, kırmızı hiç yanmıyor. Programdaki hatayı bul.", ipucu: "10 cm, 40'tan da küçüktür. Hangi soru önce sorulmalı?",
      hazirDevre: ledli, bloklar: BLOK, baslangic: CAKISAN, etkilesim: "engel kaydırıcısı",
      cozumDevre: ledli, cozum: BOLGE, basari: BOLGE_OLCUT, senaryo: DORT, yanlislar: [] },
    { no: 9, rol: "meydan", tur: "devre", kip: "program", ad: "Hızlanan bip", yonerge: "Zil her bölgede kısa kısa ötsün; traktör yaklaştıkça bipler sıklaşsın. Işıklar da bölgelere göre yansın.", ipucu: "Mesafeyi bir değişkene koy; buzzer'ı 50 ms çal, sonra mesafe × 10 ms bekle.",
      hazirDevre: zilli, bloklar: [...BLOK, "ard_ton", "math_arithmetic", "DEGISKENLER"], baslangic: BOLGE, etkilesim: "engel kaydırıcısı",
      cozumDevre: zilli, cozum: BIP,
      basari: [{ t: "bip-hizlanir" }, { t: "durum", kosul: { mesafe: [45, 400] }, beklenen: [yanik("yesil")], sure: 1000 }, { t: "durum", kosul: { mesafe: [2, 18] }, beklenen: [yanik("kirmizi")], sure: 1000 }],
      senaryo: { sure: 10000, olaylar: [{ bas: 0, bit: 4500, mesafe: 60 }, { bas: 4500, bit: 10000, mesafe: 10 }] },
      yanlislar: [{ ad: "sabit hız", prog: ard(OUT(13, 12, 11), [bolge(m), ton(10, 880, 50), bekle(300)]) }, { ad: "ışık yok", prog: ard([], [ata("uzaklik", m()), ton(10, 880, 50), bekle(islem(dg("uzaklik"), "*", 10))]) }] },
    kit(10, "Traktörün park sensörü", "Park sensörünü gerçek kitte kur ve 6. sahnedeki programı yükle. Kartonla üç bölgeyi dene ve test tablosunu doldur.", 6,
      [...KIT_TEMEL, ["hcsr04", 1], ["led-yesil", 1], ["led-sari", 1], ["led-kirmizi", 1], ["r220", 3], ["buzzer", 1], ["kablo", 12], ["karton", 1]],
      ["Sensörü tak: VCC 5V, Trig 8, Echo 9, GND GND.", "Üç LED'i dirençleriyle kur: yeşil 11, sarı 12, kırmızı 13. Buzzer'ı 10. pine bağla.", "Öğretmenin baksın, USB'yi tak ve 6. sahnenin programını yükle.", "Kartonu 60, 30 ve 10 cm'ye tut; her seferinde ne olduğunu test tablosuna yaz."],
      [...GUVENLIK_TEMEL], "fotograf")
  ]
};
export default ders;
