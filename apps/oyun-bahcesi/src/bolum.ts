/* Bölüm çerçevesi: hoparlör, ev, Robi, dost, 13 çıkartma yuvası; yardım merdiveni ve bitiş akışı. */
import { OO_BOLGELER, ooBolum, type OoBolge, type OoBolum } from "@sra/mufredat/okul-oncesi";
import { dugme, el, gorsel, robi, type RobiHali } from "./cizim";
import { ilerleme } from "./ilerleme";
import { soyle, sus } from "./ses";
import { sevinc } from "./efekt";
import { bekle, type TurBaglam, type TurEkrani } from "./tur/ortak";
import { sirala } from "./tur/sirala";
import { okSec } from "./tur/ok-sec";
import { ritim } from "./tur/ritim";
import { yolEkrani } from "./tur/yol";
import { oruntu } from "./tur/oruntu";
import { adimIzle } from "./tur/adim-izle";
import { final } from "./tur/final";
import { cikartma, dansEt } from "./ekranlar";

const YUMUSAK = ["Hmm, bir daha bakalım.", "Neredeyse oldu!", "Birlikte deneyelim.", "Az kaldı, tekrar dene."];
const BASARI = ["Yaşasın!", "Başardın!", "Harika bir yol buldun!"];
let yumusakSira = 0, basariSira = 0;

export const dostGorseli = (b: OoBolge, hal: "bekliyor" | "seviniyor") => b.gorseller.find((g) => g.ad.endsWith(`-${hal}`))?.ad ?? `dost-${hal}`;

/** Çıkartma yuvaları (13): biten dolu */
export function cikartmaSeridi(b: OoBolge, aktif?: number): HTMLElement {
  const s = el("div", "ob-cikartmalar", { "aria-hidden": "true" });
  b.bolumler.forEach((x) => {
    const y = el("span", `ob-cikartma-yuva${x.no === aktif ? " ob-cikartma-yuva--simdi" : ""}`);
    if (ilerleme.bitti(x.kimlik)) y.append(cikartma(b, x.no));
    s.append(y);
  });
  return s;
}

let acikEkran: TurEkrani | null = null;
export function bolumuKapat() { acikEkran?.kapat?.(); acikEkran = null; sus(); }

export function bolumEkrani(kok: HTMLElement, kimlik: string) {
  bolumuKapat();
  const bulunan = ooBolum(kimlik);
  if (!bulunan) { location.hash = ""; return; }
  const bolum: OoBolum = bulunan;
  const bolge = OO_BOLGELER[bolum.bolge - 1];
  const baslangic = performance.now();
  let yanlislar = 0;
  let bitti = false;

  const robiKutu = el("div", "ob-cerceve-robi", { "aria-hidden": "true" }, robi("el-salliyor"));
  const robiHal = (h: RobiHali) => { robiKutu.replaceChildren(robi(h)); };
  const konus = async (k: string, m: string) => { robiHal("konusuyor"); await soyle(k, m); if (!bitti) robiHal("bekliyor"); };
  const yonergeyiSoyle = () => void konus(bolum.ses.yonerge, bolum.yonerge);

  const ust = el("div", "ob-cerceve-ust", {},
    dugme("volume", "Yönergeyi yeniden dinle", "ob-dugme--hoparlor", yonergeyiSoyle),
    robiKutu,
    el("span", "ob-bosluk"),
    dugme("house", "Köy haritası", "ob-dugme--ev", () => { location.hash = ""; })
  );
  const alan = el("div", `ob-alan ob-alan--${bolum.tur}`);
  const dost = el("div", "ob-cerceve-dost", { "aria-hidden": "true" }, gorsel(bolge.no, dostGorseli(bolge, "bekliyor")));
  const seritAlt = cikartmaSeridi(bolge, bolum.no);
  const alt = el("div", "ob-cerceve-alt", {}, dost, seritAlt);
  const ekran = el("main", `ob-bolum ob-bolge-${bolge.no}`, { "aria-label": "Bölüm" }, ust, alan, alt);
  ekran.style.setProperty("--bg-zemin", `var(--ob-bolge-${bolge.no})`);
  kok.replaceChildren(ekran);

  const baglam: TurBaglam = {
    bolum, bolge, alan,
    soyle: konus,
    robi: robiHal,
    dogru: () => void tamam(),
    yanlis() {
      if (bitti) return;
      yanlislar++;
      ilerleme.denemeEkle(kimlik);
      const basamak = Math.min(yanlislar, 3);
      ilerleme.yardimKaydet(kimlik, basamak);
      robiHal("dusunuyor");
      if (basamak === 1) void konus(bolum.ses.yardim, bolum.yardim);
      else {
        const c = YUMUSAK[yumusakSira++ % YUMUSAK.length];
        void konus(`oo-yumusak-${(yumusakSira - 1) % YUMUSAK.length + 1}`, c);
        if (basamak === 2) acikEkran?.hayalet(); else acikEkran?.robiKoyar();
      }
    }
  };

  acikEkran = turEkrani(baglam);
  yonergeyiSoyle();

  async function tamam() {
    if (bitti) return;
    bitti = true;
    ilerleme.denemeEkle(kimlik);
    ilerleme.bitir(kimlik, Math.round(performance.now() - baslangic));
    robiHal("seviniyor");
    sevinc();
    const c = BASARI[basariSira++ % BASARI.length];
    const soz = soyle(`oo-basari-${(basariSira - 1) % BASARI.length + 1}`, c);
    /* çıkartma albüme uçar */
    const yuva = seritAlt.children[bolum.no - 1] as HTMLElement;
    const uc = cikartma(bolge, bolum.no, "ob-cikartma--ucan");
    ekran.append(uc);
    const r = yuva.getBoundingClientRect();
    uc.style.setProperty("--hx", `${r.left + r.width / 2}px`);
    uc.style.setProperty("--hy", `${r.top + r.height / 2}px`);
    await bekle(900);
    uc.remove();
    yuva.replaceChildren(cikartma(bolge, bolum.no));
    await soz;
    await bekle(600);
    if (bolum.no === 13) {
      dost.replaceChildren(gorsel(bolge.no, dostGorseli(bolge, "seviniyor")));
      dost.classList.add("ob-cerceve-dost--sevinc");
      if (bolum.tur === "final") { await dansEt(kok); location.hash = "#belge"; return; }
      await soyle(bolge.ses.sevinc, bolge.sevinc);
      await bekle(500);
      location.hash = `#koy/${bolge.no}`;
      return;
    }
    location.hash = `#b/${bolge.no}`;
  }
}

function turEkrani(b: TurBaglam): TurEkrani {
  const s = b.bolum;
  switch (s.tur) {
    case "sirala": return sirala(b as TurBaglam<typeof s>);
    case "ok-sec": return okSec(b as TurBaglam<typeof s>);
    case "ritim": return ritim(b as TurBaglam<typeof s>);
    case "oruntu": case "oruntu-hata": return oruntu(b as TurBaglam<typeof s>);
    case "adim-izle": return adimIzle(b as TurBaglam<typeof s>);
    case "final": return final(b as TurBaglam<typeof s>);
    case "yol": case "tas":
      return yolEkrani({
        alan: b.alan, bolge: b.bolge, robiHal: (h) => b.robi(h), dogru: b.dogru, yanlis: b.yanlis,
        tanim: s.tur === "yol"
          ? { harita: s.harita, palet: s.palet, cozum: s.cozum, tepsi: s.tepsi, baslangic: s.baslangic }
          : { harita: s.harita, palet: s.palet, cozum: s.cozum, tasSayisi: s.tasSayisi, taslar: s.taslar, kilitli: s.kilitli, baslangic: s.baslangic, baslangicTaslar: s.baslangicTaslar }
      });
  }
}

export type { OoBolum };
