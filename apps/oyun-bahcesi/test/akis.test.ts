// @vitest-environment happy-dom
/* Robi ile Yol Bul: 78 bölümün hepsi ekrandan, çocuğun yapacağı dokunuşlarla çözülür; yardım merdiveni, köy kilitleri,
   albüm, belge, öğretmen ekranı ve basılacak kartlar. */
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { coz } from "@sra/robot-motoru/yol-bul";
import { EKRANSIZ_DERSLER, OO_BOLGELER, type OoBolum } from "@sra/mufredat/okul-oncesi";

type Modul = {
  bolum: typeof import("../src/bolum");
  ekranlar: typeof import("../src/ekranlar");
  ilerleme: typeof import("../src/ilerleme")["ilerleme"];
  ogretmen: typeof import("../src/ogretmen");
  baski: typeof import("../src/baski");
};
let m: Modul;
let kok: HTMLElement;

const $ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => k.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => [...k.querySelectorAll(s)] as T[];
const uyu = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tikla = (e: Element | null | undefined) => {
  if (!e) throw new Error("tıklanacak öğe yok");
  e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
};
async function bekleKi(f: () => boolean, ms = 6000) {
  const son = Date.now() + ms;
  while (!f()) { if (Date.now() > son) throw new Error("zaman aşımı"); await uyu(10); }
}
const YON_ADI = { R: "sağ", L: "sol", U: "yukarı", D: "aşağı" } as const;
const tepsiBlogu = (alan: ParentNode, etiket: string) => $$<HTMLButtonElement>(".ob-tepsi .ob-blok", alan).find((b) => b.getAttribute("aria-label")!.startsWith(etiket));

beforeAll(async () => {
  window.__oyunBahcesiHizli = true;
  window.__oyunBahcesiSessiz = true;
  /* görsel ve ses listeleri: hazır dosya yok, yer tutucular çizilir */
  window.fetch = async () => new Response("[]", { headers: { "content-type": "application/json" } });
  m = {
    bolum: await import("../src/bolum"),
    ekranlar: await import("../src/ekranlar"),
    ilerleme: (await import("../src/ilerleme")).ilerleme,
    ogretmen: await import("../src/ogretmen"),
    baski: await import("../src/baski")
  };
});
beforeEach(() => {
  kok = document.createElement("div");
  document.body.replaceChildren(kok);
});

/** Bir yol / taş haritasını tepsiden dokunarak kurar ve yürütür */
async function yolCoz(alan: HTMLElement, t: { cozum: string; taslar?: [number, number][]; kilitli?: boolean }) {
  if (!t.kilitli) {
    for (let g = 0; g < 40 && $(".ob-serit .ob-serit-blok:not(.ob-serit-blok--ic), .ob-serit .ob-halka", alan); g++) {
      const ilk = $(".ob-serit > .ob-serit-blok, .ob-serit > .ob-halka", alan)!;
      if (ilk.classList.contains("ob-halka")) {
        /* her dokunuşta şerit yeniden çizilir: halkayı her seferinde yeniden bul */
        for (let g = 0; g < 4 && $(".ob-serit > .ob-halka .ob-halka-ic .ob-blok", alan); g++) tikla($(".ob-serit > .ob-halka .ob-halka-ic .ob-blok", alan));
        /* boş ve seçili halkaya dokunmak onu kaldırır; seçili değilse ilk dokunuş seçer */
        tikla($(".ob-halka", alan));
        if ($(".ob-halka", alan)) tikla($(".ob-halka", alan));
      } else tikla(ilk);
    }
    for (const b of coz(t.cozum)) {
      if (typeof b === "string") tikla(tepsiBlogu(alan, `${YON_ADI[b]} ok`));
      else {
        tikla(tepsiBlogu(alan, "tekrar"));
        const nokta = () => $(".ob-halka-nokta", $$(".ob-halka", alan).at(-1)!)!;
        for (let d = 0; d < 3 && !nokta().getAttribute("aria-label")!.startsWith(`${b.tekrar} kez`); d++) tikla(nokta());
        for (const y of b.ic) tikla(tepsiBlogu(alan, `${YON_ADI[y]} ok`));
        tikla($(".ob-serit .ob-yuva", alan));
      }
    }
  }
  if (t.taslar) {
    const ister = new Set(t.taslar.map(([x, y]) => `${x},${y}`));
    for (const k of $$(".ob-kare--tasli", alan)) if (!ister.has(`${k.dataset.x},${k.dataset.y}`)) tikla(k);
    for (const [x, y] of t.taslar) { const k = $(`.ob-kare[data-x="${x}"][data-y="${y}"]`, alan)!; if (!k.classList.contains("ob-kare--tasli")) tikla(k); }
  }
  tikla($(".ob-dugme--yurut", alan));
}

async function bolumuCoz(s: OoBolum) {
  m.bolum.bolumEkrani(kok, s.kimlik);
  const alan = $(".ob-alan", kok)!;
  switch (s.tur) {
    case "sirala":
      for (const k of s.kartlar) tikla($$(".ob-deste .ob-kart", alan).find((c) => c.getAttribute("aria-label") === k.cumle));
      break;
    case "ok-sec":
      for (let i = 0; i < s.sorular.length; i++) {
        await bekleKi(() => $$(".ob-soru-noktalari i.ob-dolu", alan).length === i && ($(".ob-robi-arka", alan)!.dataset.poz === s.sorular[i]));
        await uyu(90);
        tikla($(`.ob-buyuk-ok--${s.sorular[i]}`, alan));
        await bekleKi(() => $$(".ob-soru-noktalari i.ob-dolu", alan).length === i + 1);
      }
      break;
    case "ritim":
      for (let i = 0; i < s.sorular.length; i++) {
        if (s.tersYon) {
          /* yeni kart gelene dek bekle: sayaç bu sorunun noktalarıyla yenilenir */
          await bekleKi(() => { const c = $$(".ob-ritim-sayac i", alan); return c.length === s.sorular[i] && !c.some((x) => x.classList.contains("ob-dolu")); });
          for (let n = 0; n < s.sorular[i]; n++) tikla($(".ob-ritim-robi", alan));
        } else {
          /* Robi alkışlarken dokunuş sayılmaz: doğru karta, kabul edilene dek dokun */
          const kart = () => $$(".ob-nokta-kart", alan).find((k) => k.getAttribute("aria-label") === `${s.sorular[i]} nokta`);
          await bekleKi(() => { tikla(kart()); return $$(".ob-soru-noktalari i.ob-dolu", alan).length === i + 1; });
        }
        await bekleKi(() => $$(".ob-soru-noktalari i.ob-dolu", alan).length === i + 1, 4000);
      }
      break;
    case "yol": case "tas":
      await yolCoz(alan, { cozum: s.cozum, taslar: s.tur === "tas" ? s.taslar : undefined, kilitli: s.tur === "tas" ? s.kilitli : false });
      break;
    case "oruntu": {
      const taslar = $$(".ob-desen-tas", alan);
      for (const d of s.dogru) tikla(taslar[s.secenekler.indexOf(d)]);
      break;
    }
    case "oruntu-hata":
      tikla($$(".ob-desen-kare", alan)[s.yanlis]);
      tikla($$(".ob-desen-tas", alan)[s.secenekler.indexOf(s.dogruDeger)]);
      break;
    case "adim-izle":
      await bekleKi(() => $$(".ob-serit--izle .ob-blok", alan)[s.yanlisAdim - 1]?.classList.contains("ob-aktif"));
      tikla($(".ob-dur", alan));
      break;
    case "final":
      for (let i = 0; i < s.gorevler.length; i++) {
        const g = s.gorevler[i];
        await bekleKi(() => !!$$(".ob-meydan-dost", alan)[i]?.classList.contains("ob-meydan-dost--sirada") && !!$(".ob-final-alan .ob-yol", alan));
        await yolCoz($(".ob-final-alan", alan)!, { cozum: g.cozum, taslar: g.taslar });
        await bekleKi(() => $$(".ob-meydan-dost--geldi", alan).length === i + 1);
      }
      break;
  }
  await bekleKi(() => m.ilerleme.bitti(s.kimlik), 8000);
}

describe("78 bölüm ekrandan çözülür", () => {
  for (const b of OO_BOLGELER) {
    it(`${b.no}. bölge · ${b.ad}`, async () => {
      m.ilerleme.sifirla();
      for (let n = 1; n < b.no; n++) m.ilerleme.bolgeAc(n + 1, true);
      for (const s of b.bolumler) {
        await bolumuCoz(s);
        expect(m.ilerleme.kayit(s.kimlik)).toMatchObject({ bitti: true, yardim: 0 });
        /* sonraki ekrana geçişi bekle (çıkartma uçuşu) */
        await bekleKi(() => location.hash !== "" && !location.hash.startsWith(`#s/${s.kimlik}`), 8000);
        location.hash = "";
      }
      expect(m.ilerleme.bolgeBitenSayisi(b.no)).toBe(13);
    }, 120_000);
  }
});

describe("yardım merdiveni", () => {
  it("üç yanlıştan sonra Robi doğru kartı kendisi koyar; deneme ve yardım kaydedilir", async () => {
    m.ilerleme.sifirla();
    const s = OO_BOLGELER[0].bolumler.find((x) => x.tur === "sirala")!;
    if (s.tur !== "sirala") throw new Error();
    m.bolum.bolumEkrani(kok, s.kimlik);
    const yanlisKart = () => $$(".ob-deste .ob-kart").find((c) => c.getAttribute("aria-label") !== s.kartlar[0].cumle && !(c as HTMLButtonElement).disabled);
    tikla(yanlisKart());
    expect(m.ilerleme.kayit(s.kimlik)).toMatchObject({ deneme: 1, yardim: 1 });
    tikla(yanlisKart());
    expect(m.ilerleme.kayit(s.kimlik)!.yardim).toBe(2);
    tikla(yanlisKart());
    expect(m.ilerleme.kayit(s.kimlik)!.yardim).toBe(3);
    /* 3. basamak: Robi sıradaki kartı koydu */
    await bekleKi(() => !!$(".ob-vagon .ob-kart"));
    expect($(".ob-vagon[data-vagon='0'] .ob-kart")!.getAttribute("aria-label")).toBe(s.kartlar[0].cumle);
    m.bolum.bolumuKapat();
  });

  it("yol bölümünde yanlış program yürütülünce Robi başa döner ve yardım ikinci basamakta iz gösterir", async () => {
    m.ilerleme.sifirla();
    const s = OO_BOLGELER[2].bolumler.find((x) => x.tur === "yol" && !x.baslangic)!;
    m.bolum.bolumEkrani(kok, s.kimlik);
    const alan = $(".ob-alan")!;
    const yanlis = $$<HTMLButtonElement>(".ob-tepsi .ob-blok--ok", alan).find((b) => !b.disabled)!;
    for (let i = 0; i < 2; i++) {
      if (!$(".ob-serit .ob-serit-blok", alan)) tikla(yanlis);
      tikla($(".ob-dugme--yurut", alan));
      await bekleKi(() => (m.ilerleme.kayit(s.kimlik)?.deneme ?? 0) === i + 1);
      await bekleKi(() => !$<HTMLButtonElement>(".ob-dugme--yurut", alan)!.disabled || !$(".ob-serit .ob-serit-blok", alan));
    }
    if (!m.ilerleme.bitti(s.kimlik)) {
      expect(m.ilerleme.kayit(s.kimlik)!.yardim).toBe(2);
      expect($$(".ob-ayak-izi", alan).length).toBeGreaterThan(0);
    }
    m.bolum.bolumuKapat();
  });
});

describe("köy, patika, albüm, belge", () => {
  it("ilk açılışta yalnız 1. bölge açık; kilitli bölgeye dokunmak bölüm açmaz", () => {
    m.ilerleme.sifirla();
    location.hash = "";
    m.ekranlar.koyEkrani(kok);
    const bolgeler = $$(".ob-koy-bolge");
    expect(bolgeler).toHaveLength(6);
    expect(bolgeler.filter((b) => b.classList.contains("ob-koy-bolge--kilitli"))).toHaveLength(5);
    expect(bolgeler[0].classList.contains("ob-koy-bolge--sirada")).toBe(true);
    tikla(bolgeler[3]);
    expect(location.hash).toBe("");
    tikla(bolgeler[0]);
    expect(location.hash).toBe("#b/1");
  });

  it("patikada yalnız sıradaki bölüm açık; biten çıkartma albüme düşer", () => {
    m.ilerleme.sifirla();
    m.ilerleme.bitir("1.1", 1000);
    m.ekranlar.patikaEkrani(kok, 1);
    const taslar = $$(".ob-patika-tas");
    expect(taslar).toHaveLength(13);
    expect(taslar[0].classList.contains("ob-patika-tas--bitti")).toBe(true);
    expect(taslar[1].classList.contains("ob-patika-tas--sirada")).toBe(true);
    expect(taslar[2].classList.contains("ob-patika-tas--kapali")).toBe(true);
    m.ekranlar.albumEkrani(kok, 1);
    expect($$(".ob-album-yuva .ob-cikartma")).toHaveLength(1);
    expect($$(".ob-album-yuva")).toHaveLength(13);
  });

  it("belge çocuğun adını, altı dostu ve tarihi gösterir", () => {
    m.ilerleme.ad = "Defne";
    m.ekranlar.belgeEkrani(kok);
    expect($(".ob-belge-ad")!.textContent).toBe("Defne");
    expect($$(".ob-belge-dost")).toHaveLength(6);
    expect($(".ob-belge-tarih")!.textContent).toMatch(/20\d\d/);
  });
});

describe("öğretmen ekranı ve baskı", () => {
  it("Ctrl+Shift+S ile PIN sorulur; yanlış PIN açmaz, doğru PIN raporu açar", () => {
    m.ilerleme.sifirla();
    m.ilerleme.bitir("1.1", 65_000);
    m.ogretmen.ogretmenGirisi();
    dispatchEvent(new KeyboardEvent("keydown", { key: "S", ctrlKey: true, shiftKey: true }));
    const girdi = $<HTMLInputElement>(".ob-og-pin input")!;
    girdi.value = "0000";
    $(".ob-og-pin")!.dispatchEvent(new Event("submit", { cancelable: true }));
    expect($(".ob-og-hata")!.textContent).toBe("PIN yanlış.");
    girdi.value = "1234";
    $(".ob-og-pin")!.dispatchEvent(new Event("submit", { cancelable: true }));
    expect($(".ob-og-katman--panel")).not.toBeNull();
    expect($$(".ob-og-sekme").map((s) => s.textContent)).toEqual(["Yol Bul", "Fare", "Ekransız"]);
    expect($$(".ob-og-bolge")).toHaveLength(6);
    expect($(".ob-og-bitti td:nth-child(7)")!.textContent).toBe("1:05");
    tikla($$(".ob-og-sekme")[1]);
    expect($$(".ob-fare-karti")).toHaveLength(15);
    tikla($$(".ob-og-sekme")[2]);
    expect($$(".ob-og-ders-dugme")).toHaveLength(EKRANSIZ_DERSLER.length);
    expect($(".ob-ders-karti h3")!.textContent).toContain(EKRANSIZ_DERSLER[0].oyunAdi);
    $(".ob-og-katman")!.remove();
  });

  it("her ekransız dersin basılacak kartları var ve her kartın küçük kimliği yazılı", () => {
    for (const d of EKRANSIZ_DERSLER) {
      const k = m.baski.basilacakKartlar(d);
      expect(k.length, d.ad).toBeGreaterThan(0);
      for (const x of k) expect(x.kimlik.length).toBeGreaterThan(3);
    }
  });
});
