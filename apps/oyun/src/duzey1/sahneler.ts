/* Düzey I sahneleri: blok sahnesi (harita + düzenleyici), kod sahnesi (C++ + bir soru) ve kart sahnesi (Robi'nin balonları
   + etkinlik). Her sahne kendi alanını kurar, bitince yıldızı bildirir (gösteride yıldız yok: null) ve bir temizleyici döndürür. */
import {
  blokSahnesiYildizi, kodMetni, kodSahnesiYildizi, sahneDunyasi,
  type BlokSahnesi, type DuzeyBirDersi, type KartSahnesi, type KodSahnesi
} from "@sra/mufredat/duzey1";
import { etkinlikYildizi, type EtkinlikVerisi } from "@sra/mufredat/etkinlik";
import { d1Calistir, d1Ileti, type D1Kare, type D1Sonuc } from "@sra/robot-motoru";
import { el, seslendir } from "../arayuz/el";
import { etkinlikKur } from "../etkinlik/turler";
import { gorselAdiMi, karistir, SVG_CIZIMLERI } from "../etkinlik/yardimci";
import { EKSIK_GORSELLER } from "@sra/mufredat/duzey1";
import { D1Duzenleyici, TUS_AD } from "./duzenleyici";
import { D1Harita } from "./harita";

export interface SahneOlayi {
  /** sahne bitti; gösteride yıldız null */
  bitti(yildiz: number | null): void;
}
export type Temizleyici = () => void;

/** canlandırma hızı; testlerde 0 yapılır (bütün adımlar hemen oynar) */
export const d1Ayar = { adimSuresi: 320, balonSuresi: 2600 };
/** açık blok sahnesinin düzenleyicisi (uçtan uca testler programı buradan yükler) */
export const d1Etkin: { duzenleyici: D1Duzenleyici | null } = { duzenleyici: null };

type DurumTuru = "bilgi" | "hata" | "dogru";
function durumSatiri() {
  const p = el("p", "d1-durum", { role: "status", "aria-live": "polite" });
  return { p, yaz(metin: string, tur: DurumTuru = "bilgi") { p.textContent = metin; p.className = `d1-durum d1-durum--${tur}`; } };
}

/** Robi'nin konuşma balonu */
export function balon(metin: string, sinif = "") {
  return el("div", `d1-balon ${sinif}`.trim(), {}, el("span", "d1-balon-robi", { "aria-hidden": "true" }, "🤖"), el("p", "", {}, metin));
}

/* ======================= blok sahnesi ======================= */
export function blokSahnesiKur(alan: HTMLElement, d: DuzeyBirDersi, s: BlokSahnesi, olay: SahneOlayi): Temizleyici {
  let temizle: Temizleyici = () => {};
  if (s.onSoru && s.rol !== "gosteri") {
    const q = s.onSoru;
    const durum = durumSatiri();
    const secenekler = el("div", "d1-soru-secenekler", { role: "group", "aria-label": q.soru });
    const kart = el("section", "d1-soru", { "aria-label": "Önce bir soru" }, el("p", "atolye-etiket", {}, "Önce düşün"), el("h3", "", {}, q.soru), secenekler, durum.p);
    q.secenekler.forEach((m, n) => {
      const b = el("button", "d1-secenek", { type: "button", "data-no": String(n) }, m) as HTMLButtonElement;
      b.addEventListener("click", () => {
        if (n !== q.dogru) { b.disabled = true; b.classList.add("d1-secenek--yanlis"); b.prepend(el("span", "d1-isaret-simge", { "aria-hidden": "true" }, "✗ ")); durum.yaz("Bir daha düşün.", "hata"); return; }
        secenekler.querySelectorAll("button").forEach((x) => { (x as HTMLButtonElement).disabled = true; });
        b.classList.add("d1-secenek--dogru"); b.prepend(el("span", "d1-isaret-simge", { "aria-hidden": "true" }, "✓ "));
        durum.yaz(q.aciklama, "dogru");
        const gec = el("button", "atolye-dugme atolye-dugme--ana d1-programa-gec", { type: "button" }, "Programa geç");
        gec.addEventListener("click", () => { kart.remove(); temizle = programKur(alan, d, s, olay); });
        kart.append(el("div", "atolye-dugmeler", {}, gec));
        gec.focus();
      });
      secenekler.append(b);
    });
    alan.replaceChildren(kart);
    return () => temizle();
  }
  temizle = programKur(alan, d, s, olay);
  return () => temizle();
}

function programKur(alan: HTMLElement, d: DuzeyBirDersi, s: BlokSahnesi, olay: SahneOlayi): Temizleyici {
  const gosteri = s.rol === "gosteri";
  const ed = new D1Duzenleyici({
    palet: s.palet, yeni: s.yeniBlok, eylemAdi: d.eylemAdi, degiskenler: s.degiskenler, fonk: s.fonk, olayKipi: d.olayKipi,
    baslangic: gosteri ? s.cozum : s.baslangic, kilitli: s.rol === "rehberli", salt: gosteri
  });
  d1Etkin.duzenleyici = ed;
  const haritalar = s.haritalar.map((h) => new D1Harita(h, s.yon, s.degiskenler, s.kopruAcilma ?? 0, d.kimlik));
  const durum = durumSatiri();
  ed.bildir = (m) => durum.yaz(m);

  /* haritalar ve sekmeler */
  const sahneKutusu = el("div", "d1-sahne-harita", {});
  let secili = 0;
  const sekmeler = haritalar.length > 1 ? el("div", "d1-sekmeler", { role: "tablist", "aria-label": "Haritalar" }) : null;
  const sekmeSec = (n: number) => {
    secili = n;
    sahneKutusu.replaceChildren(haritalar[n].kok);
    sekmeler?.querySelectorAll<HTMLButtonElement>("[role=tab]").forEach((b, i) => { b.setAttribute("aria-selected", String(i === n)); b.tabIndex = i === n ? 0 : -1; });
  };
  haritalar.forEach((_, n) => {
    if (!sekmeler) return;
    const b = el("button", "d1-sekme", { type: "button", role: "tab", "data-harita": String(n) }, `${n + 1}. harita`);
    b.addEventListener("click", () => { if (!calisiyor) sekmeSec(n); });
    b.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const m = (n + (e.key === "ArrowRight" ? 1 : haritalar.length - 1)) % haritalar.length;
      if (!calisiyor) { sekmeSec(m); (sekmeler.children[m] as HTMLElement).focus(); }
    });
    sekmeler.append(b);
  });
  sekmeSec(0);

  /* olay sırası (olay kipi): hangi olayların sırayla olacağı */
  const olaylar = d.olayKipi && s.olaySirasi?.length
    ? el("ol", "d1-olaylar", { "aria-label": "Olacak olaylar, sırayla" }, ...s.olaySirasi.map((o) => el("li", "d1-olay", {}, o === "bayrak" ? "🚩 bayrak" : o === "su" ? "💧 su" : `⌨ ${TUS_AD[o]}`)))
    : null;

  /* blok sayacı */
  const sayac = el("p", "d1-sayac", { "aria-live": "polite" });
  const sayacYaz = () => {
    const n = ed.blokSayisi();
    if (s.rol === "meydan") { sayac.textContent = `Blok: ${n} / en fazla ${s.enAz}`; sayac.classList.toggle("d1-sayac--asti", n > s.enAz); }
    else sayac.textContent = `Blok: ${n}`;
  };
  ed.degisince = () => { sayacYaz(); if (!calisiyor) baslangicaDon(); };
  sayacYaz();

  /* düğmeler */
  const calistirD = el("button", "atolye-dugme atolye-dugme--ana d1-calistir", { type: "button" }, gosteri ? "▶ Tekrar oynat" : "▶ Çalıştır") as HTMLButtonElement;
  const bastanD = el("button", "atolye-dugme d1-bastan", { type: "button" }, "↺ Baştan") as HTMLButtonElement;
  const temizleD = el("button", "atolye-dugme d1-temizle", { type: "button" }, "Temizle") as HTMLButtonElement;
  const dugmeler = el("div", "atolye-dugmeler d1-dugmeler", {}, calistirD, bastanD, gosteri ? null : temizleD);

  const kod = el("div", "d1-kod-alani", {}, gosteri ? null : ed.palet, ed.alan);
  alan.replaceChildren(el("div", `d1-blok-sahnesi${gosteri ? " d1-blok-sahnesi--gosteri" : ""}`, {},
    el("div", "d1-sol", {}, sekmeler, sahneKutusu, olaylar, sayac, dugmeler, durum.p), kod));

  let calisiyor = false, bittiMi = false, zaman: ReturnType<typeof setTimeout> | null = null;
  const kilitle = (k: boolean) => {
    calisiyor = k;
    calistirD.disabled = k; temizleD.disabled = k;
    kod.classList.toggle("d1-kod-alani--calisiyor", k);
    ed.palet.querySelectorAll<HTMLButtonElement>("button").forEach((b) => { b.inert = k; });
  };
  function baslangicaDon() {
    if (zaman) clearTimeout(zaman); zaman = null;
    haritalar.forEach((h) => h.sifirla());
    olaylar?.querySelectorAll(".d1-olay").forEach((o) => o.classList.remove("d1-olay--oldu", "d1-olay--simdi"));
    ed.vurgula(null);
    if (calisiyor) kilitle(false);
  }

  const kareGoster = (h: number, k: D1Kare, olaySayisi: number) => {
    if (secili !== h) sekmeSec(h);
    haritalar[h].goster(k);
    ed.vurgula(k.yol);
    if (olaylar && k.ne === "olay") {
      const li = [...olaylar.children];
      li.forEach((o, i) => { o.classList.toggle("d1-olay--oldu", i < olaySayisi); o.classList.toggle("d1-olay--simdi", i === olaySayisi); });
    }
  };

  const sonucuGoster = (sonuc: D1Sonuc) => {
    kilitle(false);
    ed.vurgula(null);
    if (!sonuc.basarili) {
      const h = sonuc.haritalar.findIndex((x) => !x.basarili);
      const neresi = sonuc.haritalar.length > 1 ? ` (${h + 1}. harita)` : "";
      durum.yaz(`${d1Ileti(sonuc.haritalar[h].sebep ?? "hedef_eksik")}${neresi}`, "hata");
      return;
    }
    if (gosteri) { durum.yaz("İşte böyle!", "dogru"); if (!bittiMi) { bittiMi = true; olay.bitti(null); } return; }
    const yildiz = blokSahnesiYildizi(sonuc.blok, s.enAz);
    durum.yaz(yildiz === 3 ? "Harika, en kısa programı buldun!" : `Görev tamam! ${s.enAz} blokla üç yıldız alabilirsin.`, "dogru");
    olay.bitti(yildiz);
  };

  const calistir = () => {
    if (calisiyor) return;
    const program = ed.program();
    if (!program.length) { durum.yaz("Önce birkaç blok ekle.", "hata"); return; }
    baslangicaDon();
    const sonuc = d1Calistir(sahneDunyasi(d, s), program);
    kilitle(true);
    durum.yaz("Robi çalışıyor…");
    /* her haritanın kareleri sırayla; bir harita geçmezse orada durur */
    const kuyruk: { h: number; k: D1Kare; olay: number }[] = [];
    for (const [h, hs] of sonuc.haritalar.entries()) {
      let olaySayisi = 0;
      for (const k of hs.sahne.kareler) { kuyruk.push({ h, k, olay: olaySayisi }); if (k.ne === "olay") olaySayisi++; }
      if (!hs.basarili) break;
    }
    let i = 0;
    const adim = () => {
      if (!calisiyor) return;
      if (i >= kuyruk.length) { sonucuGoster(sonuc); return; }
      const q = kuyruk[i++];
      kareGoster(q.h, q.k, q.olay);
      if (d1Ayar.adimSuresi > 0) zaman = setTimeout(adim, d1Ayar.adimSuresi);
    };
    if (d1Ayar.adimSuresi > 0) adim();
    else { while (calisiyor && i < kuyruk.length) adim(); adim(); }
  };
  calistirD.addEventListener("click", calistir);
  bastanD.addEventListener("click", () => { baslangicaDon(); durum.yaz(""); });
  temizleD.addEventListener("click", () => { ed.temizle(); durum.yaz(ed.blokSayisi() ? "Kilitli bloklar yerinde kaldı." : ""); });

  if (gosteri) {
    if (d1Ayar.adimSuresi > 0) zaman = setTimeout(calistir, 700); else calistir();
  }
  return () => { calisiyor = false; if (zaman) clearTimeout(zaman); if (d1Etkin.duzenleyici === ed) d1Etkin.duzenleyici = null; };
}

/* ======================= kod sahnesi ======================= */
const ANAHTAR = new Set(["void", "int", "for", "while", "if", "else", "return", "bool", "true", "false"]);
/** C++ metnini renkli parçalara böler (yorum, anahtar sözcük, sayı, işlev adı) */
export function kodBoya(metin: string): Node[] {
  const parcalar: Node[] = [];
  const re = /(\/\/[^\n]*)|([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()|([A-Za-z_][A-Za-z0-9_]*)|(\d+)/g;
  let son = 0, m: RegExpExecArray | null;
  while ((m = re.exec(metin))) {
    if (m.index > son) parcalar.push(document.createTextNode(metin.slice(son, m.index)));
    const [tum, yorum, islev, ad, sayi] = m;
    const sinif = yorum ? "yorum" : islev ? (ANAHTAR.has(islev) ? "anahtar" : "islev") : ad ? (ANAHTAR.has(ad) ? "anahtar" : "") : sayi ? "sayi" : "";
    parcalar.push(sinif ? el("span", `d1-kod-${sinif}`, {}, tum) : document.createTextNode(tum));
    son = m.index + tum.length;
  }
  if (son < metin.length) parcalar.push(document.createTextNode(metin.slice(son)));
  return parcalar;
}

export function kodSahnesiKur(alan: HTMLElement, d: DuzeyBirDersi, s: KodSahnesi, olay: SahneOlayi): Temizleyici {
  const k = d.kod!;
  const metin = kodMetni(d, s);
  const durum = durumSatiri();
  const kaynak = d.sahneler[s.kaynak - 1];
  const pre = el("pre", "d1-kod", { "aria-label": `${kaynak?.ad ?? ""} programının C++ hâli`, tabindex: "0" }, el("code", "", {}, ...kodBoya(metin)));
  const secenekler = el("div", "d1-soru-secenekler", { role: "group", "aria-label": k.soru });
  let deneme = 0;
  /* doğru cevap çoğunlukla ilk sırada: seçenekler karıştırılır */
  karistir(k.secenekler.map((m, n) => ({ m, n })), 5 + d.kimlik.length).forEach(({ m, n }) => {
    const b = el("button", "d1-secenek", { type: "button", "data-no": String(n) }, m) as HTMLButtonElement;
    b.addEventListener("click", () => {
      deneme++;
      if (n !== k.dogru) { b.disabled = true; b.classList.add("d1-secenek--yanlis"); b.prepend(el("span", "d1-isaret-simge", { "aria-hidden": "true" }, "✗ ")); durum.yaz("Koda bir daha bak.", "hata"); return; }
      secenekler.querySelectorAll("button").forEach((x) => { (x as HTMLButtonElement).disabled = true; });
      b.classList.add("d1-secenek--dogru"); b.prepend(el("span", "d1-isaret-simge", { "aria-hidden": "true" }, "✓ "));
      durum.yaz(k.aciklama ?? "Doğru!", "dogru");
      olay.bitti(kodSahnesiYildizi(deneme));
    });
    secenekler.append(b);
  });
  alan.replaceChildren(el("div", "d1-kod-sahnesi", {},
    el("p", "d1-kod-not", {}, `${kaynak?.ad ?? "Önceki sahne"} sahnesindeki program, gerçek robotların dili C++ ile böyle yazılır. Kod yalnız okunur.`),
    pre,
    el("section", "d1-soru", {}, el("h3", "", {}, k.soru), secenekler, durum.p)));
  return () => {};
}

/* ======================= kart sahnesi ======================= */
/** gorseller: Robi'nin her anlatım cümlesine eşlik eden kodla çizilmiş görselin adı (yoksa null) */
export function kartSahnesiKur(alan: HTMLElement, _d: DuzeyBirDersi, s: KartSahnesi, olay: SahneOlayi, gorseller: (string | null)[] = []): Temizleyici {
  const gosteri = s.rol === "gosteri";
  /* Düzey I'de üç seçenekli sorular karışık gelir, yanlış cevap nazikçe açıklanır */
  const veri: EtkinlikVerisi = s.veri.tur === "sec" ? { ...s.veri, karisik: true, nazik: true } : s.veri;
  const durum = durumSatiri();
  const balonlar = el("div", "d1-balonlar", { "aria-live": "polite" });
  const etk = el("div", `etk-alan etk-alan--${veri.tur}`, {});
  const cubuk = el("div", "etk-cubuk-ic", {});
  const ilerleme = el("div", "etk-cubuk", { role: "progressbar", "aria-label": "İlerleme", "aria-valuemin": "0", "aria-valuemax": "1", "aria-valuenow": "0" }, cubuk);
  const cizimYeri = el("div", "d1-gosteri-cizim", {});
  alan.replaceChildren(el("div", "d1-kart-sahnesi", {}, cizimYeri, balonlar, ilerleme, etk, durum.p));

  let hata = 0, bitti = false, kapat: Temizleyici = () => {};
  const zamanlar: ReturnType<typeof setTimeout>[] = [];
  const baslat = () => {
    kapat = etkinlikKur(etk, veri, {
      hata(m) { if (bitti) return; hata++; durum.yaz(m, "hata"); },
      dogru(m = "") { if (bitti) return; durum.yaz(m, "dogru"); },
      ilerleme(b, t) {
        ilerleme.setAttribute("aria-valuemax", String(t)); ilerleme.setAttribute("aria-valuenow", String(b));
        cubuk.style.width = `${t ? (b / t) * 100 : 0}%`;
      },
      bitti() {
        if (bitti) return;
        bitti = true;
        olay.bitti(gosteri ? null : etkinlikYildizi(hata));
      }
    });
  };

  const cumleler = veri.onGosteri ?? [];
  if (!cumleler.length) baslat();
  else {
    /* Robi'nin balonları birer birer; "Atla" ile hemen etkinliğe geçilir */
    let n = 0, basladi = false;
    const gec = el("button", "atolye-dugme d1-balon-atla", { type: "button" }, "Atla") as HTMLButtonElement;
    const basla = () => { if (basladi) return; basladi = true; zamanlar.forEach(clearTimeout); gec.remove(); cizimYeri.replaceChildren(); balonlar.replaceChildren(...cumleler.map((c) => balon(c, "d1-balon--kucuk"))); baslat(); };
    const sonraki = () => {
      if (basladi) return;
      if (n >= cumleler.length) { basla(); return; }
      const g = gorseller[n], c = cumleler[n++];
      const svg = g ? SVG_CIZIMLERI.get(g) : undefined;
      if (svg) cizimYeri.innerHTML = svg;
      else if (g && gorselAdiMi(g) && !EKSIK_GORSELLER.includes(g)) cizimYeri.replaceChildren(el("img", "", { src: `gorsel/duzey1/${g}.webp`, alt: "", width: "640", height: "480", decoding: "async", draggable: "false" })); // dosyalı resim (Gemini)
      balonlar.insertBefore(balon(c), gec);
      seslendir(c);
      if (d1Ayar.balonSuresi > 0) zamanlar.push(setTimeout(sonraki, d1Ayar.balonSuresi)); else sonraki();
    };
    gec.addEventListener("click", basla);
    balonlar.append(gec);
    sonraki();
  }
  return () => { zamanlar.forEach(clearTimeout); kapat(); };
}
