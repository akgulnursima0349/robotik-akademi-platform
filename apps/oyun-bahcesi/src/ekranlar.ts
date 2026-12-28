/* Köy haritası, bölge patikası, albüm, dans ve belge. */
import { OO_BOLGELER, type OoBolge } from "@sra/mufredat/okul-oncesi";
import { SABIT_SESLER } from "./ses-listesi";
import { DOST, dugme, el, gorsel, ikonSvg, robi } from "./cizim";
import { ilerleme } from "./ilerleme";
import { soyle, sus } from "./ses";
import { pop, sevinc } from "./efekt";
import { bekle, parla } from "./tur/ortak";
import { cikartmaSeridi, dostGorseli } from "./bolum";

const ONCE_BURASI = () => void soyle("oo-once-burasi", SABIT_SESLER["oo-once-burasi"]);

/** Bir bölümün çıkartması: bölgenin rengi + bölgenin resimlerinden biri */
export function cikartma(b: OoBolge, no: number, sinif = ""): HTMLElement {
  const resimler = [b.gorseller.find((g) => g.ad.startsWith("nesne-"))?.ad, dostGorseli(b, "seviniyor"), b.gorseller.find((g) => /\(varış\)/.test(g.tanim))?.ad].filter(Boolean) as string[];
  const c = el("span", `ob-cikartma ${sinif}`, { "aria-hidden": "true" }, gorsel(b.no, resimler[(no - 1) % resimler.length]));
  c.style.setProperty("--dost", DOST[b.no - 1].renk);
  c.style.setProperty("--dost-zemin", DOST[b.no - 1].zemin);
  c.style.setProperty("--don", `${((no * 37) % 17) - 8}deg`);
  return c;
}

/* ---------- Köy haritası ---------- */
/* Kızılırmak kıyısında altı bölge; konumlar haritanın yüzdesi */
const KONUM: [number, number][] = [[14, 64], [30, 30], [47, 62], [60, 26], [75, 60], [87, 26]];
const IRMAK = "M-20 120 C 120 60, 180 250, 330 190 S 520 40, 640 170 S 860 290, 1020 130";

export function koyEkrani(kok: HTMLElement, yeniBiten?: number) {
  sus();
  const harita = el("div", "ob-koy-harita");
  harita.innerHTML = `<svg class="ob-koy-zemin" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
    <path d="${IRMAK}" fill="none" stroke="#BFE3F2" stroke-width="64" stroke-linecap="round"/>
    <path d="${IRMAK}" fill="none" stroke="#8FCDE6" stroke-width="18" stroke-linecap="round" stroke-dasharray="2 26" opacity=".7"/>
    <path d="M60 330 C 230 300, 300 360, 470 320 S 760 300, 950 340" fill="none" stroke="#EADBC0" stroke-width="18" stroke-linecap="round" stroke-dasharray="1 30"/></svg>`;
  const ilkAcikBitmemis = OO_BOLGELER.find((b) => ilerleme.bolgeAcik(b.no) && ilerleme.bolgeBitenSayisi(b.no) < 13)?.no;
  OO_BOLGELER.forEach((b, i) => {
    const acik = ilerleme.bolgeAcik(b.no);
    const biten = ilerleme.bolgeBitenSayisi(b.no);
    const d = el("button", "ob-koy-bolge", { type: "button", "aria-label": `${b.ad}, ${b.dost}${acik ? "" : ", kilitli"}` },
      el("span", "ob-koy-bolge-resim", {}, gorsel(b.no, biten >= 13 ? dostGorseli(b, "seviniyor") : dostGorseli(b, "bekliyor"))));
    d.style.left = `${KONUM[i][0]}%`; d.style.top = `${KONUM[i][1]}%`;
    d.style.setProperty("--dost", DOST[i].renk);
    d.style.setProperty("--dost-zemin", DOST[i].zemin);
    if (!acik) { d.classList.add("ob-koy-bolge--kilitli"); const k = el("span", "ob-kilit", { "aria-hidden": "true" }); k.innerHTML = ikonSvg("lock", 28); d.append(k); }
    if (biten >= 13) d.classList.add("ob-koy-bolge--bitti");
    if (b.no === ilkAcikBitmemis) d.classList.add("ob-koy-bolge--sirada");
    if (b.no === yeniBiten) d.classList.add("ob-koy-bolge--renklendi");
    /* bölgenin ilerlemesi: küçük noktalar (çocuk için sayı yok) */
    const nk = el("span", "ob-koy-noktalar", { "aria-hidden": "true" });
    for (let s = 0; s < 13; s++) nk.append(el("i", s < biten ? "ob-dolu" : ""));
    d.append(nk);
    d.addEventListener("click", () => {
      if (!acik) { const s = harita.querySelector(".ob-koy-bolge--sirada"); if (s) parla(s, 1500); ONCE_BURASI(); return; }
      pop();
      location.hash = `#b/${b.no}`;
    });
    harita.append(d);
  });
  const logo = el("button", "ob-logo", { type: "button", "aria-label": "Robi ile Yol Bul (öğretmen için basılı tut)" }, robi("el-salliyor"));
  logo.dataset.ogretmen = "1";
  const ust = el("div", "ob-cerceve-ust", {}, logo, el("span", "ob-bosluk"),
    dugme("bookOpen", "Albüm", "ob-dugme--album", () => { location.hash = "#album"; }));
  kok.replaceChildren(el("main", "ob-koy", { "aria-label": "Köy haritası" }, ust, harita));
  if (yeniBiten) setTimeout(() => sevinc(), 300);
}

/* ---------- Bölge patikası ---------- */
const anlatildi = new Set<number>();

export function patikaEkrani(kok: HTMLElement, no: number) {
  sus();
  const b = OO_BOLGELER[no - 1];
  if (!b || !ilerleme.bolgeAcik(no)) { location.hash = ""; return; }
  const sonraki = b.bolumler.find((s) => !ilerleme.bitti(s.kimlik))?.no ?? 0;
  const yol = el("div", "ob-patika-yol");
  yol.innerHTML = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M40 90 H 900 C 990 90, 990 210, 900 210 H 60" fill="none" stroke="#EADBC0" stroke-width="30" stroke-linecap="round" stroke-dasharray="2 34"/></svg>`;
  b.bolumler.forEach((s, i) => {
    const bitti = ilerleme.bitti(s.kimlik);
    const acik = bitti || s.no <= sonraki || sonraki === 0;
    const ust = i < 7;
    const x = ust ? 6 + i * 14.2 : 6 + (12 - i) * 15.2 + 2;
    const t = el("button", `ob-patika-tas${bitti ? " ob-patika-tas--bitti" : ""}${s.no === sonraki ? " ob-patika-tas--sirada" : ""}${acik ? "" : " ob-patika-tas--kapali"}${s.no === 13 ? " ob-patika-tas--son" : ""}`,
      { type: "button", "aria-label": `${s.no}. bölüm${bitti ? ", bitti" : acik ? "" : ", kapalı"}` });
    t.style.left = `${x}%`; t.style.top = ust ? "30%" : "70%";
    if (bitti) t.append(cikartma(b, s.no));
    else if (s.no === sonraki) t.append(robi("mutlu", "ob-patika-robi"));
    else if (s.no === 13) { const y = el("span", "ob-patika-yildiz", { "aria-hidden": "true" }); y.innerHTML = ikonSvg(s.tur === "final" ? "party" : "star", 34); t.append(y); }
    t.addEventListener("click", () => {
      if (!acik) { const s2 = yol.querySelector(".ob-patika-tas--sirada"); if (s2) parla(s2, 1500); ONCE_BURASI(); return; }
      pop();
      location.hash = `#s/${s.kimlik}`;
    });
    yol.append(t);
  });
  const dost = el("div", "ob-patika-dost", { "aria-hidden": "true" }, gorsel(b.no, dostGorseli(b, ilerleme.bolgeBitenSayisi(no) >= 13 ? "seviniyor" : "bekliyor")));
  const hikaye = () => void soyle(b.ses.hikaye, b.hikaye.join(" "));
  const ust = el("div", "ob-cerceve-ust", {},
    dugme("volume", "Hikâyeyi yeniden dinle", "ob-dugme--hoparlor", hikaye),
    el("span", "ob-bosluk"),
    dugme("house", "Köy haritası", "ob-dugme--ev", () => { location.hash = ""; }));
  const ekran = el("main", `ob-patika ob-bolge-${no}`, { "aria-label": b.ad }, ust, el("div", "ob-patika-govde", {}, dost, yol), el("div", "ob-cerceve-alt", {}, cikartmaSeridi(b)));
  ekran.style.setProperty("--dost", DOST[no - 1].renk);
  ekran.style.setProperty("--dost-zemin", DOST[no - 1].zemin);
  kok.replaceChildren(ekran);
  if (!anlatildi.has(no)) { anlatildi.add(no); hikaye(); }
}

/* ---------- Albüm ---------- */
export function albumEkrani(kok: HTMLElement, sayfa = 1) {
  sus();
  const b = OO_BOLGELER[Math.min(6, Math.max(1, sayfa)) - 1];
  const izgara = el("div", "ob-album-sayfa", { role: "list", "aria-label": `${b.ad} sayfası` });
  for (const s of b.bolumler) {
    const y = el("span", "ob-album-yuva", { role: "listitem", "aria-label": ilerleme.bitti(s.kimlik) ? "çıkartma" : "boş" });
    if (ilerleme.bitti(s.kimlik)) y.append(cikartma(b, s.no));
    izgara.append(y);
  }
  const dost = el("div", "ob-album-dost", { "aria-hidden": "true" }, gorsel(b.no, dostGorseli(b, "bekliyor")));
  const geri = dugme(`<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`, "Önceki sayfa", "ob-dugme--sayfa", () => { location.hash = `#album/${b.no - 1}`; });
  const ileri = dugme(`<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`, "Sonraki sayfa", "ob-dugme--sayfa", () => { location.hash = `#album/${b.no + 1}`; });
  geri.disabled = b.no === 1; ileri.disabled = b.no === 6;
  const sayfaNoktalari = el("div", "ob-soru-noktalari", { "aria-hidden": "true" }, ...OO_BOLGELER.map((x) => el("i", x.no === b.no ? "ob-dolu" : "")));
  const ust = el("div", "ob-cerceve-ust", {}, el("span", "ob-bosluk"), dugme("house", "Köy haritası", "ob-dugme--ev", () => { location.hash = ""; }));
  const ekran = el("main", `ob-album ob-bolge-${b.no}`, { "aria-label": "Albüm" }, ust, el("div", "ob-album-govde", {}, geri, el("div", "ob-album-kitap", {}, dost, izgara), ileri), sayfaNoktalari);
  ekran.style.setProperty("--dost", DOST[b.no - 1].renk);
  ekran.style.setProperty("--dost-zemin", DOST[b.no - 1].zemin);
  kok.replaceChildren(ekran);
}

/* ---------- Final: dans ---------- */
export async function dansEt(kok: HTMLElement) {
  const sahne = el("div", "ob-dans", { "aria-hidden": "true" }, robi("seviniyor", "ob-dans-robi"),
    ...OO_BOLGELER.map((b, i) => { const d = el("span", "ob-dans-dost", {}, gorsel(b.no, dostGorseli(b, "seviniyor"))); d.style.setProperty("--i", String(i)); return d; }));
  kok.append(sahne);
  for (let i = 0; i < 4; i++) { sevinc(); await bekle(900); }
  await bekle(600);
  sahne.remove();
}

/* ---------- Belge (A4, yazdırılabilir) ---------- */
export function belgeEkrani(kok: HTMLElement) {
  sus();
  const tarih = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  const kagit = el("section", "ob-belge-kagit", { "aria-label": "Belge" },
    el("div", "ob-belge-robi", {}, robi("seviniyor")),
    el("div", "ob-belge-ad", {}, ilerleme.ad || "\u00a0"),
    el("div", "ob-belge-dostlar", {}, ...OO_BOLGELER.map((b) => { const d = el("span", "ob-belge-dost", {}, gorsel(b.no, dostGorseli(b, "seviniyor"))); d.style.setProperty("--dost", DOST[b.no - 1].renk); return d; })),
    el("div", "ob-belge-alt", {}, el("span", "ob-belge-tarih", {}, tarih), el("span", "ob-belge-imza", { "aria-hidden": "true" })));
  const ust = el("div", "ob-cerceve-ust ob-yazdirma", {},
    dugme("house", "Köy haritası", "ob-dugme--ev", () => { location.hash = ""; }),
    el("span", "ob-bosluk"),
    dugme(`<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>`, "Belgeyi yazdır (öğretmen)", "ob-dugme--yazdir", () => print()));
  kok.replaceChildren(el("main", "ob-belge", { "aria-label": "Belge" }, ust, kagit));
  void soyle("oo-belge", SABIT_SESLER["oo-belge"]);
}
