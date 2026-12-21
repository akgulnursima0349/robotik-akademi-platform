/* Etkinlik türleri. Her tür alanı kurar, öğrencinin hamlelerini olay'a bildirir ve temizleme fonksiyonu döner.
   Hepsi fareyle, dokunmayla ve klavyeyle oynanabilir. */
import type {
  AyirVerisi, BulVerisi, CiftTiklaVerisi, CopVerisi, DuzeltVerisi, EtkinlikVerisi, HarfVerisi, KelimeVerisi, KisayolVerisi, SecVerisi, TiklaVerisi, YolVerisi, YonVerisi
} from "@sra/mufredat/etkinlik";
import { el } from "../arayuz/el";
import { karistir, resimCiz, sallaKisa, simgeCiz, surukle, type Kurucu, type Olay } from "./yardimci";
import { akis, cokluSec, doldur, kur } from "./turler-duzey1";
export type { Olay } from "./yardimci";

const trKucuk = (s: string) => s.toLocaleLowerCase("tr-TR");
const trBuyuk = (s: string) => s.toLocaleUpperCase("tr-TR");

/* ---------- tıklama ---------- */
const tikla: Kurucu<TiklaVerisi> = (alan, v, olay) => {
  const sahne = el("div", "etk-sahne etk-sahne--balon", { role: "group", "aria-label": `${v.adet} ${v.nesneAdi}` });
  const sutun = Math.ceil(Math.sqrt(v.adet * 1.6)), satir = Math.ceil(v.adet / sutun);
  const yerler = karistir(Array.from({ length: sutun * satir }, (_, i) => i)).slice(0, v.adet);
  let biten = 0;
  yerler.forEach((yer, i) => {
    const x = (yer % sutun + 0.5) / sutun * 100, y = (Math.floor(yer / sutun) + 0.5) / satir * 100;
    const b = el("button", "etk-nesne", { type: "button", "aria-label": `${v.nesneAdi} ${i + 1}`, style: `left:${x}%;top:${y}%;--gecikme:${(i % 4) * .4}s` }, v.nesne);
    b.addEventListener("click", () => {
      if (b.disabled) return;
      b.disabled = true; b.textContent = "✨"; b.classList.add("etk-nesne--bitti");
      biten++; olay.ilerleme(biten, v.adet); olay.dogru(biten < v.adet ? `${v.adet - biten} ${v.nesneAdi} kaldı.` : "");
      if (biten === v.adet) olay.bitti();
    });
    sahne.append(b);
  });
  alan.append(sahne);
  olay.ilerleme(0, v.adet);
  return () => sahne.remove();
};

/* ---------- çift tıklama: iki tık 600 ms içinde (klavyede Enter'a iki kez basmak da olur) ---------- */
const ciftTikla: Kurucu<CiftTiklaVerisi> = (alan, v, olay) => {
  const sahne = el("div", "etk-sahne etk-sahne--kutu", { role: "group", "aria-label": `${v.adet} ${v.nesneAdi}` });
  let biten = 0;
  const zamanlar: ReturnType<typeof setTimeout>[] = [];
  for (let i = 0; i < v.adet; i++) {
    const b = el("button", "etk-kutu-nesne", { type: "button", "aria-label": `${v.nesneAdi} ${i + 1}: iki kez tıkla` }, v.nesne);
    let son = -Infinity, uyarildi = false; // son tıklamanın zamanı; sayfa yeni açıldığında ilk tık tek tık sayılsın
    b.addEventListener("click", () => {
      if (b.disabled) return;
      const simdi = performance.now();
      if (simdi - son < 600) {
        b.disabled = true; b.textContent = v.acilinca; b.classList.add("etk-nesne--acik"); b.setAttribute("aria-label", `${v.nesneAdi} ${i + 1}: açıldı`);
        biten++; olay.ilerleme(biten, v.adet); olay.dogru(biten < v.adet ? "Harika, açıldı!" : "");
        if (biten === v.adet) olay.bitti();
        son = -Infinity; return;
      }
      son = simdi;
      b.classList.add("etk-nesne--bir");
      zamanlar.push(setTimeout(() => {
        b.classList.remove("etk-nesne--bir");
        if (b.disabled || performance.now() - son < 600) return;
        if (!uyarildi) { uyarildi = true; olay.hata("Bir kez tıkladın. Kutuyu açmak için hızlıca iki kez tıkla: tık tık!"); }
        else olay.dogru("Biraz daha hızlı: tık tık!");
      }, 650));
    });
    sahne.append(b);
  }
  alan.append(sahne);
  olay.ilerleme(0, v.adet);
  return () => { zamanlar.forEach(clearTimeout); sahne.remove(); };
};

/* ---------- ayırma: kartlar kutulara. Düzey I: kartlar hazır yerleşmiş açılabilir (hata avı) ya da kendiliğinden yerleşir (gösteri) ---------- */
const ayir: Kurucu<AyirVerisi> = (alan, v, olay) => {
  const toplam = v.kartlar.length;
  const hataAvi = !!v.yerlesik?.length;
  let secili: HTMLButtonElement | null = null;
  const zamanlar: ReturnType<typeof setTimeout>[] = [];
  const kutuIci = new Map<string, HTMLElement>();
  const kutuAdi = new Map(v.kutular.map((k) => [k.kimlik, k.ad]));
  /** kartın şu an durduğu kutu (deste: null) */
  const yer = new Map<number, string | null>();
  const kartlar = el("div", "etk-kartlar", { role: "group", "aria-label": "Kartlar" });
  const kutular = el("div", "etk-kutular", {});
  const dogruSayisi = () => v.kartlar.filter((k, i) => yer.get(i) === k.kutu).length;
  const secimiBirak = () => { secili?.setAttribute("aria-pressed", "false"); secili?.classList.remove("etk-secili"); secili = null; kutular.classList.remove("etk-kutular--bekliyor"); };
  const etiketle = (kart: HTMLButtonElement, i: number) => {
    const k = v.kartlar[i], y = yer.get(i);
    kart.setAttribute("aria-label", y ? `${k.ad}: ${kutuAdi.get(y)} kutusunda` : k.ad);
  };
  const tasi = (kart: HTMLButtonElement, i: number, kutu: string) => { yer.set(i, kutu); kutuIci.get(kutu)!.append(kart); etiketle(kart, i); };
  const bittiMi = () => {
    const n = dogruSayisi();
    olay.ilerleme(n, toplam);
    if (n === toplam) { kartlar.querySelectorAll<HTMLButtonElement>("button").forEach((x) => { x.disabled = true; }); kutular.querySelectorAll<HTMLButtonElement>(".etk-kart").forEach((x) => { x.disabled = true; }); olay.bitti(); return true; }
    return false;
  };
  const yerlestir = (kart: HTMLButtonElement, kutu: HTMLElement) => {
    const i = Number(kart.dataset.no), k = v.kartlar[i], hedef = kutu.dataset.kutu!;
    if (yer.get(i) === hedef) { secimiBirak(); return; }
    if (k.kutu !== hedef) {
      sallaKisa(kart);
      olay.hata(yer.get(i) === k.kutu ? `${k.ad} zaten doğru kutudaydı. ${k.neden ?? ""}`.trim() : k.neden ? `Bu kutuya değil. ${k.neden}` : `${k.ad} bu kutuya ait değil. Bir daha dene!`);
      return;
    }
    secimiBirak();
    tasi(kart, i, hedef);
    if (!hataAvi) { kart.disabled = true; kart.classList.add("etk-kart--yerinde"); }
    olay.dogru(k.neden ?? "Doğru!");
    if (!bittiMi()) (kartlar.querySelector<HTMLButtonElement>("button:not([disabled])"))?.focus();
  };
  for (const k of v.kutular) {
    const ic = el("div", "etk-kutu-ic", {});
    kutuIci.set(k.kimlik, ic);
    const kutu = el("button", "etk-hedef etk-kutu", { type: "button", "data-kutu": k.kimlik, "data-ad": k.ad, "aria-label": `${k.ad} kutusu` },
      simgeCiz(k.simge, k.ad, "etk-kutu-simge"), el("span", "etk-kutu-ad", {}, k.ad));
    kutu.addEventListener("click", () => {
      if (secili) yerlestir(secili, kutu);
      else olay.dogru("Önce bir kart seç ya da kartı sürükleyip bu kutuya bırak.");
    });
    kutular.append(el("div", "etk-kutu-sar", { "data-kutu": k.kimlik }, kutu, ic));
  }
  const ilkYer = new Map((v.yerlesik ?? []).map((y) => [y.kart, y.kutu]));
  karistir(v.kartlar.map((k, i) => ({ k, i })), 11).forEach(({ k, i }) => {
    const kart = el("button", "etk-kart", { type: "button", "data-no": String(i), "aria-pressed": "false" },
      simgeCiz(k.simge, k.ad, "etk-kart-simge"), el("span", "", {}, k.ad));
    surukle(kart, ".etk-hedef", {
      sec: (x) => {
        if (v.kendiliginden) return;
        if (secili === x) { secimiBirak(); return; }
        secimiBirak(); secili = x as HTMLButtonElement; x.setAttribute("aria-pressed", "true"); x.classList.add("etk-secili");
        kutular.classList.add("etk-kutular--bekliyor");
        olay.dogru(`${k.ad} seçildi. Şimdi bir kutu seç.`);
      },
      birak: (x, h) => { if (!v.kendiliginden) yerlestir(x as HTMLButtonElement, h); }
    });
    yer.set(i, null);
    kartlar.append(kart);
    const ilk = ilkYer.get(k.ad);
    if (ilk) tasi(kart, i, ilk); else etiketle(kart, i);
  });
  alan.append(kartlar, kutular);
  olay.ilerleme(dogruSayisi(), toplam);
  if (v.kendiliginden) {
    /* gösteri: kartlar sırayla kendi kutularına uçar, öğrenci izler */
    kartlar.querySelectorAll<HTMLButtonElement>(".etk-kart").forEach((kart, n) => {
      kart.disabled = true;
      zamanlar.push(setTimeout(() => {
        const i = Number(kart.dataset.no);
        tasi(kart, i, v.kartlar[i].kutu); kart.classList.add("etk-kart--yerinde");
        olay.dogru(v.kartlar[i].neden ?? "");
        bittiMi();
      }, ayirAyari.ucusSuresi * (n + 1)));
    });
  }
  return () => { zamanlar.forEach(clearTimeout); kartlar.remove(); kutular.remove(); };
};
export const ayirAyari = { ucusSuresi: 1200 };

/* ---------- fare yolu ---------- */
const yol: Kurucu<YolVerisi> = (alan, v, olay) => {
  const sira = new Map(v.hucreler.map(([x, y], i) => [`${x},${y}`, i]));
  const son = v.hucreler.length - 1;
  let konum = 0, suruyor = false, bitti = false;
  const izgara = el("div", "etk-yol", { role: "application", tabindex: "0", "aria-label": "Fare yolu. Robotu ok tuşlarıyla da yürütebilirsin.", style: `--sutun:${v.genislik};--satir:${v.yukseklik}` });
  const hucreler: HTMLElement[] = [];
  for (let y = 0; y < v.yukseklik; y++) for (let x = 0; x < v.genislik; x++) {
    const i = sira.get(`${x},${y}`);
    const h = el("div", i === undefined ? "etk-yol-hucre etk-yol-duvar" : "etk-yol-hucre etk-yol-yol", { "data-x": String(x), "data-y": String(y) });
    if (i === son) h.append(el("span", "etk-yol-son", { "aria-hidden": "true" }, v.sonSimge));
    if (i !== undefined) hucreler[i] = h;
    izgara.append(h);
  }
  const robot = el("span", "etk-yol-robot", { "aria-hidden": "true" }, v.basSimge);
  const ciz = () => {
    hucreler[konum].append(robot);
    hucreler.forEach((h, i) => h.classList.toggle("etk-yol-gecildi", i < konum));
    olay.ilerleme(konum, son);
  };
  const git = (i: number) => {
    if (bitti || i === konum) return;
    konum = i; ciz();
    if (konum === son) { bitti = true; suruyor = false; olay.dogru(""); olay.bitti(); }
  };
  const disari = () => {
    suruyor = false; izgara.classList.remove("etk-yol--suruyor");
    sallaKisa(robot);
    olay.hata("Yoldan çıktın! Robot olduğu yerde bekliyor; ona yeniden bas ve devam et.");
  };
  const hucreAl = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>(".etk-yol-hucre");
  izgara.addEventListener("pointerdown", (e) => {
    if (bitti) return;
    const h = hucreAl(e);
    if (h !== hucreler[konum]) { olay.dogru("Robotun üstüne bas ve basılı tutarak yolu izle."); return; }
    e.preventDefault();
    suruyor = true; izgara.classList.add("etk-yol--suruyor");
    try { izgara.setPointerCapture(e.pointerId); } catch { /* sentetik olay */ }
  });
  izgara.addEventListener("pointermove", (e) => {
    if (!suruyor) return;
    const h = hucreAl(e);
    if (!h || !izgara.contains(h)) return;
    const i = sira.get(`${h.dataset.x},${h.dataset.y}`);
    if (i === undefined) { disari(); return; }
    if (Math.abs(i - konum) === 1) git(i);
    else if (i !== konum) disari(); // yolun başka bir yerine atladı: yolu kestirmeden izlemeli
  });
  const birak = () => { suruyor = false; izgara.classList.remove("etk-yol--suruyor"); };
  izgara.addEventListener("pointerup", birak);
  izgara.addEventListener("pointercancel", birak);
  const YON: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  izgara.addEventListener("keydown", (e) => {
    const d = YON[e.key];
    if (!d || bitti) return;
    e.preventDefault();
    const [x, y] = v.hucreler[konum];
    const i = sira.get(`${x + d[0]},${y + d[1]}`);
    if (i !== undefined && Math.abs(i - konum) === 1) git(i);
    else { sallaKisa(robot); olay.hata("O tarafta yol yok. Yolun devam ettiği yönü bul."); }
  });
  alan.append(izgara);
  ciz();
  return () => izgara.remove();
};

/* ---------- klavye: ekrandaki Türkçe Q klavye ---------- */
const TR_Q = ["qwertyuıopğü", "asdfghjklşi", "zxcvbnmöç"];
function ekranKlavyesi(bas: (harf: string) => void, ekstra: HTMLElement[] = []) {
  const k = el("div", "etk-klavye", { role: "group", "aria-label": "Ekran klavyesi" });
  for (const s of TR_Q) {
    const satir = el("div", "etk-klavye-satir", {});
    for (const h of s) {
      const t = el("button", "etk-tus", { type: "button", "data-tus": h, tabindex: "-1" }, trBuyuk(h));
      t.addEventListener("click", () => bas(h));
      if (h === "f" || h === "j") t.classList.add("etk-tus--cikinti");
      satir.append(t);
    }
    k.append(satir);
  }
  if (ekstra.length) k.append(el("div", "etk-klavye-satir", {}, ...ekstra));
  return k;
}

const harf: Kurucu<HarfVerisi> = (alan, v, olay) => {
  let i = 0;
  const hedef = el("div", "etk-harf", { "aria-live": "polite", id: "etk-hedef-harf" });
  const yaz = () => { hedef.textContent = trBuyuk(v.harfler[i]); klavye.querySelectorAll(".etk-tus--hedef").forEach((x) => x.classList.remove("etk-tus--hedef")); };
  const bas = (h: string) => {
    if (i >= v.harfler.length) return;
    const t = klavye.querySelector<HTMLElement>(`[data-tus="${h}"]`);
    if (h === v.harfler[i]) {
      t?.classList.add("etk-tus--dogru"); setTimeout(() => t?.classList.remove("etk-tus--dogru"), 250);
      i++; olay.ilerleme(i, v.harfler.length);
      if (i === v.harfler.length) { hedef.textContent = "✓"; olay.dogru(""); olay.bitti(); return; }
      olay.dogru(""); yaz();
    } else {
      if (t) sallaKisa(t);
      klavye.querySelector(`[data-tus="${v.harfler[i]}"]`)?.classList.add("etk-tus--hedef");
      olay.hata(`Bu ${trBuyuk(h)} tuşuydu. Aradığın ${trBuyuk(v.harfler[i])}; klavyede parlayan tuşa bak.`);
    }
  };
  const klavye = ekranKlavyesi(bas);
  const tus = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    const h = trKucuk(e.key);
    if (!/[a-zçğıöşü]/.test(h)) return;
    e.preventDefault(); bas(h);
  };
  document.addEventListener("keydown", tus);
  alan.append(el("p", "etk-not", {}, "Bu harfin tuşuna bas:"), hedef, klavye);
  yaz(); olay.ilerleme(0, v.harfler.length);
  return () => { document.removeEventListener("keydown", tus); hedef.remove(); klavye.remove(); alan.replaceChildren(); };
};

/* ---------- kısayol: Ctrl (Mac'te Cmd) basılıyken harf; ekranda önce Ctrl'ye sonra harfe dokunulur ---------- */
const kisayol: Kurucu<KisayolVerisi> = (alan, v, olay) => {
  let i = 0, ctrlSecili = false;
  const durum = el("p", "etk-kisayol-durum", { "aria-live": "polite", id: "etk-kisayol-durum" });
  const harfler = [...new Set([..."acfsvxz", ...v.gorevler.map((g) => g.tus)])].sort();
  const ctrl = el("button", "etk-tus etk-tus--genis", { type: "button", "data-tus": "ctrl", "aria-pressed": "false" }, "Ctrl");
  const tuslar = harfler.map((h) => {
    const t = el("button", "etk-tus", { type: "button", "data-tus": h }, trBuyuk(h));
    t.addEventListener("click", () => {
      if (!ctrlSecili) { sallaKisa(t); olay.hata(`Yalnız ${trBuyuk(h)} harf yazar. Kısayol için önce Ctrl'ye dokun, sonra harfe.`); return; }
      ctrlSec(false); bas(h);
    });
    return t;
  });
  const ctrlSec = (a: boolean) => { ctrlSecili = a; ctrl.setAttribute("aria-pressed", String(a)); ctrl.classList.toggle("etk-tus--hedef", a); };
  ctrl.addEventListener("click", () => ctrlSec(!ctrlSecili));
  const goster = () => { durum.textContent = v.gorevler[i].durum; };
  const bas = (h: string) => {
    if (i >= v.gorevler.length) return;
    const g = v.gorevler[i];
    const t = tuslar.find((x) => x.dataset.tus === h);
    if (h === g.tus) {
      t?.classList.add("etk-tus--dogru"); setTimeout(() => t?.classList.remove("etk-tus--dogru"), 300);
      i++; olay.ilerleme(i, v.gorevler.length);
      olay.dogru(`Ctrl+${trBuyuk(g.tus)}: ${g.ad}. ${g.aciklama}`);
      if (i === v.gorevler.length) { durum.textContent = "✓"; olay.bitti(); return; }
      goster();
    } else {
      if (t) sallaKisa(t);
      const yanlis = v.gorevler.find((x) => x.tus === h);
      olay.hata(yanlis ? `Ctrl+${trBuyuk(h)} ${yanlis.ad.toLocaleLowerCase("tr-TR")} demek. Başka bir kısayol dene.` : `Ctrl+${trBuyuk(h)} bu işi yapmaz. Başka bir kısayol dene.`);
    }
  };
  const tus = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.length !== 1) return;
    const h = trKucuk(e.key);
    if (!/[a-z]/.test(h)) return;
    e.preventDefault(); bas(h);
  };
  document.addEventListener("keydown", tus);
  const klavye = el("div", "etk-klavye", { role: "group", "aria-label": "Ekran klavyesi: önce Ctrl, sonra harf" }, el("div", "etk-klavye-satir", {}, ctrl, ...tuslar));
  alan.append(el("p", "etk-not", {}, "Ne yapman gerekiyor?"), durum, klavye);
  goster(); olay.ilerleme(0, v.gorevler.length);
  return () => { document.removeEventListener("keydown", tus); alan.replaceChildren(); };
};

/** yazı kutusuyla çalışan türler için ortak satır */
function yaziSatiri(etiket: string) {
  const girdi = el("input", "etk-yazi", { type: "text", id: "etk-yazi", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": etiket });
  const tamam = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "etk-tamam" }, "Tamam");
  return { girdi, tamam, satir: el("div", "etk-yazi-satir", {}, girdi, tamam) };
}
/** iki yazının ilk ayrıldığı yeri gösteren kısa ipucu */
function farkIpucu(yazilan: string, hedef: string): string {
  let i = 0;
  while (i < yazilan.length && i < hedef.length && yazilan[i] === hedef[i]) i++;
  if (i === hedef.length) return "Fazladan harf yazmışsın; sondakileri sil.";
  const h = hedef[i];
  if (i < yazilan.length && trKucuk(yazilan[i]) === trKucuk(h)) return `${i + 1}. harf ${h === trBuyuk(h) ? "büyük" : "küçük"} olmalı.${h === trBuyuk(h) ? " Shift tuşunu basılı tutarak yaz." : ""}`;
  if (h === " ") return `${i + 1}. sırada boşluk olmalı.`;
  return `${i + 1}. harf "${h}" olmalı.`;
}

const kelime: Kurucu<KelimeVerisi> = (alan, v, olay) => {
  let i = 0;
  const resim = el("div", "etk-kelime-resim", { "aria-hidden": "true" });
  const hedef = el("div", "etk-kelime", { id: "etk-hedef-kelime" });
  const { girdi, tamam, satir } = yaziSatiri("Kelimeyi buraya yaz");
  const yaz = () => { resim.textContent = v.kelimeler[i].simge; hedef.textContent = v.kelimeler[i].yazi; girdi.value = ""; girdi.focus(); };
  const kontrol = (enter: boolean) => {
    const k = v.kelimeler[i].yazi;
    if (girdi.value.trim() === k) {
      i++; olay.ilerleme(i, v.kelimeler.length);
      if (i === v.kelimeler.length) { girdi.disabled = true; tamam.disabled = true; olay.dogru(""); olay.bitti(); return; }
      olay.dogru("Doğru yazdın!"); yaz();
    } else if (enter) { sallaKisa(girdi); olay.hata(farkIpucu(girdi.value.trim(), k)); }
  };
  girdi.addEventListener("input", () => kontrol(false));
  girdi.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); kontrol(true); } });
  tamam.addEventListener("click", () => kontrol(true));
  alan.append(resim, hedef, el("label", "etk-not", { for: "etk-yazi" }, "Yukarıdaki kelimeyi aynen yaz:"), satir);
  yaz(); olay.ilerleme(0, v.kelimeler.length);
  return () => alan.replaceChildren();
};

const duzelt: Kurucu<DuzeltVerisi> = (alan, v, olay) => {
  let i = 0;
  const gorev = el("p", "etk-duzelt-gorev", { id: "etk-duzelt-gorev" });
  const hedef = el("p", "etk-not", {});
  const { girdi, tamam, satir } = yaziSatiri("Düzeltilecek yazı");
  const yaz = () => {
    const c = v.cumleler[i];
    gorev.textContent = c.yonerge; hedef.replaceChildren("Olması gereken: ", el("b", "", {}, c.hedef));
    girdi.value = c.baslangic; girdi.focus(); girdi.setSelectionRange(c.baslangic.length, c.baslangic.length);
  };
  const kontrol = () => {
    const c = v.cumleler[i];
    if (girdi.value.trim() === c.hedef) {
      i++; olay.ilerleme(i, v.cumleler.length);
      if (i === v.cumleler.length) { girdi.disabled = true; tamam.disabled = true; olay.dogru(""); olay.bitti(); return; }
      olay.dogru("Düzelttin!"); yaz();
    } else { sallaKisa(girdi); olay.hata(farkIpucu(girdi.value.trim(), c.hedef)); }
  };
  girdi.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); kontrol(); } });
  tamam.addEventListener("click", kontrol);
  alan.append(gorev, hedef, satir, el("p", "etk-not", {}, "Bitince Enter'a bas ya da Tamam'a dokun."));
  yaz(); olay.ilerleme(0, v.cumleler.length);
  return () => alan.replaceChildren();
};

/* ---------- çöp kutusu: masaüstü ---------- */
const cop: Kurucu<CopVerisi> = (alan, v, olay) => {
  let adim = 0; // 0: sil, 1: çöp kutusunu aç, 2: geri yükle
  let secili: HTMLButtonElement | null = null;
  const masaustu = el("div", "etk-masaustu", { role: "group", "aria-label": "Masaüstü" });
  const dosyaDugmesi = (d: { ad: string; simge: string }) => {
    const b = el("button", "etk-dosya", { type: "button", "data-ad": d.ad, "aria-pressed": "false" }, el("span", "etk-dosya-simge", { "aria-hidden": "true" }, d.simge), el("span", "", {}, d.ad));
    return b;
  };
  const sec = (b: HTMLButtonElement) => {
    masaustu.querySelectorAll<HTMLButtonElement>(".etk-dosya").forEach((x) => { x.setAttribute("aria-pressed", "false"); x.classList.remove("etk-secili"); });
    secili = b; b.setAttribute("aria-pressed", "true"); b.classList.add("etk-secili");
  };
  const copSimge = el("button", "etk-hedef etk-cop", { type: "button", id: "etk-cop", "aria-label": "Çöp kutusu" }, el("span", "", { "aria-hidden": "true" }, "🗑️"), el("span", "", {}, "Çöp kutusu"));
  const pencere = el("div", "etk-pencere", { role: "dialog", "aria-label": "Çöp kutusu", hidden: "" });
  const copListe = el("div", "etk-cop-liste", {});
  const geriYukle = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "etk-geri-yukle" }, "Geri yükle");
  const kapat = el("button", "atolye-dugme", { type: "button" }, "Kapat");
  pencere.append(el("h3", "", {}, "🗑️ Çöp kutusu"), copListe, el("div", "atolye-dugmeler", {}, geriYukle, kapat));
  let copSecili: HTMLButtonElement | null = null;
  const copEkle = (d: { ad: string; simge: string }) => {
    const b = dosyaDugmesi(d);
    b.addEventListener("click", () => { copListe.querySelectorAll(".etk-dosya").forEach((x) => { x.setAttribute("aria-pressed", "false"); x.classList.remove("etk-secili"); }); copSecili = b; b.setAttribute("aria-pressed", "true"); b.classList.add("etk-secili"); });
    copListe.append(b);
  };
  copEkle(v.copteki);
  const sil = (b: HTMLButtonElement) => {
    if (adim !== 0) { olay.dogru("Bu dosyayı silmemize gerek yok."); return; }
    if (b.dataset.ad !== v.silinecek) { sallaKisa(b); olay.hata(`${b.dataset.ad} lazım olan bir dosya. Silinecek dosya: ${v.silinecek}`); return; }
    const d = v.dosyalar.find((x) => x.ad === b.dataset.ad)!;
    b.remove(); secili = null; copEkle(d); copSimge.classList.add("etk-cop--dolu");
    adim = 1; olay.ilerleme(1, 3); olay.dogru("Çöp kutusuna attın. Şimdi çöp kutusunu aç: ona tıkla.");
    copSimge.focus();
  };
  for (const d of v.dosyalar) {
    const b = dosyaDugmesi(d);
    surukle(b, ".etk-hedef", { sec: (x) => sec(x as HTMLButtonElement), birak: (x, h) => { if (h === copSimge) sil(x as HTMLButtonElement); } });
    b.addEventListener("keydown", (e) => { if (e.key === "Delete") { e.preventDefault(); sil(b); } });
    masaustu.append(b);
  }
  copSimge.addEventListener("click", () => {
    if (adim === 0) {
      if (secili) sil(secili);
      else olay.dogru(`Önce ${v.silinecek} dosyasını seç, sonra çöp kutusuna tıkla. Sürükleyip bırakabilirsin de.`);
      return;
    }
    pencere.hidden = false; copSimge.setAttribute("aria-expanded", "true");
    if (adim === 1) { adim = 2; olay.ilerleme(2, 3); olay.dogru(`Çöp kutusu açıldı. ${v.geriYuklenecek} dosyasını seç ve Geri yükle'ye bas.`); }
    copListe.querySelector<HTMLElement>(".etk-dosya")?.focus();
  });
  kapat.addEventListener("click", () => { pencere.hidden = true; copSimge.setAttribute("aria-expanded", "false"); copSimge.focus(); });
  geriYukle.addEventListener("click", () => {
    if (!copSecili) { olay.dogru("Önce geri getirmek istediğin dosyayı seç."); return; }
    if (copSecili.dataset.ad !== v.geriYuklenecek) { sallaKisa(copSecili); olay.hata(`${copSecili.dataset.ad} dosyasını biz sildik, o çöpte kalabilir. Geri gelmesi gereken: ${v.geriYuklenecek}`); return; }
    const d = v.copteki;
    copSecili.remove(); copSecili = null;
    const b = dosyaDugmesi(d); b.classList.add("etk-dosya--yeni"); b.disabled = true;
    masaustu.append(b);
    pencere.hidden = true;
    olay.ilerleme(3, 3); olay.dogru(""); olay.bitti();
  });
  alan.append(el("div", "etk-masa", {}, masaustu, el("div", "etk-cop-yer", {}, copSimge)), pencere);
  olay.ilerleme(0, 3);
  return () => alan.replaceChildren();
};

/* ---------- seçme ---------- */
const sec: Kurucu<SecVerisi> = (alan, v, olay) => {
  let i = 0;
  const kart = el("div", "etk-soru", {});
  const yaz = () => {
    const s = v.sorular[i];
    const secenekler = el("div", "etk-secenekler", { role: "group", "aria-label": "Seçenekler" });
    const aciklama = el("div", "etk-aciklama", {});
    const sira = s.secenekler.map((x, n) => ({ x, n }));
    (v.karisik && sira.length >= 3 ? karistir(sira, 13 + i) : sira).forEach(({ x, n }) => {
      const b = el("button", "etk-secenek", { type: "button", "data-no": String(n) }, x.simge ? el("span", "etk-secenek-simge", { "aria-hidden": "true" }, x.simge) : null, el("span", "", {}, x.yazi));
      b.addEventListener("click", () => {
        if (n !== s.dogru) {
          b.disabled = true;
          if (v.nazik) { b.classList.add("etk-secenek--denendi"); olay.hata(`Bir daha düşünelim. ${s.aciklama}`); }
          else { b.classList.add("etk-secenek--yanlis"); olay.hata("Bu olmadı. Bir daha düşün!"); }
          return;
        }
        secenekler.querySelectorAll("button").forEach((x) => { (x as HTMLButtonElement).disabled = true; });
        b.classList.add("etk-secenek--dogru");
        i++; olay.ilerleme(i, v.sorular.length);
        olay.dogru("Doğru!");
        if (i === v.sorular.length) { aciklama.append(el("p", "", {}, s.aciklama)); olay.bitti(); return; }
        const devam = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "etk-devam" }, "Devam");
        devam.addEventListener("click", () => { olay.dogru(""); yaz(); });
        aciklama.append(el("p", "", {}, s.aciklama), el("div", "atolye-dugmeler", {}, devam));
        devam.focus();
      });
      secenekler.append(b);
    });
    kart.replaceChildren(el("p", "etk-soru-sayi", {}, `${i + 1}/${v.sorular.length}`));
    if (s.mesaj) kart.append(el("div", "etk-mesaj", { role: "note" }, el("span", "etk-mesaj-kimden", {}, "📩 Yeni mesaj"), el("p", "", {}, s.mesaj)));
    const resim = s.resim ? resimCiz(s.resim) : null;
    if (resim) kart.append(resim);
    kart.append(el("h2", "etk-soru-metin", { tabindex: "-1" }, s.soru), secenekler, aciklama);
    if (i > 0) kart.querySelector<HTMLElement>(".etk-soru-metin")?.focus();
  };
  alan.append(kart);
  yaz(); olay.ilerleme(0, v.sorular.length);
  return () => kart.remove();
};

/* ---------- bulma: robot resmi ---------- */
const ROBOT_PARCALARI: Record<string, string> = { goz: "gözleri", tekerlek: "tekerlekleri", beyin: "beyni", pil: "pili", kol: "kolları", anten: "anteni", govde: "gövdesi" };
function robotResmi(): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 320 300"); svg.setAttribute("class", "etk-robot");
  svg.innerHTML = `
    <g data-parca="anten"><line x1="160" y1="22" x2="160" y2="52" stroke="#17144a" stroke-width="6" stroke-linecap="round"/><circle cx="160" cy="18" r="10" fill="#e3262f"/></g>
    <g data-parca="govde"><rect x="70" y="52" width="180" height="110" rx="26" fill="#bfe3ff" stroke="#17144a" stroke-width="5"/></g>
    <g data-parca="goz"><circle cx="122" cy="100" r="20" fill="#fff" stroke="#17144a" stroke-width="5"/><circle cx="122" cy="100" r="8" fill="#17144a"/><circle cx="198" cy="100" r="20" fill="#fff" stroke="#17144a" stroke-width="5"/><circle cx="198" cy="100" r="8" fill="#17144a"/></g>
    <g data-parca="govde"><rect x="85" y="168" width="150" height="80" rx="16" fill="#bfe3ff" stroke="#17144a" stroke-width="5"/></g>
    <g data-parca="beyin"><rect x="100" y="178" width="62" height="40" rx="6" fill="#18a058" stroke="#17144a" stroke-width="4"/><path d="M110 190h10m6 0h10m6 0h10M110 205h40" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
    <g data-parca="pil"><rect x="176" y="180" width="42" height="56" rx="6" fill="#ffc531" stroke="#17144a" stroke-width="4"/><rect x="189" y="172" width="16" height="9" rx="2" fill="#17144a"/><path d="M197 192l-8 16h10l-6 16" stroke="#17144a" stroke-width="4" fill="none" stroke-linejoin="round"/></g>
    <g data-parca="kol"><path d="M85 190 L38 160 L22 130" stroke="#17144a" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="20" cy="124" r="12" fill="#6a48f0"/><path d="M235 190 L282 160 L298 130" stroke="#17144a" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="300" cy="124" r="12" fill="#6a48f0"/></g>
    <g data-parca="tekerlek"><circle cx="112" cy="262" r="28" fill="#17144a"/><circle cx="112" cy="262" r="10" fill="#d8d2c4"/><circle cx="208" cy="262" r="28" fill="#17144a"/><circle cx="208" cy="262" r="10" fill="#d8d2c4"/></g>`;
  for (const g of svg.querySelectorAll("g[data-parca]")) {
    const p = g.getAttribute("data-parca")!;
    g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", `Robotun ${ROBOT_PARCALARI[p] ?? p}`);
    g.setAttribute("class", "etk-parca");
  }
  return svg;
}
/** Düzey I bul resimleri: görsel gelene kadar bölgeler adlarıyla, düz renkli kutular olarak çizilir */
const BOLGE_ADI: Record<string, string> = {
  kamera: "Kamera", islemci: "İşlemci kartı", motor: "Tekerlek motoru", lehim: "Lehim makinesi", kablo: "Uzatma kablosu", pil: "Pil"
};
function yerTutucuResim(resim: string, parcalar: string[]): HTMLElement {
  const r = el("div", "etk-resim-yer", { role: "group", "aria-label": "Resim", "data-gorsel": resim });
  karistir(parcalar, 5).forEach((p) => {
    const ad = BOLGE_ADI[p] ?? p;
    r.append(el("button", "etk-parca etk-bolge", { type: "button", "data-parca": p, "aria-label": ad }, ad));
  });
  return r;
}
const bul: Kurucu<BulVerisi> = (alan, v, olay) => {
  let i = 0;
  const bulunan = new Set<string>();
  const toplam = v.sorular.length;
  const robot = v.resim === "robot";
  const adi = (p: string) => (robot ? `robotun ${ROBOT_PARCALARI[p] ?? p}` : BOLGE_ADI[p] ?? p);
  const soru = el("h2", "etk-soru-metin", { id: "etk-bul-soru", tabindex: "-1" });
  const sayac = el("p", "etk-bul-sayac", { "aria-live": "polite" });
  const resim: Element = robot ? robotResmi() : yerTutucuResim(v.resim, v.sorular.map((q) => q.parca));
  const sayacYaz = () => { sayac.textContent = `${toplam}’te ${bulunan.size}`; };
  const sec = (p: string, g: Element) => {
    if (bulunan.size >= toplam) return;
    if (v.sirasiz) {
      const s = v.sorular.find((q) => q.parca === p);
      if (!s) { olay.hata("Orada aradığım bir şey yok. Başka yere bak."); return; }
      if (bulunan.has(p)) return;
      bulunan.add(p); g.classList.add("etk-parca--bulundu"); g.setAttribute("aria-label", `${adi(p)}: bulundu`);
      sayacYaz(); olay.ilerleme(bulunan.size, toplam); olay.dogru(s.aciklama);
      if (bulunan.size === toplam) olay.bitti();
      return;
    }
    const s = v.sorular[i];
    if (p !== s.parca) { g.classList.add("etk-parca--yanlis"); setTimeout(() => g.classList.remove("etk-parca--yanlis"), 600); olay.hata(robot ? `Bu ${adi(p)}. ${s.soru}` : `Bu değil. ${s.soru}`); return; }
    resim.querySelectorAll(`[data-parca="${p}"]`).forEach((x) => x.classList.add("etk-parca--dogru"));
    setTimeout(() => resim.querySelectorAll(".etk-parca--dogru").forEach((x) => x.classList.remove("etk-parca--dogru")), 900);
    i++; bulunan.add(p); olay.ilerleme(i, toplam); olay.dogru(s.aciklama);
    if (i === toplam) { soru.textContent = robot ? "Robotun bütün parçalarını buldun!" : "Hepsini buldun!"; olay.bitti(); return; }
    soru.textContent = v.sorular[i].soru;
  };
  for (const g of resim.querySelectorAll("[data-parca]")) {
    const p = g.getAttribute("data-parca")!;
    g.addEventListener("click", (e) => { e.stopPropagation(); sec(p, g); });
    if (g.tagName.toLowerCase() === "g") g.addEventListener("keydown", (e) => { const k = (e as KeyboardEvent).key; if (k === "Enter" || k === " ") { e.preventDefault(); sec(p, g); } });
  }
  /* sırasızda boş yere dokunmak hata sayılır */
  if (v.sirasiz) resim.addEventListener("click", () => olay.hata("Orada aradığım bir şey yok. Başka yere bak."));
  if (v.sirasiz) { soru.textContent = `Resimde ${toplam} şey bulacaksın.`; sayacYaz(); } else soru.textContent = v.sorular[0].soru;
  alan.append(soru);
  if (v.sirasiz) alan.append(sayac);
  alan.append(el("div", robot ? "etk-robot-kutu" : "etk-resim-kutu", {}, resim));
  olay.ilerleme(0, toplam);
  return () => alan.replaceChildren();
};

/* ---------- yön: oklarla robot programı ---------- */
type Yon = "yukari" | "asagi" | "sol" | "sag";
const YONLER: { yon: Yon; ok: string; ad: string; d: [number, number]; tus: string }[] = [
  { yon: "yukari", ok: "⬆️", ad: "Yukarı", d: [0, -1], tus: "ArrowUp" },
  { yon: "sol", ok: "⬅️", ad: "Sola", d: [-1, 0], tus: "ArrowLeft" },
  { yon: "sag", ok: "➡️", ad: "Sağa", d: [1, 0], tus: "ArrowRight" },
  { yon: "asagi", ok: "⬇️", ad: "Aşağı", d: [0, 1], tus: "ArrowDown" }
];
/** testlerde adım süresi kısaltılabilir */
export const yonAyari = { adimSuresi: 380 };
const yon: Kurucu<YonVerisi> = (alan, v, olay) => {
  let b = 0, program: Yon[] = [], calisiyor = false, kapandi = false;
  const zamanlar: ReturnType<typeof setTimeout>[] = [];
  const baslik = el("p", "etk-soru-sayi", {});
  const tahta = el("div", "etk-tahta", {});
  const robot = el("span", "etk-tahta-robot", { role: "img", "aria-label": "Robot" }, "🤖");
  const programKutu = el("ol", "etk-program", { "aria-label": "Robotun programı", id: "etk-program" });
  const okDugmeleri = YONLER.map((y) => {
    const d = el("button", "etk-ok", { type: "button", "data-yon": y.yon, "aria-label": `${y.ad} ekle` }, y.ok);
    d.addEventListener("click", () => ekle(y.yon));
    return d;
  });
  const silDugme = el("button", "atolye-dugme", { type: "button", id: "etk-sil" }, "↩️ Sonuncuyu sil");
  const baslatDugme = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "etk-baslat" }, "▶️ Başlat");
  const bolum = () => v.bolumler[b];
  const konumla = (x: number, y: number) => { robot.style.setProperty("--x", String(x)); robot.style.setProperty("--y", String(y)); };
  const ciz = () => {
    const B = bolum();
    baslik.textContent = `Bölüm ${b + 1}/${v.bolumler.length}`;
    tahta.style.setProperty("--sutun", String(B.genislik)); tahta.style.setProperty("--satir", String(B.yukseklik));
    tahta.replaceChildren();
    for (let y = 0; y < B.yukseklik; y++) for (let x = 0; x < B.genislik; x++) {
      const engel = B.engeller.some(([a, c]) => a === x && c === y), hedef = B.hedef[0] === x && B.hedef[1] === y;
      tahta.append(el("div", "etk-tahta-hucre", { "aria-label": engel ? "taş" : hedef ? "havuç" : "boş" }, engel ? "🪨" : hedef ? "🥕" : ""));
    }
    tahta.append(robot); konumla(...B.robot);
    tahta.setAttribute("aria-label", `Tahta ${B.genislik} sütun, ${B.yukseklik} satır. Robot ${B.robot[0] + 1}. sütun ${B.robot[1] + 1}. satırda, havuç ${B.hedef[0] + 1}. sütun ${B.hedef[1] + 1}. satırda.`);
    program = []; programCiz();
  };
  const programCiz = () => {
    programKutu.replaceChildren(...program.map((p, n) => { const y = YONLER.find((x) => x.yon === p)!; return el("li", "etk-program-adim", { "data-adim": String(n), "aria-label": y.ad }, y.ok); }));
    if (!program.length) programKutu.append(el("li", "etk-program-bos", {}, "Program boş: okları seç."));
    const dolu = program.length >= bolum().enCokAdim;
    okDugmeleri.forEach((d) => { d.disabled = calisiyor || dolu; });
    silDugme.disabled = calisiyor || !program.length; baslatDugme.disabled = calisiyor || !program.length;
  };
  const ekle = (y: Yon) => {
    if (calisiyor) return;
    if (program.length >= bolum().enCokAdim) { olay.dogru(`En çok ${bolum().enCokAdim} adım ekleyebilirsin.`); return; }
    program.push(y); programCiz(); olay.dogru("");
  };
  silDugme.addEventListener("click", () => { program.pop(); programCiz(); });
  baslatDugme.addEventListener("click", () => {
    if (calisiyor || !program.length) return;
    calisiyor = true; programCiz();
    const B = bolum();
    let [x, y] = B.robot, n = 0;
    const bitir = (basari: boolean, mesaj: string) => {
      calisiyor = false;
      programKutu.querySelectorAll(".etk-program-adim--simdi").forEach((e) => e.classList.remove("etk-program-adim--simdi"));
      if (!basari) {
        sallaKisa(robot); olay.hata(mesaj);
        zamanlar.push(setTimeout(() => { if (!kapandi) { konumla(...B.robot); programCiz(); } }, 700));
        return;
      }
      b++; olay.ilerleme(b, v.bolumler.length);
      if (b === v.bolumler.length) { olay.dogru("Robot havuca ulaştı!"); okDugmeleri.forEach((d) => { d.disabled = true; }); silDugme.disabled = true; baslatDugme.disabled = true; olay.bitti(); return; }
      olay.dogru("Robot havuca ulaştı! Sıradaki bölüm geliyor.");
      zamanlar.push(setTimeout(() => { if (!kapandi) ciz(); }, 900));
    };
    const adim = () => {
      if (kapandi) return;
      if (n === program.length) { bitir(x === B.hedef[0] && y === B.hedef[1], "Program bitti ama robot havuca varamadı. Programı düzelt ve yeniden başlat."); return; }
      programKutu.querySelectorAll(".etk-program-adim--simdi").forEach((e) => e.classList.remove("etk-program-adim--simdi"));
      programKutu.querySelector(`[data-adim="${n}"]`)?.classList.add("etk-program-adim--simdi");
      const d = YONLER.find((q) => q.yon === program[n])!.d;
      const nx = x + d[0], ny = y + d[1];
      n++;
      if (nx < 0 || ny < 0 || nx >= B.genislik || ny >= B.yukseklik) { bitir(false, "Robot tahtanın dışına çıkacaktı, durdu. Programı düzelt."); return; }
      if (B.engeller.some(([a, c]) => a === nx && c === ny)) { x = nx; y = ny; konumla(x, y); bitir(false, "Robot taşa çarptı! Taşın etrafından dolaşan bir yol bul."); return; }
      x = nx; y = ny; konumla(x, y);
      zamanlar.push(setTimeout(adim, yonAyari.adimSuresi));
    };
    zamanlar.push(setTimeout(adim, yonAyari.adimSuresi / 2));
  });
  tahta.tabIndex = 0;
  tahta.setAttribute("role", "group");
  tahta.addEventListener("keydown", (e) => {
    const y = YONLER.find((q) => q.tus === e.key);
    if (y) { e.preventDefault(); ekle(y.yon); }
    else if (e.key === "Backspace") { e.preventDefault(); program.pop(); programCiz(); }
    else if (e.key === "Enter") { e.preventDefault(); baslatDugme.click(); }
  });
  alan.append(baslik, tahta,
    el("div", "etk-oklar", { role: "group", "aria-label": "Yön okları" }, ...okDugmeleri),
    el("h3", "etk-program-baslik", {}, "Program"), programKutu,
    el("div", "atolye-dugmeler", {}, baslatDugme, silDugme));
  ciz(); olay.ilerleme(0, v.bolumler.length);
  return () => { kapandi = true; zamanlar.forEach(clearTimeout); alan.replaceChildren(); };
};

const KURUCULAR: { [K in EtkinlikVerisi["tur"]]: Kurucu<Extract<EtkinlikVerisi, { tur: K }>> } = {
  "tikla": tikla, "cift-tikla": ciftTikla, "ayir": ayir, "yol": yol, "harf": harf, "kelime": kelime, "duzelt": duzelt, "cop": cop, "sec": sec, "bul": bul, "yon": yon, "kisayol": kisayol,
  "kur": kur, "coklu-sec": cokluSec, "doldur": doldur, "akis": akis
};
export function etkinlikKur(alan: HTMLElement, veri: EtkinlikVerisi, olay: Olay): () => void {
  return (KURUCULAR[veri.tur] as Kurucu<EtkinlikVerisi>)(alan, veri, olay);
}
