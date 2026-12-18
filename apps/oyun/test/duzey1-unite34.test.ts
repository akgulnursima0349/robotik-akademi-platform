// @vitest-environment jsdom
/* Düzey I Ünite 3-4 oynatıcısı: kart verisinin çevirisi, yıldız ve kayıt kuralları (04 §7), bütün kart sahnelerinin oynatıcıda
   hatasız üç yıldızla çözülmesi, gömülü laboratuvarda devre, mBot ve sumo sahneleri (başvuru çözümü geçer, yanlışlar yıldız düşürür),
   gerçek kit (malzeme, güvenlik, adımlar, öğretmen onayı, atla, rozet) ve sınıf sahnesi. Blockly jsdom'da çalışır. */
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DUZEY1_KAYIT_ANAHTARI, DuzeyBirOynatici, duzeyBirKaydiDuzelt, enCokYildiz, kayitOku, yildizsiz } from "../src/duzey1/oynatici";
import { d1Ayar } from "../src/duzey1/sahneler";
import { gorselOnekiniAt, kartVerisi, kitAyar } from "../src/duzey1/sahneler34";
import { UNITE34_DERSLERI, type DevreDersi } from "../src/duzey1/unite34";
import { cpp } from "../src/duzey1/unite34/kod";
import { benzetimYildizi } from "../src/duzey1/unite34/yildiz";
import type { DevreSahnesi, KartSahnesi, MbotSahnesi, SumoSahnesi } from "../src/duzey1/unite34/tipler";
import { ayirAyari } from "../src/etkinlik/turler";
import { $, $$, bekle, coz, tikla } from "./duzey1-coz";

type Benzetim = typeof import("../src/duzey1/benzetim");
let B: Benzetim;
beforeAll(async () => {
  (globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  B = await import("../src/duzey1/benzetim");
});
beforeEach(() => { d1Ayar.adimSuresi = 0; d1Ayar.balonSuresi = 0; ayirAyari.ucusSuresi = 1; kitAyar.basiliSure = 5; localStorage.clear(); });
afterEach(() => { document.body.replaceChildren(); d1Ayar.adimSuresi = 320; d1Ayar.balonSuresi = 2600; ayirAyari.ucusSuresi = 1200; kitAyar.basiliSure = 2000; });

const ders = (k: string) => UNITE34_DERSLERI.find((d) => d.kimlik === k)!;
type S = DevreDersi["sahneler"][number];
const hepsi = <T extends S>(tur: T["tur"]) => UNITE34_DERSLERI.flatMap((d) => d.sahneler.flatMap((s, i) => (s.tur === tur ? [{ d, s: s as T, n: i + 1 }] : [])));
let son: DuzeyBirOynatici | null = null;
function oynatici() {
  son?.goster("#yok");
  const kok = document.createElement("div");
  document.body.replaceChildren(kok);
  return (son = new DuzeyBirOynatici(kok));
}
/** dersin ilk n-1 sahnesini bitmiş say */
function oncekileriBitir(d: DevreDersi, n: number) {
  const sahneler: Record<string, number> = {};
  d.sahneler.slice(0, n - 1).forEach((s) => { sahneler[s.no] = yildizsiz(s) ? 0 : 3; });
  localStorage.setItem(DUZEY1_KAYIT_ANAHTARI, JSON.stringify({ dersler: { [d.kimlik]: { sahneler } } }));
}
async function bekleKadar(kosul: () => boolean, ms: number) {
  const son = Date.now() + ms;
  while (!kosul() && Date.now() < son) await bekle(20);
  return kosul();
}
const yildiz = () => $(".d1-basari .atolye-yildiz")?.getAttribute("aria-label");

describe("kurallar", () => {
  it("benzetim yıldızı başarısız çalıştırmaya göre: 0-1 → 3, 2-4 → 2, 5+ → 1", () => {
    expect([0, 1, 2, 4, 5, 9].map(benzetimYildizi)).toEqual([3, 3, 2, 2, 1, 1]);
  });
  it("kit ve sınıf sahneleri yıldızsız; en çok yıldıza girmez", () => {
    for (const d of UNITE34_DERSLERI) {
      const yildizli = d.sahneler.filter((s) => s.rol !== "gosteri" && s.tur !== "kit" && s.tur !== "sinif").length;
      expect(enCokYildiz(d), d.no).toBe(yildizli * 3);
    }
    expect(hepsi("kit").length).toBeGreaterThan(0);
    expect(hepsi("sinif").length).toBeGreaterThan(0);
  });
  it("kayıt düzeltme: kit 1 (yapıldı) ya da 0 (atlandı), sınıf 0, diğerleri 0-3", () => {
    const d = ders("d1-3-1");
    const kit = d.sahneler.find((s) => s.tur === "kit")!, devre = d.sahneler.find((s) => s.tur === "devre")!;
    const k = duzeyBirKaydiDuzelt({ dersler: { [d.kimlik]: { sahneler: { [kit.no]: 7, [devre.no]: 9 } }, yok: { sahneler: { 1: 3 } } } });
    expect(k.dersler[d.kimlik].sahneler).toEqual({ [kit.no]: 1, [devre.no]: 3 });
    expect(k.dersler.yok).toBeUndefined();
    const s = ders("d1-4-9").sahneler.find((x) => x.tur === "sinif")!;
    expect(duzeyBirKaydiDuzelt({ dersler: { "d1-4-9": { sahneler: { [s.no]: 3 } } } }).dersler["d1-4-9"].sahneler[s.no]).toBe(0);
  });
  it("kart verisi çevirisi: seçenek nesneye, kutu nesneye döner; balondaki görsel adı atılır", () => {
    expect(gorselOnekiniAt("buton-foto: Robi butona basar.")).toBe("Robi butona basar.");
    expect(gorselOnekiniAt("Robi: merhaba")).toBe("Robi: merhaba");
    for (const { s } of hepsi<KartSahnesi>("kart")) {
      const v = kartVerisi(s.veri);
      expect(v.tur).toBe(s.veri.tur);
      for (const c of v.onGosteri ?? []) expect(c).not.toMatch(/^[a-z0-9]+(-[a-z0-9]+)+:/);
      if (v.tur === "sec") for (const q of v.sorular) for (const x of q.secenekler) expect(typeof x.yazi).toBe("string");
      if (v.tur === "ayir") for (const k of v.kartlar) expect(v.kutular.some((b) => b.kimlik === k.kutu)).toBe(true);
    }
  });
});

describe("oynatıcı", () => {
  it("ders listesinde dört ünite ve 32 ders; Ünite 3 ile 4 ayrı başlıkta", () => {
    oynatici().goster("");
    expect($$(".d1-unite").length).toBe(4);
    expect($$(".d1-ders-kart").length).toBe(32);
    expect($("#d1-unite-3")!.textContent).toContain("Arduino");
    expect($('[data-ders="d1-4-10"]')).toBeTruthy();
  });
  it("giriş ekranı: hikâye, kavram kartı, kazanım aralığı öğretmen notunda", () => {
    const d = ders("d1-3-4");
    oynatici().goster(`#${d.kimlik}`);
    expect($$(".d1-hikaye .d1-balon").length).toBe(2);
    expect($(".d1-ogretmen")!.textContent).toContain(d.mebKod);
  });
  it("bütün kart sahneleri oynatıcıda hatasız çözülünce üç yıldız alır (gösteri yıldızsız)", async () => {
    const liste = hepsi<KartSahnesi>("kart");
    expect(liste.length).toBeGreaterThan(50);
    for (const { d, s, n } of liste) {
      localStorage.clear();
      oncekileriBitir(d, n);
      oynatici().goster(`#${d.kimlik}/${n}`);
      expect($(".d1-sahne")!.dataset.sahne, `${d.no}/${n}`).toBe(String(n));
      await coz(kartVerisi(s.veri), $(".etk-alan")!);
      expect(await bekleKadar(() => !!$(".d1-sonraki"), 500), `${d.no}/${n} bitmedi`).toBe(true);
      if (s.rol !== "gosteri") expect(yildiz(), `${d.no}/${n}`).toBe("3 yıldız");
    }
  }, 120000);
});

describe("gömülü laboratuvar", () => {
  /** devre sahnesini çözer: kurma sahnesinde çözüm devresi masaya, program koda yazılır; olaysız senaryoları çalıştırır */
  async function devreCoz(d: DevreDersi, s: DevreSahnesi, n: number) {
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    expect(await bekleKadar(() => !!B.d1Benzetim.etkin, 3000), `${d.no}/${n} açılmadı`).toBe(true);
    const e = B.d1Benzetim.etkin!;
    if (s.kip !== "program") {
      const m = e.masa!;
      m.devre.parcalar = []; m.devre.kablolar = [];
      for (const p of s.cozumDevre.parcalar) expect(m.yerlestir(structuredClone(p), p.konum), `${d.no}/${n} ${p.id}`).toBe(true);
      for (const k of s.cozumDevre.kablolar) expect(m.kabloEkle(k.a, k.b), `${d.no}/${n} kablo`).toBe(true);
      m.ciz();
    }
    if (!s.programKilitli) e.kod.koduYaz(cpp(s.cozum));
    e.hiz(4);
    await e.yukle();
    return bekleKadar(() => !!$(".d1-basari"), s.senaryo.sure / 4 + 3000);
  }
  it("devre sahneleri: olaysız her sahne başvuru çözümüyle tek denemede üç yıldız alır", async () => {
    const liste = hepsi<DevreSahnesi>("devre").filter(({ s }) => !s.senaryo.olaylar?.length && !s.ortamlar);
    expect(liste.length).toBeGreaterThan(20);
    for (const { d, s, n } of liste) {
      localStorage.clear();
      expect(await devreCoz(d, s, n), `${d.no}/${n} ${s.ad} ${$(".lab-konsol")?.textContent}`).toBe(true);
      expect(yildiz(), `${d.no}/${n}`).toBe("3 yıldız");
      expect($(".d1-oldu")).toBeTruthy();
    }
  }, 300000);
  it("program kipinde devre kilitli; kur kipinde kilitli program salt okunur", async () => {
    const p = hepsi<DevreSahnesi>("devre").find(({ s }) => s.kip === "program")!;
    oncekileriBitir(p.d, p.n);
    oynatici().goster(`#${p.d.kimlik}/${p.n}`);
    await bekleKadar(() => !!B.d1Benzetim.etkin, 3000);
    expect(B.d1Benzetim.etkin!.masa!.kilitli).toBe(true);
    expect(B.d1Benzetim.etkin!.masa!.koruma).toBe(true);
    const k = hepsi<DevreSahnesi>("devre").find(({ s }) => s.kip === "kur" && s.programKilitli)!;
    localStorage.clear(); oncekileriBitir(k.d, k.n);
    oynatici().goster(`#${k.d.kimlik}/${k.n}`);
    await bekleKadar(() => !!B.d1Benzetim.etkin && B.d1Benzetim.etkin.masa!.kilitli === false, 3000);
    expect(B.d1Benzetim.etkin!.masa!.kilitli).toBe(false);
    expect($(".kod-paneli")!.dataset.kilitli).toBe("1");
    expect(($(".kod-paneli textarea") as HTMLTextAreaElement).readOnly).toBe(true);
  });
  it("yanlış program durdurulunca başarısız sayılır: iki başarısız denemeden sonra iki yıldız", async () => {
    const d = ders("d1-3-1"), n = d.sahneler.findIndex((s) => s.tur === "devre" && s.kip === "program" && s.yanlislar.some((y) => y.prog)) + 1;
    const s = d.sahneler[n - 1] as DevreSahnesi;
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    await bekleKadar(() => !!B.d1Benzetim.etkin, 3000);
    const e = B.d1Benzetim.etkin!;
    e.hiz(4);
    for (let i = 0; i < 2; i++) {
      e.kod.koduYaz(cpp(s.yanlislar.find((y) => y.prog)!.prog!));
      await e.yukle(); await bekle(300);
      tikla($$(".d1-lab .lab-dugme").find((b) => b.textContent!.includes("Durdur"))!);
    }
    expect(e.basarisiz(), $(".lab-konsol")?.textContent ?? "").toBe(2);
    e.kod.koduYaz(cpp(s.cozum));
    await e.yukle();
    expect(await bekleKadar(() => !!$(".d1-basari"), 5000)).toBe(true);
    expect(yildiz()).toBe("2 yıldız");
    expect(kayitOku().dersler[d.kimlik].sahneler[s.no]).toBe(2);
  }, 30000);
  it("mBot sahneleri: başvuru çözümü pistte geçer, üç yıldız", async () => {
    const liste = hepsi<MbotSahnesi>("mbot");
    expect(liste.length).toBeGreaterThan(5);
    for (const { d, s, n } of liste) {
      localStorage.clear();
      oncekileriBitir(d, n);
      oynatici().goster(`#${d.kimlik}/${n}`);
      expect(await bekleKadar(() => !!B.d1Benzetim.etkin, 3000)).toBe(true);
      const e = B.d1Benzetim.etkin!;
      e.kod.koduYaz(cpp(s.cozum)); e.hiz(60);
      await e.yukle();
      expect(await bekleKadar(() => !!$(".d1-basari"), 8000), `${d.no}/${n} ${s.ad} ${$(".lab-konsol")?.textContent}`).toBe(true);
      expect(yildiz()).toBe("3 yıldız");
    }
  }, 300000);
  it("mBot: geçmeyen program başarısız deneme sayılır ve nedeni söylenir", async () => {
    const { d, s, n } = hepsi<MbotSahnesi>("mbot").find(({ s }) => s.yanlislar.length)!;
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    await bekleKadar(() => !!B.d1Benzetim.etkin, 3000);
    const e = B.d1Benzetim.etkin!;
    e.kod.koduYaz(cpp(s.yanlislar[0].prog)); e.hiz(60);
    await e.yukle();
    expect(await bekleKadar(() => e.basarisiz() === 1, 8000)).toBe(true);
    expect($(".d1-basari")).toBeNull();
    expect($(".lab-konsol .sari")).toBeTruthy();
  }, 30000);
  it("sumo sahneleri: başvuru çözümü ölçütü sağlar, üç yıldız", async () => {
    const liste = hepsi<SumoSahnesi>("sumo");
    expect(liste.length).toBeGreaterThan(2);
    for (const { d, s, n } of liste) {
      localStorage.clear();
      oncekileriBitir(d, n);
      oynatici().goster(`#${d.kimlik}/${n}`);
      expect(await bekleKadar(() => !!B.d1Benzetim.etkin, 3000)).toBe(true);
      const e = B.d1Benzetim.etkin!;
      e.kod.koduYaz(cpp(s.cozum)); e.hiz(80);
      await e.yukle();
      expect(await bekleKadar(() => !!$(".d1-basari"), 15000), `${d.no}/${n} ${s.ad} ${$(".lab-konsol")?.textContent}`).toBe(true);
      expect(yildiz()).toBe("3 yıldız");
    }
  }, 300000);
});

describe("gerçek kit ve sınıf", () => {
  const isaretle = () => $$<HTMLInputElement>(".d1-kontrol input").forEach((k) => { k.checked = true; k.dispatchEvent(new Event("change")); });
  const dugme = (yazi: string) => $$(".d1-kit button, .d1-sinif button").find((b) => b.textContent!.includes(yazi))!;
  it("kit sahnesi: malzeme, güvenlik, adımlar, 2 saniye basılı öğretmen onayı; ders sonunda Gerçek devre rozeti", async () => {
    const d = ders("d1-3-1"), n = d.sahneler.findIndex((s) => s.tur === "kit") + 1;
    oncekileriBitir(d, n);
    const o = oynatici();
    o.goster(`#${d.kimlik}/${n}`);
    expect($(".d1-kit-asama")!.textContent).toContain("1/4");
    expect((dugme("Malzemeler hazır") as HTMLButtonElement).disabled).toBe(true);
    isaretle(); tikla(dugme("Malzemeler hazır"));
    expect($(".d1-kit-guvenlik")).toBeTruthy();
    tikla(dugme("Okudum"));
    isaretle(); tikla(dugme("Devre çalışıyor"));
    expect($(".d1-kit-asama")!.textContent).toContain("4/4");
    const onay = $(".d1-basili-tut")!;
    onay.dispatchEvent(new Event("pointerdown")); onay.dispatchEvent(new Event("pointerup"));
    await bekle(20);
    expect($(".d1-basari")).toBeNull();
    onay.dispatchEvent(new Event("pointerdown")); await bekle(30);
    expect($(".d1-basari")).toBeTruthy();
    expect($(".d1-basari .atolye-yildiz")).toBeNull();
    o.goster(`#${d.kimlik}/son`);
    expect($(".d1-son")).toBeTruthy();
    expect($(".d1-rozet--kit")!.textContent).toContain("Gerçek devre");
  });
  it("kit atlanınca ders yine biter, rozet çıkmaz; kit sahnesi ders sonunu kapatmaz", async () => {
    const d = ders("d1-3-2"), n = d.sahneler.findIndex((s) => s.tur === "kit") + 1;
    oncekileriBitir(d, n);
    const o = oynatici();
    o.goster(`#${d.kimlik}/son`);
    if (n === d.sahneler.length) expect($(".d1-son")).toBeTruthy();
    o.goster(`#${d.kimlik}/${n}`);
    tikla($(".d1-kit-atla"));
    expect(kayitOku().dersler[d.kimlik].sahneler[d.sahneler[n - 1].no]).toBe(0);
    o.goster(`#${d.kimlik}/son`);
    expect($(".d1-son")).toBeTruthy();
    expect($(".d1-rozet--kit")).toBeNull();
  });
  it("sınıf sahnesi: liste bitmeden Devam kapalı; bitince sahne yıldızsız geçilir", () => {
    const d = ders("d1-4-9"), n = d.sahneler.findIndex((s) => s.tur === "sinif") + 1;
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    expect((dugme("Devam") as HTMLButtonElement).disabled).toBe(true);
    isaretle();
    tikla(dugme("Devam"));
    expect($(".d1-basari")).toBeTruthy();
    expect($(".d1-basari .atolye-yildiz")).toBeNull();
  });
});
