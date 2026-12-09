/* Ara sahneler: oyunda bir şey olduğunda oyuncu okumaz, izler. Anlatıcının yazısı yalnız bilgi verdiği yerde alt yazı olarak kalır.
   Noktalar: dünya koordinatı, arazinin üstünde { x, z, h } ya da nesnenin adlı düğümü (araclar/modeller/uret.py:
   kulübe: esik, kapi_ici, kapi_onu, ocak_onu, dis_bakis, ic_bakis, kapi_kanadi, ocak_isik; minibüs: kapi_onu, ic, kam_yan, kam_arka). */
import type { Sahne, SahneAdimi } from "../sahne/sahne";

const kulube = (dugum: string, ofset?: [number, number, number]) => ({ nesne: "kulube", dugum, ...(ofset ? { ofset } : {}) });
const minibus = (dugum: string, ofset?: [number, number, number]) => ({ nesne: "minibus", dugum, ...(ofset ? { ofset } : {}) });
const yer = (x: number, z: number, h = 0) => ({ x, z, h });
const KAPI = ["kapi", "kapi_cam", "kapi_serit"];
/** minibüsün sürgülü kapısı: geriye ve biraz dışarı kayar */
const kapiAc = (sure = 900): SahneAdimi => ({ t: "kaydir", nesne: "minibus", dugumler: KAPI, ofset: [-0.1, 0, -1.15], sure });
const kapiKapa = (sure = 800): SahneAdimi => ({ t: "kaydir", nesne: "minibus", dugumler: KAPI, ofset: [0, 0, 0], sure });

export const SAHNELER: Record<string, Sahne> = {
  /* 1. Açılış: akşamüstü Kangal köyünün üstünden kampa, Karabaş'a ve kahramanın arkasına */
  acilis: {
    id: "acilis",
    yedek: "Kangal'da, köyün yukarısındaki çoban kampında bir sonbahar akşamüstü. Akademideki hocan, yaylada çalışan Selim Hoca'ya robot parçaları götürmeni istedi.",
    adimlar: [
      { t: "kamera", konum: yer(30, 40, 46), bak: yer(-10, 0, 0), sure: 0 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-20, -6, 26), bak: yer(-60, -44, 0), sure: 4200 },
        { t: "altyazi", metin: "Kangal'da, köyün yukarısındaki çoban kampında bir sonbahar akşamüstü. Akademideki hocan, yaylada çalışan Selim Hoca'ya robot parçaları götürmeni istedi.", sure: 4600 }
      ] },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-50, -27, 3.4), bak: yer(-60, -42, 1.2), sure: 4000 },
        { t: "altyazi", metin: "Yol uzun: önce Sivas'a, Kızılırmak'ın kıyısına; sonra ormandaki kulübeye ve Hafik Gölü'ne. Yalnız gitme; kampta seni bekleyen biri var.", sure: 4600 }
      ] }
    ]
  },

  /* 2. Sandık: kahraman eğilir, kapak açılır, gözlük ve not görünür */
  sandik: {
    id: "sandik",
    yedek: "Sandığın içinde bir gözlük ve katlanmış bir not var: \"Çobanın fenerine bak. Kulübenin yolu gece çok karanlık olur.\"",
    adimlar: [
      { t: "yuru", kim: "oyuncu", hedef: yer(-79.1, -38.6), hiz: 1.6, bak: yer(-80, -40) },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-76.2, -42, 2), bak: yer(-79.5, -39.4, 0.6), sure: 900 },
        { t: "hareket", kim: "oyuncu", ad: "egil" }
      ] },
      { t: "bekle", sure: 500 },
      { t: "eylem", ad: "sandikAc" },
      { t: "bekle", sure: 700 },
      { t: "altyazi", metin: "Notta: \"Çobanın fenerine bak. Kulübenin yolu gece çok karanlık olur.\"", sure: 3200 },
      { t: "hareket", kim: "oyuncu", ad: null }
    ]
  },

  /* 3. Fener onarıldı: Halil Dayı feneri direğe asar, kamp oyuncunun programıyla aydınlanır */
  "fener-as": {
    id: "fener-as",
    yedek: "LED yandı! Halil Dayı feneri tepedeki direğe astı. Kamp, senin yazdığın programla aydınlanıyor.",
    adimlar: [
      { t: "lamba", ad: "kamp-feneri", deger: 0, sure: 0 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-57.5, -51.5, 2.4), bak: yer(-63, -56, 2), sure: 1000 },
        { t: "yuru", kim: "halil", hedef: yer(-62.3, -55.1), hiz: 1.3, bak: yer(-63, -56) }
      ] },
      { t: "hareket", kim: "halil", ad: "uzan" },
      { t: "bekle", sure: 1100 },
      { t: "lamba", ad: "kamp-feneri", deger: 1, sure: 900 },
      { t: "hareket", kim: "halil", ad: null },
      { t: "kamera", konum: yer(-55, -46, 4.5), bak: yer(-63, -54, 1.5), sure: 1600 },
      { t: "lamba", ad: "kamp-feneri", deger: null, sure: 0 }
    ]
  },

  /* 4. Minibüs gelir, kahraman ve Karabaş biner, minibüs köyden çıkar */
  "minibus-binis": {
    id: "minibus-binis",
    yedek: "Köy minibüsüne bindin; Karabaş da yanında.",
    adimlar: [
      { t: "kamera", konum: yer(16.5, 51, 2.6), bak: yer(25, 72, 1.2), sure: 0 },
      { t: "sur", nesne: "minibus", yol: [yer(24.6, 70), yer(23.2, 63), yer(21.6, 56.5)], hiz: 9, yavasla: true },
      /* kapı açılır, durakta bekleyen köylü önce biner; kahraman ve Karabaş kapıya gelir */
      { t: "birlikte", adimlar: [kapiAc(), { t: "kamera", konum: minibus("kam_yan"), bak: minibus("kapi_onu", [0, 1.1, 0]), sure: 1000 }, { t: "yuru", kim: "koylu-4", hedef: minibus("kapi_onu"), hiz: 2.4 }] },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "koylu-4", hedef: minibus("ic"), hiz: 1.8 },
        { t: "yuru", kim: "oyuncu", hedef: minibus("kapi_onu", [0.5, 0, 0.6]), hiz: 2.4 },
        { t: "yuru", kim: "karabas", hedef: minibus("kapi_onu", [1.1, 0, 1.2]), hiz: 3.2 }
      ] },
      { t: "gorunur", ad: "koylu-4", acik: false },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "karabas", hedef: minibus("ic"), hiz: 3.6 },
        { t: "yuru", kim: "oyuncu", hedef: minibus("ic"), hiz: 2.6 }
      ] },
      { t: "gorunur", ad: "oyuncu", acik: false },
      { t: "gorunur", ad: "karabas", acik: false },
      kapiKapa(),
      { t: "kamera", konum: yer(13, 47, 3), bak: yer(15, 26, 1.5), sure: 700 },
      { t: "birlikte", adimlar: [
        { t: "sur", nesne: "minibus", yol: [yer(21.6, 56.5), yer(19, 42), yer(16, 30)], hiz: 8 },
        { t: "karart", acik: false, sure: 2600 }
      ] }
    ]
  },

  /* 5. Eğri Köprü'ye varış: minibüs durur, inerler, minibüs döner gider; kamera köprünün kemerleri boyunca */
  "minibus-inis": {
    id: "minibus-inis",
    yedek: "Köy minibüsü seni ve Karabaş'ı Sivas'a bıraktı. Eğri Köprü, Kızılırmak'ın üstünde yüzyıllardır duruyor; adını ortasındaki kıvrımdan alıyor.",
    adimlar: [
      { t: "gorunur", ad: "oyuncu", acik: false },
      { t: "gorunur", ad: "karabas", acik: false },
      { t: "kamera", konum: yer(-41, -38, 2.4), bak: yer(-52, -36, 1), sure: 0 },
      { t: "birlikte", adimlar: [
        { t: "karart", acik: true, sure: 900 },
        { t: "sur", nesne: "minibus", yol: [yer(-62, -44), yer(-57, -39.5), yer(-52, -35.5)], hiz: 7, yavasla: true }
      ] },
      kapiAc(),
      { t: "koy", kim: "oyuncu", hedef: minibus("ic") },
      { t: "koy", kim: "karabas", hedef: minibus("ic") },
      { t: "gorunur", ad: "oyuncu", acik: true },
      { t: "gorunur", ad: "karabas", acik: true },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "karabas", hedef: minibus("kapi_onu", [0.8, 0, 0.6]), hiz: 2.6 },
        { t: "yuru", kim: "oyuncu", hedef: minibus("kapi_onu"), hiz: 2 }
      ] },
      /* kahraman köprüye doğru yürür, minibüs döner gider; kamera köprünün kemerleri boyunca kayar */
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: yer(-46, -30), hiz: 1.6, bak: yer(-30, -16) },
        { t: "yuru", kim: "karabas", hedef: yer(-45, -31.5), hiz: 1.8, bak: yer(-30, -16) },
        { t: "kaydir", nesne: "minibus", dugumler: KAPI, ofset: [0, 0, 0], sure: 1200 },
        { t: "sur", nesne: "minibus", yol: [yer(-52, -35.5), yer(-49, -31), yer(-53, -27), yer(-60, -33)], hiz: 9 },
        { t: "kamera", konum: yer(-24, -22, 4.5), bak: yer(4, 8, 2), sure: 2400 },
        { t: "altyazi", metin: "Eğri Köprü, Kızılırmak'ın üstünde yüzyıllardır duruyor. Ortasından kıvrılıp yön değiştiriyor; adını bu kıvrımdan alıyor.", sure: 5200 }
      ] },
      { t: "gorunur", ad: "minibus", acik: false },
      { t: "kamera", konum: yer(-8, -18, 4), bak: yer(10, 16, 2), sure: 1400 }
    ]
  },

  /* 6. Mors doğru: usta el sallar, onarım iskelesi kenara çekilir */
  "mors-dogru": {
    id: "mors-dogru",
    yedek: "Karşı yakada usta elini salladı ve onarım iskelesini kenara çekti. Yol açık!",
    adimlar: [
      { t: "kamera", konum: yer(22.5, 26.5, 2.2), bak: yer(27, 30.5, 1.5), sure: 900 },
      { t: "hareket", kim: "usta", ad: "el-salla" },
      { t: "bekle", sure: 1800 },
      { t: "hareket", kim: "usta", ad: null },
      { t: "kamera", konum: { nesne: "iskele", dugum: "kok", ofset: [-5, 3, -4] }, bak: { nesne: "iskele", dugum: "kok", yukari: 1 }, sure: 1000 },
      { t: "kaydir", nesne: "iskele", dugumler: ["iskele"], ofset: [2.6, 0, 0], sure: 1500 },
      { t: "eylem", ad: "iskeleKaldir" },
      { t: "bekle", sure: 400 }
    ]
  },

  /* 7. Batıya yürüyüş: köprünün doğusundan yola çıkış, gün batar, kararır */
  "bati-yuruyus": {
    id: "bati-yuruyus",
    yedek: "Kızılırmak boyunca batıya yürüdün. Hava karardı.",
    adimlar: [
      { t: "kamera", konum: yer(38, 41, 3), bak: yer(48, 55, 1.2), sure: 800 },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: yer(51, 58), hiz: 1.8 },
        { t: "yuru", kim: "karabas", hedef: yer(50, 59.5), hiz: 1.9 },
        { t: "gece", deger: 0.85, sure: 4500 }
      ] },
      { t: "karart", acik: false, sure: 1200 }
    ]
  },
  /* 7b. Kızılırmak kıyısında açılış: uzakta yamaçta kulübenin ışığı */
  "kulube-isigi": {
    id: "kulube-isigi",
    yedek: "Kıyıdaki ormanın ötesinde, yamaçta bir kulübenin ışığı yanıyor.",
    adimlar: [
      { t: "lamba", ad: "ocak", deger: 1, sure: 0 },
      { t: "kamera", konum: yer(-96.5, -43, 6.5), bak: kulube("esik", [0, 1.5, 0]), sure: 0 },
      { t: "karart", acik: true, sure: 1200 },
      { t: "kamera", konum: yer(-98.5, -48, 3.2), bak: kulube("esik", [0, 1.5, 0]), sure: 2600 }
    ]
  },

  /* 8. Kulübe: kapı çalınır, Selim Hoca açar ve el sallar, Karabaş içeri koşup ocağın önünde döne döne kıvrılır */
  kulube: {
    id: "kulube",
    yedek: "Kapıyı Selim Hoca açtı. Karabaş ateşin yanına kıvrıldı bile.",
    adimlar: [
      { t: "koy", kim: "hoca", hedef: kulube("ocak_onu", [0.8, 0, -0.6]), bak: kulube("esik") },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: kulube("kapi_onu", [-0.4, 0, 0.9]), hiz: 2.4, bak: kulube("kapi_kanadi") },
        { t: "yuru", kim: "karabas", hedef: kulube("kapi_onu", [0.7, 0, 1.3]), hiz: 3.2 },
        { t: "kamera", konum: kulube("dis_bakis"), bak: kulube("esik", [0, 1.3, 0]), sure: 1300 }
      ] },
      { t: "hareket", kim: "oyuncu", ad: "kapi-cal" },
      { t: "bekle", sure: 900 },
      { t: "hareket", kim: "oyuncu", ad: null },
      { t: "birlikte", adimlar: [
        { t: "kapi", nesne: "kulube", dugum: "kapi_kanadi", aci: 1.75, sure: 1100 },
        { t: "isik", nesne: "kulube", dugum: "ocak_isik", guc: 4, sure: 1100 },
        { t: "yuru", kim: "hoca", hedef: kulube("esik"), hiz: 2 }
      ] },
      /* hoca el sallarken Karabaş yanından içeri süzülür */
      { t: "hareket", kim: "hoca", ad: "el-salla" },
      { t: "birlikte", adimlar: [
        { t: "bekle", sure: 1100 },
        { t: "yuru", kim: "karabas", hedef: kulube("kapi_ici"), hiz: 4 }
      ] },
      { t: "hareket", kim: "hoca", ad: null },
      { t: "kamera", konum: kulube("ic_bakis"), bak: kulube("ocak_onu", [0, 0.3, 0]), sure: 900 },
      { t: "yuru", kim: "karabas", hedef: kulube("ocak_onu", [0.5, 0, 0]), hiz: 3.6 },
      /* ocağın önünde bir tur döner, sonra kıvrılır */
      { t: "yuru", kim: "karabas", hedef: kulube("ocak_onu", [0, 0, 0.5]), hiz: 2.2 },
      { t: "yuru", kim: "karabas", hedef: kulube("ocak_onu", [-0.4, 0, 0]), hiz: 2.2 },
      { t: "yuru", kim: "karabas", hedef: kulube("ocak_onu"), hiz: 2.2 },
      { t: "anim", kim: "karabas", ad: "Yat" },
      { t: "bekle", sure: 900 }
    ]
  },

  /* 9. Hafik'e yola çıkış: gün doğar, yola koyulurlar, kararır */
  "sabah-cikis": {
    id: "sabah-cikis",
    yedek: "Ertesi sabah Selim Hoca'nın gösterdiği yoldan Hafik'e yürüdün.",
    adimlar: [
      { t: "kamera", konum: yer(-100, -96, 3), bak: yer(-110, -112, 1.5), sure: 600 },
      { t: "birlikte", adimlar: [
        { t: "gece", deger: 0.25, sure: 3200 },
        { t: "yuru", kim: "oyuncu", hedef: yer(-108, -116), hiz: 1.6 },
        { t: "yuru", kim: "karabas", hedef: yer(-106.5, -117), hiz: 1.7 }
      ] },
      { t: "karart", acik: false, sure: 1200 }
    ]
  },
  /* 9b. Göl kıyısında açılış: balıkçı iskelede ağlarını topluyor */
  "hafik-varis": {
    id: "hafik-varis",
    yedek: "Gölün kıyısında, iskelenin başında yaşlı bir balıkçı ağlarını topluyor.",
    adimlar: [
      { t: "hareket", kim: "balikci", ad: "ag" },
      { t: "kamera", konum: yer(40, 30, 14), bak: yer(-10, 40, 0), sure: 0 },
      { t: "karart", acik: true, sure: 1000 },
      { t: "kamera", konum: yer(10.5, 71, 2), bak: yer(5.5, 66, 1.1), sure: 4200 },
      { t: "bekle", sure: 1500 },
      { t: "hareket", kim: "balikci", ad: null }
    ]
  },

  /* 10. İskele feneri: Rıza Amca feneri iskelenin başındaki direğe asar */
  "iskele-as": {
    id: "iskele-as",
    yedek: "LED karanlıkta yandı, aydınlıkta söndü. Rıza Amca feneri iskelenin başındaki direğe astı.",
    adimlar: [
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(9, 67, 2.4), bak: yer(2.6, 62.5, 2), sure: 900 },
        { t: "yuru", kim: "balikci", hedef: yer(3.4, 63.6), hiz: 1.2, bak: yer(2.6, 62.5) }
      ] },
      { t: "hareket", kim: "balikci", ad: "uzan" },
      { t: "bekle", sure: 1600 },
      { t: "hareket", kim: "balikci", ad: null },
      { t: "yuru", kim: "balikci", hedef: yer(6, 66.5), hiz: 1.2, bak: yer(13, 70) }
    ]
  },

  /* 12. Kuzu: kahraman eğilip kuzuyu kucağına alır */
  "kuzu-al": {
    id: "kuzu-al",
    yedek: "Kuzu bir evin dibinde, toprak damdan sarkan otları yiyordu. Kucağına aldın.",
    adimlar: [
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: yer(-17.2, 40.8), hiz: 1.5, bak: yer(-18, 40) },
        { t: "kamera", konum: yer(-14.4, 38.2, 1.7), bak: yer(-17.6, 40.4, 0.6), sure: 1000 }
      ] },
      { t: "hareket", kim: "oyuncu", ad: "egil" },
      { t: "bekle", sure: 900 },
      { t: "tasi", nesne: "kuzu", kim: "oyuncu" },
      { t: "bekle", sure: 1200 }
    ]
  },
  /* 12b. Kuzu Halil Dayı'ya verilir, sürüye koşar */
  "kuzu-ver": {
    id: "kuzu-ver",
    yedek: "Kuzuyu Halil Dayı'ya verdin; kuzu sürüye koştu.",
    adimlar: [
      /* kahraman Halil Dayı'nın yanına gelir, kuzuyu yere bırakır; kuzu sürüye doğru seke seke koşar */
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: yer(-59.4, -50.6), hiz: 2, bak: yer(-56, -54) },
        { t: "yuru", kim: "karabas", hedef: yer(-60.6, -48.6), hiz: 2.4 },
        { t: "kamera", konum: yer(-63.5, -46.5, 2.1), bak: yer(-58.5, -52, 0.7), sure: 1000 }
      ] },
      { t: "hareket", kim: "oyuncu", ad: "egil" },
      { t: "bekle", sure: 700 },
      { t: "tasi", nesne: "kuzu", kim: null },
      { t: "hareket", kim: "oyuncu", ad: null },
      { t: "sur", nesne: "kuzu", yol: [{ nesne: "kuzu", dugum: "kok" }, yer(-53, -57), yer(-47, -64)], hiz: 3.6 },
      { t: "gorunur", ad: "kuzu", acik: false }
    ]
  },

  /* 13. Kemerler doğru sayıldı: bekçi uzaktan el sallar */
  "kemer-dogru": {
    id: "kemer-dogru",
    yedek: "Bekçi Kemal Amca uzaktan el salladı: doğru saydın!",
    adimlar: [
      { t: "kamera", konum: yer(-28, -5, 2), bak: yer(-24.5, -11, 1.5), sure: 900 },
      { t: "hareket", kim: "bekci", ad: "el-salla" },
      { t: "bekle", sure: 2000 },
      { t: "hareket", kim: "bekci", ad: null }
    ]
  },

  /* 14. Dürbün: höyüğe yaklaşılır, binlerce yıl önceki kazıklı göl evleri belirir */
  durbun: {
    id: "durbun",
    yedek: "Dürbünle gölün kıyısındaki tepeye baktın: Pılır Höyük. Binlerce yıl önce insanlar burada, suya çakılan ahşap kazıkların üstüne evler kurmuş.",
    adimlar: [
      { t: "eylem", ad: "durbunAc" },
      { t: "kamera", konum: yer(-50, -82, 3.2), bak: yer(-30, -76, 2), sure: 0 },
      { t: "kamera", konum: yer(-42, -80, 3.6), bak: yer(-30, -76, 2.4), sure: 1500 },
      { t: "gorunur", ad: "gol-evi-1", acik: true },
      { t: "gorunur", ad: "gol-evi-2", acik: true },
      { t: "gorunur", ad: "gol-evi-3", acik: true },
      { t: "altyazi", metin: "Pılır Höyük. Binlerce yıl önce insanlar burada, suya çakılan ahşap kazıkların üstüne evler kurmuş.", sure: 5200 },
      { t: "gorunur", ad: "gol-evi-1", acik: false },
      { t: "gorunur", ad: "gol-evi-2", acik: false },
      { t: "gorunur", ad: "gol-evi-3", acik: false },
      { t: "eylem", ad: "durbunKapa" }
    ]
  },

  /* 15. Yaylaya varış: kamera karın üstünden istasyona süzülür */
  "yayla-varis": {
    id: "yayla-varis",
    yedek: "Yayla karla kaplı. Eski maden izi karın altında kaybolmuş; istasyon tepenin yamacında.",
    adimlar: [
      { t: "kamera", konum: yer(-6, 10, 9), bak: yer(0, 40, 2), sure: 0 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(2, 26, 5), bak: yer(0, 42, 2), sure: 3800 },
        { t: "altyazi", metin: "Yayla karla kaplı. Eski maden izi karın altında kaybolmuş; istasyon tepenin yamacında.", sure: 4200 }
      ] },
      { t: "kamera", konum: yer(0, -3, 3), bak: yer(0, 6, 1.4), sure: 1600 }
    ]
  },

  /* 2. perde: Hafik'te dolmuşa biniş; Sivas merkezden Divriği trenine */
  "hafik-dolmus": {
    id: "hafik-dolmus",
    yedek: "Sivas dolmuşu durağa yanaştı; Karabaş'la birlikte bindin.",
    adimlar: [
      { t: "gorunur", ad: "minibus", acik: true },
      { t: "kamera", konum: yer(60, 112, 2.4), bak: yer(80, 128, 1.2), sure: 0 },
      { t: "sur", nesne: "minibus", yol: [yer(88, 132.5), yer(78.5, 126), yer(68.5, 120)], hiz: 9, yavasla: true },
      { t: "birlikte", adimlar: [kapiAc(), { t: "kamera", konum: minibus("kam_yan"), bak: minibus("kapi_onu", [0, 1.1, 0]), sure: 1000 },
        { t: "yuru", kim: "oyuncu", hedef: minibus("kapi_onu", [0.5, 0, 0.6]), hiz: 2.4 }, { t: "yuru", kim: "karabas", hedef: minibus("kapi_onu", [1.1, 0, 1.2]), hiz: 3.2 }] },
      { t: "birlikte", adimlar: [{ t: "yuru", kim: "karabas", hedef: minibus("ic"), hiz: 3.6 }, { t: "yuru", kim: "oyuncu", hedef: minibus("ic"), hiz: 2.6 }] },
      { t: "gorunur", ad: "oyuncu", acik: false },
      { t: "gorunur", ad: "karabas", acik: false },
      kapiKapa(),
      { t: "kamera", konum: yer(76, 130, 3), bak: yer(50, 104, 1.5), sure: 700 },
      { t: "birlikte", adimlar: [{ t: "sur", nesne: "minibus", yol: [yer(68.5, 120), yer(60, 111), yer(42, 97)], hiz: 8 }, { t: "karart", acik: false, sure: 2600 }] }
    ]
  },
  "divrigi-binis": {
    id: "divrigi-binis",
    yedek: "Divriği treni Sivas Garı'ndan kalkar; Kangal'ın yakınından geçip Divriği'ye gider.",
    adimlar: [
      { t: "kamera", konum: yer(-27, -50, 3.5), bak: yer(-24, -44, 1.5), sure: 0 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-25, -46, 30), bak: yer(-160, 60, 0), sure: 4800 },
        { t: "altyazi", metin: "Divriği treni Sivas Garı'ndan kalkar. Kangal'ın yakınından geçip Divriği'ye kadar gider.", sure: 5000 }
      ] },
      { t: "karart", acik: false, sure: 1000 }
    ]
  },

  /* 2. perde: Sivas'a varışlar (bilgi alt yazısıyla kısa bir bakış) */
  "gar-varis": {
    id: "gar-varis",
    yedek: "Sivas Garı 1930'da açıldı; taş binası 1934'te tamamlandı.",
    adimlar: [
      { t: "kamera", konum: yer(-6, -44, 16), bak: yer(28, 6, 5), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(8, -24, 4.5), bak: yer(28, 6, 5), sure: 4600 },
        { t: "altyazi", metin: "Sivas Garı 1930'da açıldı; taş binası 1934'te tamamlandı. Ankara'dan Kars'a giden demiryolu buradan geçer.", sure: 5000 }
      ] },
      { t: "kamera", konum: yer(10, -24, 3), bak: yer(16, -14, 1.4), sure: 1400 }
    ]
  },
  "degirmen-varis": {
    id: "degirmen-varis",
    yedek: "Mısmılırmak çayı az ileride Kızılırmak'a dökülür; kıyısında eski bir su değirmeni var.",
    adimlar: [
      { t: "kamera", konum: yer(-12, 40, 9), bak: yer(-38, 9, 3), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-24, 26, 4), bak: yer(-36, 8, 2.5), sure: 4200 },
        { t: "altyazi", metin: "Mısmılırmak çayı az ileride Kızılırmak'a dökülür. Kıyısında eski bir su değirmeni var.", sure: 4600 }
      ] },
      { t: "kamera", konum: yer(-8, 58, 3), bak: yer(-12, 48, 1.4), sure: 1400 }
    ]
  },
  "medrese-varis": {
    id: "medrese-varis",
    yedek: "Gök Medrese 1271'de yapıldı; ikiz minareleri ve firuze çinileriyle Sivas'ın simgelerinden biridir.",
    adimlar: [
      { t: "kamera", konum: yer(14, 140, 5), bak: yer(48, 118, 24), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(20, 130, 3.5), bak: yer(48, 118, 9), sure: 4400 },
        { t: "altyazi", metin: "Gök Medrese 1271'de yapıldı. İkiz minareleri ve firuze çinileriyle Sivas'ın simgelerinden biri.", sure: 4800 }
      ] },
      { t: "kamera", konum: yer(24, 134, 3), bak: yer(30, 126, 1.4), sure: 1400 }
    ]
  },

  "maden-varis": {
    id: "maden-varis",
    yedek: "Divriği demir madeni 1938'den beri cevher veriyor. Basamak basamak inen açık ocak, dağın kızıl damarlarını ortaya çıkarmış.",
    adimlar: [
      { t: "kamera", konum: yer(-50, 60, 30), bak: yer(-60, 30, 0), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-10, 50, 16), bak: yer(-40, 10, 0), sure: 4600 },
        { t: "altyazi", metin: "Divriği demir madeni 1938'den beri cevher veriyor. Basamak basamak inen açık ocak, dağın kızıl damarlarını ortaya çıkarmış.", sure: 5000 }
      ] },
      { t: "kamera", konum: yer(36, 40, 4), bak: yer(28, 30, 1.4), sure: 1400 }
    ]
  },
  "divrigi-varis": {
    id: "divrigi-varis",
    yedek: "Divriği, kalenin eteğinde küçük bir ilçe. Ulu Camii ve Darüşşifası 1228'den beri burada; taş kapıları dünyanın her yerinden ziyaretçi çeker.",
    adimlar: [
      { t: "kamera", konum: yer(-30, -60, 30), bak: yer(15, -15, 6), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-14, -36, 9), bak: yer(9, -19, 6), sure: 5000 },
        { t: "altyazi", metin: "Divriği, kalenin eteğinde küçük bir ilçe. Ulu Camii ve Darüşşifası 1228'den beri burada; taş kapıları dünyanın her yerinden ziyaretçi çeker.", sure: 5400 }
      ] },
      { t: "kamera", konum: yer(-12, -8, 3.2), bak: yer(-6, -14, 1.4), sure: 1400 }
    ]
  },

  "turnuva-varis": {
    id: "turnuva-varis",
    yedek: "Sivas Robot Sumo Turnuvası, şehrin ortasında, caddenin kenarında kurulan açık hava sahnesinde. Okullardan, kurslardan robotlar gelmiş.",
    adimlar: [
      { t: "kamera", konum: yer(30, 40, 16), bak: yer(-6, 58, 2), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(10, 50, 6), bak: yer(-6, 58, 2), sure: 5000 },
        { t: "altyazi", metin: "Sivas Robot Sumo Turnuvası, şehrin ortasında, caddenin kenarına kurulan açık hava sahnesinde. Okullardan, kurslardan robotlar gelmiş.", sure: 5400 }
      ] },
      { t: "kamera", konum: yer(13, 64, 3), bak: yer(6, 59, 1.4), sure: 1400 }
    ]
  },
  "gokpinar-varis": {
    id: "gokpinar-varis",
    yedek: "Gökpınar Gölü: bozkırın ortasında, dibinden kaynayan suyuyla turkuaz bir göl. Su o kadar berrak ki dipteki kayalar görünüyor.",
    adimlar: [
      { t: "kamera", konum: yer(40, -30, 22), bak: yer(5, 0, 0), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(-10, 40, 9), bak: yer(5, 0, 0), sure: 5000 },
        { t: "altyazi", metin: "Gökpınar Gölü: bozkırın ortasında, dibinden kaynayan suyuyla turkuaz bir göl. Su o kadar berrak ki dipteki kayalar görünüyor.", sure: 5400 }
      ] },
      { t: "kamera", konum: yer(-36, 42, 3), bak: yer(-42, 36, 1.4), sure: 1400 }
    ]
  },
  "kaplica-varis": {
    id: "kaplica-varis",
    yedek: "Balıklı Kaplıca: Kangal'ın güneyinde, sıcak su havuzları. Havuzlarda küçük balıklar yüzüyor; su bütün yıl aynı sıcaklıkta.",
    adimlar: [
      { t: "kamera", konum: yer(30, 40, 18), bak: yer(2, 14, 0), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(16, 0, 6), bak: yer(2, 14, 0), sure: 5000 },
        { t: "altyazi", metin: "Balıklı Kaplıca: Kangal'ın güneyinde, sıcak su havuzları. Havuzlarda küçük balıklar yüzüyor; su bütün yıl aynı sıcaklıkta.", sure: 5400 }
      ] },
      { t: "kamera", konum: yer(-12, -10, 3), bak: yer(-17, -6, 1.4), sure: 1400 }
    ]
  },
  "sarkisla-varis": {
    id: "sarkisla-varis",
    yedek: "Sivrialan, Şarkışla'nın bir bozkır köyü. Halk ozanı Âşık Veysel burada doğdu; evi bugün müze.",
    adimlar: [
      { t: "kamera", konum: yer(30, -30, 18), bak: yer(-4, 6, 2), sure: 0 },
      { t: "karart", acik: true, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "kamera", konum: yer(12, -10, 5), bak: yer(-4, 6, 2), sure: 5000 },
        { t: "altyazi", metin: "Sivrialan, Şarkışla'nın bir bozkır köyü. Halk ozanı Âşık Veysel burada doğdu; evi bugün müze.", sure: 5400 }
      ] },
      { t: "kamera", konum: yer(22, -2, 3), bak: yer(18, -6, 1.4), sure: 1400 }
    ]
  },

  /* 16. mBot'a biniş: kahraman mBot'un yanına yürür, Karabaş arkasına zıplar */
  "mbot-binis": {
    id: "mbot-binis",
    yedek: "Büyük mBot'un başına geçtin.",
    adimlar: [
      { t: "kamera", konum: { nesne: "mbot", dugum: "kok", ofset: [4.5, 2.6, -4.5] }, bak: { nesne: "mbot", dugum: "kok", yukari: 0.8 }, sure: 900 },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "oyuncu", hedef: { nesne: "mbot", dugum: "kok", ofset: [1.4, 0, 0] }, hiz: 1.8 },
        { t: "yuru", kim: "karabas", hedef: { nesne: "mbot", dugum: "kok", ofset: [1.6, 0, -1.2] }, hiz: 2.4 }
      ] },
      { t: "hareket", kim: "oyuncu", ad: "uzan" },
      { t: "bekle", sure: 700 },
      { t: "hareket", kim: "oyuncu", ad: null },
      { t: "karart", acik: false, sure: 500 }
    ]
  }
};
