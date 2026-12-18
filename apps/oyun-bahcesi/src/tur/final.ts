/* Final (köy meydanı şenliği): altı dostun birer mini görevi sırayla. */
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { OO_BOLGELER } from "@sra/mufredat/okul-oncesi";
import { DOST, el, gorsel } from "../cizim";
import { yolEkrani } from "./yol";
import { bekle, type TurBaglam, type TurEkrani } from "./ortak";

export function final(b: TurBaglam<Extract<OoBolum, { tur: "final" }>>): TurEkrani {
  const gorevler = b.bolum.gorevler;
  let sira = 0;
  let ekran: TurEkrani | null = null;
  const meydan = el("div", "ob-meydan", { "aria-hidden": "true" });
  const dostlar = gorevler.map((_, i) => {
    const bolge = OO_BOLGELER[i];
    const d = el("span", "ob-meydan-dost", {}, gorsel(bolge.no, bolge.gorseller.find((g) => g.ad.endsWith("-seviniyor"))?.ad ?? "dost"));
    d.style.setProperty("--dost", DOST[i].renk);
    meydan.append(d);
    return d;
  });
  const sahne = el("div", "ob-final-sahne");
  b.alan.append(el("div", "ob-final", {}, meydan, sahne));

  async function ac() {
    sahne.replaceChildren();
    ekran?.kapat?.();
    const g = gorevler[sira];
    const bolge = OO_BOLGELER[sira];
    dostlar.forEach((d, i) => d.classList.toggle("ob-meydan-dost--sirada", i === sira));
    const dost = el("div", "ob-final-dost", {}, gorsel(bolge.no, bolge.gorseller.find((x) => x.ad.endsWith("-bekliyor"))?.ad ?? "dost"));
    const alan = el("div", "ob-final-alan");
    sahne.append(dost, alan);
    void b.soyle(`b6-13-gorev-${sira + 1}`, `${g.dost}: ${g.gorev}`);
    ekran = yolEkrani({
      alan, bolge, mini: true,
      tanim: { harita: g.harita, palet: g.palet, cozum: g.cozum, tepsi: g.tepsi, baslangic: g.baslangic, tasSayisi: g.tasSayisi, taslar: g.taslar },
      robiHal: (h) => b.robi(h),
      yanlis: () => b.yanlis(),
      dogru: async () => {
        dostlar[sira].classList.add("ob-meydan-dost--geldi");
        await bekle(900);
        sira++;
        if (sira >= gorevler.length) b.dogru(); else void ac();
      }
    });
  }
  void ac();
  return {
    hayalet: () => ekran?.hayalet(),
    robiKoyar: () => ekran?.robiKoyar(),
    kapat: () => ekran?.kapat?.()
  };
}
