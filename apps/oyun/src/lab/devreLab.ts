/* Fener laboratuvarı: çadırdaki çalışma masası. Arduino Uno, breadboard, LED ve dirençlerle devre kurulur, kod yazılıp karta yüklenir. */
import {
  ACIKLIK, BASLANGIC_KODU, PINLER, SATIRLAR, SENSOR_KODU, SUTUN, aglar, bacaklar, delikAg, delikAnahtar, devreDegerlendir, koduOku,
  sensorDegerlendir, sensorKoduOku,
  type Delik, type Devre, type Kablo, type Parca, type ParcaAd, type Pin, type Satir, type Uc
} from "./devre";

const NS = "http://www.w3.org/2000/svg";
function s<K extends keyof SVGElementTagNameMap>(etiket: K, oz: Record<string, string | number> = {}, ...cocuk: (Node | string)[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, etiket);
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, String(v));
  for (const c of cocuk) e.append(c);
  return e;
}
function h<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", oz: Record<string, string> = {}, ...cocuk: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket); if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
  for (const c of cocuk) e.append(c);
  return e;
}

/* ---------- yerleşim (SVG birimleri) ---------- */
const ARALIK = 22;
const deX = (sutun: number) => 525 + (sutun - 1) * ARALIK;
const SATIR_Y: Record<Satir, number> = { "+": 195, "-": 215, a: 255, b: 277, c: 299, d: 321, e: 343, f: 393, g: 415, h: 437, i: 459, j: 481 };
const delikXY = (d: Delik) => ({ x: deX(d.sutun), y: SATIR_Y[d.satir] });
type Nokta = { x: number; y: number };
/** Arduino başlık pinleri: üstte dijital, altta güç */
const UST_PINLER = ["SCL", "SDA", "AREF", "GND", "13", "12", "~11", "~10", "~9", "8", "7", "~6", "~5", "4", "~3", "2", "TX→1", "RX←0"];
const ALT_PINLER = ["IOREF", "RESET", "3.3V", "5V", "GND", "GND", "Vin", "", "A0", "A1", "A2", "A3", "A4", "A5"];
function pinKonumlari(): { pin: Pin; p: Nokta }[] {
  const l: { pin: Pin; p: Nokta }[] = [];
  UST_PINLER.forEach((ad, i) => { const p = { x: 148 + i * 16 + (i >= 10 ? 14 : 0), y: 178 }; const t = ad.replace("~", ""); if ((PINLER as readonly string[]).includes(t)) l.push({ pin: t as Pin, p }); });
  ALT_PINLER.forEach((ad, i) => { const p = { x: 186 + i * 16 + (i >= 8 ? 6 : 0), y: 452 }; if (ad === "5V" || ad === "GND") l.push({ pin: ad as Pin, p }); });
  return l;
}
const PIN_KONUM = pinKonumlari();
export type LabGorevi = "fener" | "sicaklik";
const TEPSILER: Record<LabGorevi, Partial<Record<ParcaAd, Nokta>>> = {
  fener: { led: { x: 640, y: 652 }, r220: { x: 728, y: 640 }, r10k: { x: 860, y: 640 } },
  sicaklik: { dht11: { x: 610, y: 668 }, led: { x: 750, y: 652 }, r220: { x: 870, y: 640 } }
};
const PARCA_ADI: Record<ParcaAd, string> = { led: "Kırmızı LED", r220: "220 Ω direnç", r10k: "10 kΩ direnç", dht11: "DHT11 sensör" };
/** sıcaklık görevinde ölçülen ortamlar */
const ORTAM = { disari: { sicaklik: -12, nem: 74 }, iceri: { sicaklik: 18, nem: 41 } };

type KabloCizim = { kablo: Kablo; pa: Nokta; pb: Nokta; renk: string };
type Isik = "kapali" | "surekli" | "yanip-soner" | "sonuk" | "cok-sonuk" | "yandi";

export function devreLab(kap: HTMLElement, bitti: () => void, vazgec: () => void, gorev: LabGorevi = "fener") {
  const sicaklikGorevi = gorev === "sicaklik";
  const TEPSI = TEPSILER[gorev];
  const PARCALAR = Object.keys(TEPSI) as ParcaAd[];
  const yerlesik = new Map<ParcaAd, Parca>();
  const kablolar: KabloCizim[] = [];
  let isik: Isik = "kapali", yanipSure = 1000, basarili = false, pin13 = false;
  const devre = (): Devre => ({ parcalar: [...yerlesik.values()], kablolar: kablolar.map((k) => k.kablo) });

  /* ---------- iskelet ---------- */
  const svg = s("svg", { viewBox: "0 0 1000 720", class: "lab-svg", role: "img", "aria-label": "Çalışma masası: Arduino Uno, breadboard ve malzeme tepsisi" });
  const katman = { masa: s("g"), parca: s("g"), kablo: s("g"), isik: s("g", { "pointer-events": "none" }), gosterge: s("g", { "pointer-events": "none" }) };
  svg.append(tanimlar(), katman.masa, katman.isik, katman.parca, katman.kablo, katman.gosterge);
  masaCiz(katman.masa, TEPSI, sicaklikGorevi);
  const karttakiL = katman.masa.querySelector<SVGCircleElement>(".uno-l")!;
  const txrx = [...katman.masa.querySelectorAll<SVGCircleElement>(".uno-tx")];

  const adimlar = sicaklikGorevi ? [
    { ad: "DHT11'i breadboard'a tak", ipucu: "Tepsideki mavi DHT11 sensörünü breadboard'a bırak. Üç bacağı soldan sağa DATA, VCC ve GND'dir." },
    { ad: "Sensörü bağla: DATA → D2, VCC → 5V, GND → GND", ipucu: "VCC bacağının sütunundan 5V'a, GND bacağının sütunundan GND'ye kablo çek. DATA bacağı sayıları gönderir: onu D2'ye bağla." },
    { ad: "Uyarı LED'ini 220 Ω ile D13'e bağla", ipucu: "Fenerdeki gibi: D13 → LED'in uzun bacağı, kısa bacak → 220 Ω direnç → GND. GND pinleri azsa − rayını kullan: bir kez GND'ye bağla, sonra raydan dağıt." },
    { ad: "Kodu tamamla", ipucu: "Birinci boşluk DATA'nın takılı olduğu pin. İkinci boşluk karşılaştırma işareti: sıcaklık 0'dan KÜÇÜKSE LED yansın." },
    { ad: "Yükle: seri ekranda dışarıyı ölç", ipucu: "Karta yükle. Pencere açıkken sensör dışarıyı ölçer; seri ekranda sıcaklık her saniye yazılır. Don varsa LED yanmalı." },
    { ad: "Pencereyi kapat: içeride LED sönmeli", ipucu: "Seri ekranın yanındaki pencere düğmesiyle pencereyi kapat. İçerisi sıcak; koşulun doğruysa LED söner." }
  ] : [
    { ad: "LED'i breadboard'a tak", ipucu: "Tepsideki kırmızı LED'i sürükleyip breadboard'un ortasındaki deliklere bırak. LED'in uzun bacağı artı (+), kısa bacağı eksi (−) uçtur." },
    { ad: "220 Ω direnci LED'le seri bağla", ipucu: "Direncin bir bacağı LED'in kısa bacağıyla aynı sütunda olsun. Aynı sütundaki beş delik (a–e) içeriden birbirine bağlıdır." },
    { ad: "Pinden ve GND'den kablo çek", ipucu: "Arduino'nun 13 numaralı pininden LED'in uzun bacağının sütununa, direncin boştaki ucundan da GND'ye kablo çek. Kablo için bir pinden sürükleyip bir deliğe bırak." },
    { ad: "Kodu yaz", ipucu: "Kodda __ yazan iki yeri kablonun takılı olduğu pin numarasıyla doldur. pinMode pini çıkış yapar, digitalWrite HIGH ise LED'e akım gönderir." },
    { ad: "Karta yükle ve dene", ipucu: "Yükle düğmesine bas. Kod karta gider, devre doğruysa LED yanar." }
  ];
  const adimListe = h("ol", "lab-adimlar");
  const adimEl = adimlar.map((a, i) => { const li = h("li", "", {}, h("span", "lab-adim-no", {}, String(i + 1)), h("span", "", {}, a.ad)); adimListe.append(li); return li; });
  const ipucuKutu = h("p", "lab-ipucu", { "aria-live": "polite" });
  const ipucuDugme = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "İpucu");

  const kod = h("textarea", "lab-kod", { spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Arduino kodu", rows: "11" });
  kod.value = (sicaklikGorevi ? SENSOR_KODU : BASLANGIC_KODU).trimEnd();
  /* sıcaklık görevi: seri ekran ve pencere */
  const seri = h("div", "lab-seri", { role: "log", "aria-live": "off", "aria-label": "Seri ekran" });
  const pencereD = h("button", "lab-dugme lab-dugme--pencere", { type: "button", "aria-pressed": "true" });
  let pencereAcik = true;
  const pencereCiz = () => { pencereD.replaceChildren(h("span", "lab-pencere-simge" + (pencereAcik ? " acik" : ""), { "aria-hidden": "true" }), pencereAcik ? "Pencere açık: dışarısı ölçülüyor" : "Pencere kapalı: içerisi ölçülüyor"); pencereD.setAttribute("aria-pressed", String(pencereAcik)); };
  pencereCiz();
  pencereD.addEventListener("click", () => { pencereAcik = !pencereAcik; pencereCiz(); });
  const seriKart = h("section", "lab-kart lab-kart--seri", {}, h("div", "lab-kod-ust", {}, h("span", "lab-dosya", {}, "Seri ekran"), h("span", "lab-kart-ad", {}, "9600 baud")), seri, h("div", "lab-satir", {}, pencereD));
  const satirNo = h("div", "lab-satirlar", { "aria-hidden": "true" });
  const editor = h("div", "lab-editor", {}, satirNo, kod);
  const yukle = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "▶ Karta yükle");
  const konsol = h("div", "lab-konsol", { role: "log", "aria-live": "polite" });
  const sonuc = h("div", "lab-sonuc", { hidden: "" });
  const kalk = h("button", "lab-dugme lab-dugme--kapat", { type: "button" }, "Masadan kalk");

  const panel = h("aside", "lab-panel", {},
    h("section", "lab-kart", {}, h("div", "lab-etiket", {}, "GÖREV"), h("p", "lab-gorev", {}, sicaklikGorevi ? "Dışarısı ne kadar soğuk? DHT11 sensörüyle ölç; hava donluysa uyarı LED'i yansın. Ne giyeceğine ölçerek karar ver." : "Ormandan geçmek için ışık lazım. LED'li bir fener devresi kur ve kodunu yaz."), adimListe, h("div", "lab-satir", {}, ipucuDugme), ipucuKutu),
    h("section", "lab-kart lab-kart--kod", {}, h("div", "lab-kod-ust", {}, h("span", "lab-dosya", {}, sicaklikGorevi ? "don_uyarisi.ino" : "fener.ino"), h("span", "lab-kart-ad", {}, "Arduino Uno")), editor, h("div", "lab-satir", {}, yukle), konsol),
    ...(sicaklikGorevi ? [seriKart] : []),
    sonuc);
  const kok = h("div", "lab", { role: "dialog", "aria-label": sicaklikGorevi ? "Sıcaklık laboratuvarı" : "Fener laboratuvarı" },
    h("header", "lab-ust", {}, h("span", "lab-etiket lab-etiket--sari", {}, "LAB"), h("h2", "", {}, sicaklikGorevi ? "Don uyarısı" : "Fener devresi"), h("span", "lab-bilgi", {}, "Parçaları sürükle · LED'e tıkla: çevir · Kabloya tıkla: sök"), kalk),
    h("div", "lab-masa", {}, h("p", "lab-kaydir", {}, "Masayı yana kaydırabilirsin. Kablo için önce pine, sonra deliğe dokun."), svg), panel);
  kok.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") { kapat(); vazgec(); } });
  kap.replaceChildren(kok);

  /* ---------- kod editörü ---------- */
  const satirlariGuncelle = (hata = 0) => {
    const n = kod.value.split("\n").length;
    satirNo.replaceChildren(...Array.from({ length: n }, (_, i) => h("span", i + 1 === hata ? "hatali" : "", {}, String(i + 1))));
  };
  kod.addEventListener("input", () => { satirlariGuncelle(); adimlariGuncelle(); });
  kod.addEventListener("scroll", () => { satirNo.scrollTop = kod.scrollTop; });
  kod.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); const a = kod.selectionStart; kod.setRangeText("  ", a, kod.selectionEnd, "end"); satirlariGuncelle(); }
  });
  satirlariGuncelle();

  /* ---------- çizim ---------- */
  function parcaCiz(ad: ParcaAd, yon: 1 | -1): SVGGElement {
    const g = s("g", { class: `parca parca--${ad}`, tabindex: "0", role: "button", "aria-label": PARCA_ADI[ad] });
    if (ad === "dht11") {
      g.append(
        ...[0, 1, 2].map((i) => s("path", { d: `M${i * ARALIK} 0 V-18`, class: "bacak" })),
        s("rect", { x: -9, y: -28, width: 62, height: 13, rx: 1.5, fill: "#16523a" }),
        s("rect", { x: -6, y: -94, width: 56, height: 68, rx: 4, class: "dht-govde" }),
        ...Array.from({ length: 20 }, (_, i) => s("rect", { x: -1 + (i % 4) * 12.5, y: -88 + Math.floor(i / 4) * 9.5, width: 8, height: 5.5, rx: 1, class: "dht-delik" })),
        s("text", { x: 22, y: -32, class: "dht-yazi", "text-anchor": "middle" }, "DHT11"),
        ...["DATA", "VCC", "GND"].map((a, i) => s("text", { x: i * ARALIK, y: -18.5, class: "dht-bacak-yazi", "text-anchor": "middle" }, a)),
        s("rect", { x: -12, y: -98, width: 68, height: 102, class: "tutamak" })
      );
    } else if (ad === "led") {
      const anotX = yon === 1 ? 0 : ARALIK, katotX = yon === 1 ? ARALIK : 0;
      g.append(
        s("path", { d: `M${anotX} 0 V-12 l${yon * 3} -5 l${-yon * 3} -5 V-30`, class: "bacak" }),
        s("path", { d: `M${katotX} 0 V-30`, class: "bacak" }),
        s("path", { d: "M-1 -31 h24 v-4 h-24 z", class: "led-taban" }),
        s("path", { d: `M1 -35 V-46 A10 10 0 0 1 21 -46 V-35 Z`, class: "led-kubbe" }),
        s("path", { d: "M5 -45 A6 6 0 0 1 10 -51", class: "led-parlak" }),
        s("text", { x: anotX + (yon === 1 ? -9 : 9), y: -4, class: "led-arti", "text-anchor": "middle" }, "+")
      );
      g.append(s("rect", { x: -10, y: -64, width: 42, height: 70, class: "tutamak" }));
    } else {
      const bantlar = ad === "r220" ? ["#d52b1e", "#d52b1e", "#7a4a1e", "#c9a44a"] : ["#7a4a1e", "#1b1b1b", "#f07d1a", "#c9a44a"];
      const w = ACIKLIK[ad] * ARALIK;
      g.append(
        s("path", { d: `M0 0 V-9 H${w / 2 - 22} M${w / 2 + 22} -9 H${w} V0`, class: "bacak" }),
        s("rect", { x: w / 2 - 24, y: -17, width: 48, height: 16, rx: 7, class: "direnc-govde" }),
        ...bantlar.map((r, i) => s("rect", { x: w / 2 - 15 + i * 7 + (i === 3 ? 9 : 0), y: -17, width: 4, height: 16, fill: r })),
        s("rect", { x: w / 2 - 22, y: -15, width: 44, height: 4, rx: 2, class: "direnc-parlak" }),
        s("rect", { x: -8, y: -28, width: w + 16, height: 34, class: "tutamak" })
      );
    }
    return g;
  }
  function ciz() {
    katman.parca.replaceChildren(); katman.kablo.replaceChildren(); katman.isik.replaceChildren();
    for (const ad of PARCALAR) {
      const p = yerlesik.get(ad);
      const g = parcaCiz(ad, p?.yon ?? 1);
      const yer = p ? delikXY(p.sol) : { x: TEPSI[ad]!.x - (ACIKLIK[ad] * ARALIK) / 2, y: TEPSI[ad]!.y };
      g.setAttribute("transform", `translate(${yer.x} ${yer.y})`);
      g.dataset.ad = ad;
      if (ad === "led" && p) {
        g.classList.add(`isik-${isik}`);
        g.style.setProperty("--yanip", `${yanipSure}ms`);
        if (isik !== "kapali" && isik !== "yandi") {
          const parilti = s("circle", { cx: yer.x + 11, cy: yer.y - 42, r: isik === "surekli" || isik === "yanip-soner" ? 120 : 34, fill: "url(#parilti)", class: `parilti isik-${isik}` });
          parilti.style.setProperty("--yanip", `${yanipSure}ms`);
          katman.isik.append(parilti);
        }
      }
      katman.parca.append(g);
    }
    for (const k of kablolar) {
      const orta = { x: (k.pa.x + k.pb.x) / 2, y: Math.min(k.pa.y, k.pb.y) - 30 - Math.abs(k.pa.x - k.pb.x) * 0.12 };
      const d = `M${k.pa.x} ${k.pa.y} Q${orta.x} ${orta.y} ${k.pb.x} ${k.pb.y}`;
      const g = s("g", { class: "kablo", tabindex: "0", role: "button", "aria-label": `Kablo: ${ucAd(k.kablo.a)} – ${ucAd(k.kablo.b)}. Sökmek için tıkla.` },
        s("path", { d, class: "kablo-golge" }), s("path", { d, class: "kablo-dis", stroke: k.renk }), s("path", { d, class: "kablo-parlak" }),
        s("circle", { cx: k.pa.x, cy: k.pa.y, r: 4.5, class: "kablo-uc" }), s("circle", { cx: k.pb.x, cy: k.pb.y, r: 4.5, class: "kablo-uc" }));
      g.addEventListener("pointerdown", (e) => { e.stopPropagation(); kablolar.splice(kablolar.indexOf(k), 1); sonDurumuSifirla(); ciz(); });
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "Delete" || e.key === "Backspace") { kablolar.splice(kablolar.indexOf(k), 1); sonDurumuSifirla(); ciz(); } });
      katman.kablo.append(g);
    }
    karttakiL.classList.toggle("yanik", pin13);
    adimlariGuncelle();
  }
  const ucAd = (u: Uc) => (u.tur === "pin" ? (u.pin === "GND" || u.pin === "5V" ? u.pin : `D${u.pin}`) : `${u.delik.satir === "+" || u.delik.satir === "-" ? u.delik.satir + " rayı" : u.delik.satir + u.delik.sutun}`);

  /* ---------- dolu yerler ---------- */
  const doluDelikler = (haric?: ParcaAd) => {
    const d = new Set<string>();
    for (const p of yerlesik.values()) if (p.ad !== haric) for (const b of bacaklar(p)) d.add(delikAnahtar(b));
    for (const k of kablolar) for (const u of [k.kablo.a, k.kablo.b]) if (u.tur === "delik") d.add(delikAnahtar(u.delik));
    return d;
  };
  const dolu = (n: Nokta) => kablolar.some((k) => (k.pa.x === n.x && k.pa.y === n.y) || (k.pb.x === n.x && k.pb.y === n.y));

  /* ---------- en yakın uç ---------- */
  function enYakinUc(p: Nokta, yaricap = 12): { uc: Uc; n: Nokta } | null {
    let en: { uc: Uc; n: Nokta } | null = null, enD = yaricap;
    for (const k of PIN_KONUM) { const d = Math.hypot(k.p.x - p.x, k.p.y - p.y); if (d < enD) { enD = d; en = { uc: { tur: "pin", pin: k.pin }, n: k.p }; } }
    const sutun = Math.round((p.x - 525) / ARALIK) + 1;
    if (sutun >= 1 && sutun <= SUTUN) for (const satir of SATIRLAR) {
      const n = { x: deX(sutun), y: SATIR_Y[satir] }; const d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d < enD) { enD = d; en = { uc: { tur: "delik", delik: { sutun, satir } }, n }; }
    }
    return en;
  }
  function ucBos(u: { uc: Uc; n: Nokta }) {
    if (u.uc.tur === "delik") return !doluDelikler().has(delikAnahtar(u.uc.delik));
    return !dolu(u.n);
  }

  /* ---------- işaretçi ---------- */
  const svgNokta = (e: PointerEvent): Nokta => { const m = svg.getScreenCTM()!.inverse(); const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return { x: p.x, y: p.y }; };
  type Surukleme = { tur: "parca"; ad: ParcaAd; ofs: Nokta; bas: Nokta; g: SVGGElement; onceki?: Parca } | { tur: "kablo"; bas: { uc: Uc; n: Nokta }; cizgi: SVGPathElement; tiklama: boolean };
  let sur: Surukleme | null = null;
  const halka = s("circle", { r: 9, class: "uc-halka", visibility: "hidden" });
  katman.gosterge.append(halka);

  svg.addEventListener("pointerdown", (e) => {
    const p = svgNokta(e);
    if (sur?.tur === "kablo" && sur.tiklama) { kabloBitir(p); return; }
    const parcaG = (e.target as Element).closest<SVGGElement>(".parca");
    if (parcaG) {
      const ad = parcaG.dataset.ad as ParcaAd;
      const yer = yerlesik.get(ad);
      const t = parcaG.transform.baseVal.consolidate()!.matrix;
      sur = { tur: "parca", ad, ofs: { x: p.x - t.e, y: p.y - t.f }, bas: p, g: parcaG, onceki: yer };
      yerlesik.delete(ad);
      parcaG.classList.add("tutuluyor"); katman.parca.append(parcaG);
      svg.setPointerCapture(e.pointerId); e.preventDefault(); return;
    }
    const u = enYakinUc(p);
    if (u && ucBos(u)) {
      const cizgi = s("path", { class: "kablo-taslak" }); katman.gosterge.append(cizgi);
      sur = { tur: "kablo", bas: u, cizgi, tiklama: false };
      svg.setPointerCapture(e.pointerId); e.preventDefault();
    }
  });
  svg.addEventListener("pointermove", (e) => {
    const p = svgNokta(e);
    if (sur?.tur === "parca") { sur.g.setAttribute("transform", `translate(${p.x - sur.ofs.x} ${p.y - sur.ofs.y})`); return; }
    const u = enYakinUc(p);
    halka.setAttribute("visibility", u ? "visible" : "hidden");
    if (u) { halka.setAttribute("cx", String(u.n.x)); halka.setAttribute("cy", String(u.n.y)); halka.classList.toggle("dolu", !ucBos(u)); }
    if (sur?.tur === "kablo") sur.cizgi.setAttribute("d", `M${sur.bas.n.x} ${sur.bas.n.y} L${u?.n.x ?? p.x} ${u?.n.y ?? p.y}`);
  });
  svg.addEventListener("pointerup", (e) => {
    const p = svgNokta(e);
    if (sur?.tur === "parca") {
      const { ad, bas, onceki, ofs } = sur; sur = null;
      if (Math.hypot(p.x - bas.x, p.y - bas.y) < 5 && onceki) {
        /* tıklama: LED'i çevir */
        yerlesik.set(ad, ad === "led" ? { ...onceki, yon: onceki.yon === 1 ? -1 : 1 } : onceki);
      } else parcaBirak(ad, { x: p.x - ofs.x, y: p.y - ofs.y });
      sonDurumuSifirla(); ciz(); return;
    }
    if (sur?.tur === "kablo") {
      const u = enYakinUc(p);
      if (u && u.n.x === sur.bas.n.x && u.n.y === sur.bas.n.y) { sur.tiklama = true; return; } // tıklayarak çizim: ikinci tıklamayı bekle
      kabloBitir(p);
    }
  });
  function kabloBitir(p: Nokta) {
    if (sur?.tur !== "kablo") return;
    const bas = sur.bas; sur.cizgi.remove(); sur = null;
    const u = enYakinUc(p);
    if (!u || (u.n.x === bas.n.x && u.n.y === bas.n.y) || !ucBos(u)) return;
    kabloEkle(bas.uc, u.uc, bas.n, u.n);
  }
  function kabloEkle(a: Uc, b: Uc, pa: Nokta, pb: Nokta) {
    const gnd = [a, b].some((u) => (u.tur === "pin" && u.pin === "GND") || (u.tur === "delik" && u.delik.satir === "-"));
    const arti = [a, b].some((u) => (u.tur === "pin" && u.pin === "5V") || (u.tur === "delik" && u.delik.satir === "+"));
    const renkler = ["#f28c28", "#2f80ed", "#27ae60", "#f2c94c", "#9b51e0"];
    const renk = gnd ? "#1d1d22" : arti ? "#d62d20" : renkler[kablolar.length % renkler.length];
    kablolar.push({ kablo: { a, b }, pa, pb, renk });
    sonDurumuSifirla(); ciz();
  }
  function parcaBirak(ad: ParcaAd, sol: Nokta): boolean {
    const sutun = Math.round((sol.x - 525) / ARALIK) + 1;
    let satir: Satir | null = null, enD = 16;
    for (const r of SATIRLAR) { if (r === "+" || r === "-") continue; const d = Math.abs(SATIR_Y[r] - sol.y); if (d < enD) { enD = d; satir = r; } }
    const tamam = satir !== null && sutun >= 1 && sutun + ACIKLIK[ad] <= SUTUN && Math.abs(deX(sutun) - sol.x) < 14;
    if (!tamam) return false;
    const p: Parca = { ad, sol: { sutun, satir: satir! }, yon: 1 };
    const d = doluDelikler(ad);
    if (bacaklar(p).some((b) => d.has(delikAnahtar(b)))) return false;
    yerlesik.set(ad, p); return true;
  }

  /* ---------- adımlar ---------- */
  function adimlariGuncelle() {
    const dv = devre();
    const led = yerlesik.get("led");
    const { bul } = aglar(dv);
    const ledAglari = led ? bacaklar(led).map((b) => bul(delikAg(b))) : [];
    const direncSeri = [...yerlesik.values()].filter((p) => p.ad !== "led").some((r) => bacaklar(r).some((b) => ledAglari.includes(bul(delikAg(b)))));
    const pinKablo = kablolar.some((k) => [k.kablo.a, k.kablo.b].some((u) => u.tur === "pin" && u.pin !== "GND" && u.pin !== "5V"));
    const gndKablo = kablolar.some((k) => [k.kablo.a, k.kablo.b].some((u) => u.tur === "pin" && u.pin === "GND"));
    let durumlar: boolean[];
    if (sicaklikGorevi) {
      const sd = sensorDegerlendir(dv, "2");
      const sk = sensorKoduOku(kod.value);
      const kodTamam = sk.durum === "tamam" && sk.yazilan === "sicaklik" && sk.led(ORTAM.disari.sicaklik, 0) === "HIGH" && sk.led(ORTAM.iceri.sicaklik, 0) === "LOW";
      const ledTamam = (() => { const r = devreDegerlendir(dv, "13"); return r.durum === "yanar" && r.direnc === "r220"; })();
      durumlar = [!!yerlesik.get("dht11"), sd.durum === "tamam" || (sd.durum === "hata" && sd.kod === "data-farkli"), ledTamam, kodTamam, gozlem.disari, gozlem.iceri];
    } else {
      const k = koduOku(kod.value);
      durumlar = [!!led, !!led && direncSeri, pinKablo && gndKablo, k.durum === "tamam" && (k.isik === "surekli" || k.isik === "yanip-soner"), basarili];
    }
    let ilkEksik = durumlar.findIndex((d) => !d);
    adimEl.forEach((li, i) => { li.classList.toggle("tamam", durumlar[i]); li.classList.toggle("simdi", i === ilkEksik); });
    if (ilkEksik < 0) ilkEksik = adimlar.length - 1;
    return ilkEksik;
  }
  let ipucuSirasi = -1;
  ipucuDugme.addEventListener("click", () => {
    const i = adimlariGuncelle();
    ipucuSirasi = i;
    ipucuKutu.textContent = adimlar[ipucuSirasi].ipucu;
  });

  /* ---------- yükleme ---------- */
  const yaz = (metin: string, tur = "") => { konsol.append(h("div", tur, {}, metin)); konsol.scrollTop = konsol.scrollHeight; };
  function sonDurumuSifirla() {
    if (sicaklikGorevi) { if (calisan && !basarili) { durdur(); isik = "kapali"; pin13 = false; yaz("Devre değişti: program durdu. Yeniden yükle.", "soluk"); } return; }
    if (isik !== "kapali" || basarili) { isik = "kapali"; basarili = false; sonuc.hidden = true; }
  }
  let yukleniyor = false;
  /* sıcaklık görevi: kartta çalışan program */
  const gozlem = { disari: false, iceri: false };
  let calisan: ReturnType<typeof setInterval> | null = null;
  const durdur = () => { if (calisan) clearInterval(calisan); calisan = null; };
  async function sensorYukle() {
    durdur(); seri.replaceChildren(); konsol.replaceChildren(); sonuc.hidden = true; isik = "kapali"; pin13 = false; basarili = false; ciz();
    yaz("Derleniyor…");
    await bekle(450);
    const k = sensorKoduOku(kod.value);
    if (k.durum === "hata") { satirlariGuncelle(k.satir); yaz(`don_uyarisi.ino:${k.satir}: hata`, "kirmizi"); yaz(k.mesaj, "kirmizi"); return; }
    satirlariGuncelle();
    yaz(`Taslak ${3480 + kod.value.length * 2} bayt program alanı kullanıyor (en çok 32256).`, "soluk");
    yaz("Karta yükleniyor…");
    txrx.forEach((t) => t.classList.add("yanip")); await bekle(900); txrx.forEach((t) => t.classList.remove("yanip"));
    yaz("Yükleme tamamlandı.", "yesil");
    for (const u of k.uyarilar) yaz(u, "sari");
    const sd = sensorDegerlendir(devre(), k.dataPini);
    if (sd.durum === "hata") yaz(sd.mesaj, "sari");
    if (!k.dhtBasladi) yaz("dht.begin() yok: sensör başlatılmadığı için okunamıyor.", "sari");
    const ledDevre = k.ledPini ? devreDegerlendir(devre(), k.ledPini) : null;
    if (k.ledPini && ledDevre?.durum === "hata") yaz("Uyarı LED'i: " + ledDevre.mesaj, "sari");
    if (k.baud === null) yaz("Seri ekran boş kalacak: setup() içinde Serial.begin(9600); yok.", "sari");
    else if (k.baud !== 9600) yaz(`Seri ekran 9600 baud dinliyor, kod ${k.baud} ile yazıyor: karakterler bozuk görünür.`, "sari");
    const okunur = sd.durum === "tamam" && k.dhtBasladi;
    let adim = 0;
    const tik = () => {
      const o = pencereAcik ? ORTAM.disari : ORTAM.iceri;
      const titresim = Math.sin(adim++ * 1.7) * 0.3;
      const sic = okunur ? o.sicaklik + titresim : NaN, nem = okunur ? o.nem + titresim * 2 : NaN;
      /* seri ekran */
      if (k.baud !== null && k.yazilan !== "yok") {
        const metin = k.baud !== 9600 ? "⸮⸮x⸮⸮" + "⸮".repeat(adim % 3) : k.yazilan === "metin" ? "Merhaba" : Number.isNaN(sic) ? "nan" : (k.yazilan === "nem" ? nem : sic).toFixed(2);
        seri.append(h("div", "", {}, metin)); while (seri.childElementCount > 60) seri.firstElementChild!.remove();
        seri.scrollTop = seri.scrollHeight;
      }
      /* LED: okunamayan değer (nan) hiçbir koşulu sağlamaz */
      const durum = k.led(Number.isNaN(sic) ? Number.NaN : sic, nem);
      const yaniyor = durum === "HIGH" && ledDevre?.durum === "yanar";
      isik = yaniyor ? (k.ledCikis && ledDevre.direnc === "r220" ? "surekli" : "cok-sonuk") : "kapali";
      pin13 = durum === "HIGH" && k.ledPini === "13";
      /* gözlem: koşul doğru çalışıyor mu? */
      if (okunur && k.yazilan === "sicaklik" && k.baud === 9600 && ledDevre?.durum === "yanar" && ledDevre.direnc === "r220" && k.ledCikis) {
        if (pencereAcik && yaniyor) gozlem.disari = true;
        if (!pencereAcik && !yaniyor && gozlem.disari) gozlem.iceri = true;
        if (pencereAcik && !yaniyor && !uyarildi) { uyarildi = true; yaz("Dışarısı donuyor ama LED sönük. Koşul ters olabilir: sıcaklık 0'dan küçükse yanmalı.", "sari"); }
        if (!pencereAcik && yaniyor && !uyarildi) { uyarildi = true; yaz("İçerisi sıcak ama LED yanıyor. Koşuldaki işareti kontrol et.", "sari"); }
      }
      ciz();
      if (gozlem.disari && gozlem.iceri && !basarili) {
        basarili = true; durdur(); adimlariGuncelle();
        sonuc.replaceChildren(h("div", "lab-etiket lab-etiket--yesil", {}, "BAŞARDIN"), h("h3", "", {}, "Ölçtün ve karar verdin!"),
          h("p", "", {}, `Dışarısı −${Math.abs(ORTAM.disari.sicaklik)} °C: LED yandı, don uyarısı verdi. İçerisi ${ORTAM.iceri.sicaklik} °C: LED söndü. Sensör DATA bacağından ölçümü sayı olarak gönderir; Arduino if ile karar verir.`));
        const al = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "Bere ve atkıyı al");
        al.addEventListener("click", () => { kapat(); bitti(); });
        sonuc.append(al); sonuc.hidden = false; al.focus();
        calisan = setInterval(tik2, Math.max(200, k.bekleme));
      }
    };
    /* başarıdan sonra ekran akmaya devam etsin */
    const tik2 = () => { const o = pencereAcik ? ORTAM.disari : ORTAM.iceri; const v = o.sicaklik + Math.sin(adim++ * 1.7) * 0.3; seri.append(h("div", "", {}, v.toFixed(2))); while (seri.childElementCount > 60) seri.firstElementChild!.remove(); seri.scrollTop = seri.scrollHeight; isik = v < 0 ? "surekli" : "kapali"; pin13 = v < 0; ciz(); };
    let uyarildi = false;
    tik(); calisan = setInterval(tik, Math.max(200, k.bekleme));
  }
  yukle.addEventListener("click", async () => {
    if (sicaklikGorevi) { if (yukleniyor) return; yukleniyor = true; yukle.disabled = true; try { await sensorYukle(); } finally { yukleniyor = false; yukle.disabled = false; ciz(); } return; }
    if (yukleniyor) return; yukleniyor = true; yukle.disabled = true;
    konsol.replaceChildren(); sonuc.hidden = true; isik = "kapali"; pin13 = false; basarili = false; ciz();
    yaz("Derleniyor…");
    await bekle(450);
    const k = koduOku(kod.value);
    if (k.durum === "hata") {
      satirlariGuncelle(k.satir);
      yaz(`fener.ino:${k.satir}: hata`, "kirmizi"); yaz(k.mesaj, "kirmizi");
      yukleniyor = false; yukle.disabled = false; ciz(); return;
    }
    satirlariGuncelle();
    yaz(`Taslak ${640 + kod.value.length * 2} bayt program alanı kullanıyor (en çok 32256).`, "soluk");
    yaz("Karta yükleniyor…");
    txrx.forEach((t) => t.classList.add("yanip"));
    await bekle(900);
    txrx.forEach((t) => t.classList.remove("yanip"));
    yaz("Yükleme tamamlandı.", "yesil");
    if (k.uyari) yaz(k.uyari, "sari");
    pin13 = k.pin === "13" && k.isik !== "kapali";
    const d = devreDegerlendir(devre(), k.pin);
    yanipSure = k.sure ?? 1000;
    if (d.durum === "hata") {
      if (d.kod === "direncsiz" && k.isik !== "kapali") { isik = "yandi"; yaz("Pof! LED bir an çok parlak yanıp söndü.", "kirmizi"); }
      if (d.kod === "kisa") { yaz("Kart USB korumasına geçti.", "kirmizi"); }
      yaz(d.mesaj, "sari");
    } else if (k.isik === "kapali") {
      yaz("Devre hazır ama kod LED'i yakmıyor.", "sari");
    } else if (k.isik === "sonuk") {
      isik = "cok-sonuk";
    } else if (d.direnc === "r10k") {
      isik = "cok-sonuk"; yaz("LED yandı ama çok sönük: 10 kΩ akımı fazla kısıyor. Fener için 220 Ω direnci kullan.", "sari");
    } else {
      isik = k.isik === "yanip-soner" ? "yanip-soner" : "surekli"; basarili = true;
      yaz(k.isik === "yanip-soner" ? "LED yanıp sönüyor. Fenerin sinyal veriyor!" : "LED yandı!", "yesil");
      sonuc.replaceChildren(h("div", "lab-etiket lab-etiket--yesil", {}, "BAŞARDIN"), h("h3", "", {}, "Fener hazır!"),
        h("p", "", {}, "Akım D" + k.pin + " pininden çıktı, dirençten ve LED'den geçip GND'ye döndü. Direnç akımı sınırladığı için LED güvenle yanıyor."));
      const al = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "Feneri al, ormana dön");
      al.addEventListener("click", () => { kapat(); bitti(); });
      sonuc.append(al); sonuc.hidden = false;
    }
    if (isik === "yandi") { ciz(); await bekle(700); yerlesik.delete("led"); isik = "kapali"; yaz("Yanan LED'in yerine tepsiye yenisini koydum.", "soluk"); }
    yukleniyor = false; yukle.disabled = false; ciz();
    if (!sonuc.hidden) sonuc.querySelector("button")?.focus();
  });
  kalk.addEventListener("click", () => { kapat(); vazgec(); });
  function kapat() { durdur(); delete (window as unknown as { __lab?: unknown }).__lab; }

  ciz();
  /* uçtan uca testler ve kayıt için */
  (window as unknown as { __lab: unknown }).__lab = {
    yerlestir: (ad: ParcaAd, sutun: number, satir: Satir, yon: 1 | -1 = 1) => { yerlesik.set(ad, { ad, sol: { sutun, satir }, yon }); sonDurumuSifirla(); ciz(); },
    kablo: (a: Uc, b: Uc) => {
      const n = (u: Uc) => (u.tur === "pin" ? PIN_KONUM.find((k) => k.pin === u.pin && !dolu(k.p))!.p : delikXY(u.delik));
      kabloEkle(a, b, n(a), n(b));
    },
    kod: (m: string) => { kod.value = m; satirlariGuncelle(); adimlariGuncelle(); },
    yukle: () => yukle.click(),
    durum: () => ({ isik, basarili, adim: adimlariGuncelle(), gozlem: { ...gozlem }, seri: [...seri.children].slice(-3).map((e) => e.textContent) }),
    pencere: (acik: boolean) => { pencereAcik = acik; pencereCiz(); }
  };
}

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/* ---------- sabit çizimler ---------- */
function tanimlar() {
  const d = s("defs");
  d.innerHTML = `
  <linearGradient id="ahsap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a36"/><stop offset=".5" stop-color="#7a4d2c"/><stop offset="1" stop-color="#6b4226"/></linearGradient>
  <pattern id="damar" width="240" height="40" patternUnits="userSpaceOnUse"><path d="M0 12 Q60 4 120 14 T240 10" fill="none" stroke="#5c381f" stroke-opacity=".35" stroke-width="2"/><path d="M0 30 Q80 36 150 28 T240 32" fill="none" stroke="#a06c44" stroke-opacity=".25" stroke-width="1.5"/></pattern>
  <linearGradient id="uno" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d8f9b"/><stop offset="1" stop-color="#05707a"/></linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#b9c0c8"/><stop offset="1" stop-color="#8e969f"/></linearGradient>
  <linearGradient id="bb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf6"/><stop offset="1" stop-color="#e7e3d8"/></linearGradient>
  <linearGradient id="kece" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a33"/><stop offset="1" stop-color="#22302a"/></linearGradient>
  <radialGradient id="parilti"><stop offset="0" stop-color="#ff6b4a" stop-opacity=".95"/><stop offset=".18" stop-color="#ff4b2b" stop-opacity=".55"/><stop offset=".5" stop-color="#ff8a50" stop-opacity=".14"/><stop offset="1" stop-color="#ffb070" stop-opacity="0"/></radialGradient>
  <filter id="golge" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".4"/></filter>
  <filter id="kucukGolge" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".45"/></filter>`;
  return d;
}

function masaCiz(g: SVGGElement, TEPSI: Partial<Record<ParcaAd, Nokta>>, sicaklik: boolean) {
  g.append(s("rect", { width: 1000, height: 720, fill: "url(#ahsap)" }), s("rect", { width: 1000, height: 720, fill: "url(#damar)" }));
  /* USB kablosu */
  g.append(s("path", { d: "M-10 236 C 10 236, 14 236, 32 236", stroke: "#2a2a30", "stroke-width": 16, fill: "none", "stroke-linecap": "round" }));
  /* --- Arduino Uno --- */
  const u = s("g", { filter: "url(#golge)" });
  u.append(s("path", { d: "M44 160 H424 L436 172 V214 L448 226 V420 L436 432 V472 H44 Z", fill: "url(#uno)", stroke: "#05616a", "stroke-width": 2 }));
  for (const [x, y] of [[66, 176], [420, 186], [66, 456], [424, 456]]) u.append(s("circle", { cx: x, cy: y, r: 7, fill: "#e9edf0", stroke: "#a5adb5", "stroke-width": 2 }), s("circle", { cx: x, cy: y, r: 3.2, fill: "#6d7780" }));
  /* USB-B ve güç girişi */
  u.append(s("rect", { x: 26, y: 208, width: 74, height: 58, rx: 3, fill: "url(#metal)", stroke: "#7b838c" }), s("rect", { x: 34, y: 220, width: 20, height: 34, fill: "#596069" }));
  u.append(s("rect", { x: 30, y: 384, width: 70, height: 52, rx: 4, fill: "#1f1f24" }), s("circle", { cx: 50, cy: 410, r: 10, fill: "#0c0c10" }));
  /* reset düğmesi */
  u.append(s("rect", { x: 112, y: 176, width: 22, height: 22, rx: 3, fill: "url(#metal)" }), s("circle", { cx: 123, cy: 187, r: 7, fill: "#b42727" }));
  /* yonga ve soket */
  u.append(s("rect", { x: 212, y: 342, width: 206, height: 58, rx: 3, fill: "#26262c" }), s("rect", { x: 220, y: 350, width: 190, height: 42, rx: 2, fill: "#16161a" }));
  for (let i = 0; i < 14; i++) u.append(s("rect", { x: 226 + i * 13.4, y: 338, width: 6, height: 6, fill: "#c9ced4" }), s("rect", { x: 226 + i * 13.4, y: 398, width: 6, height: 6, fill: "#c9ced4" }));
  u.append(s("text", { x: 315, y: 376, class: "uno-yazi uno-yazi--yonga", "text-anchor": "middle" }, "ATMEGA328P"));
  /* kristal, kondansatörler, küçük yonga */
  u.append(s("rect", { x: 176, y: 300, width: 34, height: 14, rx: 7, fill: "url(#metal)" }), s("rect", { x: 140, y: 230, width: 30, height: 30, rx: 2, fill: "#202026" }));
  for (const [x, y] of [[112, 318], [138, 318]]) u.append(s("circle", { cx: x, cy: y, r: 12, fill: "#c7cbd0", stroke: "#8e959c" }), s("path", { d: `M${x - 12} ${y} h24`, stroke: "#8e959c" }));
  /* logo */
  u.append(s("text", { x: 300, y: 262, class: "uno-yazi uno-yazi--buyuk", "text-anchor": "middle" }, "UNO"), s("text", { x: 300, y: 284, class: "uno-yazi", "text-anchor": "middle" }, "ARDUINO"));
  u.append(s("path", { d: "M291 214 a8 7 0 1 1 0 .1 M308 214 a8 7 0 1 1 0 .1", fill: "none", stroke: "#fff", "stroke-width": 3 }));
  /* durum ışıkları */
  const isikEtiket = (x: number, y: number, ad: string, sinif: string) => { u.append(s("rect", { x: x - 5, y: y - 3, width: 10, height: 6, rx: 1, fill: "#e8e2c8" }), s("circle", { cx: x, cy: y, r: 3.4, class: sinif }), s("text", { x: x + 9, y: y + 3, class: "uno-yazi uno-yazi--kucuk" }, ad)); };
  isikEtiket(180, 214, "L", "uno-isik uno-l");
  isikEtiket(180, 230, "TX", "uno-isik uno-tx");
  isikEtiket(180, 246, "RX", "uno-isik uno-tx");
  isikEtiket(404, 300, "ON", "uno-isik uno-on");
  /* başlıklar */
  const baslik = (x: number, y: number, adet: number) => u.append(s("rect", { x: x - 8, y: y - 8, width: adet * 16, height: 16, rx: 1.5, fill: "#18181c" }));
  baslik(148, 178, 10); baslik(310, 178, 8); baslik(186, 452, 8); baslik(316, 452, 6);
  UST_PINLER.forEach((ad, i) => { const x = 148 + i * 16 + (i >= 10 ? 14 : 0); u.append(s("rect", { x: x - 3, y: 175, width: 6, height: 6, fill: "#0a0a0c", stroke: "#3c3c44" }), s("text", { x: x + 3, y: 190, class: "uno-yazi uno-yazi--pin", transform: `rotate(-90 ${x + 3} 190)`, "text-anchor": "end" }, ad)); });
  ALT_PINLER.forEach((ad, i) => { if (!ad) return; const x = 186 + i * 16 + (i >= 8 ? 6 : 0); u.append(s("rect", { x: x - 3, y: 449, width: 6, height: 6, fill: "#0a0a0c", stroke: "#3c3c44" }), s("text", { x: x + 3, y: 440, class: "uno-yazi uno-yazi--pin", transform: `rotate(-90 ${x + 3} 440)`, "text-anchor": "start" }, ad)); });
  u.append(s("text", { x: 230, y: 168, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "DIGITAL (PWM ~)"), s("text", { x: 250, y: 470, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "POWER"), s("text", { x: 356, y: 470, class: "uno-yazi uno-yazi--kucuk", "text-anchor": "middle" }, "ANALOG IN"));
  g.append(u);

  /* --- breadboard --- */
  const b = s("g", { filter: "url(#golge)" });
  b.append(s("rect", { x: 496, y: 170, width: 474, height: 334, rx: 8, fill: "url(#bb)", stroke: "#cfc9ba" }));
  b.append(s("rect", { x: 500, y: 362, width: 466, height: 12, fill: "#dcd6c8" }));
  b.append(s("path", { d: "M512 186 H960", stroke: "#d63a3a", "stroke-width": 2 }), s("path", { d: "M512 224 H960", stroke: "#2f62c9", "stroke-width": 2 }));
  b.append(s("text", { x: 506, y: 199, class: "bb-yazi bb-yazi--arti" }, "+"), s("text", { x: 506, y: 219, class: "bb-yazi bb-yazi--eksi" }, "−"));
  for (const satir of SATIRLAR) for (let c = 1; c <= SUTUN; c++) {
    if ((satir === "+" || satir === "-") && c % 6 === 0) continue;
    b.append(s("rect", { x: deX(c) - 3.5, y: SATIR_Y[satir] - 3.5, width: 7, height: 7, rx: 1, class: "delik" }));
  }
  for (const satir of ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as Satir[]) b.append(s("text", { x: 510, y: SATIR_Y[satir] + 4, class: "bb-yazi", "text-anchor": "middle" }, satir));
  for (let c = 1; c <= SUTUN; c++) if (c === 1 || c % 5 === 0) b.append(s("text", { x: deX(c), y: 244, class: "bb-yazi", "text-anchor": "middle" }, String(c)), s("text", { x: deX(c), y: 498, class: "bb-yazi", "text-anchor": "middle" }, String(c)));
  g.append(b);

  /* --- malzeme tepsisi --- */
  g.append(s("rect", { x: 496, y: 560, width: 474, height: 140, rx: 14, fill: "url(#kece)", filter: "url(#golge)" }));
  g.append(s("text", { x: 516, y: 584, class: "tepsi-yazi" }, "MALZEMELER"));
  for (const [ad, n] of Object.entries(TEPSI) as [ParcaAd, Nokta][]) g.append(s("text", { x: n.x, y: 694, class: "tepsi-ad", "text-anchor": "middle" }, PARCA_ADI[ad]));
  /* sol alt: kısa bilgi kartı */
  const not = s("g", { transform: "translate(44 520) rotate(-1.5)", filter: "url(#kucukGolge)" });
  not.append(s("rect", { width: 410, height: 172, rx: 4, fill: "#fff8d6" }));
(sicaklik
    ? [["DHT11: sıcaklığı ve nemi ölçer,", 34], ["sonucu DATA bacağından sayı olarak", 58], ["gönderir. VCC → 5V, GND → GND.", 82], ["Serial.println: değeri seri ekrana", 116], ["yazar. if: koşula göre karar verir.", 140]]
    : [["Breadboard'da a–e arası her sütun", 34], ["kendi içinde bağlıdır (f–j de öyle).", 58], ["LED'in uzun bacağı +, kısa bacağı −.", 92], ["Direnç akımı sınırlar: 220 Ω kırmızı-", 126], ["kırmızı-kahverengi bantlıdır.", 150]]).forEach(([m, y]) => not.append(s("text", { x: 18, y: y as number, class: "not-yazi" }, m as string)));
  g.append(not);
}
