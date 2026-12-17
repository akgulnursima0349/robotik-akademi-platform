/* Etkinlik sayfası: Bilgisayarla Tanışma ve İlk Robotum atölyelerinin dersleri burada açılır. Adres: etkinlik.html#<ders>.
   Yönerge ekranda yazılıdır ve "Dinle" ile sesli okunur. Yıldızlar hatalara göre verilir ve tarayıcıda saklanır
   (sra-etkinlik-v1); portalda giriş yapmış öğrencide kayıt buluta eşitlenir, öğretmen sınıf raporunda görür. */
import "../arayuz/yazitipi/yazitipleri.css";
import "../arayuz/stil.css";
import "../atolye/atolye.css";
import "./etkinlik.css";
import {
  ETKINLIK_KAYIT_ANAHTARI, ETKINLIK_OGREN, etkinlikBirlestir, etkinlikDersi, etkinlikKaydiDuzelt, etkinlikSonraki, etkinlikYeri, etkinlikYildizi,
  type EtkinlikDersi, type EtkinlikKaydi
} from "@sra/mufredat/etkinlik";
import { baglantiKur, IlerlemeEsitleyici, Ogrenci, Oturum, type PlatformAyari } from "@sra/bulut";
import { el, seslendir } from "../arayuz/el";
import { platformSeridi } from "@sra/tasarim/serit";
import { etkinlikKur, yonAyari } from "./turler";

declare global { interface Window { SRA_AYAR?: PlatformAyari } }
let esitleyici: IlerlemeEsitleyici<EtkinlikKaydi> | null = null;

/* ---------- kayıt ---------- */
let bellek: EtkinlikKaydi | null = null; // depolama kapalıysa bu ziyaretin kaydı
export function kayitOku(): EtkinlikKaydi {
  try {
    const ham = localStorage.getItem(ETKINLIK_KAYIT_ANAHTARI);
    if (ham) return etkinlikKaydiDuzelt(JSON.parse(ham));
  } catch { /* bozuk ya da kapalı depolama */ }
  return bellek ? structuredClone(bellek) : { gorevler: {} };
}
function yereleYaz(k: EtkinlikKaydi) { bellek = k; try { localStorage.setItem(ETKINLIK_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* gizli pencere: yalnız bu ziyaret */ } }
function kayitYaz(k: EtkinlikKaydi) { yereleYaz(k); esitleyici?.degisti(0); }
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
  const e = new IlerlemeEsitleyici<EtkinlikKaydi>(oturum, "etkinlik", { veri: () => kayitOku(), birlestir: (u) => yereleYaz(etkinlikBirlestir(kayitOku(), u)) });
  esitleyici = e;
  await e.baslat();
  /* buluttan gelen yıldızlar kilidi açabilir: yalnız kilitli derste yeniden çiz (oynanan etkinlik bozulmasın) */
  const d = suankiDers();
  if (d && kok.querySelector(".etk-kilit") && dersAcik(d.kimlik, kayitOku())) goster();
}

/** modülün ilk dersi hep açık; sonrakiler bir öncekinin yıldızıyla açılır */
export function dersAcik(kimlik: string, k: EtkinlikKaydi): boolean {
  const y = etkinlikYeri(kimlik);
  if (!y) return false;
  return y.sira === 0 || (k.gorevler[y.modul.dersler[y.sira - 1].kimlik]?.yildiz ?? 0) > 0;
}

/* ---------- sayfa ---------- */
const kok = document.getElementById("etkinlik")!;
const suankiDers = () => etkinlikDersi(decodeURIComponent(location.hash.slice(1)));
const atolyeAdresi = (d: EtkinlikDersi) => `../#atolye/${etkinlikYeri(d.kimlik)!.atolye.kimlik}`;
let temizle: (() => void) | null = null;

function yildizlar(n: number) {
  return el("span", "atolye-yildiz", { role: "img", "aria-label": `${n} yıldız` }, ..."★★★".split("").map((y, i) => el("span", i < n ? "dolu" : "", { "aria-hidden": "true" }, y)));
}

/** "Önce öğren": oyundan önce okunan kısa konu anlatımı. İlk kez oynanırken açık, bitmiş derste kapalı gelir. */
function ogrenBolumu(d: EtkinlikDersi, acik: boolean): HTMLElement | null {
  const o = ETKINLIK_OGREN[d.kimlik];
  if (!o) return null;
  const okunacak = [...o.metin, ...(o.adimlar ?? []), ...(o.biliyor ? ["Biliyor muydun? " + o.biliyor] : [])].join(" ");
  const govde = el("div", "etk-ogren-govde", {}, ...o.metin.map((p) => el("p", "", {}, p)));
  if (o.gorsel) govde.prepend(el("img", "etk-ogren-gorsel", { src: `../gorseller/${o.gorsel}.webp`, alt: "", width: "640", height: "480", loading: "lazy", decoding: "async" }));
  if (o.adimlar) govde.append(el("ol", "etk-ogren-adimlar", {}, ...o.adimlar.map((a) => el("li", "", {}, a))));
  if (o.biliyor) govde.append(el("aside", "etk-biliyor", {}, el("strong", "", {}, "Biliyor muydun?"), el("p", "", {}, o.biliyor)));
  if ("speechSynthesis" in window) {
    const dinle = el("button", "etk-dinle", { type: "button", "aria-label": "Konu anlatımını sesli dinle" }, "🔊 Dinle");
    dinle.addEventListener("click", () => seslendir(okunacak));
    govde.append(dinle);
  }
  const bolum = el("details", "etk-ogren", { id: "etk-ogren" }, el("summary", "", {}, el("span", "etk-ogren-etiket", {}, "Önce öğren"), el("span", "etk-ogren-konu", {}, d.ogretir)), govde);
  (bolum as HTMLDetailsElement).open = acik;
  return bolum;
}

function ders(d: EtkinlikDersi) {
  temizle?.(); temizle = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const k = kayitOku(), y = etkinlikYeri(d.kimlik)!;
  const yildiz = k.gorevler[d.kimlik]?.yildiz ?? 0;
  document.title = `${d.ad} · ${y.atolye.ad}`;

  const ust = platformSeridi({ kok: "../", atolyeAdresi: `#atolye/${y.atolye.kimlik}`, atolye: y.atolye.ad, baslik: d.ad, konum: `${y.modul.ad} · ${y.sira + 1}/${y.modul.dersler.length}`, sonAdres: `oyun/etkinlik.html#${d.kimlik}` });
  const dinle = el("button", "etk-dinle", { type: "button", id: "etk-dinle", "aria-label": "Yönergeyi sesli dinle" }, "🔊 Dinle");
  dinle.addEventListener("click", () => seslendir(d.yonerge));
  const bas = el("div", "etk-bas", {},
    el("p", "atolye-etiket", {}, d.ogretir),
    el("h1", "", { id: "etk-baslik", tabindex: "-1" }, d.ad),
    yildizlar(yildiz));
  const yonerge = el("div", "etk-yonerge", {}, el("p", "", { id: "etk-yonerge" }, d.yonerge), "speechSynthesis" in window ? dinle : null);

  if (!dersAcik(d.kimlik, k)) {
    const onceki = y.modul.dersler[y.sira - 1];
    kok.replaceChildren(ust, el("main", "atolye etk", {}, el("section", "atolye-kart etk-kilit", {}, bas,
      el("p", "atolye-ipucu atolye-ipucu--kilit", {}, `Bu oyun, bir öncekini (${onceki.ad}) bitirince açılır.`),
      el("div", "atolye-dugmeler", {}, el("a", "atolye-dugme atolye-dugme--ana", { href: `#${onceki.kimlik}` }, `${onceki.ad} oyununa git`)))));
    return;
  }

  const cubuk = el("div", "etk-cubuk-ic", {});
  const ilerleme = el("div", "etk-cubuk", { role: "progressbar", "aria-label": "İlerleme", "aria-valuemin": "0", "aria-valuemax": "1", "aria-valuenow": "0", id: "etk-ilerleme" }, cubuk);
  const durum = el("p", "etk-durum", { id: "etk-durum", "aria-live": "polite" });
  const alan = el("div", `etk-alan etk-alan--${d.veri.tur}`, { id: "etk-alan" });
  const sonuc = el("div", "etk-sonuc", { id: "etk-sonuc" });
  const kart = el("section", "atolye-kart etk-kart-ana", { "aria-labelledby": "etk-baslik" }, bas, ogrenBolumu(d, yildiz === 0), yonerge, ilerleme, alan, durum, sonuc);
  kok.replaceChildren(ust, el("main", "atolye etk", {}, kart));

  let hata = 0, bitti = false;
  const yeniden = () => ders(d);
  temizle = etkinlikKur(alan, d.veri, {
    hata(mesaj) { if (bitti) return; hata++; durum.textContent = mesaj; durum.className = "etk-durum etk-durum--hata"; },
    dogru(mesaj = "") { if (bitti) return; durum.textContent = mesaj; durum.className = "etk-durum etk-durum--dogru"; },
    ilerleme(biten, toplam) {
      ilerleme.setAttribute("aria-valuemax", String(toplam)); ilerleme.setAttribute("aria-valuenow", String(biten));
      ilerleme.setAttribute("aria-valuetext", `${toplam} adımdan ${biten}`);
      cubuk.style.width = `${toplam ? (biten / toplam) * 100 : 0}%`;
    },
    bitti() {
      if (bitti) return;
      bitti = true;
      const kazanilan = etkinlikYildizi(hata);
      const x = kayitOku();
      const yeni = Math.max(x.gorevler[d.kimlik]?.yildiz ?? 0, kazanilan);
      x.gorevler[d.kimlik] = { yildiz: yeni };
      kayitYaz(x);
      bas.querySelector(".atolye-yildiz")?.replaceWith(yildizlar(yeni));
      const sonraki = etkinlikSonraki(d.kimlik);
      const ileri = sonraki
        ? el("a", "atolye-dugme atolye-dugme--ana", { href: `#${sonraki.kimlik}`, id: "etk-sonraki" }, "Sonraki oyun")
        : el("a", "atolye-dugme atolye-dugme--ana", { href: atolyeAdresi(d), id: "etk-sonraki" }, "Atölyeye dön");
      const tekrar = el("button", "atolye-dugme", { type: "button", id: "etk-tekrar" }, "Yeniden oyna");
      tekrar.addEventListener("click", yeniden);
      durum.textContent = "";
      const basari = el("div", "etk-basari", { tabindex: "-1", role: "status" },
        el("p", "etk-basari-simge", { "aria-hidden": "true" }, "🎉"),
        el("h2", "", {}, "Başardın!"),
        yildizlar(kazanilan),
        el("p", "", {}, d.sonuc),
        kazanilan < 3 ? el("p", "etk-not", {}, "Daha az yanlışla üç yıldız toplayabilirsin. İstersen yeniden oyna.") : null,
        el("div", "atolye-dugmeler", {}, ileri, tekrar));
      sonuc.replaceChildren(basari);
      basari.focus();
      seslendirIstege("Başardın!");
    }
  });
}

/** yönergeyi dinleyen öğrenciye sonucu da sesli söyle */
let dinledi = false;
document.addEventListener("click", (e) => { if ((e.target as Element).closest?.("#etk-dinle")) dinledi = true; });
function seslendirIstege(metin: string) { if (dinledi) seslendir(metin); }

function goster() {
  const d = suankiDers();
  if (!d) {
    /* bilinmeyen ders: atölye adı adreste varsa oraya, yoksa platforma */
    const a = decodeURIComponent(location.hash.slice(1));
    location.replace(a === "ilk-robot" || a === "bilgisayar" ? `../#atolye/${a}` : "../");
    return;
  }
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
(window as unknown as { __etkinlik: unknown }).__etkinlik = { kayitOku, yonAyari };
