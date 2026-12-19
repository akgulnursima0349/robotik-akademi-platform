/* Düzey I kart sahnelerini testlerde doğru hamlelerle çözen yardımcılar (duzey1-kart ve duzey1-oynatici testleri kullanır). */
import { expect } from "vitest";
import type { AkisVerisi, DoldurKutusu, EtkinlikVerisi } from "@sra/mufredat/etkinlik";

export const $ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => k.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, k: ParentNode = document) => [...k.querySelectorAll(s)] as T[];
export const tikla = (e: Element | null) => { expect(e, "tıklanacak öğe yok").toBeTruthy(); e!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); };
export const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** her türü doğru hamlelerle çözer */
export async function coz(v: EtkinlikVerisi, alan: HTMLElement) {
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
export function akisCoz(v: AkisVerisi, alan: HTMLElement) {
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

