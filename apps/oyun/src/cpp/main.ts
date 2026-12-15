/* C++ Atölyesi (ortaokul): portaldaki atölyenin dersleri burada açılır. Adres: cpp.html#<ders>.
   Solda anlatım, örnek ve görev; sağda düzenleyici, girdi kutusu ve çıktı. Program tarayıcıda, ayrı bir iş parçacığında
   çalışır (sayfa donmaz). "Kontrol et" programı görevin girdileriyle çalıştırıp çıktıyı beklenenle karşılaştırır.
   Yıldızlar ve son program tarayıcıda saklanır (sra-cpp-v1); portalda giriş yapmış öğrencide kayıt buluta eşitlenir,
   öğretmen sınıf raporunda C++ derslerini görür. */
import "../arayuz/yazitipi/yazitipleri.css";
import "../arayuz/stil.css";
import "../atolye/atolye.css";
import "./cpp.css";
import { CPP_KAYIT_ANAHTARI, CPP_MODULLERI, cppBirlestir, cppDersi, cppSonraki, type CppDersi, type CppKaydi } from "@sra/mufredat/cpp";
import { baglantiKur, IlerlemeEsitleyici, Ogrenci, Oturum, type PlatformAyari } from "@sra/bulut";
import { el } from "../arayuz/el";
import { platformSeridi } from "@sra/tasarim/serit";
import type { CppSonucu } from "./calistir";
import { ciktiDuzle } from "./karsilastir";

declare global { interface Window { SRA_AYAR?: PlatformAyari } }
const ATOLYE_ADRESI = "../#atolye/cpp";
let esitleyici: IlerlemeEsitleyici<CppKaydi> | null = null;

/* ---------- kayıt ---------- */
let bellek: CppKaydi | null = null; // depolama kapalıysa bu ziyaretin kaydı
export function kayitOku(): CppKaydi {
  try {
    const v = JSON.parse(localStorage.getItem(CPP_KAYIT_ANAHTARI) ?? "null");
    if (v && typeof v === "object") return { gorevler: v.gorevler ?? {}, programlar: v.programlar ?? {} };
  } catch { /* bozuk ya da kapalı depolama */ }
  return bellek ? structuredClone(bellek) : { gorevler: {}, programlar: {} };
}
function yereleYaz(k: CppKaydi) { bellek = k; try { localStorage.setItem(CPP_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* gizli pencere: yalnız bu ziyaret */ } }
function kayitYaz(k: CppKaydi) { yereleYaz(k); esitleyici?.degisti(0); }
async function kaydiBekle() {
  if (!esitleyici) return;
  await Promise.race([esitleyici.yaz(), new Promise((r) => setTimeout(r, 4000))]);
}

/** Portalda giriş yapmış öğrenci: buluttaki kaydı çek, bu cihazınkiyle birleştir, sonra her değişikliği yaz */
async function bulutaBaglan() {
  const b = baglantiKur(window.SRA_AYAR);
  if (!b) return;
  const oturum = new Oturum(b);
  try { if (!((await oturum.kim()) instanceof Ogrenci)) return; } catch { return; }
  const e = new IlerlemeEsitleyici<CppKaydi>(oturum, "cpp", { veri: () => kayitOku(), birlestir: (u) => yereleYaz(cppBirlestir(kayitOku(), u)) });
  esitleyici = e;
  await e.baslat();
  /* buluttan gelen yıldızlar kilitleri açabilir; düzenleyicide yazılanı silmemek için yalnız kilitli dersi yeniden çiz */
  const d = suankiDers();
  if (d && kok.querySelector(".cpp-kilit") && dersAcik(d.kimlik, kayitOku())) goster();
}

/** dersin açık olup olmadığı: modülün ilk dersi hep açık, sonrakiler bir öncekinin yıldızıyla */
export function dersAcik(kimlik: string, k: CppKaydi): boolean {
  for (const m of CPP_MODULLERI) {
    const i = m.dersler.findIndex((x) => x.kimlik === kimlik);
    if (i < 0) continue;
    return i === 0 || (k.gorevler[m.dersler[i - 1].kimlik]?.yildiz ?? 0) > 0;
  }
  return false;
}

/* ---------- programı çalıştırmak ---------- */
let isci: Worker | null = null;
let istekNo = 0;
const SURE_DOLDU = (): CppSonucu => ({ cikti: "", hata: { tur: "sure", mesaj: "Program bitmedi: çok uzun sürdü. Bir döngü hiç durmuyor olabilir.", satir: 0 }, uyarilar: [] });

async function yerindeCalistir(kod: string, girdiler: string[]): Promise<CppSonucu[]> {
  const { cppCalistir } = await import("./calistir");
  const s: CppSonucu[] = [];
  for (const g of girdiler) { const x = cppCalistir(kod, g); s.push(x); if (x.hata?.tur === "derleme") break; }
  return s;
}

/** Programı her girdiyle sırayla çalıştırır; derlenmezse tek sonuç (derleme hatası) döner */
function calistir(kod: string, girdiler: string[]): Promise<CppSonucu[]> {
  if (typeof Worker === "undefined") return yerindeCalistir(kod, girdiler);
  try { isci ??= new Worker(new URL("./isci.ts", import.meta.url), { type: "module" }); }
  catch { return yerindeCalistir(kod, girdiler); }
  const w = isci, no = ++istekNo;
  return new Promise((coz) => {
    const bitir = (s: CppSonucu[]) => { clearTimeout(zaman); w.removeEventListener("message", mesaj); w.removeEventListener("error", hata); coz(s); };
    /* yorumlayıcının adım sınırı programı durdurur; bu yalnız iş parçacığı yanıt vermezse */
    const zaman = setTimeout(() => { w.terminate(); if (isci === w) isci = null; bitir(girdiler.map(SURE_DOLDU)); }, 20000);
    const mesaj = (e: MessageEvent<{ no: number; sonuclar: CppSonucu[] }>) => { if (e.data?.no === no) bitir(e.data.sonuclar); };
    const hata = () => { w.terminate(); if (isci === w) isci = null; void yerindeCalistir(kod, girdiler).then(bitir); };
    w.addEventListener("message", mesaj);
    w.addEventListener("error", hata);
    w.postMessage({ no, kod, girdiler });
  });
}

/* ---------- sayfa ---------- */
const kok = document.getElementById("cpp")!;
const modulu = (d: CppDersi) => CPP_MODULLERI.find((m) => m.dersler.includes(d))!;
const suankiDers = () => cppDersi(decodeURIComponent(location.hash.slice(1)));

/** `ters tırnak` arası kod olarak */
function kodlu(metin: string): (Node | string)[] {
  return metin.split("`").map((p, i) => (i % 2 ? el("code", "", {}, p) : p));
}
function yildizlar(n: number) {
  return el("span", "atolye-yildiz", { "aria-label": `${n} yıldız` }, ..."★★★".split("").map((y, i) => el("span", i < n ? "dolu" : "", {}, y)));
}
const hataYazisi = (h: NonNullable<CppSonucu["hata"]>) =>
  `${h.tur === "derleme" ? "Derleme hatası" : h.tur === "calisma" ? "Çalışırken hata" : "Süre doldu"}${h.satir > 0 ? ` (${h.satir}. satır)` : ""}: ${h.mesaj}`;
const girdiGoster = (g: string) => (g.trim() ? g : "(girdi yok)");

function ders(d: CppDersi) {
  const k = kayitOku(), m = modulu(d), sira = m.dersler.indexOf(d) + 1;
  const yildiz = k.gorevler[d.kimlik]?.yildiz ?? 0, acik = dersAcik(d.kimlik, k);
  document.title = `${d.ad} · C++ Atölyesi`;
  let ipucuAcildi = false;

  /* sol: anlatım, örnek, görev */
  const ornekCikti = el("pre", "cpp-cikti cpp-cikti--ornek", { hidden: "" });
  const ornekDugme = el("button", "atolye-dugme", { type: "button", id: "cpp-ornek-calistir" }, "Örneği çalıştır");
  ornekDugme.addEventListener("click", async () => {
    ornekDugme.disabled = true;
    const [s] = await calistir(d.ornek, [d.ornekGirdi ?? ""]);
    ornekDugme.disabled = false;
    ornekCikti.hidden = false;
    ornekCikti.textContent = s.hata ? hataYazisi(s.hata) : s.cikti || "(program bir şey yazmadı)";
  });
  const ilk = d.testler[0];
  const ipucu = el("details", "cpp-ipucu", {}, el("summary", "", {}, "İpucu"), el("p", "", {}, ...kodlu(d.ipucu)));
  ipucu.addEventListener("toggle", () => { if (ipucu.open) ipucuAcildi = true; });

  const anlat = el("section", "atolye-kart cpp-anlat", { "aria-labelledby": "cpp-baslik" },
    el("p", "atolye-etiket", {}, d.ogretir),
    el("h1", "", { id: "cpp-baslik", tabindex: "-1" }, d.ad),
    yildizlar(yildiz),
    ...d.anlatim.map((p) => el("p", "cpp-paragraf", {}, ...kodlu(p))),
    el("h2", "", {}, "Örnek"),
    el("pre", "cpp-kod", { tabindex: "0", "aria-label": "Örnek program" }, d.ornek.trimEnd()),
    d.ornekGirdi ? el("p", "cpp-not", {}, "Girdi: ", el("code", "", {}, d.ornekGirdi)) : null,
    el("div", "atolye-dugmeler", {}, ornekDugme),
    ornekCikti);
  const gorev = el("section", "atolye-kart cpp-gorev", { "aria-labelledby": "cpp-gorev-baslik" },
    el("h2", "", { id: "cpp-gorev-baslik" }, "Görev"),
    el("p", "atolye-gorev", {}, d.gorev),
    el("div", "cpp-ornek-io", {},
      ilk.girdi.trim() ? el("div", "", {}, el("h3", "", {}, "Örnek girdi"), el("pre", "cpp-cikti", {}, ilk.girdi)) : null,
      el("div", "", {}, el("h3", "", {}, "Beklenen çıktı"), el("pre", "cpp-cikti", {}, ilk.beklenen.trimEnd()))),
    ipucu);

  const ust = platformSeridi({ kok: "../", atolyeAdresi: "#atolye/cpp", atolye: "C++", baslik: d.ad, konum: `${m.ad} · ${sira}/${m.dersler.length}`, sonAdres: `oyun/cpp.html#${d.kimlik}` });
  const sol = el("div", "cpp-sol", {}, anlat, gorev);

  if (!acik) {
    const onceki = m.dersler[sira - 2];
    const kilit = el("section", "atolye-kart cpp-masa cpp-kilit", {},
      el("h2", "", {}, "Bu ders henüz kapalı"),
      el("p", "atolye-ipucu atolye-ipucu--kilit", {}, `Bu ders, modüldeki bir önceki dersi (${onceki.ad}) bitirince açılır. Anlatımı ve örneği şimdiden okuyabilirsin.`),
      el("div", "atolye-dugmeler", {}, el("a", "atolye-dugme atolye-dugme--ana", { href: `#${onceki.kimlik}` }, `${onceki.ad} dersine git`)));
    kok.replaceChildren(ust, el("main", "atolye cpp", {}, el("div", "cpp-izgara", {}, sol, kilit)));
    return;
  }

  /* sağ: düzenleyici, girdi, düğmeler, çıktı */
  const kayitli = k.programlar[d.kimlik];
  const alan = el("textarea", "cpp-alan", { id: "cpp-kod", spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Programın", "aria-describedby": "cpp-kisayol", wrap: "off" });
  alan.value = typeof kayitli === "string" ? kayitli : d.baslangic;
  const satirlar = el("div", "cpp-satirlar", { "aria-hidden": "true" });
  const duzen = el("div", "cpp-duzen", {}, satirlar, alan);
  const girdi = el("textarea", "cpp-girdi", { id: "cpp-girdi", rows: "2", spellcheck: "false", "aria-label": "Girdi" });
  girdi.value = ilk.girdi;
  const calistirDugme = el("button", "atolye-dugme", { type: "button", id: "cpp-calistir" }, "Çalıştır");
  const kontrolDugme = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "cpp-kontrol" }, "Kontrol et");
  const sifirDugme = el("button", "atolye-dugme cpp-sifir", { type: "button", id: "cpp-sifirla" }, "Baştan başla");
  const cikti = el("pre", "cpp-cikti cpp-cikti--ana", { id: "cpp-cikti" }, "Programın çıktısı burada görünecek.");
  const ciktiKutusu = el("div", "cpp-cikti-kutu", { "aria-live": "polite" }, el("h3", "", {}, "Çıktı"), cikti);
  const sonuc = el("div", "cpp-sonuc", { id: "cpp-sonuc", "aria-live": "polite" });
  const masa = el("section", "atolye-kart cpp-masa", { "aria-label": "Kod masası" },
    el("div", "cpp-masa-ust", {}, el("h2", "", {}, "Programın"), el("span", "cpp-not", { id: "cpp-kisayol" }, "Ctrl+Enter çalıştırır · Esc, ardından Tab düzenleyiciden çıkar")),
    duzen,
    el("label", "cpp-etiket", { for: "cpp-girdi" }, "Girdi (cin buradan okur)"),
    girdi,
    el("div", "atolye-dugmeler", {}, kontrolDugme, calistirDugme, sifirDugme),
    ciktiKutusu,
    sonuc);
  kok.replaceChildren(ust, el("main", "atolye cpp", {}, el("div", "cpp-izgara", {}, sol, masa)));

  let hataliSatir = 0;
  const numarala = () => {
    const n = alan.value.split("\n").length;
    if (satirlar.childElementCount !== n || hataliSatir) {
      satirlar.replaceChildren(...Array.from({ length: n }, (_, i) => el("span", i + 1 === hataliSatir ? "hata" : "", {}, String(i + 1))));
    }
    satirlar.scrollTop = alan.scrollTop;
  };
  const isaretle = (satir: number) => { hataliSatir = satir; satirlar.replaceChildren(); numarala(); };
  numarala();
  alan.addEventListener("scroll", () => { satirlar.scrollTop = alan.scrollTop; });

  let kayitZamani: ReturnType<typeof setTimeout> | null = null;
  const programiKaydet = () => {
    if (kayitZamani) { clearTimeout(kayitZamani); kayitZamani = null; }
    const x = kayitOku();
    if (x.programlar[d.kimlik] === alan.value) return;
    x.programlar[d.kimlik] = alan.value;
    kayitYaz(x);
  };
  alan.addEventListener("input", () => {
    if (hataliSatir) isaretle(0); else numarala();
    if (kayitZamani) clearTimeout(kayitZamani);
    kayitZamani = setTimeout(programiKaydet, 700);
  });

  /* Tab iki boşluk girer; Esc'ten sonraki Tab odağı bırakır. Enter satırın girintisini korur. */
  let kacis = false;
  alan.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); void calistirTek(); return; }
    if (e.key === "Escape") { kacis = true; return; }
    if (e.key === "Tab" && !e.shiftKey && !kacis) { e.preventDefault(); alan.setRangeText("  ", alan.selectionStart, alan.selectionEnd, "end"); alan.dispatchEvent(new Event("input")); return; }
    kacis = false;
    if (e.key === "Enter" && !e.shiftKey && alan.selectionStart === alan.selectionEnd) {
      const bas = alan.value.lastIndexOf("\n", alan.selectionStart - 1) + 1;
      const girinti = /^ */.exec(alan.value.slice(bas, alan.selectionStart))![0] + (alan.value[alan.selectionStart - 1] === "{" ? "  " : "");
      e.preventDefault();
      alan.setRangeText("\n" + girinti, alan.selectionStart, alan.selectionEnd, "end");
      alan.dispatchEvent(new Event("input"));
    }
  });
  alan.addEventListener("blur", () => { kacis = false; programiKaydet(); });

  const mesgul = (m: boolean) => { for (const b of [calistirDugme, kontrolDugme, sifirDugme]) b.disabled = m; masa.toggleAttribute("aria-busy", m); };
  const uyariYaz = (s: CppSonucu) => s.uyarilar.length ? "\n\n" + s.uyarilar.map((u) => `Uyarı${u.satir > 0 ? ` (${u.satir}. satır)` : ""}: ${u.mesaj}`).join("\n") : "";

  async function calistirTek() {
    mesgul(true); sonuc.replaceChildren();
    cikti.textContent = "Çalışıyor…"; cikti.className = "cpp-cikti cpp-cikti--ana";
    const [s] = await calistir(alan.value, [girdi.value]);
    mesgul(false);
    isaretle(s.hata?.satir ?? 0);
    if (s.hata) { cikti.textContent = (s.cikti ? s.cikti.replace(/\n?$/, "\n\n") : "") + hataYazisi(s.hata); cikti.classList.add("cpp-cikti--hata"); }
    else cikti.textContent = (s.cikti || "(program bir şey yazmadı)") + uyariYaz(s);
  }

  async function kontrol() {
    programiKaydet();
    mesgul(true); sonuc.replaceChildren(el("p", "cpp-not", {}, "Kontrol ediliyor…"));
    const sonuclar = await calistir(alan.value, d.testler.map((x) => x.girdi));
    mesgul(false);
    const ilkS = sonuclar[0];
    isaretle(ilkS.hata?.tur === "derleme" ? ilkS.hata.satir : 0);
    if (ilkS.hata?.tur === "derleme") {
      cikti.textContent = hataYazisi(ilkS.hata); cikti.className = "cpp-cikti cpp-cikti--ana cpp-cikti--hata";
      sonuc.replaceChildren(el("p", "cpp-durum cpp-durum--hata", {}, "Program derlenmedi; önce yukarıdaki hatayı düzelt."));
      return;
    }
    cikti.className = "cpp-cikti cpp-cikti--ana";
    cikti.textContent = ilkS.hata ? (ilkS.cikti ? ilkS.cikti.replace(/\n?$/, "\n\n") : "") + hataYazisi(ilkS.hata) : (ilkS.cikti || "(program bir şey yazmadı)") + uyariYaz(ilkS);
    if (ilkS.hata) cikti.classList.add("cpp-cikti--hata");
    const gecti = d.testler.map((x, i) => !sonuclar[i].hata && ciktiDuzle(sonuclar[i].cikti) === ciktiDuzle(x.beklenen));
    const sayi = gecti.filter(Boolean).length;
    const satirlarListe = el("ol", "cpp-testler", {}, ...d.testler.map((x, i) => {
      const s = sonuclar[i];
      if (gecti[i]) return el("li", "gecti", {}, el("b", "", {}, `Test ${i + 1}: geçti`));
      return el("li", "kaldi", {},
        el("b", "", {}, `Test ${i + 1}: olmadı`),
        el("div", "cpp-karsilastir", {},
          el("div", "", {}, el("h4", "", {}, "Girdi"), el("pre", "cpp-cikti", {}, girdiGoster(x.girdi))),
          el("div", "", {}, el("h4", "", {}, "Beklenen"), el("pre", "cpp-cikti", {}, x.beklenen.trimEnd())),
          el("div", "", {}, el("h4", "", {}, "Senin programın"), el("pre", "cpp-cikti", {}, s.hata ? hataYazisi(s.hata) : (s.cikti.trimEnd() || "(bir şey yazmadı)")))));
    }));
    if (sayi < d.testler.length) {
      sonuc.replaceChildren(el("p", "cpp-durum cpp-durum--hata", {}, `${d.testler.length} testten ${sayi} tanesi geçti. Olmayan testte beklenen çıktıyla seninkini karşılaştır; harflere, boşluklara ve satırlara dikkat et.`), satirlarListe);
      return;
    }
    const kazanilan = ipucuAcildi ? 2 : 3;
    const x = kayitOku();
    x.programlar[d.kimlik] = alan.value;
    const yeni = Math.max(x.gorevler[d.kimlik]?.yildiz ?? 0, kazanilan);
    x.gorevler[d.kimlik] = { yildiz: yeni };
    kayitYaz(x);
    const sonraki = cppSonraki(d.kimlik);
    const ileri = sonraki
      ? el("a", "atolye-dugme atolye-dugme--ana", { href: `#${sonraki.kimlik}`, id: "cpp-sonraki" }, "Sonraki ders")
      : el("a", "atolye-dugme atolye-dugme--ana", { href: ATOLYE_ADRESI, id: "cpp-sonraki" }, "Atölyeye dön");
    const kart = el("div", "cpp-basari", { tabindex: "-1" },
      el("h3", "", {}, d.sonuc.baslik),
      yildizlar(kazanilan),
      el("p", "", {}, d.sonuc.metin),
      ipucuAcildi ? el("p", "cpp-not", {}, "İpucuna baktığın için bu sefer iki yıldız. İstersen ipucusuz yeniden dene.") : null,
      el("div", "atolye-dugmeler", {}, ileri));
    sonuc.replaceChildren(el("p", "cpp-durum cpp-durum--tamam", {}, `${d.testler.length} testin hepsi geçti.`), kart);
    const ustYildiz = anlat.querySelector(".atolye-yildiz");
    ustYildiz?.replaceWith(yildizlar(yeni));
    kart.focus();
  }

  calistirDugme.addEventListener("click", () => void calistirTek());
  kontrolDugme.addEventListener("click", () => void kontrol());
  sifirDugme.addEventListener("click", () => {
    if (alan.value !== d.baslangic && !confirm("Yazdığın kod silinip başlangıç koduna dönülsün mü?")) return;
    alan.value = d.baslangic;
    isaretle(0);
    programiKaydet();
    cikti.textContent = "Programın çıktısı burada görünecek."; cikti.className = "cpp-cikti cpp-cikti--ana";
    sonuc.replaceChildren();
    alan.focus();
  });
}

function goster() {
  const d = suankiDers();
  if (!d) { location.replace(ATOLYE_ADRESI); return; }
  ders(d);
  scrollTo(0, 0);
  kok.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
}
addEventListener("hashchange", goster);
goster();
void bulutaBaglan();
/* atölyeye dönen bağlantılar: bulut kaydı bitmeden sayfadan çıkılmasın */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || !esitleyici || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.getAttribute("href")?.startsWith("#")) return;
  e.preventDefault();
  void kaydiBekle().then(() => { location.href = a.href; });
});
/* uçtan uca testler için */
(window as unknown as { __cpp: unknown }).__cpp = { kayitOku };
