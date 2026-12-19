/* Düzey I kart sahnelerinin yeni türleri: kendi robotunu kur, doğruların hepsini seç, girdi-işlem-çıktı doldur ve akış şeması.
   Hepsi fareyle, dokunmayla ve klavyeyle oynanır; çıktılar (robot kartı, poster) yalnız bu cihaza indirilir. */
import type { AkisOku, AkisVerisi, CokluSecVerisi, DoldurKutusu, DoldurVerisi, KurVerisi } from "@sra/mufredat/etkinlik";
import { el } from "../arayuz/el";
import { karistir, sallaKisa, surukle, type Kurucu } from "./yardimci";

const SVG = "http://www.w3.org/2000/svg";
const kacis = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** SVG metnini PNG olarak indirir (tuval yoksa SVG olarak); hiçbir şey sunucuya gönderilmez */
export function gorselIndir(svg: string, dosya: string, gen: number, yuk: number) {
  const indir = (url: string, ad: string) => {
    const a = el("a", "", { href: url, download: ad });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const tuval = document.createElement("canvas");
  const ctx = typeof tuval.getContext === "function" ? tuval.getContext("2d") : null;
  if (!ctx) { indir(svgUrl, `${dosya}.svg`); return; }
  tuval.width = gen; tuval.height = yuk;
  const resim = new Image();
  resim.onload = () => {
    ctx.fillStyle = "#FAF7F2"; ctx.fillRect(0, 0, gen, yuk); ctx.drawImage(resim, 0, 0, gen, yuk);
    URL.revokeObjectURL(svgUrl);
    tuval.toBlob((b) => b && indir(URL.createObjectURL(b), `${dosya}.png`), "image/png");
  };
  resim.onerror = () => indir(svgUrl, `${dosya}.svg`);
  resim.src = svgUrl;
}

/* ---------- kendi robotunu kur: doğrusu yok; her kategoriden biri seçilip ad yazılınca biter ---------- */
export const kur: Kurucu<KurVerisi> = (alan, v, olay) => {
  const secim = new Map<string, string>();
  const kok = el("div", "etk-kur", {});
  const kart = el("div", "etk-kur-kart", { "aria-live": "polite" });
  const adKutu = el("input", "etk-kur-ad", { type: "text", maxlength: String(v.adEnUzun), "aria-label": `Robotunun adı (en çok ${v.adEnUzun} harf)`, placeholder: "Robotunun adı", autocomplete: "off" }) as HTMLInputElement;
  const bitir = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", disabled: "" }, "Robotum hazır") as HTMLButtonElement;
  const indir = el("button", "atolye-dugme", { type: "button", hidden: "" }, "Robot kartını indir") as HTMLButtonElement;
  let bitti = false;
  const ad = () => adKutu.value.trim().slice(0, v.adEnUzun);
  const ciz = () => {
    kart.replaceChildren(el("p", "etk-kur-kart-ad", {}, ad() || "Adsız robot"),
      ...v.kategoriler.map((k) => el("p", "", {}, el("b", "", {}, `${k.ad}: `), secim.get(k.kimlik) ?? "…")));
    bitir.disabled = bitti || secim.size < v.kategoriler.length || !ad();
    olay.ilerleme(secim.size + (ad() ? 1 : 0), v.kategoriler.length + 1);
  };
  for (const k of v.kategoriler) {
    const grup = el("div", "etk-kur-grup", { role: "radiogroup", "aria-label": k.ad });
    for (const s of k.secenekler) {
      const b = el("button", "etk-secenek etk-kur-secenek", { type: "button", role: "radio", "aria-checked": "false" }, s);
      b.addEventListener("click", () => {
        if (bitti) return;
        secim.set(k.kimlik, s);
        grup.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        olay.dogru(""); ciz();
      });
      grup.append(b);
    }
    kok.append(el("h3", "etk-kur-baslik", {}, k.ad), grup);
  }
  adKutu.addEventListener("input", ciz);
  bitir.addEventListener("click", () => {
    if (bitir.disabled) return;
    bitti = true; adKutu.disabled = true; indir.hidden = false;
    olay.ilerleme(v.kategoriler.length + 1, v.kategoriler.length + 1);
    olay.bitti();
  });
  indir.addEventListener("click", () => {
    const satir = v.kategoriler.map((k, i) => `<text x="40" y="${170 + i * 56}" font-family="Nunito, sans-serif" font-size="26" fill="#2B2A33"><tspan font-weight="700">${kacis(k.ad)}: </tspan>${kacis(secim.get(k.kimlik) ?? "")}</text>`).join("");
    const yuk = 200 + v.kategoriler.length * 56;
    gorselIndir(`<svg xmlns="${SVG}" width="640" height="${yuk}" viewBox="0 0 640 ${yuk}"><rect x="8" y="8" width="624" height="${yuk - 16}" rx="28" fill="#FFFFFF" stroke="#5563C1" stroke-width="6"/>`
      + `<rect x="8" y="8" width="624" height="96" rx="28" fill="#C3CAF4"/><text x="40" y="72" font-family="'Baloo 2', sans-serif" font-size="40" font-weight="700" fill="#2B2A33">${kacis(ad())}</text>${satir}</svg>`,
    "robot-kartim", 1280, yuk * 2);
  });
  alan.append(kok, el("div", "etk-kur-alt", {}, adKutu, kart, el("div", "atolye-dugmeler", {}, bitir, indir)));
  ciz();
  return () => alan.replaceChildren();
};

/* ---------- doğruların hepsini seç; istenirse sonra önem sırasına diz ve poster indir ---------- */
export const cokluSec: Kurucu<CokluSecVerisi> = (alan, v, olay) => {
  const isaret = new Set<number>();
  const dogru = new Set(v.dogrular);
  const kok = el("div", "etk-coklu", {});
  const liste = el("div", "etk-secenekler etk-coklu-liste", { role: "group", "aria-label": "Seçenekler" });
  const tamam = el("button", "atolye-dugme atolye-dugme--ana", { type: "button" }, "Tamam") as HTMLButtonElement;
  const dugmeler = new Map<number, HTMLButtonElement>();
  karistir(v.secenekler.map((s, n) => ({ s, n })), 17).forEach(({ s, n }) => {
    const b = el("button", "etk-secenek etk-coklu-secenek", { type: "button", "aria-pressed": "false", "data-no": String(n) }, s) as HTMLButtonElement;
    b.addEventListener("click", () => {
      if (b.disabled) return;
      if (isaret.has(n)) isaret.delete(n); else isaret.add(n);
      b.setAttribute("aria-pressed", String(isaret.has(n)));
      b.classList.remove("etk-secenek--yanlis");
    });
    dugmeler.set(n, b); liste.append(b);
  });
  const sirala = () => {
    const sira = v.dogrular.slice();
    const kutu = el("ol", "etk-sirala", { "aria-label": "Önem sırası" });
    const ciz = () => {
      kutu.replaceChildren(...sira.map((n, i) => {
        const yukari = el("button", "etk-sirala-ok", { type: "button", "aria-label": `${v.secenekler[n]}: yukarı taşı`, ...(i === 0 ? { disabled: "" } : {}) }, "▲");
        const asagi = el("button", "etk-sirala-ok", { type: "button", "aria-label": `${v.secenekler[n]}: aşağı taşı`, ...(i === sira.length - 1 ? { disabled: "" } : {}) }, "▼");
        yukari.addEventListener("click", () => { [sira[i - 1], sira[i]] = [sira[i], sira[i - 1]]; ciz(); (kutu.children[i - 1]?.querySelector("button") as HTMLElement | null)?.focus(); });
        asagi.addEventListener("click", () => { [sira[i + 1], sira[i]] = [sira[i], sira[i + 1]]; ciz(); (kutu.children[i + 1]?.querySelectorAll("button")[1] as HTMLElement | null)?.focus(); });
        return el("li", "etk-sirala-satir", { "data-no": String(n) }, el("span", "etk-sirala-sayi", { "aria-hidden": "true" }, String(i + 1)), el("span", "", {}, v.secenekler[n]), yukari, asagi);
      }));
    };
    ciz();
    const bitir = el("button", "atolye-dugme atolye-dugme--ana", { type: "button" }, "Sıram hazır");
    const poster = el("button", "atolye-dugme", { type: "button", hidden: "" }, "Posteri indir") as HTMLButtonElement;
    bitir.addEventListener("click", () => {
      bitir.remove(); kutu.querySelectorAll("button").forEach((b) => { (b as HTMLButtonElement).disabled = true; });
      if (v.cikti === "poster") poster.hidden = false;
      olay.bitti();
    });
    poster.addEventListener("click", () => posterIndir(sira.map((n) => v.secenekler[n])));
    kok.append(el("h3", "etk-coklu-baslik", { tabindex: "-1" }, "Şimdi bunları önem sırasına diz."), kutu, el("div", "atolye-dugmeler", {}, bitir, poster));
    (kok.querySelector(".etk-coklu-baslik") as HTMLElement).focus();
  };
  tamam.addEventListener("click", () => {
    const yanlis = [...isaret].filter((n) => !dogru.has(n));
    const eksik = v.dogrular.filter((n) => !isaret.has(n));
    if (yanlis.length || eksik.length) {
      for (const n of yanlis) dugmeler.get(n)!.classList.add("etk-secenek--yanlis");
      /* her yanlış işaret ve her eksik doğru bir hata */
      for (let k = 0; k < yanlis.length + eksik.length; k++) olay.hata(
        [yanlis.length ? `${yanlis.length} seçim doğru değil, işaretli olanlara bak.` : "", eksik.length ? `${eksik.length} doğru daha var.` : ""].filter(Boolean).join(" "));
      sallaKisa(liste);
      return;
    }
    dugmeler.forEach((b) => { b.disabled = true; });
    tamam.remove();
    olay.ilerleme(1, 1); olay.dogru("Hepsini buldun!");
    if (v.siralaSonra) sirala();
    else {
      if (v.cikti === "poster") {
        const p = el("button", "atolye-dugme", { type: "button" }, "Posteri indir");
        p.addEventListener("click", () => posterIndir(v.dogrular.map((n) => v.secenekler[n])));
        kok.append(el("div", "atolye-dugmeler", {}, p));
      }
      olay.bitti();
    }
  });
  kok.append(liste, el("div", "atolye-dugmeler", {}, tamam));
  alan.append(kok);
  olay.ilerleme(0, 1);
  return () => alan.replaceChildren();
};

/** A4 "Atölye kurallarımız" posteri (Pamuk paleti) */
function posterIndir(kurallar: string[]) {
  const satirlar = kurallar.map((k, i) => {
    const y = 360 + i * 200;
    return `<circle cx="150" cy="${y}" r="56" fill="${["#C3CAF4", "#A9DCC6", "#F5D581", "#F2A08F"][i % 4]}"/><text x="150" y="${y + 22}" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-size="64" font-weight="700" fill="#2B2A33">${i + 1}</text>`
      + `<foreignObject x="240" y="${y - 70}" width="900" height="150"><div xmlns="http://www.w3.org/1999/xhtml" style="font:600 46px Nunito, sans-serif;color:#2B2A33;display:flex;align-items:center;height:140px">${kacis(k)}</div></foreignObject>`;
  }).join("");
  gorselIndir(`<svg xmlns="${SVG}" width="1240" height="1754" viewBox="0 0 1240 1754"><rect width="1240" height="1754" fill="#FAF7F2"/>`
    + `<rect x="60" y="60" width="1120" height="200" rx="40" fill="#5563C1"/><text x="620" y="190" text-anchor="middle" font-family="'Baloo 2', sans-serif" font-size="88" font-weight="700" fill="#FFFFFF">Atölye kurallarımız</text>`
    + `${satirlar}</svg>`, "atolye-kurallarimiz", 1240, 1754);
}

/* ---------- girdi → işlem → çıktı: boş kutular seçeneklerden doldurulur ---------- */
const KUTU_ADI: Record<DoldurKutusu, string> = { girdi: "Girdi", islem: "İşlem", cikti: "Çıktı" };
export const doldur: Kurucu<DoldurVerisi> = (alan, v, olay) => {
  const bosluklar = v.satirlar.flatMap((s, si) => (["girdi", "islem", "cikti"] as DoldurKutusu[]).filter((k) => s[k] === null).map((k) => ({ si, k })));
  const toplam = bosluklar.length;
  let biten = 0;
  const tablo = el("div", "etk-doldur", { role: "list" });
  const secenekKutusu = el("div", "etk-secenekler etk-doldur-secenek", { role: "group", "aria-label": "Seçenekler", hidden: "" });
  let acik: { si: number; k: DoldurKutusu; kutu: HTMLButtonElement } | null = null;
  const secenekleri = (si: number, k: DoldurKutusu) => {
    const s = v.satirlar[si];
    return Array.isArray(s.secenekler) ? s.secenekler : s.secenekler[k] ?? [];
  };
  const dogrusu = (si: number, k: DoldurKutusu) => { const d = v.satirlar[si].dogru; return typeof d === "string" ? d : d[k]; };
  const ac = (si: number, k: DoldurKutusu, kutu: HTMLButtonElement) => {
    acik = { si, k, kutu };
    tablo.querySelectorAll(".etk-doldur-kutu--acik").forEach((x) => x.classList.remove("etk-doldur-kutu--acik"));
    kutu.classList.add("etk-doldur-kutu--acik");
    secenekKutusu.hidden = false;
    secenekKutusu.replaceChildren(el("p", "etk-doldur-soru", {}, `${v.satirlar[si].ad}: ${KUTU_ADI[k]} kutusuna ne gelir?`),
      ...karistir(secenekleri(si, k), 3 + si).map((x) => {
        const b = el("button", "etk-secenek", { type: "button" }, x);
        b.addEventListener("click", () => sec(x, b as HTMLButtonElement));
        return b;
      }));
    (secenekKutusu.querySelector("button") as HTMLElement | null)?.focus();
  };
  const sec = (x: string, b: HTMLButtonElement) => {
    if (!acik) return;
    if (x !== dogrusu(acik.si, acik.k)) { b.disabled = true; sallaKisa(acik.kutu); olay.hata("Bu kutuya uymuyor. Satırın öteki kutularına bak."); return; }
    acik.kutu.textContent = x; acik.kutu.disabled = true; acik.kutu.classList.remove("etk-doldur-kutu--acik"); acik.kutu.classList.add("etk-doldur-kutu--dolu");
    acik.kutu.setAttribute("aria-label", `${KUTU_ADI[acik.k]}: ${x}`);
    acik = null; secenekKutusu.hidden = true; secenekKutusu.replaceChildren();
    biten++; olay.ilerleme(biten, toplam); olay.dogru("Doğru!");
    if (biten === toplam) olay.bitti();
    else (tablo.querySelector(".etk-doldur-kutu--bos:not([disabled])") as HTMLElement | null)?.focus();
  };
  v.satirlar.forEach((s, si) => {
    const satir = el("div", "etk-doldur-satir", { role: "listitem" }, el("p", "etk-doldur-ad", {}, s.ad));
    (["girdi", "islem", "cikti"] as DoldurKutusu[]).forEach((k, n) => {
      if (n) satir.append(el("span", "etk-doldur-ok", { "aria-hidden": "true" }, "→"));
      const deger = s[k];
      const kutu = deger === null
        ? el("button", "etk-doldur-kutu etk-doldur-kutu--bos", { type: "button", "aria-label": `${KUTU_ADI[k]}: boş, doldurmak için seç` }, "?") as HTMLButtonElement
        : el("div", "etk-doldur-kutu", {}, deger);
      if (deger === null) kutu.addEventListener("click", () => ac(si, k, kutu as HTMLButtonElement));
      satir.append(el("div", `etk-doldur-hucre etk-doldur-hucre--${k}`, {}, el("span", "etk-doldur-etiket", {}, KUTU_ADI[k]), kutu));
    });
    tablo.append(satir);
  });
  alan.append(tablo, secenekKutusu);
  olay.ilerleme(0, toplam);
  return () => alan.replaceChildren();
};

/* ---------- akış şeması ---------- */
const AKIS = { sutun: 230, satir: 104, gen: 184, yuk: 60, kenar: 24 };
interface Konum { x: number; y: number }
/** düğümleri yukarıdan aşağı yerleştirir: ana yol solda, "hayır" dalı sağ sütunda; geri dönen oklar sonra çizilir */
export function akisYerlesimi(v: Pick<AkisVerisi, "dugumler" | "oklar">): Map<string, { satir: number; sutun: number }> {
  const yer = new Map<string, { satir: number; sutun: number }>();
  const ilk = v.dugumler[0]?.kimlik;
  if (!ilk) return yer;
  yer.set(ilk, { satir: 0, sutun: 0 });
  const kuyruk = [ilk];
  while (kuyruk.length) {
    const a = kuyruk.shift()!;
    const ya = yer.get(a)!;
    const cik = v.oklar.filter((o) => o[0] === a && !yer.has(o[1]));
    /* "evet" ya da etiketsiz ok aşağı, "hayır" yana */
    cik.sort((p, q) => (p[2] === "hayır" ? 1 : 0) - (q[2] === "hayır" ? 1 : 0));
    cik.forEach((o, i) => {
      if (yer.has(o[1])) return;
      yer.set(o[1], { satir: ya.satir + 1, sutun: ya.sutun + (i > 0 ? 1 : 0) });
      kuyruk.push(o[1]);
    });
  }
  let son = Math.max(...[...yer.values()].map((y) => y.satir));
  for (const d of v.dugumler) if (!yer.has(d.kimlik)) yer.set(d.kimlik, { satir: ++son, sutun: 0 });
  /* bir dalın devamı ana sütundaki düğümle aynı satıra düşerse ana yol aşağı kayar */
  const dolu = new Set<string>();
  for (const d of v.dugumler) {
    const y = yer.get(d.kimlik)!;
    while (dolu.has(`${y.satir},${y.sutun}`)) y.satir++;
    dolu.add(`${y.satir},${y.sutun}`);
  }
  return yer;
}

export const akis: Kurucu<AkisVerisi> = (alan, v, olay) => {
  const yer = akisYerlesimi(v);
  const satirlar = Math.max(...[...yer.values()].map((y) => y.satir)) + 1;
  const sutunlar = Math.max(...[...yer.values()].map((y) => y.sutun)) + 1;
  const W = AKIS.kenar * 2 + AKIS.gen + (sutunlar - 1) * AKIS.sutun + 60, H = AKIS.kenar * 2 + AKIS.yuk + (satirlar - 1) * AKIS.satir;
  const merkez = (k: string): Konum => { const y = yer.get(k)!; return { x: AKIS.kenar + AKIS.gen / 2 + y.sutun * AKIS.sutun, y: AKIS.kenar + AKIS.yuk / 2 + y.satir * AKIS.satir }; };
  const tur = new Map(v.dugumler.map((d) => [d.kimlik, d.tur]));
  const yazi = new Map(v.dugumler.map((d) => [d.kimlik, d.yazi]));
  let oklar: AkisOku[] = v.oklar.map((o) => [...o] as AkisOku);

  const kok = el("div", `etk-akis etk-akis--${v.kip}`, {});
  const tuval = el("div", "etk-akis-tuval", { style: `width:${W}px;height:${H}px` });
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "etk-akis-oklar"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", String(W)); svg.setAttribute("height", String(H));
  svg.setAttribute("aria-hidden", "true");
  tuval.append(svg);
  const dugumEl = new Map<string, HTMLButtonElement>();
  for (const d of v.dugumler) {
    const m = merkez(d.kimlik);
    const b = el("button", `etk-akis-dugum etk-akis-dugum--${d.tur}${d.yazi === null ? " etk-akis-dugum--bos" : ""}`, {
      type: "button", "data-dugum": d.kimlik, style: `left:${m.x - AKIS.gen / 2}px;top:${m.y - AKIS.yuk / 2}px;width:${AKIS.gen}px;height:${AKIS.yuk}px`
    }, el("span", "etk-akis-yazi", {}, d.yazi ?? "")) as HTMLButtonElement;
    etiketle(b, d.kimlik);
    dugumEl.set(d.kimlik, b);
    tuval.append(b);
  }
  function etiketle(b: HTMLElement, k: string) {
    const ad = { uc: "Başla-bitir", is: "İş", karar: "Soru" }[tur.get(k)!];
    b.setAttribute("aria-label", `${ad}: ${yazi.get(k) ?? "boş"}`);
  }
  const okYolu = (o: AkisOku): { d: string; etiket: Konum } => {
    const a = merkez(o[0]), b = merkez(o[1]);
    const ya = yer.get(o[0])!, yb = yer.get(o[1])!;
    const altA = a.y + AKIS.yuk / 2, ustB = b.y - AKIS.yuk / 2;
    if (yb.satir > ya.satir && yb.sutun === ya.sutun) return { d: `M${a.x} ${altA} L${b.x} ${ustB}`, etiket: { x: a.x + 12, y: altA + 16 } };
    if (yb.satir > ya.satir) {
      /* yana giden dal: kaynağın sağından çık, hedefin üstüne in */
      const sx = a.x + AKIS.gen / 2;
      return { d: `M${sx} ${a.y} L${b.x} ${a.y} L${b.x} ${ustB}`, etiket: { x: sx + 14, y: a.y - 8 } };
    }
    /* geri dönen ok: kaynağın dış kenarından çıkıp hedefin aynı kenarına girer */
    const sag = ya.sutun > 0 || yb.sutun > 0;
    const kx = sag ? Math.max(a.x, b.x) + AKIS.gen / 2 + 28 : Math.min(a.x, b.x) - AKIS.gen / 2 - 18;
    const ax = sag ? a.x + AKIS.gen / 2 : a.x - AKIS.gen / 2, bx = sag ? b.x + AKIS.gen / 2 : b.x - AKIS.gen / 2;
    return { d: `M${ax} ${a.y} L${kx} ${a.y} L${kx} ${b.y} L${bx} ${b.y}`, etiket: { x: kx + 6, y: (a.y + b.y) / 2 } };
  };
  let seciliOk: number | null = null;
  const okEtiketleri = el("div", "etk-akis-etiketler", {});
  tuval.append(okEtiketleri);
  const okCiz = () => {
    svg.innerHTML = `<defs><marker id="etk-ok-ucu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4A4860"/></marker></defs>`;
    okEtiketleri.replaceChildren();
    oklar.forEach((o, i) => {
      const { d, etiket } = okYolu(o);
      const p = document.createElementNS(SVG, "path");
      p.setAttribute("d", d); p.setAttribute("class", `etk-akis-ok${seciliOk === i ? " etk-akis-ok--secili" : ""}`); p.setAttribute("marker-end", "url(#etk-ok-ucu)");
      svg.append(p);
      if (v.kip === "duzelt") {
        /* düzelt kipinde her ok bir düğme: seç, sonra yeni hedef düğüme dokun; etiketli okta etikete dokununca evet/hayır değişir */
        const metin = o[2] ? o[2] : "ok";
        const b = el("button", `etk-akis-okdugme${seciliOk === i ? " etk-akis-okdugme--secili" : ""}${o[2] ? "" : " etk-akis-okdugme--sade"}`, {
          type: "button", style: `left:${etiket.x}px;top:${etiket.y - 14}px`, "aria-pressed": String(seciliOk === i),
          "aria-label": `${yazi.get(o[0])} → ${yazi.get(o[1])}${o[2] ? ` (${o[2]})` : ""}: ${o[2] ? "etiketi değiştirmek için iki kez, ucunu taşımak için bir kez seç" : "ucunu taşımak için seç"}`
        }, metin);
        b.addEventListener("click", () => {
          if (seciliOk === i && o[2]) { o[2] = o[2] === "evet" ? "hayır" : "evet"; seciliOk = null; olay.dogru("Etiketi değiştirdin."); }
          else { seciliOk = seciliOk === i ? null : i; if (seciliOk !== null) olay.dogru("Şimdi bu okun gideceği kutuya dokun."); }
          okCiz();
        });
        okEtiketleri.append(b);
      } else if (o[2]) okEtiketleri.append(el("span", "etk-akis-oketiket", { style: `left:${etiket.x}px;top:${etiket.y - 12}px` }, o[2]));
    });
  };
  okCiz();
  kok.append(tuval);
  const temiz: (() => void)[] = [];

  if (v.kip === "yerlestir") {
    const bos = v.dugumler.filter((d) => d.yazi === null).map((d) => d.kimlik);
    let biten = 0;
    let secili: HTMLElement | null = null;
    const kartlar = el("div", "etk-kartlar etk-akis-kartlar", { role: "group", "aria-label": "Kartlar" });
    const birak = (kart: HTMLElement, hedef: HTMLElement) => {
      const k = hedef.dataset.dugum!;
      if (!bos.includes(k) || yazi.get(k) !== null) return;
      const metin = kart.dataset.yazi!;
      if (v.dogru?.[k] !== metin) { sallaKisa(kart); olay.hata(tur.get(k) === "karar" ? "Elmasa bir soru gelir, evet ya da hayır diye cevaplanan." : "Bu kutuya değil. Okları izle: önce ne olmalı?"); return; }
      yazi.set(k, metin);
      hedef.classList.remove("etk-akis-dugum--bos", "etk-hedef"); (hedef.querySelector(".etk-akis-yazi") as HTMLElement).textContent = metin; etiketle(hedef, k);
      kart.remove(); secili = null; tuval.classList.remove("etk-akis--bekliyor");
      biten++; olay.ilerleme(biten, bos.length); olay.dogru("Doğru!");
      if (biten === bos.length) olay.bitti();
      else (kartlar.querySelector("button") as HTMLElement | null)?.focus();
    };
    for (const k of bos) {
      const d = dugumEl.get(k)!;
      d.classList.add("etk-hedef");
      d.addEventListener("click", () => { if (secili) birak(secili, d); else olay.dogru("Önce sağdan bir kart seç ya da kartı bu kutuya sürükle."); });
    }
    karistir(v.kartlar ?? [], 9).forEach((x) => {
      const kart = el("button", "etk-kart", { type: "button", "data-yazi": x, "aria-pressed": "false" }, x);
      surukle(kart, ".etk-akis-dugum.etk-hedef", {
        sec: (c) => {
          kartlar.querySelectorAll(".etk-secili").forEach((y) => { y.classList.remove("etk-secili"); y.setAttribute("aria-pressed", "false"); });
          if (secili === c) { secili = null; tuval.classList.remove("etk-akis--bekliyor"); return; }
          secili = c; c.classList.add("etk-secili"); c.setAttribute("aria-pressed", "true"); tuval.classList.add("etk-akis--bekliyor");
          olay.dogru(`“${x}” seçildi. Şimdi boş bir kutuya dokun.`);
        },
        birak: (c, h) => birak(c, h)
      });
      kartlar.append(kart);
    });
    kok.append(kartlar);
    olay.ilerleme(0, bos.length);
  }

  if (v.kip === "duzelt") {
    for (const [k, d] of dugumEl) d.addEventListener("click", () => {
      if (seciliOk === null) return;
      const o = oklar[seciliOk];
      if (o[1] === k) { seciliOk = null; okCiz(); return; }
      if (o[0] === k) { olay.dogru("Ok kendi kutusuna dönemez. Başka bir kutu seç."); return; }
      o[1] = k; seciliOk = null; okCiz(); olay.dogru("Okun ucunu taşıdın.");
    });
    const sina = el("button", "atolye-dugme atolye-dugme--ana", { type: "button" }, "Sına");
    const anahtar = (o: AkisOku) => `${o[0]}>${o[1]}>${o[2] ?? ""}`;
    const hedef = new Set((v.dogruOklar ?? []).map(anahtar));
    sina.addEventListener("click", () => {
      const simdi = new Set(oklar.map(anahtar));
      const ayni = simdi.size === hedef.size && [...hedef].every((x) => simdi.has(x));
      if (!ayni) { sallaKisa(tuval); olay.hata("Robi şemayı izledi ama bir yerde takıldı. Elmastan çıkan oklara yeniden bak."); return; }
      sina.remove(); seciliOk = null; okCiz();
      okEtiketleri.querySelectorAll("button").forEach((b) => { (b as HTMLButtonElement).disabled = true; });
      olay.ilerleme(1, 1); olay.dogru("Şema artık doğru çalışıyor!"); olay.bitti();
    });
    kok.append(el("div", "atolye-dugmeler", {}, sina));
    olay.ilerleme(0, 1);
  }

  if (v.kip === "calistir") {
    const senaryolar = v.senaryolar ?? [];
    let si = 0, adim = 0, cevap = 0;
    const ust = el("p", "etk-akis-senaryo", { "aria-live": "polite" });
    const durum = el("p", "etk-akis-durum", { "aria-live": "polite" });
    const robi = el("span", "etk-akis-robi", { "aria-hidden": "true" });
    tuval.append(robi);
    const yerlestir = () => {
      const s = senaryolar[si];
      const k = s.yol[adim];
      const m = merkez(k);
      robi.style.left = `${m.x - AKIS.gen / 2 - 18}px`; robi.style.top = `${m.y - 18}px`;
      dugumEl.forEach((d, kk) => d.classList.toggle("etk-akis-dugum--burada", kk === k));
      ust.textContent = `Senaryo ${si + 1}/${senaryolar.length}: ${s.ad}`;
      durum.textContent = tur.get(k) === "karar" ? `${yazi.get(k)} Şimdi: ${s.cevaplar[cevap]}. Sıradaki kutuya dokun.` : "Sıradaki kutuya dokun.";
    };
    for (const [k, d] of dugumEl) d.addEventListener("click", () => {
      if (si >= senaryolar.length) return;
      const s = senaryolar[si];
      const simdiki = s.yol[adim];
      if (k !== s.yol[adim + 1]) {
        if (k === simdiki) return;
        sallaKisa(d);
        olay.hata(tur.get(simdiki) === "karar" ? `Cevap “${s.cevaplar[cevap]}”. O okun gittiği kutuyu seç.` : "Oku izle: Robi buradan nereye gider?");
        return;
      }
      if (tur.get(simdiki) === "karar") cevap++;
      adim++;
      if (adim === s.yol.length - 1) {
        si++; adim = 0; cevap = 0;
        olay.ilerleme(si, senaryolar.length);
        if (si === senaryolar.length) {
          const m = merkez(k); robi.style.left = `${m.x - AKIS.gen / 2 - 18}px`; robi.style.top = `${m.y - 18}px`;
          durum.textContent = "Şemayı bütün senaryolarda sonuna kadar çalıştırdın!"; olay.dogru(""); olay.bitti(); return;
        }
        olay.dogru("Bu senaryo bitti. Şimdi öteki gün.");
      } else olay.dogru("");
      yerlestir();
    });
    kok.prepend(ust, durum);
    if (senaryolar.length) yerlestir();
    olay.ilerleme(0, senaryolar.length);
  }

  alan.append(kok);
  return () => { temiz.forEach((f) => f()); alan.replaceChildren(); };
};
