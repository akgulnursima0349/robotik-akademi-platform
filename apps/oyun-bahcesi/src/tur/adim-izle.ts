/* Adım izle, dur de: Robi hazır bir programı adım adım yürür; çocuk yanlış adımı görünce dur düğmesine basar. */
import { ac, calistir, type Yon } from "@sra/robot-motoru/yol-bul";
import { SABIT_SESLER } from "../ses-listesi";
import type { OoBolum } from "@sra/mufredat/okul-oncesi";
import { durSvg, el, gorsel, okSvg, robi, YON_ADI } from "../cizim";
import { bekle, parla, type TurBaglam, type TurEkrani } from "./ortak";

const ADIM_MS = 1200;

export function adimIzle(b: TurBaglam<Extract<OoBolum, { tur: "adim-izle" }>>): TurEkrani {
  const bl = b.bolum;
  const h = bl.harita, G = h[0].length, Y = h.length;
  const adimlar = ac(bl.program) as Yon[];
  const sonuc = calistir(h, bl.program);
  const engel = b.bolge.gorseller.find((g) => /^engel-/.test(g.ad))?.ad ?? "engel";
  const varis = b.bolge.gorseller.find((g) => /\(varış\)/.test(g.tanim))?.ad ?? "varis";

  const izgara = el("div", "ob-izgara ob-izgara--izle", { role: "img", "aria-label": "Robi'nin haritası" });
  izgara.style.setProperty("--g", String(G));
  izgara.style.setProperty("--y", String(Y));
  h.forEach((satir, y) => [...satir].forEach((c, x) => {
    const k = el("div", "ob-kare", { "data-x": String(x), "data-y": String(y) });
    if (c === "#") { k.classList.add("ob-kare--engel"); k.append(gorsel(b.bolge.no, engel)); }
    if (c === "F") { k.classList.add("ob-kare--varis"); k.append(gorsel(b.bolge.no, varis, "ob-varis")); }
    if (c === "R") k.classList.add("ob-kare--baslangic");
    izgara.append(k);
  }));
  const robiEl = el("div", "ob-izgara-robi", { "aria-hidden": "true" }, robi("bekliyor"));
  izgara.append(robiEl);
  const koy = ([x, y]: [number, number]) => { robiEl.style.setProperty("--x", String(x)); robiEl.style.setProperty("--yy", String(y)); };

  const serit = el("div", "ob-serit ob-serit--izle", { role: "list", "aria-label": "Robi'nin programı" });
  const okEl = adimlar.map((y) => {
    const o = el("span", "ob-blok ob-blok--ok", { role: "listitem", "aria-label": `${YON_ADI[y]} ok` });
    o.innerHTML = okSvg(y);
    serit.append(o);
    return o;
  });
  const dur = el("button", "ob-dur", { type: "button", "aria-label": "Dur" });
  dur.innerHTML = durSvg();
  dur.addEventListener("click", () => durBasildi());
  b.alan.append(el("div", "ob-izle", {}, el("div", "ob-izle-sol", {}, el("div", "ob-izgara-kap", {}, izgara), serit), dur));

  let adim = 0; /* 1'den başlar: o an atılan adım */
  let tur = 0;
  let bitti = false;
  let erkenSoylendi = false;

  async function oynat() {
    const no = ++tur;
    adim = 0;
    koy(sonuc.iz[0]);
    robiEl.classList.remove("ob-carpti", "ob-kasiniyor");
    okEl.forEach((o) => o.classList.remove("ob-aktif"));
    await bekle(900);
    for (let i = 0; i < adimlar.length; i++) {
      if (no !== tur || bitti) return;
      adim = i + 1;
      okEl.forEach((o, j) => o.classList.toggle("ob-aktif", j === i));
      const yer = sonuc.iz[i + 1];
      if (!yer) { robiEl.classList.add("ob-carpti"); await bekle(ADIM_MS); break; }
      koy(yer);
      await bekle(ADIM_MS);
    }
    if (no !== tur || bitti) return;
    /* hiç basılmadı: baştan izle, yanlış deneme sayılır */
    adim = adimlar.length + 1;
    b.yanlis();
    await bekle(1800);
    if (no === tur && !bitti) void oynat();
  }

  async function durBasildi() {
    if (bitti || adim === 0) return;
    if (adim >= bl.yanlisAdim && adim <= bl.yanlisAdim + 1) {
      bitti = true;
      okEl[bl.yanlisAdim - 1].classList.add("ob-parla");
      b.robi("dusunuyor");
      await bekle(1200);
      b.dogru();
      return;
    }
    if (adim < bl.yanlisAdim) {
      b.yanlis();
      if (!erkenSoylendi) { erkenSoylendi = true; void b.soyle("oo-erken-dur", SABIT_SESLER["oo-erken-dur"]); }
      return;
    }
    b.yanlis();
  }

  void oynat();
  return {
    hayalet() { parla(okEl[bl.yanlisAdim - 1]); },
    robiKoyar() { bitti = true; tur++; parla(okEl[bl.yanlisAdim - 1]); parla(dur); setTimeout(() => b.dogru(), 1500); },
    kapat() { tur++; bitti = true; }
  };
}
