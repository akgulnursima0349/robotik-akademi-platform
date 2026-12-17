// @vitest-environment happy-dom
/* Bilgisayarla Tanışma ve İlk Robotum: müfredat verisi, kayıt birleştirme, her etkinlik türünün doğru ve yanlış hamleleri,
   sayfanın yıldız, kilit ve sıradaki ders davranışı. */
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  BILGISAYAR, BILGISAYAR_ATOLYESI, ETKINLIK_ATOLYELERI, ETKINLIK_DERSLERI, ILK_ROBOT, etkinlikBirlestir, etkinlikDersi, etkinlikKaydiDuzelt, etkinlikKaydiOku,
  etkinlikOgrenciOzeti, etkinlikSonraki, etkinlikYildizi, type EtkinlikVerisi
} from "@sra/mufredat/etkinlik";
import { etkinlikKur, yonAyari, type Olay } from "../src/etkinlik/turler";

const $ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => k.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => [...k.querySelectorAll(s)] as T[];
const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

function kur(kimlik: string) {
  const d = etkinlikDersi(kimlik)!;
  const alan = document.createElement("div");
  document.body.replaceChildren(alan);
  const kayit = { hata: [] as string[], dogru: [] as string[], ilerleme: [0, 0], bitti: 0 };
  const olay: Olay = { hata: (m) => kayit.hata.push(m), dogru: (m = "") => kayit.dogru.push(m), ilerleme: (b, t) => { kayit.ilerleme = [b, t]; }, bitti: () => { kayit.bitti++; } };
  const temizle = etkinlikKur(alan, d.veri, olay);
  return { alan, kayit, temizle, veri: d.veri as EtkinlikVerisi };
}
const tikla = (e: Element | null) => e!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
const tus = (key: string, hedef: EventTarget = document) => hedef.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

describe("etkinlik müfredatı", () => {
  it("dersler benzersiz, her atölyede modüller ve seviyeler doğru", () => {
    const k = ETKINLIK_DERSLERI.map((d) => d.kimlik);
    expect(new Set(k).size).toBe(k.length);
    expect(ETKINLIK_ATOLYELERI.map((a) => a.kimlik)).toEqual(["bilgisayar", "ilk-robot"]);
    expect(BILGISAYAR_ATOLYESI.moduller.map((m) => m.kimlik)).toEqual(["donanim", "klavye", "dosya", "arastirma", "guvenlik", "fare"]);
    expect(BILGISAYAR_ATOLYESI.moduller.map((m) => m.dersler.length)).toEqual([2, 4, 4, 3, 4, 4]);
    expect(BILGISAYAR.moduller.map((m) => m.seviyeler.join())).toEqual(["ilkokul", "ilkokul", "ilkokul", "ilkokul", "ilkokul", "okul-oncesi"]);
    expect(ILK_ROBOT.moduller[0].seviyeler).toEqual(["okul-oncesi"]);
    expect(BILGISAYAR.moduller[0].dersler[0].adres).toBe("oyun/etkinlik.html#girdi-cikti");
    for (const d of ETKINLIK_DERSLERI) expect(d.yonerge.length).toBeGreaterThan(20);
  });
  it("ayırma ve seçme verileri tutarlı: her kartın kutusu var, doğru seçenek sınır içinde", () => {
    for (const d of ETKINLIK_DERSLERI) {
      const v = d.veri;
      if (v.tur === "ayir") for (const k of v.kartlar) expect(v.kutular.map((x) => x.kimlik)).toContain(k.kutu);
      if (v.tur === "sec") for (const s of v.sorular) expect(s.dogru).toBeLessThan(s.secenekler.length);
      if (v.tur === "yol") v.hucreler.slice(1).forEach(([x, y], i) => { const [a, b] = v.hucreler[i]; expect(Math.abs(x - a) + Math.abs(y - b)).toBe(1); });
    }
  });
  it("sıradaki ders modül bitince aynı seviyedeki sonraki modüle geçer, atölye bitince yok", () => {
    expect(etkinlikSonraki("balonlar")?.kimlik).toBe("hediyeler");
    expect(etkinlikSonraki("bilgisayarin-beyni")?.kimlik).toBe("harfler");
    expect(etkinlikSonraki("dosya-yolu")?.kimlik).toBe("anahtar-kelime");
    expect(etkinlikSonraki("supheli-mesaj")?.kimlik).toBe("sahte-site");
    expect(etkinlikSonraki("sahte-site")).toBeUndefined(); // okul öncesinin fare modülüne geçmez
    expect(etkinlikSonraki("fare-yolu")).toBeUndefined();
    expect(etkinlikSonraki("robot-dansi")).toBeUndefined();
  });
  it("yıldız hata sayısına göre", () => {
    expect([0, 1, 2, 4, 5, 9].map(etkinlikYildizi)).toEqual([3, 3, 2, 2, 1, 1]);
  });
  it("kayıt doğrulanır ve iki cihazın kaydı yüksek yıldızla birleşir", () => {
    expect(etkinlikKaydiDuzelt({ gorevler: { a: { yildiz: 9 }, b: { yildiz: 0 }, c: "x" }, baska: 1 })).toEqual({ gorevler: { a: { yildiz: 3 } } });
    expect(etkinlikBirlestir({ gorevler: { a: { yildiz: 2 }, b: { yildiz: 3 } } }, { gorevler: { a: { yildiz: 3 }, c: { yildiz: 1 } } }).gorevler).toEqual({ a: { yildiz: 3 }, b: { yildiz: 3 }, c: { yildiz: 1 } });
    expect(etkinlikKaydiOku("bozuk{").gorevler).toEqual({});
    expect(etkinlikKaydiOku('{"gorevler":{"balonlar":{"yildiz":3}}}').gorevler.balonlar.yildiz).toBe(3);
  });
  it("öğrenci özeti atölye başına bitenleri ve sıradakini verir", () => {
    const o = etkinlikOgrenciOzeti({ gorevler: { balonlar: { yildiz: 3 }, hediyeler: { yildiz: 2 }, "robot-parcalari": { yildiz: 3 } } });
    expect(o.atolyeler.bilgisayar).toEqual({ biten: 2, toplam: 21, yildiz: 5 });
    expect(o.atolyeler["ilk-robot"]).toEqual({ biten: 1, toplam: 4, yildiz: 3 });
    expect(o.biten).toBe(3);
    expect(o.siradaki?.kimlik).toBe("girdi-cikti");
    expect(etkinlikOgrenciOzeti(undefined).biten).toBe(0);
  });
});

describe("etkinlik türleri", () => {
  afterEach(() => document.body.replaceChildren());

  it("tıklama: bütün balonlar patlayınca biter", () => {
    const { alan, kayit } = kur("balonlar");
    const b = $$<HTMLButtonElement>(".etk-nesne", alan);
    expect(b).toHaveLength(8);
    b.forEach((x) => x.click());
    b[0].click();
    expect(kayit.ilerleme).toEqual([8, 8]);
    expect(kayit.bitti).toBe(1);
  });
  it("çift tıklama: tek tık uyarır, hızlı iki tık açar", async () => {
    const { alan, kayit } = kur("hediyeler");
    const b = $$<HTMLButtonElement>(".etk-kutu-nesne", alan);
    b[0].click();
    await bekle(700);
    expect(kayit.hata).toHaveLength(1);
    for (const x of b) { x.click(); x.click(); }
    expect(b.every((x) => x.disabled)).toBe(true);
    expect(kayit.bitti).toBe(1);
  });
  it("ayırma: yanlış kutu hata sayar, doğru kutu kartı yerleştirir", () => {
    const { alan, kayit, veri } = kur("meyveler");
    if (veri.tur !== "ayir") throw new Error();
    const kutu = (k: string) => $(`.etk-kutu[data-kutu="${k}"]`, alan)!;
    const kart = (ad: string) => $$(".etk-kartlar .etk-kart", alan).find((x) => x.textContent?.includes(ad))!;
    tikla(kart("Muz")); tikla(kutu("kirmizi"));
    expect(kayit.hata).toHaveLength(1);
    for (const k of veri.kartlar) { tikla(kart(k.ad)); tikla(kutu(k.kutu)); }
    expect($$(".etk-kartlar .etk-kart", alan)).toHaveLength(0);
    expect($$('.etk-kutu-sar[data-kutu="kirmizi"] .etk-kart', alan)).toHaveLength(3);
    expect(kayit.bitti).toBe(1);
  });
  it("fare yolu: klavyeyle yoldan çıkılmaz, yol bitince biter", () => {
    const { alan, kayit, veri } = kur("fare-yolu");
    if (veri.tur !== "yol") throw new Error();
    const izgara = $(".etk-yol", alan)!;
    tus("ArrowDown", izgara);
    expect(kayit.hata).toHaveLength(1);
    veri.hucreler.slice(1).forEach(([x, y], i) => {
      const [a, b] = veri.hucreler[i];
      tus(x > a ? "ArrowRight" : x < a ? "ArrowLeft" : y > b ? "ArrowDown" : "ArrowUp", izgara);
    });
    expect(kayit.bitti).toBe(1);
    expect($(".etk-yol-robot", alan)?.parentElement?.querySelector(".etk-yol-son")).not.toBeNull();
  });
  it("harf: doğru tuş ilerletir, yanlış tuş hedefi gösterir; ekran klavyesi de çalışır", () => {
    const { alan, kayit, temizle, veri } = kur("harfler");
    if (veri.tur !== "harf") throw new Error();
    expect($("#etk-hedef-harf", alan)?.textContent).toBe("F");
    tus("q");
    expect(kayit.hata).toHaveLength(1);
    expect($('[data-tus="f"]', alan)?.classList.contains("etk-tus--hedef")).toBe(true);
    for (const h of veri.harfler) { if (h === "ş") tikla($('[data-tus="ş"]', alan)); else tus(h.toLocaleUpperCase("tr-TR")); }
    expect(kayit.bitti).toBe(1);
    temizle();
    tus("a"); // dinleyici kaldırıldı
    expect(kayit.hata).toHaveLength(1);
  });
  it("kısayol: harf tek başına iş yapmaz, Ctrl+harf ilerletir; ekranda Ctrl sonra harf de olur", () => {
    const { alan, kayit, temizle, veri } = kur("kisayollar");
    if (veri.tur !== "kisayol") throw new Error();
    const ctrl = (key: string, meta = false) => document.dispatchEvent(new KeyboardEvent("keydown", { key, ctrlKey: !meta, metaKey: meta, bubbles: true, cancelable: true }));
    expect($("#etk-kisayol-durum", alan)?.textContent).toMatch(/kopyala/i);
    tikla($('[data-tus="c"]', alan));
    expect(kayit.hata.at(-1)).toMatch(/Ctrl/);
    ctrl("v");
    expect(kayit.hata.at(-1)).toMatch(/yapıştır/);
    ctrl("c");
    expect(kayit.ilerleme).toEqual([1, veri.gorevler.length]);
    tikla($('[data-tus="ctrl"]', alan)); tikla($('[data-tus="v"]', alan));
    expect(kayit.ilerleme[0]).toBe(2);
    for (const g of veri.gorevler.slice(2)) ctrl(g.tus.toUpperCase(), g.tus === "z");
    expect(kayit.bitti).toBe(1);
    temizle();
    ctrl("c");
    expect(kayit.ilerleme[0]).toBe(veri.gorevler.length);
  });
  it("kelime: büyük harf hatası söylenir, doğru yazınca ilerler", () => {
    const { alan, kayit, veri } = kur("kelimeler");
    if (veri.tur !== "kelime") throw new Error();
    const g = $<HTMLInputElement>("#etk-yazi", alan)!;
    for (const k of veri.kelimeler) {
      if (k.yazi === "Sivas") { g.value = "sivas"; tus("Enter", g); expect(kayit.hata.at(-1)).toMatch(/büyük/); }
      g.value = k.yazi; g.dispatchEvent(new Event("input"));
    }
    expect(kayit.bitti).toBe(1);
  });
  it("düzeltme: hatalı yazı kabul edilmez, düzeltilince geçer", () => {
    const { alan, kayit, veri } = kur("duzelt");
    if (veri.tur !== "duzelt") throw new Error();
    const g = $<HTMLInputElement>("#etk-yazi", alan)!;
    expect(g.value).toBe("Robbot hazır");
    tus("Enter", g);
    expect(kayit.hata).toHaveLength(1);
    for (const c of veri.cumleler) { g.value = c.hedef; tus("Enter", g); }
    expect(kayit.bitti).toBe(1);
  });
  it("çöp kutusu: yanlış dosya silinmez, sil, aç, geri yükle", () => {
    const { alan, kayit } = kur("cop-kutusu");
    const dosya = (ad: string, k: ParentNode = alan) => $(`.etk-dosya[data-ad="${ad}"]`, k)!;
    tikla(dosya("hikâye.docx")); tikla($("#etk-cop", alan));
    expect(kayit.hata).toHaveLength(1);
    tikla(dosya("eski-çizim.png")); tikla($("#etk-cop", alan));
    expect($(".etk-masaustu .etk-dosya[data-ad=\"eski-çizim.png\"]", alan)).toBeNull();
    tikla($("#etk-cop", alan));
    expect($<HTMLElement>(".etk-pencere", alan)?.hidden).toBe(false);
    tikla(dosya("eski-çizim.png", $(".etk-cop-liste", alan)!)); tikla($("#etk-geri-yukle", alan));
    expect(kayit.hata).toHaveLength(2);
    tikla(dosya("ödev.docx", $(".etk-cop-liste", alan)!)); tikla($("#etk-geri-yukle", alan));
    expect($(".etk-masaustu .etk-dosya[data-ad=\"ödev.docx\"]", alan)).not.toBeNull();
    expect(kayit.bitti).toBe(1);
  });
  it("seçme: yanlış seçenek kapanır, doğru seçenek açıklama ve Devam gösterir", () => {
    const { alan, kayit, veri } = kur("supheli-mesaj");
    if (veri.tur !== "sec") throw new Error();
    expect($(".etk-mesaj", alan)?.textContent).toMatch(/şifreni/);
    veri.sorular.forEach((s, i) => {
      const yanlis = s.dogru === 0 ? 1 : 0;
      tikla($(`.etk-secenek[data-no="${yanlis}"]`, alan));
      expect($<HTMLButtonElement>(`.etk-secenek[data-no="${yanlis}"]`, alan)?.disabled).toBe(true);
      tikla($(`.etk-secenek[data-no="${s.dogru}"]`, alan));
      expect($(".etk-aciklama", alan)?.textContent).toContain(s.aciklama);
      if (i < veri.sorular.length - 1) tikla($("#etk-devam", alan));
    });
    expect(kayit.hata).toHaveLength(4);
    expect(kayit.bitti).toBe(1);
  });
  it("bulma: robot resminde söylenen parça bulunur, klavyeyle de seçilir", () => {
    const { alan, kayit, veri } = kur("robot-parcalari");
    if (veri.tur !== "bul") throw new Error();
    tikla($('[data-parca="pil"]', alan));
    expect(kayit.hata).toHaveLength(1);
    expect(kayit.hata[0]).toMatch(/pili/);
    for (const s of veri.sorular) tus("Enter", $(`[data-parca="${s.parca}"]`, alan)!);
    expect(kayit.bitti).toBe(1);
  });
  it("yön: robot taşa çarparsa hata; doğru programla bölümler biter", async () => {
    yonAyari.adimSuresi = 4;
    const { alan, kayit } = kur("robot-yonleri");
    const ok = (y: string) => tikla($(`.etk-ok[data-yon="${y}"]`, alan));
    const calistir = async () => { tikla($("#etk-baslat", alan)); await bekle(80); };
    ["sag", "sag", "sag"].forEach(ok); await calistir();
    await bekle(950);
    expect(kayit.ilerleme[0]).toBe(1);
    ["yukari", "yukari"].forEach(ok); await calistir();
    expect(kayit.hata.at(-1)).toMatch(/taşa/);
    await bekle(750);
    tikla($("#etk-sil", alan)); tikla($("#etk-sil", alan));
    expect($$(".etk-program-adim", alan)).toHaveLength(0);
    ["sag", "sag", "yukari", "yukari"].forEach(ok); await calistir();
    await bekle(950);
    tus("ArrowUp", $(".etk-tahta", alan)!); ["yukari", "sag", "sag", "sag", "yukari"].forEach(ok); await calistir();
    expect(kayit.bitti).toBe(1);
    expect(kayit.hata).toHaveLength(1);
  });
});

describe("etkinlik sayfası", () => {
  const hashGit = async (h: string) => { location.hash = h; window.dispatchEvent(new HashChangeEvent("hashchange")); await bekle(0); };
  beforeAll(async () => {
    localStorage.clear();
    document.body.innerHTML = '<div id="etkinlik"></div>';
    location.hash = "#balonlar";
    await import("../src/etkinlik/main");
  });
  it("ders açılır: başlık, yönerge, geri bağlantısı", () => {
    expect($("h1")?.textContent).toBe("Balonları patlat");
    expect($("#etk-yonerge")?.textContent).toMatch(/balon/);
    expect($("#sra-serit-geri")?.getAttribute("href")).toBe("../#atolye/bilgisayar");
    expect($<HTMLDetailsElement>("#etk-ogren")?.open).toBe(true);
    expect($("#etk-ogren")?.textContent).toMatch(/Önce öğren/);
  });
  it("etkinlik bitince yıldız saklanır, başarı kartı sıradaki oyuna götürür", () => {
    $$<HTMLButtonElement>(".etk-nesne").forEach((b) => b.click());
    expect($(".etk-basari")).not.toBeNull();
    expect(JSON.parse(localStorage.getItem("sra-etkinlik-v1")!).gorevler.balonlar.yildiz).toBe(3);
    expect($("#etk-sonraki")?.getAttribute("href")).toBe("#hediyeler");
  });
  it("bitmiş derste konu anlatımı kapalı gelir", async () => {
    await hashGit("#hediyeler"); await hashGit("#balonlar");
    expect($<HTMLDetailsElement>("#etk-ogren")?.open).toBe(false);
  });
  it("önceki bitmeden ders kilitli; modülün ilk dersi hep açık", async () => {
    await hashGit("#meyveler");
    expect($(".etk-kilit")).not.toBeNull();
    expect($("#etk-alan")).toBeNull();
    await hashGit("#robot-parcalari");
    expect($("#etk-alan")).not.toBeNull();
    expect($("#sra-serit-geri")?.getAttribute("href")).toBe("../#atolye/ilk-robot");
  });
  it("hatalarla bitince daha az yıldız, eski yüksek yıldız korunur", async () => {
    await hashGit("#hediyeler");
    const b = $$<HTMLButtonElement>(".etk-kutu-nesne");
    for (let i = 0; i < 3; i++) { b[i].click(); await bekle(680); }
    for (const x of b) { x.click(); x.click(); }
    expect($(".etk-basari .atolye-yildiz")?.getAttribute("aria-label")).toBe("2 yıldız");
    expect(JSON.parse(localStorage.getItem("sra-etkinlik-v1")!).gorevler.hediyeler.yildiz).toBe(2);
    $<HTMLButtonElement>("#etk-tekrar")!.click();
    for (const x of $$<HTMLButtonElement>(".etk-kutu-nesne")) { x.click(); x.click(); }
    expect(JSON.parse(localStorage.getItem("sra-etkinlik-v1")!).gorevler.hediyeler.yildiz).toBe(3);
  });
});

describe("Önce öğren", () => {
  it("her etkinlik dersinin konu anlatımı var; ilkokul dersleri en az iki paragraf", async () => {
    const { ETKINLIK_OGREN, ETKINLIK_DERSLERI, etkinlikYeri } = await import("@sra/mufredat/etkinlik");
    for (const d of ETKINLIK_DERSLERI) {
      const o = ETKINLIK_OGREN[d.kimlik];
      expect(o, d.kimlik).toBeDefined();
      const ilkokul = etkinlikYeri(d.kimlik)!.modul.seviyeler.includes("ilkokul");
      expect(o.metin.length, d.kimlik).toBeGreaterThanOrEqual(ilkokul ? 2 : 1);
      for (const p of o.metin) expect(p.length, d.kimlik).toBeLessThan(400);
    }
    expect(Object.keys(ETKINLIK_OGREN).filter((k) => !ETKINLIK_DERSLERI.some((d) => d.kimlik === k))).toEqual([]);
  });
});
