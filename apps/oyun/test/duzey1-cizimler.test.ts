// @vitest-environment jsdom
/* Düzey I teknik çizimleri ve Ünite 2 karoları: her çizim geçerli SVG'dir, katalogda vardır, eksik listesinde yoktur; Ünite 3-4'te soru resmi,
   kart simgesi ya da anlatım görseli olarak kullanılan teknik çizimlerin hepsi çizilmiştir ve oynatıcıda görünür. */
import { describe, expect, it } from "vitest";
import { DUZEY1_GORSELLERI, EKSIK_GORSELLER } from "@sra/mufredat/duzey1";
import { CIZIM_ADLARI, cizim } from "../src/duzey1/cizimler";
import { D1Harita } from "../src/duzey1/harita";
import { TEMALI_DERSLER, karoTemasi } from "../src/duzey1/karolar";
import { DUZEY1_KAYIT_ANAHTARI, DuzeyBirOynatici, yildizsiz } from "../src/duzey1/oynatici";
import { d1Ayar } from "../src/duzey1/sahneler";
import { onGosteriGorselleri } from "../src/duzey1/sahneler34";
import { UNITE34_DERSLERI, type DevreDersi } from "../src/duzey1/unite34";
import type { KartSahnesi } from "../src/duzey1/unite34/tipler";
import { resimCiz, simgeCiz, SVG_CIZIMLERI } from "../src/etkinlik/yardimci";

const katalog = new Set(DUZEY1_GORSELLERI.map((g) => g.ad));
const kartlar = UNITE34_DERSLERI.flatMap((d) => d.sahneler.flatMap((s, i) => (s.tur === "kart" ? [{ d, s: s as KartSahnesi, n: i + 1 }] : [])));

describe("teknik çizimler", () => {
  it("her çizim geçerli, başlıklı SVG; katalogda var, eksik listesinde yok", () => {
    expect(CIZIM_ADLARI.length).toBe(95);
    for (const ad of CIZIM_ADLARI) {
      const svg = cizim(ad)!;
      const belge = new DOMParser().parseFromString(svg, "image/svg+xml");
      expect(belge.querySelector("parsererror"), ad).toBeNull();
      expect(belge.documentElement.getAttribute("role"), ad).toBe("img");
      expect(belge.querySelector("title")?.textContent?.length ?? 0, ad).toBeGreaterThan(3);
      expect(katalog.has(ad), ad).toBe(true);
      expect(EKSIK_GORSELLER, ad).not.toContain(ad);
    }
  });
  it("oynatıcı yüklenince çizimler kayıtlı; kart simgesi ve soru resmi çizimi kullanır", () => {
    expect(SVG_CIZIMLERI.size).toBe(CIZIM_ADLARI.length);
    expect(simgeCiz("durum-sol-siyah", "Yalnız sol siyah", "etk-kart-simge").querySelector("svg")).toBeTruthy();
    expect(resimCiz("servo-aci")?.querySelector("svg title")?.textContent).toMatch(/180/);
    expect(resimCiz("kutular-gic")).toBeNull(); // dosyası gelmemiş resim: soru resimsiz çalışır
    expect(resimCiz("dedektif-robi")?.querySelector("img")?.getAttribute("src")).toBe("gorsel/duzey1/dedektif-robi.webp");
  });
  it("her çizim Ünite 3-4'te kullanılıyor; kullanılan her görsel katalogda", () => {
    const kullanilan = new Set<string>();
    for (const { s } of kartlar) {
      const v = s.veri;
      onGosteriGorselleri(v).forEach((g) => g && kullanilan.add(g));
      if (v.tur === "sec") v.sorular.forEach((q) => q.resim && kullanilan.add(q.resim));
      if (v.tur === "ayir") v.kartlar.forEach((k) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(k.simge) && kullanilan.add(k.simge));
    }
    const cizilen = [...kullanilan].filter((a) => CIZIM_ADLARI.includes(a));
    expect(cizilen.length).toBe(CIZIM_ADLARI.length);
    for (const a of kullanilan) expect(katalog.has(a), a).toBe(true);
  });
});

describe("oynatıcıda", () => {
  function ac(d: DevreDersi, n: number) {
    const sahneler: Record<string, number> = {};
    d.sahneler.slice(0, n - 1).forEach((s) => { sahneler[s.no] = yildizsiz(s) ? 0 : 3; });
    localStorage.setItem(DUZEY1_KAYIT_ANAHTARI, JSON.stringify({ dersler: { [d.kimlik]: { sahneler } } }));
    const kok = document.createElement("div");
    document.body.replaceChildren(kok);
    new DuzeyBirOynatici(kok).goster(`#${d.kimlik}/${n}`);
  }
  it("Robi anlatırken teknik çizim görünür; etkinlik başlayınca kalkar", () => {
    d1Ayar.balonSuresi = 60000;
    const { d, n, s } = kartlar.find(({ s }) => CIZIM_ADLARI.includes(onGosteriGorselleri(s.veri)[0] ?? ""))!;
    ac(d, n);
    const ilk = onGosteriGorselleri(s.veri)[0]!;
    expect(document.querySelector(".d1-gosteri-cizim svg title")?.textContent).toBe(new DOMParser().parseFromString(cizim(ilk)!, "image/svg+xml").querySelector("title")!.textContent);
    expect(document.querySelector(".d1-balon p")?.textContent).not.toMatch(/^[a-z0-9]+-/);
    (document.querySelector(".d1-balon-atla") as HTMLButtonElement).click();
    expect(document.querySelector(".d1-gosteri-cizim")?.children.length).toBe(0);
    d1Ayar.balonSuresi = 2600;
  });
  it("resimli soru, çizimiyle birlikte görünür", () => {
    d1Ayar.balonSuresi = 0;
    const { d, n } = kartlar.find(({ s }) => s.veri.tur === "sec" && s.veri.sorular[0].resim === "uno-foto")!;
    ac(d, n);
    (document.querySelector(".d1-balon-atla") as HTMLButtonElement | null)?.click();
    expect(document.querySelector(".etk-soru-resim svg title")?.textContent).toMatch(/Arduino Uno/);
    d1Ayar.balonSuresi = 2600;
  });
});

describe("Ünite 2 karoları", () => {
  it("sekiz dersin her karosu geçerli SVG", () => {
    expect(TEMALI_DERSLER).toEqual(["d1-2-1", "d1-2-2", "d1-2-3", "d1-2-4", "d1-2-5", "d1-2-6", "d1-2-7", "d1-2-8"]);
    for (const d of TEMALI_DERSLER) for (const [h, k] of Object.entries(karoTemasi(d)!.karolar)) for (const s of [k.once, k.sonra]) {
      if (!s) continue;
      expect(new DOMParser().parseFromString(s, "image/svg+xml").querySelector("parsererror"), `${d} ${h}`).toBeNull();
    }
  });
  it("tarla haritası fide çukurlarıyla çizilir; fide dikilince fide görünür", () => {
    const h = new D1Harita(["#####", "#R..#", "#####"], 1, [], 0, "d1-2-3");
    document.body.replaceChildren(h.kok);
    expect(h.kok.querySelector(".d1-izgara")!.getAttribute("data-zemin")).toBe("tarla");
    const hedef = h.kok.querySelector<HTMLElement>('[data-x="2"][data-y="1"]')!;
    expect(hedef.classList.contains("d1-hucre--karo")).toBe(true);
    expect(hedef.querySelectorAll(".d1-karo svg").length).toBe(2);
    expect(h.kok.querySelectorAll(".d1-hucre--engel .d1-karo svg").length).toBe(12);
    h.goster({ x: 2, y: 1, yon: 1, yapilan: ["2,1"], degisken: {}, tik: 1, ne: "eylem" } as never);
    expect(hedef.classList.contains("d1-hucre--yapildi")).toBe(true);
  });
  it("Ünite 1 ya da bilinmeyen ders: karosuz, düz renkli harita", () => {
    const h = new D1Harita(["###", "#R#", "###"], 1, [], 0, "d1-1-3");
    expect(h.kok.querySelector(".d1-izgara")!.hasAttribute("data-zemin")).toBe(false);
    expect(h.kok.querySelector(".d1-hucre--karo")).toBeNull();
  });
});
