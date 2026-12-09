/* Sahne motoru, Mors cevabı, dünyada çalışan program ve eski kayıtların dönüşümü. */
import { describe, expect, it } from "vitest";
import { SahneOynatici, type Sahne, type SahneOrtami } from "../src/sahne/sahne";
import { SAHNELER } from "../src/veri/sahneler";
import { morsDegerlendir, morsIsiklari, morsOku, MORS_CIZGI, MORS_NOKTA } from "../src/gorev/mors";
import { DunyaDuzenegi, IsikIzleyici } from "../src/lab/dunya";
import { GorevMotoru } from "../src/gorev/motor";
import { GOREVLER } from "../src/veri/gorevler";
import { KONUSMALAR } from "../src/veri/konusmalar";
import { LABLAR } from "../src/veri/lablar";
import { KARTLAR, PARCALAR } from "../src/veri/esyalar";
import { VERI_BOLGELERI } from "../src/veri/bolgeler";
import { YOLCULUKLAR } from "../src/veri/yolculuklar";
import { Sinav } from "../src/gorev/sinav";
import { SINAVLAR } from "../src/veri/sinavlar";
import { YAN_GOREVLER } from "../src/veri/yanGorevler";
import type { Devre } from "../src/lab/devre/devre";
import { delikGecerli, type Uc } from "../src/lab/devre/tahta";
import { bacakDelikleri } from "../src/lab/devre/parcalar";

/** her çağrıyı kaydeden sahte ortam; süreli adımlar `bekleyen` listesine düşer, test elle bitirir */
function sahteOrtam() {
  const kayit: string[] = [];
  const bekleyen: { ad: string; bitir: () => void; iptal: AbortSignal }[] = [];
  const sureli = (ad: string, hemen: boolean, iptal: AbortSignal) => {
    kayit.push(ad + (hemen ? "!" : ""));
    if (hemen) return Promise.resolve();
    return new Promise<void>((coz) => {
      const b = { ad, bitir: coz, iptal };
      bekleyen.push(b);
      iptal.addEventListener("abort", () => coz(), { once: true });
    });
  };
  const ortam: SahneOrtami = {
    kamera: (_k, _b, _s, hemen, iptal) => sureli("kamera", hemen, iptal),
    yuru: (kim, _h, _hiz, _b, hemen, iptal) => sureli("yuru:" + kim, hemen, iptal),
    koy: (kim) => { kayit.push("koy:" + kim); },
    anim: (kim, ad) => { kayit.push(`anim:${kim}:${ad}`); },
    kapi: (_n, _d, _a, _s, hemen, iptal) => sureli("kapi", hemen, iptal),
    isik: (_n, _d, _g, _s, hemen, iptal) => sureli("isik", hemen, iptal),
    diyalog: (id, iptal) => sureli("diyalog:" + id, false, iptal),
    bekle: (_ms, iptal) => sureli("bekle", false, iptal),
    diger: (a, hemen, iptal) => a.t === "altyazi" ? sureli("altyazi:" + a.metin, hemen, iptal) : sureli(a.t, hemen, iptal)
  };
  return { ortam, kayit, bekleyen };
}
const tik = () => new Promise((r) => setTimeout(r, 0));

describe("sahne motoru", () => {
  const sahne: Sahne = {
    id: "deneme",
    adimlar: [
      { t: "koy", kim: "hoca", hedef: [0, 0, 0] },
      { t: "kamera", konum: [1, 2, 3], bak: [0, 0, 0], sure: 1000 },
      { t: "birlikte", adimlar: [{ t: "kapi", nesne: "k", dugum: "d", aci: 1, sure: 800 }, { t: "yuru", kim: "hoca", hedef: [1, 0, 1] }] },
      { t: "diyalog", id: "a" },
      { t: "anim", kim: "karabas", ad: "Yat" },
      { t: "bekle", sure: 500 }
    ]
  };
  it("adımları sırayla oynatır; 'birlikte' içindekiler aynı anda başlar", async () => {
    const { ortam, kayit, bekleyen } = sahteOrtam();
    const bitti = new SahneOynatici(ortam).oynat(sahne);
    await tik(); expect(kayit).toEqual(["koy:hoca", "kamera"]);
    bekleyen.shift()!.bitir(); await tik();
    expect(kayit.slice(2)).toEqual(["kapi", "yuru:hoca"]);
    bekleyen.shift()!.bitir(); await tik();
    expect(kayit).toHaveLength(4); // yürüyüş bitmeden konuşmaya geçilmez
    bekleyen.shift()!.bitir(); await tik();
    expect(kayit[4]).toBe("diyalog:a");
    bekleyen.shift()!.bitir(); await tik();
    expect(kayit.slice(5)).toEqual(["anim:karabas:Yat", "bekle"]);
    bekleyen.shift()!.bitir(); await bitti;
  });
  it("Geç: süren adım hemen biter, kalanlar son hâline kurulur, konuşma ve bekleme atlanır", async () => {
    const { ortam, kayit } = sahteOrtam();
    const o = new SahneOynatici(ortam);
    const bitti = o.oynat(sahne);
    await tik();
    o.gec();
    await bitti;
    expect(o.atlandi).toBe(true);
    expect(kayit).toEqual(["koy:hoca", "kamera", "kapi!", "yuru:hoca!", "anim:karabas:Yat"]);
  });
  it("bir adım hata verirse sahne takılmaz: kalan adımlar hemen kurulur, olan yedek alt yazıyla anlatılır", async () => {
    const { ortam, kayit, bekleyen } = sahteOrtam();
    ortam.kapi = () => Promise.reject(new Error("model yok"));
    const uyar = console.warn; console.warn = () => {};
    const bitti = new SahneOynatici(ortam).oynat({ id: "x", yedek: "Kapı açıldı.", adimlar: [
      { t: "kapi", nesne: "k", dugum: "d", aci: 1, sure: 500 },
      { t: "yuru", kim: "hoca", hedef: [0, 0, 0] },
      { t: "anim", kim: "karabas", ad: "Yat" },
      { t: "bekle", sure: 900 }
    ] });
    await tik();
    expect(kayit).toEqual(["yuru:hoca!", "anim:karabas:Yat", "altyazi:Kapı açıldı."]);
    bekleyen.shift()!.bitir(); await bitti; console.warn = uyar;
  });
  it("her ara sahnenin oynatılamazsa gösterilecek bir yedek alt yazısı var", () => {
    for (const s of Object.values(SAHNELER)) expect(s.yedek, s.id).toBeTruthy();
  });
  it("az hareket ayarında kamera kesme geçişle değişir, öbür adımlar oynar", async () => {
    const { ortam, kayit, bekleyen } = sahteOrtam();
    const bitti = new SahneOynatici(ortam, true).oynat({ id: "x", adimlar: [{ t: "kamera", konum: [0, 0, 0], bak: [0, 0, 1], sure: 900 }, { t: "kapi", nesne: "k", dugum: "d", aci: 1, sure: 500 }] });
    await tik();
    expect(kayit).toEqual(["kamera!", "kapi"]);
    bekleyen.shift()!.bitir(); await bitti;
  });
  it("kulübe sahnesi: kapı çalınır ve açılır, Hoca eşiğe gelip el sallar, Karabaş ocağın önünde yatar; yazı yok", () => {
    const s = SAHNELER.kulube;
    const duz = (a: Sahne["adimlar"]): Sahne["adimlar"] => a.flatMap((x) => (x.t === "birlikte" ? duz(x.adimlar) : [x]));
    const adimlar = duz(s.adimlar);
    expect(adimlar.some((a) => a.t === "kapi" && a.dugum === "kapi_kanadi")).toBe(true);
    expect(adimlar.some((a) => a.t === "yuru" && a.kim === "hoca" && !Array.isArray(a.hedef) && a.hedef.dugum === "esik")).toBe(true);
    expect(adimlar.some((a) => a.t === "anim" && a.kim === "karabas" && a.ad === "Yat")).toBe(true);
    expect(adimlar.some((a) => a.t === "hareket" && a.kim === "oyuncu" && a.ad === "kapi-cal")).toBe(true);
    expect(adimlar.some((a) => a.t === "hareket" && a.kim === "hoca" && a.ad === "el-salla")).toBe(true);
    expect(adimlar.some((a) => a.t === "diyalog" || a.t === "altyazi")).toBe(false);
  });
});

describe("ara sahne verisi", () => {
  const duz = (a: Sahne["adimlar"]): Sahne["adimlar"] => a.flatMap((x) => (x.t === "birlikte" ? duz(x.adimlar) : [x]));
  const nesneler = new Set(Object.values(VERI_BOLGELERI).flatMap((b) => b.yerlesim.nesneler.map((n) => n.ad).filter(Boolean) as string[]));
  const kisiler = new Set(["oyuncu", "karabas", "hoca", "mbot", ...Object.values(VERI_BOLGELERI).flatMap((b) => (b.yerlesim.kisiler ?? []).map((k) => k.ad))]);
  it("görevlerin, yan görevlerin ve yolculukların bütün sahneleri tanımlı", () => {
    const anilan = [
      ...GOREVLER.flatMap((g) => g.adimlar.flatMap((a) => [...(a.baslarken ?? []), ...(a.sonra ?? []), ...(a.etkilesim?.eylemler ?? [])])),
      ...YAN_GOREVLER.flatMap((g) => g.asamalar.flatMap((a) => a.eylemler))
    ].filter((e) => e.tur === "sahne").map((e) => (e as { id: string }).id);
    for (const y of Object.values(YOLCULUKLAR)) anilan.push(...[y.once, y.sonra].filter(Boolean));
    for (const id of anilan) expect(SAHNELER[id], id).toBeTruthy();
    /* tanımlı her sahne bir yerde kullanılıyor */
    for (const id of Object.keys(SAHNELER)) expect(anilan, id).toContain(id);
  });
  it("sahnelerdeki kişiler, nesneler ve konuşmalar var", () => {
    for (const s of Object.values(SAHNELER)) for (const a of duz(s.adimlar)) {
      if ((a.t === "yuru" || a.t === "koy" || a.t === "hareket" || a.t === "anim") && !kisiler.has(a.kim)) throw new Error(`${s.id}: kişi yok: ${a.kim}`);
      if ((a.t === "sur" || a.t === "kaydir") && !nesneler.has(a.nesne)) throw new Error(`${s.id}: nesne yok: ${a.nesne}`);
      if (a.t === "gorunur" && !nesneler.has(a.ad) && !kisiler.has(a.ad)) throw new Error(`${s.id}: yok: ${a.ad}`);
      if (a.t === "diyalog") expect(KONUSMALAR[a.id], `${s.id}: ${a.id}`).toBeTruthy();
    }
  });
  it("sahnelerin sabit süreli kısmı 15 saniyenin altında (yürüyüşler oyunda ölçülür)", () => {
    for (const s of Object.values(SAHNELER)) expect(SahneOynatici.sure(s), s.id).toBeLessThan(15000);
  });
  it("olanı anlatan anlatıcı satırları sahneye dönüştü: konuşmalarda kalmadı", () => {
    const anlatici = Object.values(KONUSMALAR).flat().filter((k) => k.kisi === "anlatici").map((k) => k.metin).join(" ");
    for (const ifade of ["minibüsü seni", "Kapıyı yaşlı bir bilim insanı açtı", "kıvrıldı bile", "iskelesini kenara çekti", "Kucağına aldın", "direğe astı"]) expect(anlatici).not.toContain(ifade);
  });
});

describe("Mors cevabı", () => {
  it("uzun-kısa-uzun K okunur; uzun, kısanın en az iki katıysa çizgidir", () => {
    expect(morsOku([900, 300, 950])).toBe("-.-");
    expect(morsDegerlendir([700, 250, 760]).dogru).toBe(true);
    expect(morsDegerlendir([1200, 380, 1100]).dogru).toBe(true);
  });
  it("yanlış cevaplar: hepsi aynı uzunlukta, sıra ters, eksik ya da fazla", () => {
    expect(morsDegerlendir([500, 520, 480]).dogru).toBe(false);
    expect(morsDegerlendir([300, 900, 300]).okunan).toBe(".-.");
    expect(morsDegerlendir([900, 300]).dogru).toBe(false);
    expect(morsDegerlendir([900, 300, 900, 300]).dogru).toBe(false);
    expect(morsDegerlendir([]).dogru).toBe(false);
  });
  it("çok kısa titremeler sayılmaz", () => { expect(morsOku([900, 20, 300, 900])).toBe("-.-"); });
  it("ustanın ışıkları K harfi: çizgi noktanın üç katı", () => {
    expect(morsIsiklari()).toEqual([[true, MORS_CIZGI], [false, 350], [true, MORS_NOKTA], [false, 350], [true, MORS_CIZGI]]);
    expect(MORS_CIZGI).toBe(MORS_NOKTA * 3);
  });
});

/* devre: pin 13 → LED → 220 Ω → GND; buton pin 2 ile GND arasında */
let n = 0;
const d = (satir: "a" | "c" | "d" | "e", sutun: number): Uc => ({ tur: "delik", delik: { satir, sutun } });
const pin = (p: "2" | "13" | "GND"): Uc => ({ tur: "pin", pin: p });
const k = (a: Uc, b: Uc) => ({ id: `k${n++}`, a, b });
function morsDevresi(): Devre {
  return {
    parcalar: [{ id: "led", tur: "led-kirmizi", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 }, { id: "b", tur: "buton", konum: { satir: "e", sutun: 14 }, yon: 1 }],
    kablolar: [k(pin("13"), d("a", 5)), k(d("a", 10), pin("GND")), k(pin("2"), d("a", 14)), k(d("a", 16), pin("GND"))]
  };
}
const kayit = (kod: string, devre: Devre | undefined = morsDevresi()) => ({ kod: { kip: "metin" as const, bloklar: null, kod }, devre });

describe("dünyada çalışan program", () => {
  it("buton girişi dünyadan gelir: oyuncu basınca oyuncunun programı LED'i yakar, bırakınca söndürür", () => {
    const x = DunyaDuzenegi.kur(kayit(LABLAR.mors.cozum));
    if (!(x instanceof DunyaDuzenegi)) throw new Error(x.hata);
    x.ilerlet(50); expect(x.yanik).toBe(false);
    x.buton(true); x.ilerlet(50); expect(x.yanik).toBe(true);
    x.buton(false); x.ilerlet(50); expect(x.yanik).toBe(false);
  });
  it("Mors cevabı uçtan uca: dünyadaki düzenekle uzun-kısa-uzun basılınca LED süreleri K okunur", () => {
    const x = DunyaDuzenegi.kur(kayit(LABLAR.mors.cozum));
    if (!(x instanceof DunyaDuzenegi)) throw new Error(x.hata);
    const sureler: number[] = []; let yanma = 0;
    const basma: [boolean, number][] = [[true, 900], [false, 300], [true, 300], [false, 300], [true, 900], [false, 600]];
    for (const [b, ms] of basma) for (let t = 0; t < ms; t += 20) {
      x.buton(b); x.ilerlet(20);
      if (x.yanik) yanma += 20; else if (yanma) { sureler.push(yanma); yanma = 0; }
    }
    expect(morsDegerlendir(sureler).dogru).toBe(true);
  });
  it("LED'i hep yakan program dünyada da yanlış cevap verir", () => {
    const x = DunyaDuzenegi.kur(kayit("void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); }"));
    if (!(x instanceof DunyaDuzenegi)) throw new Error(x.hata);
    x.ilerlet(40); expect(x.yanik).toBe(true);
    x.buton(false); x.ilerlet(40); expect(x.yanik).toBe(true);
  });
  it("kamp feneri: sürekli yanan program fark edilir, yanıp sönen program fark edilir", () => {
    const fener = DunyaDuzenegi.kur(kayit(LABLAR.fener.cozum, { parcalar: morsDevresi().parcalar.slice(0, 2), kablolar: morsDevresi().kablolar.slice(0, 2) }));
    if (!(fener instanceof DunyaDuzenegi)) throw new Error(fener.hata);
    const iz = new IsikIzleyici();
    for (let t = 0; t < 5000; t += 20) { fener.ilerlet(20); iz.ekle(20, fener.yanik); }
    expect(iz.surekliYanik).toBe(true); expect(iz.kirpiyor).toBe(false);
    const yanip = DunyaDuzenegi.kur(kayit("void setup() { pinMode(13, OUTPUT); }\nvoid loop() { digitalWrite(13, HIGH); delay(500); digitalWrite(13, LOW); delay(500); }", { parcalar: morsDevresi().parcalar.slice(0, 2), kablolar: morsDevresi().kablolar.slice(0, 2) }));
    if (!(yanip instanceof DunyaDuzenegi)) throw new Error(yanip.hata);
    const iz2 = new IsikIzleyici();
    for (let t = 0; t < 5000; t += 20) { yanip.ilerlet(20); iz2.ekle(20, yanip.yanik); }
    expect(iz2.kirpiyor).toBe(true); expect(iz2.surekliYanik).toBe(false);
  });
  it("örnek devreler ve test devreleri breadboard'a sığar (geçersiz delik yok)", () => {
    for (const devre of [LABLAR.fener.ornekDevre!, LABLAR.mors.ornekDevre!, LABLAR.iskele.ornekDevre!, morsDevresi()]) {
      for (const p of devre.parcalar) for (const d of bacakDelikleri(p)) expect(d && delikGecerli(d), `${p.tur} ${JSON.stringify(d)}`).toBe(true);
      for (const k of devre.kablolar) for (const u of [k.a, k.b]) if (u.tur === "delik") expect(delikGecerli(u.delik)).toBe(true);
    }
  });
  it("iskele feneri: gün ışığı LDR'den okunur; doğru program akşam yanar, gündüz sönük kalır", () => {
    const x = DunyaDuzenegi.kur({ kod: { kip: "metin", bloklar: null, kod: LABLAR.iskele.cozum }, devre: LABLAR.iskele.ornekDevre });
    if (!(x instanceof DunyaDuzenegi)) throw new Error(x.hata);
    const gun = (g: number) => 10000 * Math.pow(1e-4, g);
    x.ortam({ isik: gun(0.3) }); for (let i = 0; i < 20; i++) x.ilerlet(50);
    expect(x.yanik).toBe(false);
    x.ortam({ isik: gun(0.95) }); for (let i = 0; i < 20; i++) x.ilerlet(50);
    expect(x.yanik).toBe(true);
    /* eşik çok yüksek: güneş batmadan yanar */
    const erken = DunyaDuzenegi.kur({ kod: { kip: "metin", bloklar: null, kod: LABLAR.iskele.cozum.replace("< 300", "< 900") }, devre: LABLAR.iskele.ornekDevre }) as DunyaDuzenegi;
    erken.ortam({ isik: gun(0.3) }); for (let i = 0; i < 20; i++) erken.ilerlet(50);
    expect(erken.yanik).toBe(true);
  });
  it("devre ya da program yoksa, program derlenmiyorsa nedenini söyler", () => {
    expect(DunyaDuzenegi.kur(undefined)).toEqual({ hata: "Masada kurulu bir devre yok." });
    expect(DunyaDuzenegi.kur(kayit(""))).toEqual({ hata: "Karta yüklenmiş bir program yok." });
    const x = DunyaDuzenegi.kur(kayit("void setup() { pinMode(13 OUTPUT); }"));
    expect(x instanceof DunyaDuzenegi).toBe(false);
    expect((x as { hata: string }).hata).toMatch(/derlenmiyor/);
  });
  it("kayıttaki devre değiştirilmez (dünyadaki basışlar laboratuvara taşınmaz)", () => {
    const k0 = kayit(LABLAR.mors.cozum);
    const x = DunyaDuzenegi.kur(k0) as DunyaDuzenegi;
    x.buton(true);
    expect(k0.devre!.parcalar.find((p) => p.tur === "buton")!.basili).toBeFalsy();
  });
});

describe("küçük sınav", () => {
  it("yanlış yanıt cezalandırılmaz: seçenek kapanır, açıklama gelir, doğru bulununca sonraki soruya geçilir", () => {
    const s = new Sinav(SINAVLAR.fener);
    const q = s.soru!;
    const yanlis = (q.dogru + 1) % q.secenekler.length;
    const y = s.yanitla(yanlis);
    expect(y.dogru).toBe(false); expect(y.aciklama.length).toBeGreaterThan(10);
    expect(s.kapali.has(yanlis)).toBe(true);
    expect(() => s.yanitla(yanlis)).toThrow();
    expect(() => s.ilerle()).toThrow();
    expect(s.yanitla(q.dogru).dogru).toBe(true);
    s.ilerle();
    expect(s.siraNo).toBe(1); expect(s.kapali.size).toBe(0);
    while (!s.bitti) { s.yanitla(s.soru!.dogru); s.ilerle(); }
    expect(s.sonuc(5).sorular.map((x) => x.deneme)).toEqual([2, 1, 1]);
  });
  it("her laboratuvarın üç sorusu var; her sorunun doğru yanıtı geçerli ve açıklaması var", () => {
    for (const lab of ["fener", "mors", "sicaklik", "iskele"]) {
      const t = SINAVLAR[lab];
      expect(t.sorular).toHaveLength(3);
      for (const q of t.sorular) { expect(q.dogru).toBeGreaterThanOrEqual(0); expect(q.dogru).toBeLessThan(q.secenekler.length); expect(q.aciklama.length).toBeGreaterThan(20); }
    }
    const idler = Object.values(SINAVLAR).flatMap((t) => t.sorular.map((q) => q.id));
    expect(new Set(idler).size).toBe(idler.length);
  });
  it("her laboratuvar adımından sonra sınavı var", () => {
    const adimlar = GOREVLER.flatMap((g) => g.adimlar);
    for (const a of adimlar.filter((x) => x.bitis.tur === "lab" && x.bitis.lab !== "cizgi"))
      expect(a.sonra?.some((e) => e.tur === "sinav" && SINAVLAR[e.id]), a.id).toBe(true);
  });
});

describe("yan görevler", () => {
  it("her yeni bölgede bir yan görev; açılış adımı, yerleri, konuşmaları ve kartı tanımlı", () => {
    expect(YAN_GOREVLER.map((g) => g.bolge).sort()).toEqual(["divrigi", "egri-kopru", "gokpinar", "hafik", "kangal", "kaplica", "maden", "sarkisla", "sivas-gar", "sivas-merkez", "sivas-merkez"]);
    const adimlar = GOREVLER.flatMap((g) => g.adimlar.map((a) => a.id));
    for (const g of YAN_GOREVLER) {
      expect(adimlar).toContain(g.acilis);
      const Y = VERI_BOLGELERI[g.bolge].yerlesim;
      for (const a of g.asamalar) {
        expect(Y.etkilesimler.some((e) => e.ad === a.yer), `${g.id}: ${a.yer}`).toBe(true);
        for (const e of a.eylemler) {
          if (e.tur === "diyalog") expect(KONUSMALAR[e.id]).toBeTruthy();
          if (e.tur === "sinav") expect(SINAVLAR[e.id]).toBeTruthy();
        }
        if (a.gizle) expect(Y.nesneler.some((n) => n.ad === a.gizle)).toBe(true);
      }
      for (const d of g.oduller) if (d.tur === "kart") expect(KARTLAR.find((k) => k.id === d.id)).toBeTruthy();
    }
  });
  it("dört bölgenin kartları: Kangal, Eğri Köprü, Hafik yan görevden; ana hikâyede de kart var; üç yan ilçenin kartı", () => {
    const yan = YAN_GOREVLER.flatMap((g) => g.oduller).filter((d) => d.tur === "kart").map((d) => d.id);
    expect(yan.sort()).toEqual(["asik-veysel", "balikli-kaplica", "cevher-yolu", "cifte-minareli", "demiryolu", "egri-kopru", "gokpinar-golu", "hafik-golu", "koy-evleri", "tac-kapi-golgesi"]);
  });
});

describe("hikâye verisi ve eski kayıtlar", () => {
  const adimlar = GOREVLER.flatMap((g) => g.adimlar);
  it("bütün adımların konuşmaları, laboratuvarları, kartları, parçaları, bölgeleri ve girişleri tanımlı", () => {
    for (const a of adimlar) {
      const eylemler = [...(a.baslarken ?? []), ...(a.sonra ?? []), ...(a.etkilesim?.eylemler ?? [])];
      for (const e of eylemler) {
        if (e.tur === "diyalog") expect(KONUSMALAR[e.id], `${a.id}: ${e.id}`).toBeTruthy();
        if (e.tur === "lab") expect(LABLAR[e.lab]).toBeTruthy();
        if (e.tur === "sahne") expect(SAHNELER[e.id]).toBeTruthy();
        if (e.tur === "yolculuk") { expect(YOLCULUKLAR[e.id]).toBeTruthy(); if (e.bolge !== "yayla") expect(VERI_BOLGELERI[e.bolge]?.yerlesim.girisler[e.giris], `${e.bolge}/${e.giris}`).toBeTruthy(); }
      }
      for (const d of a.oduller ?? []) {
        if (d.tur === "kart") expect(KARTLAR.find((x) => x.id === d.id), d.id).toBeTruthy();
        if (d.tur === "parca") expect(PARCALAR.find((x) => x.id === d.id), d.id).toBeTruthy();
      }
      const Y = VERI_BOLGELERI[a.atlama.bolge]?.yerlesim;
      if (Y && a.atlama.giris) expect(Y.girisler[a.atlama.giris], `${a.id}: ${a.atlama.giris}`).toBeTruthy();
      if (Y && a.etkilesim) expect(Y.etkilesimler.some((e) => e.ad === a.etkilesim!.yer), `${a.id}: ${a.etkilesim.yer}`).toBeTruthy();
      if (Y && a.isaret && a.isaret.yer !== "karabas") expect(Y.yerler[a.isaret.yer], `${a.id}: ${a.isaret.yer}`).toBeTruthy();
    }
  });
  it("atlama girişleri, adımın etkileşim yarıçapının içinde (girişte düğme görünür)", () => {
    for (const a of adimlar) {
      const Y = VERI_BOLGELERI[a.atlama.bolge]?.yerlesim; if (!Y || !a.atlama.giris || !a.etkilesim || a.etkilesim.yer === "kulube") continue;
      const g = Y.girisler[a.atlama.giris].konum, e = Y.etkilesimler.find((x) => x.ad === a.etkilesim!.yer)!, y = Y.yerler[e.yer];
      if (a.atlama.giris === `${e.yer}-onu`) expect(Math.hypot(g[0] - y[0], g[1] - y[1]), `${a.id}: ${a.atlama.giris}`).toBeLessThan(e.yaricap - 0.2);
    }
  });
  it("hikâyenin sırası: Kangal → Eğri Köprü → orman ve kulübe → Hafik → Sivas Garı → değirmen → Sivas merkez → (Divriği treniyle) yayla → maden → Divriği → turnuva", () => {
    const bolgeler = adimlar.map((a) => a.bolge).filter((b, i, l) => b !== l[i - 1]);
    expect(bolgeler).toEqual(["kangal", "egri-kopru", "kizilirmak", "hafik", "sivas-gar", "degirmen", "sivas-merkez", "yayla", "maden", "divrigi", "sivas-merkez"]);
  });
  it("eski kayıt (ormanda kalmış): araya eklenen adımlar bitmiş sayılır, ödülleri verilir; oyuncu kaldığı adımda kalır", () => {
    const m = new GorevMotoru(GOREVLER, { gorev: "kizilirmak", adim: "orman", biten: ["karabas", "sandik", "cadir"], bitti: false });
    const oduller = m.eksikleriTamamla();
    expect(m.durum.adim).toBe("orman");
    expect(m.durum.biten).toEqual(["karabas", "sandik", "cadir", "durak", "bekci", "mors-lab", "mors-cevap", "kopru"]);
    expect(oduller).toContainEqual({ tur: "parca", id: "buton" });
    expect(oduller).toContainEqual({ tur: "kart", id: "kizilirmak" });
    expect(oduller.some((d) => d.tur === "aksesuar")).toBe(false);
  });
  it("eski kayıt (2. bölümde): 1. bölümün eksik adımları da tamamlanır; yeni kayıtta değişiklik yok", () => {
    /* eski kayıt Divriği kapısında (çıkarılan adım): 2. perdenin başından, Hafik'teki duraktan devam eder */
    const m = new GorevMotoru(GOREVLER, { gorev: "kar-yolu", adim: "kapi", biten: ["karabas", "sandik", "cadir", "orman", "kulube"], bitti: false });
    const od = m.eksikleriTamamla();
    expect(m.durum.biten).toEqual(expect.arrayContaining(["durak", "bekci", "mors-lab", "mors-cevap", "kopru", "hafik-yol", "balikci", "iskele-lab", "iskele-gece"]));
    expect(od).toContainEqual({ tur: "parca", id: "ldr" });
    expect(m.durum.adim).toBe("sivas-yol");
    expect(m.durum.gorev).toBe("sivas");
    /* yaylada kalmış eski kayıt: adım yeni göreve taşındı; 2. perde bitmiş sayılır, parçaları verilir */
    const y = new GorevMotoru(GOREVLER, { gorev: "kar-yolu", adim: "istasyon", biten: ["karabas", "kulube"], bitti: false });
    expect(y.durum.gorev).toBe("yayla");
    expect(y.eksikleriTamamla()).toContainEqual({ tur: "parca", id: "servo" });
    const yeni = new GorevMotoru(GOREVLER, GorevMotoru.baslangic(GOREVLER));
    expect(yeni.eksikleriTamamla()).toEqual([]);
    expect(yeni.durum.biten).toEqual([]);
  });
  it("oyun bitmiş eski kayıt (yaylada bitmişti): hikâye uzadığı için 5. bölümün başından sürer, öncekiler bitmiş sayılır", () => {
    const m = new GorevMotoru(GOREVLER, { gorev: "kar-yolu", adim: "surus", biten: ["karabas"], bitti: true });
    m.eksikleriTamamla();
    expect(m.durum.bitti).toBe(false);
    expect(m.durum.adim).toBe("maden-yol");
    expect(m.durum.biten).toHaveLength(adimlar.findIndex((a) => a.id === "maden-yol"));
  });
  it("Divriği'de bitmiş eski kayıt: turnuva eklendiği için 6. bölümün başından sürer", () => {
    const m = new GorevMotoru(GOREVLER, { gorev: "divrigi", adim: "davet", biten: [], bitti: true });
    m.eksikleriTamamla();
    expect(m.durum.bitti).toBe(false);
    expect(m.durum.adim).toBe("sivas-don");
  });
  it("hikâyenin gerçek sonu: son adım bitmiş kayıt bitmiş kalır", () => {
    const son = adimlar[adimlar.length - 1];
    const m = new GorevMotoru(GOREVLER, { gorev: "divrigi", adim: son.id, biten: [], bitti: true });
    expect(m.durum.bitti).toBe(true);
  });
});
