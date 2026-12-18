// @vitest-environment happy-dom
/* Düzey I kart sahneleri: ünite 1-2'deki her kart sahnesi hatasız çözülünce biter; yeni türlerin (kur, çoklu seçim,
   doldur, akış) ve hata avı ayırmanın yanlış hamleleri hata sayılır. */
import { afterEach, describe, expect, it } from "vitest";
import { DUZEY1_DERSLERI } from "@sra/mufredat/duzey1";
import type { AkisVerisi, AyirVerisi, CokluSecVerisi, DoldurKutusu, DoldurVerisi, EtkinlikVerisi } from "@sra/mufredat/etkinlik";
import { ayirAyari, etkinlikKur, type Olay } from "../src/etkinlik/turler";
import { akisYerlesimi } from "../src/etkinlik/turler-duzey1";

const $ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => k.querySelector(s) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => [...k.querySelectorAll(s)] as T[];
const tikla = (e: Element | null) => { expect(e, "tıklanacak öğe yok").toBeTruthy(); e!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); };
const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

function kur(veri: EtkinlikVerisi) {
  const alan = document.createElement("div");
  document.body.replaceChildren(alan);
  const kayit = { hata: [] as string[], dogru: [] as string[], ilerleme: [0, 0], bitti: 0 };
  const olay: Olay = { hata: (m) => kayit.hata.push(m), dogru: (m = "") => kayit.dogru.push(m), ilerleme: (b, t) => { kayit.ilerleme = [b, t]; }, bitti: () => { kayit.bitti++; } };
  const temizle = etkinlikKur(alan, veri, olay);
  return { alan, kayit, temizle };
}

/** her türü doğru hamlelerle çözer */
async function coz(v: EtkinlikVerisi, alan: HTMLElement) {
  switch (v.tur) {
    case "ayir": {
      if (v.kendiliginden) { await bekle(30 + v.kartlar.length * 5); return; }
      for (let n = 0; n < v.kartlar.length; n++) {
        const kart = $(`.etk-kart[data-no="${n}"]`, alan)!;
        const simdi = kart.closest<HTMLElement>(".etk-kutu-sar")?.dataset.kutu;
        if (simdi === v.kartlar[n].kutu) continue;
        tikla(kart); tikla($(`.etk-kutu[data-kutu="${v.kartlar[n].kutu}"]`, alan));
      }
      return;
    }
    case "sec":
      for (const s of v.sorular) { tikla($(`.etk-secenek[data-no="${s.dogru}"]`, alan)); await bekle(1); const ileri = $(".etk-soru .atolye-dugme", alan); if (ileri) tikla(ileri); }
      return;
    case "bul":
      for (const s of v.sorular) tikla($(`[data-parca="${s.parca}"]`, alan));
      return;
    case "kur": {
      for (const g of $$(".etk-kur-grup", alan)) tikla($("button", g));
      const ad = $<HTMLInputElement>(".etk-kur-ad", alan)!;
      ad.value = "Pırıl"; ad.dispatchEvent(new Event("input"));
      tikla($(".atolye-dugme--ana", alan));
      return;
    }
    case "coklu-sec":
      for (const n of v.dogrular) tikla($(`.etk-coklu-secenek[data-no="${n}"]`, alan));
      tikla($(".atolye-dugme--ana", alan));
      if (v.siralaSonra) tikla($(".etk-coklu .atolye-dugme--ana", alan));
      return;
    case "doldur":
      for (const [si, s] of v.satirlar.entries()) for (const k of ["girdi", "islem", "cikti"] as DoldurKutusu[]) {
        if (s[k] !== null) continue;
        const dogru = typeof s.dogru === "string" ? s.dogru : s.dogru[k];
        tikla($$(".etk-doldur-satir", alan)[si].querySelector(`.etk-doldur-hucre--${k} button`));
        tikla($$(".etk-doldur-secenek .etk-secenek", alan).find((b) => b.textContent === dogru)!);
      }
      return;
    case "akis": return akisCoz(v, alan);
    default: throw new Error(`çözücü yok: ${v.tur}`);
  }
}
function akisCoz(v: AkisVerisi, alan: HTMLElement) {
  const dugum = (k: string) => $(`[data-dugum="${k}"]`, alan);
  if (v.kip === "yerlestir") for (const [k, yazi] of Object.entries(v.dogru ?? {})) {
    tikla($$(".etk-akis-kartlar .etk-kart", alan).find((b) => b.dataset.yazi === yazi)!); tikla(dugum(k));
  }
  if (v.kip === "duzelt") {
    /* farklı oklar: etiketi farklıysa etikete iki kez, ucu farklıysa oka bir kez ve yeni kutuya dokun */
    v.oklar.forEach((o, i) => {
      const d = v.dogruOklar![i];
      const dugme = () => $$(".etk-akis-okdugme", alan)[i];
      if (o[1] !== d[1]) { tikla(dugme()); tikla(dugum(d[1])); }
      if ((o[2] ?? "") !== (d[2] ?? "")) { tikla(dugme()); tikla(dugme()); }
    });
    tikla($(".etk-akis .atolye-dugme--ana", alan));
  }
  if (v.kip === "calistir") for (const s of v.senaryolar ?? []) for (const k of s.yol.slice(1)) tikla(dugum(k));
}

afterEach(() => { document.body.replaceChildren(); ayirAyari.ucusSuresi = 1200; });

describe("Düzey I kart sahneleri hatasız çözülür", () => {
  const sahneler = DUZEY1_DERSLERI.flatMap((d) => d.sahneler.map((s, i) => ({ d, s, i }))).filter((x) => x.s.tur === "kart");
  it("ünite 1-2'de kart sahnesi var ve her türün çözücüsü var", () => {
    expect(sahneler.length).toBeGreaterThan(20);
  });
  for (const { d, s, i } of sahneler) {
    if (s.tur !== "kart") continue;
    it(`${d.kimlik} sahne ${i + 1} (${s.veri.tur}${"kip" in s.veri ? `: ${s.veri.kip}` : ""})`, async () => {
      ayirAyari.ucusSuresi = 1;
      const { alan, kayit } = kur(s.veri);
      await coz(s.veri, alan);
      expect(kayit.hata).toEqual([]);
      expect(kayit.bitti).toBe(1);
    });
  }
});

describe("yeni kart türlerinin yanlış hamleleri", () => {
  it("kur: hepsi seçilip ad yazılmadan bitmez; ad sınırı uygulanır", () => {
    const v = { tur: "kur" as const, kategoriler: [{ kimlik: "beden", ad: "Gövde", secenekler: ["Kutu", "Top"] }, { kimlik: "goz", ad: "Göz", secenekler: ["Kamera", "Işık"] }], adEnUzun: 5 };
    const { alan, kayit } = kur(v);
    const bitir = $<HTMLButtonElement>(".atolye-dugme--ana", alan)!;
    expect(bitir.disabled).toBe(true);
    tikla($$(".etk-kur-grup button", alan)[1]);
    const ad = $<HTMLInputElement>(".etk-kur-ad", alan)!;
    expect(ad.getAttribute("maxlength")).toBe("5");
    ad.value = "Robi"; ad.dispatchEvent(new Event("input"));
    expect(bitir.disabled).toBe(true);
    tikla($$(".etk-kur-grup", alan)[1].querySelector("button"));
    expect(bitir.disabled).toBe(false);
    expect($(".etk-kur-kart", alan)!.textContent).toContain("Top");
    tikla(bitir);
    expect(kayit.bitti).toBe(1);
    expect(kayit.hata).toEqual([]);
    expect($<HTMLButtonElement>(".atolye-dugme:not(.atolye-dugme--ana)", alan)!.hidden).toBe(false);
  });
  it("çoklu seçim: yanlış işaret ve eksik doğru ayrı ayrı hata sayılır, yanlışlar işaretlenir", () => {
    const v: CokluSecVerisi = { tur: "coklu-sec", secenekler: ["a", "b", "c", "d"], dogrular: [0, 2] };
    const { alan, kayit } = kur(v);
    tikla($(`[data-no="0"]`, alan)); tikla($(`[data-no="1"]`, alan));
    tikla($(".atolye-dugme--ana", alan));
    expect(kayit.hata.length).toBe(2); // b yanlış, c eksik
    expect($(`[data-no="1"]`, alan)!.classList.contains("etk-secenek--yanlis")).toBe(true);
    tikla($(`[data-no="1"]`, alan)); tikla($(`[data-no="2"]`, alan));
    tikla($(".atolye-dugme--ana", alan));
    expect(kayit.bitti).toBe(1);
  });
  it("çoklu seçim + sırala: oklarla sıra değişir, poster düğmesi bitince görünür", () => {
    const v: CokluSecVerisi = { tur: "coklu-sec", secenekler: ["a", "b", "c"], dogrular: [0, 1], siralaSonra: true, cikti: "poster" };
    const { alan, kayit } = kur(v);
    tikla($(`[data-no="0"]`, alan)); tikla($(`[data-no="1"]`, alan)); tikla($(".atolye-dugme--ana", alan));
    expect(kayit.bitti).toBe(0);
    tikla($$(".etk-sirala-ok", alan)[2]); // ikincinin yukarı oku
    expect($$(".etk-sirala-satir", alan).map((s) => s.dataset.no)).toEqual(["1", "0"]);
    const poster = $$<HTMLButtonElement>(".etk-coklu .atolye-dugme", alan).find((b) => b.textContent === "Posteri indir")!;
    expect(poster.hidden).toBe(true);
    tikla($(".etk-coklu .atolye-dugme--ana", alan));
    expect(kayit.bitti).toBe(1);
    expect(poster.hidden).toBe(false);
  });
  it("doldur: yanlış seçenek hata, kutu boş kalır; hepsi dolunca biter", () => {
    const v: DoldurVerisi = { tur: "doldur", satirlar: [{ ad: "Kapı", girdi: "Biri yaklaştı", islem: null, cikti: "Kapı açıldı", secenekler: ["Sensör gördü, kart karar verdi", "Kapı boyandı"], dogru: "Sensör gördü, kart karar verdi" }] };
    const { alan, kayit } = kur(v);
    const kutu = $<HTMLButtonElement>(".etk-doldur-kutu--bos", alan)!;
    tikla(kutu);
    tikla($$(".etk-doldur-secenek .etk-secenek", alan).find((b) => b.textContent === "Kapı boyandı")!);
    expect(kayit.hata.length).toBe(1);
    expect(kutu.textContent).toBe("?");
    tikla($$(".etk-doldur-secenek .etk-secenek", alan).find((b) => b.textContent!.startsWith("Sensör"))!);
    expect(kutu.disabled).toBe(true);
    expect(kayit.bitti).toBe(1);
  });
  const akisVerisi = DUZEY1_DERSLERI.flatMap((d) => d.sahneler).flatMap((s) => (s.tur === "kart" && s.veri.tur === "akis" ? [s.veri] : []));
  it("akış yerleştir: yanlış kutuya bırakılan kart hata, kart yerinde kalır", () => {
    const v = akisVerisi.find((x) => x.kip === "yerlestir" && x.dugumler.some((d) => d.tur === "karar"))!;
    const { alan, kayit } = kur(v);
    const soru = $$(".etk-akis-kartlar .etk-kart", alan).find((b) => b.dataset.yazi === v.dogru!.k)!;
    tikla(soru); tikla($(`[data-dugum="e"]`, alan));
    expect(kayit.hata.length).toBe(1);
    expect(soru.isConnected).toBe(true);
    tikla($(`[data-dugum="k"]`, alan));
    expect(soru.isConnected).toBe(false);
    expect($(`[data-dugum="k"]`, alan)!.textContent).toBe(v.dogru!.k);
  });
  it("akış düzelt: değiştirilmeden sınamak hata, oklar düzelince biter", () => {
    const v = akisVerisi.find((x) => x.kip === "duzelt")!;
    const { alan, kayit } = kur(v);
    tikla($(".etk-akis .atolye-dugme--ana", alan));
    expect(kayit.hata.length).toBe(1);
    expect(kayit.bitti).toBe(0);
    akisCoz(v, alan);
    expect(kayit.hata.length).toBe(1);
    expect(kayit.bitti).toBe(1);
  });
  it("akış çalıştır: yanlış kutu hata, Robi yerinde kalır; senaryolar sırayla biter", () => {
    const v = akisVerisi.find((x) => x.kip === "calistir")!;
    const { alan, kayit } = kur(v);
    tikla($(`[data-dugum="s"]`, alan));
    expect(kayit.hata.length).toBe(1);
    expect($(".etk-akis-dugum--burada", alan)!.dataset.dugum).toBe("b");
    const [s1, s2] = v.senaryolar!;
    for (const k of s1.yol.slice(1)) tikla($(`[data-dugum="${k}"]`, alan));
    expect(kayit.ilerleme).toEqual([1, 2]);
    expect($(".etk-akis-senaryo", alan)!.textContent).toContain(s2.ad);
    for (const k of s2.yol.slice(1, 3)) tikla($(`[data-dugum="${k}"]`, alan));
    expect($(".etk-akis-durum", alan)!.textContent).toContain(`Şimdi: ${s2.cevaplar[0]}`);
    tikla($(`[data-dugum="e"]`, alan)); // ilk cevap hayır: köprüye geçilmez
    expect(kayit.hata.length).toBe(2);
    for (const k of s2.yol.slice(3)) tikla($(`[data-dugum="${k}"]`, alan));
    expect(kayit.bitti).toBe(1);
  });
  it("akış yerleşimi: düğümler üst üste binmez, hayır dalı yana açılır", () => {
    for (const v of akisVerisi) {
      const yer = akisYerlesimi(v);
      const anahtarlar = [...yer.values()].map((y) => `${y.satir},${y.sutun}`);
      expect(new Set(anahtarlar).size).toBe(v.dugumler.length);
      const hayir = v.oklar.find((o) => o[2] === "hayır");
      if (hayir) expect(yer.get(hayir[1])!.sutun).toBeGreaterThan(yer.get(hayir[0])!.sutun);
    }
  });
});

describe("ayırma: hata avı ve gösteri", () => {
  const ayirlar = DUZEY1_DERSLERI.flatMap((d) => d.sahneler).flatMap((s) => (s.tur === "kart" && s.veri.tur === "ayir" ? [s.veri] : []));
  it("hata avı: yanlış yerleşmiş kartlar taşınmadan bitmez; doğru kartı yanlış kutuya taşımak hata", () => {
    const v = ayirlar.find((x) => x.yerlesik?.length)! as AyirVerisi;
    const { alan, kayit } = kur(v);
    const dogruSayisi = v.kartlar.filter((k) => v.yerlesik!.find((y) => y.kart === k.ad)?.kutu === k.kutu).length;
    expect(kayit.ilerleme).toEqual([dogruSayisi, v.kartlar.length]);
    expect(kayit.bitti).toBe(0);
    const n = v.kartlar.findIndex((k) => v.yerlesik!.find((y) => y.kart === k.ad)?.kutu === k.kutu);
    if (n >= 0) {
      const baska = v.kutular.find((k) => k.kimlik !== v.kartlar[n].kutu)!;
      tikla($(`.etk-kart[data-no="${n}"]`, alan)); tikla($(`.etk-kutu[data-kutu="${baska.kimlik}"]`, alan));
      expect(kayit.hata.length).toBe(1);
      expect($(`.etk-kart[data-no="${n}"]`, alan)!.closest<HTMLElement>(".etk-kutu-sar")!.dataset.kutu).toBe(v.kartlar[n].kutu);
    }
  });
  it("gösteri: kartlar kendiliğinden kutularına uçar, dokunmak bir şey yapmaz", async () => {
    ayirAyari.ucusSuresi = 2;
    const v = ayirlar.find((x) => x.kendiliginden)!;
    const { alan, kayit } = kur(v);
    expect($$<HTMLButtonElement>(".etk-kart", alan).every((b) => b.disabled)).toBe(true);
    await bekle(20 + v.kartlar.length * 4);
    expect(kayit.bitti).toBe(1);
    expect(kayit.hata).toEqual([]);
  });
});
