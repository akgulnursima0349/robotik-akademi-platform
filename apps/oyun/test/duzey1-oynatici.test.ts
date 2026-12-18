// @vitest-environment happy-dom
/* Düzey I oynatıcısı: blok düzenleyicinin kuralları (imleç, kilit, kap, kendi blok, olay), her ünite 2 blok sahnesinin başvuru
   çözümünün düzenleyiciden geçip üç yıldız alması, sahne ekranları (ön soru, gösteri, kod, kart) ve bir dersin baştan sona akışı. */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  DUZEY1_DERSLERI, blokSahnesiYildizi, dersEnCokYildiz, sahneDunyasi, type BlokSahnesi, type DuzeyBirDersi
} from "@sra/mufredat/duzey1";
import { d1Calistir, d1KisaYaz } from "@sra/robot-motoru";
import { D1Duzenleyici } from "../src/duzey1/duzenleyici";
import { DUZEY1_KAYIT_ANAHTARI, DuzeyBirOynatici, TUM_DERSLER, duzeyBirKaydiDuzelt, kalinla, kayitOku, sahneAcik } from "../src/duzey1/oynatici";
import { d1Ayar, d1Etkin, kodBoya } from "../src/duzey1/sahneler";
import { ayirAyari } from "../src/etkinlik/turler";
import { $, $$, coz, tikla } from "./duzey1-coz";

const kisa = (ed: D1Duzenleyici) => d1KisaYaz(ed.program());
const ders = (k: string) => DUZEY1_DERSLERI.find((d) => d.kimlik === k)!;
const blokSahneleri = DUZEY1_DERSLERI.flatMap((d) => d.sahneler.flatMap((s, i) => (s.tur === "blok" ? [{ d, s, n: i + 1 }] : [])));

function oynatici() {
  const kok = document.createElement("div");
  document.body.replaceChildren(kok);
  return new DuzeyBirOynatici(kok);
}
/** dersin ilk n-1 sahnesini bitmiş say */
function oncekileriBitir(d: DuzeyBirDersi, n: number) {
  const sahneler: Record<string, number> = {};
  d.sahneler.slice(0, n - 1).forEach((s) => { sahneler[s.no] = s.rol === "gosteri" ? 0 : 3; });
  const k = kayitOku();
  k.dersler[d.kimlik] = { sahneler };
  localStorage.setItem(DUZEY1_KAYIT_ANAHTARI, JSON.stringify(k));
}
/** açık blok sahnesinde ön soruyu geçer, programı yükler ve çalıştırır */
function blokCoz(s: BlokSahnesi, program: string) {
  if (s.onSoru && s.rol !== "gosteri") {
    tikla($(`.d1-soru .d1-secenek[data-no="${s.onSoru.dogru}"]`));
    tikla($(".d1-programa-gec"));
  }
  const ed = d1Etkin.duzenleyici!;
  expect(ed).toBeTruthy();
  ed.yukle(program); ed.ciz();
  tikla($(".d1-calistir"));
}

beforeEach(() => { d1Ayar.adimSuresi = 0; d1Ayar.balonSuresi = 0; ayirAyari.ucusSuresi = 1; localStorage.clear(); });
afterEach(() => { document.body.replaceChildren(); d1Ayar.adimSuresi = 320; d1Ayar.balonSuresi = 2600; ayirAyari.ucusSuresi = 1200; });

describe("blok düzenleyici", () => {
  it("palet bloğu imlecin yerine eklenir; kap bloğu imleci içine alır", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "sol", "tekrar"] });
    ed.paletten(0); ed.paletten(2); ed.paletten(0); ed.paletten(1);
    expect(kisa(ed)).toBe("i3(il)".replace("3", "2"));
    expect(ed.blokSayisi()).toBe(4);
    /* programdaki bloğa dokununca imleç onun arkasına gelir */
    tikla(ed.alan.querySelector(`[data-tur="ileri"]`));
    ed.paletten(1);
    expect(kisa(ed)).toBe("il2(il)");
  });
  it("tıklanan ve klavyeyle seçilen palet düğmesi aynı işi yapar; Delete siler, Alt+ok taşır", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "sag"] });
    document.body.append(ed.palet, ed.alan);
    tikla(ed.palet.querySelector('[data-palet="0"]')); tikla(ed.palet.querySelector('[data-palet="1"]'));
    expect(kisa(ed)).toBe("ir");
    const sag = ed.alan.querySelector<HTMLElement>('[data-tur="sag"]')!;
    sag.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", altKey: true, bubbles: true }));
    expect(kisa(ed)).toBe("ri");
    ed.alan.querySelector<HTMLElement>('[data-tur="ileri"]')!.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true }));
    expect(kisa(ed)).toBe("r");
  });
  it("rehberlide kilitli bloklar silinmez, taşınmaz; içlerine blok eklenir; Temizle yalnız eklenenleri siler", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "eylem", "tekrar"], baslangic: "3(i)", kilitli: true });
    const kap = ed.ana[0];
    ed.sil(kap.id); ed.sil(kap.ic![0].id);
    expect(kisa(ed)).toBe("3(i)");
    expect(ed.tasi(kap.ic![0].id, null, 0)).toBe(false);
    expect(ed.alan.querySelector(".d1b-sil")).toBeNull();
    expect(ed.alan.querySelector(".d1b-sayi")!.hasAttribute("disabled")).toBe(true);
    ed.imlec = { ust: kap.id, i: 1 };
    ed.paletten(1);
    expect(kisa(ed)).toBe("3(ie)");
    ed.temizle();
    expect(kisa(ed)).toBe("3(i)");
  });
  it("girdi kez tekrarla yalnız kendi blok tarifine girer; tarifte girdi varsa çağrı sayı alır", () => {
    const mesajlar: string[] = [];
    const ed = new D1Duzenleyici({ palet: ["ileri", "girdi", "kendi-blok"], fonk: { A: "basamak" } });
    ed.bildir = (m) => mesajlar.push(m);
    ed.paletten(1);
    expect(ed.program()).toEqual([]);
    expect(mesajlar.at(-1)).toMatch(/kendi bloğunun tarifine/);
    ed.paletten(2); // tanım şeridi; imleç tarifin içinde
    ed.paletten(1); ed.paletten(0); // tarif: p(i)
    ed.imlec = { ust: null, i: 0 };
    ed.paletten(3); // çağrı
    expect(kisa(ed)).toBe("!A(p(i))A1");
    /* aynı tanım ikinci kez açılmaz */
    ed.paletten(2);
    expect(ed.tanimlar.length).toBe(1);
    const ed2 = new D1Duzenleyici({ palet: ["ileri", "kendi-blok"], fonk: { A: "iki adım" }, baslangic: "!A(ii)A" });
    expect(ed2.program().find((b) => b.t === "cagri")).toEqual({ t: "cagri", ad: "A", n: null });
  });
  it("olay şapkası hep programın köküne eklenir; şapkasız blok çalışmaz diye işaretlenir", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "tekrar", "olay-bayrak"], olayKipi: true, baslangic: "3(i)" });
    ed.imlec = { ust: ed.ana[0].id, i: 1 };
    ed.paletten(2);
    expect(ed.ana.map((d) => d.blok.t)).toEqual(["tekrar", "olay"]);
    expect(ed.alan.querySelector(".d1b--serbest")?.getAttribute("aria-label")).toMatch(/çalışmaz/);
    expect(ed.tasi(ed.ana[0].id, ed.ana[1].id, 0)).toBe(true);
    expect(kisa(ed)).toBe("{bayrak}(3(i))");
    expect(ed.alan.querySelector(".d1b--serbest")).toBeNull();
  });
  it("bir kap kendi içine taşınamaz", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "tekrar"], baslangic: "2(2(i))" });
    const dis = ed.ana[0], ic = dis.ic![0];
    expect(ed.tasi(dis.id, ic.id, 0)).toBe(false);
    expect(kisa(ed)).toBe("2(2(i))");
  });
  it("motorun yolu çalışan bloğa çevrilir (kendi blok tarifinin içine de)", () => {
    const ed = new D1Duzenleyici({ palet: ["ileri", "sol", "tekrar", "kendi-blok"], fonk: { A: "dön ve yürü" }, baslangic: "!A(li)2(iA)" });
    const tekrar = ed.ana[0];
    expect(ed.yoldanDugum([0])).toBe(tekrar);
    expect(ed.yoldanDugum([0, 1])?.blok.t).toBe("cagri");
    expect(ed.yoldanDugum([0, 1, 1])).toBe(ed.tanimlar[0].ic![1]);
    ed.vurgula([0, 0]);
    expect(ed.alan.querySelector(".d1b--calisiyor")?.getAttribute("data-id")).toBe(tekrar.ic![0].id);
  });
});

describe("her blok sahnesinin çözümü düzenleyiciden geçer", () => {
  it("ünite 2'de blok sahnesi var", () => expect(blokSahneleri.length).toBeGreaterThan(60));
  for (const { d, s, n } of blokSahneleri) {
    it(`${d.kimlik} sahne ${n} (${s.rol})`, () => {
      const ed = new D1Duzenleyici({ palet: s.palet, eylemAdi: d.eylemAdi, degiskenler: s.degiskenler, fonk: s.fonk, olayKipi: d.olayKipi, baslangic: s.cozum });
      const sonuc = d1Calistir(sahneDunyasi(d, s), ed.program());
      expect(sonuc.haritalar.map((h) => h.sebep)).toEqual(sonuc.haritalar.map(() => null));
      expect(blokSahnesiYildizi(sonuc.blok, s.enAz)).toBe(3);
      if (s.baslangic) {
        const bas = new D1Duzenleyici({ palet: s.palet, degiskenler: s.degiskenler, fonk: s.fonk, olayKipi: d.olayKipi, baslangic: s.baslangic, kilitli: s.rol === "rehberli" });
        expect(d1Calistir(sahneDunyasi(d, s), bas.program()).basarili).toBe(false);
      }
    });
  }
});

describe("sahne ekranları", () => {
  it("blok sahnesi: yanlış program sebebiyle durur, doğru program yıldızı kaydeder", () => {
    const x = blokSahneleri.find((b) => b.s.rol === "serbest" && !b.s.onSoru && b.s.haritalar.length === 1)!;
    oncekileriBitir(x.d, x.n);
    oynatici().goster(`#${x.d.kimlik}/${x.n}`);
    expect($(".d1-sahne")!.dataset.sahne).toBe(String(x.n));
    blokCoz(x.s, "l");
    expect($(".d1-durum")!.className).toContain("d1-durum--hata");
    expect($(".d1-basari")).toBeNull();
    blokCoz(x.s, x.s.cozum);
    expect($(".d1-basari .atolye-yildiz")!.getAttribute("aria-label")).toBe("3 yıldız");
    expect(kayitOku().dersler[x.d.kimlik].sahneler[x.s.no]).toBe(3);
    expect($(".d1-adimlar a[aria-current]")!.classList.contains("d1-adim--bitti")).toBe(true);
  });
  it("blok sahnesi: fazla blokla geçen program daha az yıldız alır, sonra alınan çok yıldız korunur", () => {
    const x = blokSahneleri.find((b) => b.s.rol === "serbest" && !b.s.onSoru && !b.d.olayKipi && b.s.haritalar.length === 1)!;
    /* sonda dört kez sola dönmek görevi bozmaz ama dört blok fazladır */
    const uzun = `${x.s.cozum}llll`;
    oncekileriBitir(x.d, x.n);
    const o = oynatici();
    o.goster(`#${x.d.kimlik}/${x.n}`);
    blokCoz(x.s, uzun);
    const y = Number($(".d1-basari .atolye-yildiz")!.getAttribute("aria-label")!.charAt(0));
    expect(y).toBeLessThan(3);
    tikla($(".d1-yeniden"));
    blokCoz(x.s, x.s.cozum);
    expect(kayitOku().dersler[x.d.kimlik].sahneler[x.s.no]).toBe(3);
  });
  it("çok haritalı sahnede Çalıştır bütün haritaları oynatır; geçmeyen haritayı söyler", () => {
    const x = blokSahneleri.find((b) => b.s.haritalar.length > 1 && b.s.rol !== "gosteri" && !b.s.onSoru)!;
    expect(x).toBeTruthy();
    oncekileriBitir(x.d, x.n);
    oynatici().goster(`#${x.d.kimlik}/${x.n}`);
    expect($$(".d1-sekme").length).toBe(x.s.haritalar.length);
    blokCoz(x.s, x.s.cozum);
    expect($(".d1-basari")).toBeTruthy();
    expect($(`.d1-sekme[data-harita="${x.s.haritalar.length - 1}"]`)!.getAttribute("aria-selected")).toBe("true");
  });
  it("ön soru: yanlış cevap sayılmaz, doğru cevapla program açılır", () => {
    const x = blokSahneleri.find((b) => b.s.onSoru && b.s.rol !== "gosteri")!;
    expect(x).toBeTruthy();
    oncekileriBitir(x.d, x.n);
    oynatici().goster(`#${x.d.kimlik}/${x.n}`);
    expect($(".d1-calistir")).toBeNull();
    const yanlis = (x.s.onSoru!.dogru + 1) % x.s.onSoru!.secenekler.length;
    tikla($(`.d1-secenek[data-no="${yanlis}"]`));
    expect($(".d1-programa-gec")).toBeNull();
    blokCoz(x.s, x.s.cozum);
    expect($(".d1-basari .atolye-yildiz")!.getAttribute("aria-label")).toBe("3 yıldız");
  });
  it("gösteri sahnesi kendiliğinden oynar, yıldız vermez, düzenleyici salt okunur", () => {
    const x = blokSahneleri.find((b) => b.s.rol === "gosteri")!;
    oncekileriBitir(x.d, x.n);
    oynatici().goster(`#${x.d.kimlik}/${x.n}`);
    expect($(".d1-sonraki")).toBeTruthy();
    expect($(".d1-basari .atolye-yildiz")).toBeNull();
    expect($(".d1-palet")).toBeNull();
    expect($(".d1b-sil")).toBeNull();
    expect(kayitOku().dersler[x.d.kimlik].sahneler[x.s.no]).toBe(0);
  });
  it("olay kipinde olay sırası gösterilir", () => {
    const d = ders("d1-2-7");
    const n = d.sahneler.findIndex((s) => s.tur === "blok" && s.rol === "serbest") + 1;
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    expect($$(".d1-olay").length).toBe((d.sahneler[n - 1] as BlokSahnesi).olaySirasi!.length);
  });
  it("kod sahnesi: C++ salt okunur, ikinci denemede iki yıldız", () => {
    const d = ders("d1-2-3");
    const n = d.sahneler.findIndex((s) => s.tur === "kod") + 1;
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    expect($(".d1-kod")!.textContent).toContain("void");
    expect($(".d1-kod .d1-kod-anahtar")).toBeTruthy();
    const yanlis = (d.kod!.dogru + 1) % d.kod!.secenekler.length;
    tikla($(`.d1-secenek[data-no="${yanlis}"]`));
    tikla($(`.d1-secenek[data-no="${d.kod!.dogru}"]`));
    expect($(".d1-basari .atolye-yildiz")!.getAttribute("aria-label")).toBe("2 yıldız");
  });
  it("kart sahnesi: Robi'nin balonları önce gelir, hatasız çözüm üç yıldız", async () => {
    const d = ders("d1-1-1");
    const n = d.sahneler.findIndex((s) => s.tur === "kart" && !!s.veri.onGosteri?.length && s.rol !== "gosteri") + 1 || d.sahneler.findIndex((s) => s.tur === "kart" && !!s.veri.onGosteri?.length) + 1;
    const s = d.sahneler[n - 1];
    if (s.tur !== "kart") throw new Error("kart sahnesi yok");
    oncekileriBitir(d, n);
    oynatici().goster(`#${d.kimlik}/${n}`);
    expect($$(".d1-balon").length).toBe(s.veri.onGosteri!.length);
    await coz(s.veri, $(".etk-alan")!);
    expect($(".d1-sonraki")).toBeTruthy();
    if (s.rol !== "gosteri") expect($(".d1-basari .atolye-yildiz")!.getAttribute("aria-label")).toBe("3 yıldız");
  });
});

describe("ders akışı ve kayıt", () => {
  it("kilitli sahne adresi ilk bitmemiş sahneye götürür", () => {
    const d = ders("d1-2-2");
    oncekileriBitir(d, 3);
    oynatici().goster(`#${d.kimlik}/7`);
    expect($(".d1-sahne")!.dataset.sahne).toBe("3");
    expect($$(".d1-adim--kilit").length).toBe(d.sahneler.length - 3);
  });
  it("ders listesi ünitelere ayrılır, ilerleme gösterilir", () => {
    oncekileriBitir(ders("d1-2-1"), 3);
    oynatici().goster("");
    expect($$(".d1-unite").length).toBe(4);
    expect($$(".d1-ders-kart").length).toBe(TUM_DERSLER.length);
    expect(TUM_DERSLER.length).toBe(32);
    expect($('[data-ders="d1-2-1"]')!.textContent).toMatch(/2\/\d+ sahne/);
  });
  it("giriş ekranı: iki balon, kalın yazılı kavram kartı, öğretmen notu", () => {
    const d = ders("d1-2-7");
    oynatici().goster(`#${d.kimlik}`);
    expect($$(".d1-hikaye .d1-balon").length).toBe(2);
    expect($(".d1-kavram strong")!.textContent).toBe("Olay");
    expect($(".d1-ogretmen")!.textContent).toContain(d.mebKod);
    expect($(".d1-basla")!.getAttribute("href")).toBe(`#${d.kimlik}/1`);
  });
  it("ünite 2'nin son dersi baştan sona: 12 sahne, kod sekmesi, ders sonu ve Blok Ustası rozeti", async () => {
    const d = ders("d1-2-8");
    const o = oynatici();
    for (let n = 1; n <= d.sahneler.length; n++) {
      o.goster(`#${d.kimlik}/${n}`);
      expect($(".d1-sahne")!.dataset.sahne).toBe(String(n));
      const s = d.sahneler[n - 1];
      if (s.tur === "blok") { if (s.rol !== "gosteri") blokCoz(s, s.cozum); }
      else if (s.tur === "kod") tikla($(`.d1-secenek[data-no="${d.kod!.dogru}"]`));
      else await coz(s.veri, $(".etk-alan")!);
      expect($(".d1-sonraki"), `${n}. sahne bitmedi`).toBeTruthy();
    }
    expect($(".d1-sonraki")!.getAttribute("href")).toBe(`#${d.kimlik}/son`);
    o.goster(`#${d.kimlik}/son`);
    expect($(".d1-son-yildiz")!.textContent).toBe(`★ ${dersEnCokYildiz(d)} / ${dersEnCokYildiz(d)} yıldız`);
    expect($(".d1-rozet")!.textContent).toContain("Blok Ustası");
    /* sayfa yenilenince ilerleme korunur */
    o.goster(`#${d.kimlik}`);
    expect($(".d1-basla")!.getAttribute("href")).toBe(`#${d.kimlik}/son`);
  });
  it("bozuk kayıt düzeltilir: bilinmeyen ders atılır, yıldız 0-3'e sıkışır, gösteri 0 sayılır", () => {
    const d = ders("d1-2-1");
    const gos = d.sahneler.find((s) => s.rol === "gosteri")!;
    const k = duzeyBirKaydiDuzelt({ dersler: { yok: { sahneler: { 1: 3 } }, [d.kimlik]: { sahneler: { 2: 9, [gos.no]: 3, 99: 3, 3: "x" } } } });
    expect(Object.keys(k.dersler)).toEqual([d.kimlik]);
    expect(k.dersler[d.kimlik].sahneler).toEqual({ 2: 3, [gos.no]: 0 });
    expect(duzeyBirKaydiDuzelt(null)).toEqual({ dersler: {} });
    expect(sahneAcik(k, d, 1)).toBe(true);
  });
  it("kalın yazı ve C++ boyama", () => {
    expect(kalinla("bir **olay** başlar").map((n) => n.nodeName)).toEqual(["#text", "STRONG", "#text"]);
    const p = kodBoya("for (int i = 0; i < 3; i++) { ileri(); } // yürü");
    const sinif = (p.filter((x) => x instanceof HTMLElement) as HTMLElement[]).map((x) => `${x.className}:${x.textContent}`);
    expect(sinif).toEqual(expect.arrayContaining(["d1-kod-anahtar:for", "d1-kod-anahtar:int", "d1-kod-sayi:3", "d1-kod-islev:ileri", "d1-kod-yorum:// yürü"]));
  });
});
