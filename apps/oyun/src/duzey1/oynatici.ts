/* Düzey I ders oynatıcısı (5-6. sınıf). Adresler: duzey1.html (ders listesi), #d1-2-3 (dersin girişi: hikâye ve kavram kartı),
   #d1-2-3/4 (4. sahne), #d1-2-3/son (ders sonu kartı). İlerleme yalnız bu tarayıcıda tutulur (sra-duzey1-v1), sunucuya gitmez.
   Bir sahneye, önceki sahnelerin hepsi bitince geçilir; dersler kilitli değildir (öğretmen sınıfı istediği derse götürür). */
import {
  DUZEY1_DERSLERI, dersEnCokYildiz, type DuzeyBirDersi, type DuzeyBirSahnesi
} from "@sra/mufredat/duzey1";
import { el, seslendir } from "../arayuz/el";
import { balon, blokSahnesiKur, kartSahnesiKur, kodSahnesiKur, type Temizleyici } from "./sahneler";

/* ---------- kayıt ---------- */
export const DUZEY1_KAYIT_ANAHTARI = "sra-duzey1-v1";
export interface DuzeyBirKaydi { dersler: Record<string, { sahneler: Record<string, number> }> }

/** ham kaydı doğrular: bilinmeyen ders ve sahneler, geçersiz yıldızlar atılır (gösteri sahnesi 0 yıldızla "geçildi" sayılır) */
export function duzeyBirKaydiDuzelt(v: unknown): DuzeyBirKaydi {
  const k: DuzeyBirKaydi = { dersler: {} };
  const dersler = (v as { dersler?: unknown } | null)?.dersler;
  if (!dersler || typeof dersler !== "object") return k;
  for (const d of DUZEY1_DERSLERI) {
    const s = (dersler as Record<string, { sahneler?: unknown }>)[d.kimlik]?.sahneler;
    if (!s || typeof s !== "object") continue;
    const sahneler: Record<string, number> = {};
    for (const sahne of d.sahneler) {
      const y = Number((s as Record<string, unknown>)[sahne.no]);
      if (Number.isFinite(y) && y >= 0) sahneler[sahne.no] = sahne.rol === "gosteri" ? 0 : Math.max(0, Math.min(3, Math.floor(y)));
    }
    if (Object.keys(sahneler).length) k.dersler[d.kimlik] = { sahneler };
  }
  return k;
}
let bellek: DuzeyBirKaydi | null = null;
export function kayitOku(): DuzeyBirKaydi {
  try {
    const ham = localStorage.getItem(DUZEY1_KAYIT_ANAHTARI);
    if (ham) return duzeyBirKaydiDuzelt(JSON.parse(ham));
  } catch { /* bozuk ya da kapalı depolama */ }
  return bellek ? structuredClone(bellek) : { dersler: {} };
}
function kayitYaz(k: DuzeyBirKaydi) { bellek = k; try { localStorage.setItem(DUZEY1_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* gizli pencere */ } }
/** sahneyi kaydeder; daha önce daha çok yıldız aldıysa onu korur */
export function sahneKaydet(kimlik: string, no: number, yildiz: number) {
  const k = kayitOku();
  const d = (k.dersler[kimlik] ??= { sahneler: {} });
  d.sahneler[no] = Math.max(d.sahneler[no] ?? 0, yildiz);
  kayitYaz(k);
}
const sahneYildizi = (k: DuzeyBirKaydi, d: DuzeyBirDersi, no: number) => k.dersler[d.kimlik]?.sahneler[no];
/** dersteki toplam yıldız (gösteri hariç) */
export const dersYildizi = (k: DuzeyBirKaydi, d: DuzeyBirDersi) => Object.values(k.dersler[d.kimlik]?.sahneler ?? {}).reduce((a, b) => a + b, 0);
/** kaç sahne bitti */
const bitenSahne = (k: DuzeyBirKaydi, d: DuzeyBirDersi) => d.sahneler.filter((s) => sahneYildizi(k, d, s.no) !== undefined).length;
/** n. sahne (1'den) açık mı: öncekilerin hepsi bitmiş olmalı */
export const sahneAcik = (k: DuzeyBirKaydi, d: DuzeyBirDersi, n: number) => d.sahneler.slice(0, n - 1).every((s) => sahneYildizi(k, d, s.no) !== undefined);

/* ---------- yardımcılar ---------- */
export const UNITELER: { no: string; ad: string }[] = [{ no: "1", ad: "Robot ve problem çözme" }, { no: "2", ad: "Blok kodlama" }];
const ROL_AD: Record<DuzeyBirSahnesi["rol"], string> = { gosteri: "İzle", rehberli: "Birlikte", serbest: "Sen yap", hata: "Hatayı bul", meydan: "Meydan okuma", kod: "Kod" };
export const dersBul = (kimlik: string) => DUZEY1_DERSLERI.find((d) => d.kimlik === kimlik);

/** `**kalın**` yazıyı kalın gösterir; başka biçimlendirme yok */
export function kalinla(metin: string): Node[] {
  return metin.split(/\*\*/).map((p, i) => (i % 2 ? el("strong", "", {}, p) : document.createTextNode(p)));
}
function yildizlar(n: number, en = 3) {
  return el("span", "atolye-yildiz", { role: "img", "aria-label": `${n} yıldız` }, ...Array.from({ length: en }, (_, i) => el("span", i < n ? "dolu" : "", { "aria-hidden": "true" }, "★")));
}
function dinleDugmesi(metin: string, ad: string) {
  if (!("speechSynthesis" in window)) return null;
  const b = el("button", "etk-dinle d1-dinle", { type: "button", "aria-label": ad }, "🔊 Dinle");
  b.addEventListener("click", () => seslendir(metin));
  return b;
}
const ust = (baslik: string, konum: string, geri: { adres: string; ad: string }) =>
  el("header", "d1-ust", {},
    el("a", "d1-ust-geri", { href: geri.adres, "aria-label": `${geri.ad} sayfasına dön` }, "← ", geri.ad),
    el("div", "d1-ust-baslik", {}, el("p", "d1-ust-konum", {}, konum), el("p", "d1-ust-ad", {}, baslik)));

/* ---------- oynatıcı ---------- */
export class DuzeyBirOynatici {
  private temizle: Temizleyici | null = null;
  constructor(readonly kok: HTMLElement, readonly platformAdresi = "../") {}

  /** adrese göre ekranı çizer */
  goster(hash = location.hash) {
    this.temizle?.(); this.temizle = null;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const [kimlik, parca] = decodeURIComponent(hash.replace(/^#/, "")).split("/");
    const d = kimlik ? dersBul(kimlik) : undefined;
    if (!d) this.liste();
    else if (!parca) this.giris(d);
    else if (parca === "son") this.son(d);
    else {
      const n = Number(parca);
      if (!Number.isInteger(n) || n < 1 || n > d.sahneler.length) this.giris(d);
      else if (!sahneAcik(kayitOku(), d, n)) this.sahne(d, d.sahneler.findIndex((s) => sahneYildizi(kayitOku(), d, s.no) === undefined) + 1);
      else this.sahne(d, n);
    }
    this.kok.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }

  /* ---- ders listesi ---- */
  private liste() {
    document.title = "Düzey I · Sivas Robotik";
    const k = kayitOku();
    const bolumler = UNITELER.map((u) => {
      const dersler = DUZEY1_DERSLERI.filter((d) => d.no.startsWith(`${u.no}.`));
      return el("section", "d1-unite", { "aria-labelledby": `d1-unite-${u.no}` },
        el("h2", "", { id: `d1-unite-${u.no}` }, `Ünite ${u.no} · ${u.ad}`),
        el("ol", "d1-ders-listesi", {}, ...dersler.map((d) => {
          const y = dersYildizi(k, d), en = dersEnCokYildiz(d), biten = bitenSahne(k, d);
          return el("li", "", {}, el("a", `d1-ders-kart${biten === d.sahneler.length ? " d1-ders-kart--bitti" : ""}`, { href: `#${d.kimlik}`, "data-ders": d.kimlik },
            el("span", "d1-ders-no", {}, d.no),
            el("span", "d1-ders-ad", {}, d.ad),
            el("span", "d1-ders-bilgi", {}, biten ? `${biten}/${d.sahneler.length} sahne · ★ ${y}/${en}` : `${d.sahneler.length} sahne`)));
        })));
    });
    this.kok.replaceChildren(
      ust("Düzey I", "5-6. sınıf", { adres: this.platformAdresi, ad: "Platform" }),
      el("main", "d1 d1-liste-sayfa", {},
        el("h1", "", { tabindex: "-1" }, "Düzey I dersleri"),
        el("p", "d1-giris-not", {}, "Robotları tanı, algoritma kur, bloklarla Robi'yi programla. Her ders kısa bir hikâye, bir kavram kartı ve sahnelerden oluşur."),
        ...bolumler));
  }

  /* ---- giriş: hikâye, kavram kartı, öğretmen notu ---- */
  private giris(d: DuzeyBirDersi) {
    document.title = `${d.no} ${d.ad} · Düzey I`;
    const k = kayitOku();
    const biten = bitenSahne(k, d);
    const devam = biten >= d.sahneler.length ? "son" : String(biten + 1);
    const kavram = el("section", "d1-kavram", { "aria-labelledby": "d1-kavram-baslik" },
      el("h2", "", { id: "d1-kavram-baslik" }, "Kavram kartı"),
      ...d.kavram.map((p) => el("p", "", {}, ...kalinla(p))),
      el("aside", "etk-biliyor d1-biliyor", {}, el("strong", "", {}, "Biliyor muydun?"), el("p", "", {}, d.biliyor)),
      dinleDugmesi([...d.kavram.map((p) => p.replace(/\*\*/g, "")), `Biliyor muydun? ${d.biliyor}`].join(" "), "Kavram kartını sesli dinle"));
    const ogretmen = el("details", "d1-ogretmen", {},
      el("summary", "", {}, "Öğretmene"),
      el("dl", "", {},
        el("dt", "", {}, "Öğrenme hedefi"), el("dd", "", {}, d.hedef),
        el("dt", "", {}, "Program kazanımı"), el("dd", "", {}, d.mebKod)),
      el("h3", "", {}, "Bilgisayarsız etkinlik (10 dk)"),
      el("ol", "", {}, ...d.etkinlik.map((e) => el("li", "", {}, ...kalinla(e)))),
      el("h3", "", {}, "Notlar"),
      el("ul", "", {}, ...d.ogretmen.map((e) => el("li", "", {}, e))));
    this.kok.replaceChildren(
      ust(d.ad, `Ders ${d.no}`, { adres: "#", ad: "Dersler" }),
      el("main", "d1 d1-giris", {},
        el("h1", "", { tabindex: "-1" }, d.ad),
        el("div", "d1-hikaye", {}, ...d.hikaye.map((h) => balon(h)), dinleDugmesi(d.hikaye.join(" "), "Robi'nin söylediklerini dinle")),
        kavram,
        el("div", "atolye-dugmeler", {}, el("a", "atolye-dugme atolye-dugme--ana d1-basla", { href: `#${d.kimlik}/${devam}` }, biten ? (devam === "son" ? "Ders sonuna git" : `${biten + 1}. sahneden devam et`) : "Sahnelere başla")),
        ogretmen));
  }

  /* ---- sahne ---- */
  private adimlar(d: DuzeyBirDersi, simdi: number) {
    const k = kayitOku();
    return el("ol", "d1-adimlar", { "aria-label": "Sahneler" }, ...d.sahneler.map((s, i) => {
      const n = i + 1, y = sahneYildizi(k, d, s.no);
      const acik = sahneAcik(k, d, n);
      const ad = `${n}. sahne: ${s.ad}${y !== undefined ? (s.rol === "gosteri" ? ", izlendi" : `, ${y} yıldız`) : acik ? "" : ", kilitli"}`;
      const ic = acik
        ? el("a", "d1-adim", { href: `#${d.kimlik}/${n}`, "aria-label": ad, ...(n === simdi ? { "aria-current": "step" } : {}) }, String(n))
        : el("span", "d1-adim d1-adim--kilit", { "aria-label": ad }, String(n));
      if (y !== undefined) ic.classList.add("d1-adim--bitti");
      return el("li", "", {}, ic);
    }));
  }

  private sahne(d: DuzeyBirDersi, n: number) {
    const s = d.sahneler[n - 1];
    document.title = `${s.ad} · ${d.no} ${d.ad}`;
    const onceki = sahneYildizi(kayitOku(), d, s.no);
    const ipucu = "ipucu" in s && s.ipucu ? s.ipucu : null;
    const ipucuMetni = el("p", "d1-ipucu", { hidden: "" }, "💡 ", ipucu ?? "");
    const ipucuD = ipucu ? el("button", "atolye-dugme d1-ipucu-dugme", { type: "button", "aria-expanded": "false" }, "İpucu") : null;
    ipucuD?.addEventListener("click", () => { const ac = ipucuMetni.hidden; ipucuMetni.hidden = !ac; ipucuD.setAttribute("aria-expanded", String(ac)); });
    const bas = el("div", "d1-sahne-bas", {},
      el("p", "d1-sahne-etiket", {}, el("span", `d1-rol d1-rol--${s.rol}`, {}, ROL_AD[s.rol]), ` Sahne ${n}/${d.sahneler.length}`),
      el("h1", "", { tabindex: "-1" }, s.ad),
      onceki !== undefined && s.rol !== "gosteri" ? yildizlar(onceki) : null);
    const yonerge = el("div", "d1-yonerge", {}, el("p", "", {}, s.yonerge), dinleDugmesi(s.yonerge, "Yönergeyi sesli dinle"), ipucuD);
    const alan = el("div", "d1-sahne-alani", {});
    const sonuc = el("div", "d1-sonuc", {});
    this.kok.replaceChildren(
      ust(d.ad, `Ders ${d.no}`, { adres: `#${d.kimlik}`, ad: "Ders" }),
      el("main", "d1 d1-sahne", { "data-sahne": String(n), "data-rol": s.rol }, this.adimlar(d, n), bas, yonerge, ipucuMetni, alan, sonuc));
    const ileriAdres = n < d.sahneler.length ? `#${d.kimlik}/${n + 1}` : `#${d.kimlik}/son`;
    const bitti = (yildiz: number | null) => {
      sahneKaydet(d.kimlik, s.no, yildiz ?? 0);
      const k = kayitOku();
      this.kok.querySelector(".d1-adimlar")?.replaceWith(this.adimlar(d, n));
      const ileri = el("a", "atolye-dugme atolye-dugme--ana d1-sonraki", { href: ileriAdres }, n < d.sahneler.length ? "Sonraki sahne" : "Dersi bitir");
      const panel = yildiz === null
        ? el("div", "d1-basari d1-basari--gosteri", { role: "status" }, el("div", "atolye-dugmeler", {}, ileri))
        : el("div", "d1-basari", { role: "status", tabindex: "-1" },
          el("p", "d1-basari-baslik", {}, yildiz === 3 ? "Harika!" : "Başardın!"), yildizlar(yildiz),
          yildiz < 3 ? el("p", "etk-not", {}, s.tur === "blok" ? "Daha az blokla üç yıldız alabilirsin. İstersen yeniden dene." : "Daha az yanlışla üç yıldız alabilirsin.") : null,
          el("div", "atolye-dugmeler", {}, ileri, this.yenidenDugmesi(d, n)));
      sonuc.replaceChildren(panel);
      if (yildiz !== null) {
        bas.querySelector(".atolye-yildiz")?.remove();
        bas.append(yildizlar(sahneYildizi(k, d, s.no) ?? yildiz));
        panel.focus();
      }
    };
    const olay = { bitti };
    this.temizle = s.tur === "blok" ? blokSahnesiKur(alan, d, s, olay) : s.tur === "kod" ? kodSahnesiKur(alan, d, s, olay) : kartSahnesiKur(alan, d, s, olay);
  }
  private yenidenDugmesi(d: DuzeyBirDersi, n: number) {
    const b = el("button", "atolye-dugme d1-yeniden", { type: "button" }, "Yeniden dene");
    b.addEventListener("click", () => { this.temizle?.(); this.sahne(d, n); this.kok.querySelector<HTMLElement>("h1")?.focus(); });
    return b;
  }

  /* ---- ders sonu ---- */
  private son(d: DuzeyBirDersi) {
    document.title = `Ders sonu · ${d.no} ${d.ad}`;
    const k = kayitOku();
    const biten = bitenSahne(k, d);
    if (biten < d.sahneler.length) { this.sahne(d, biten + 1); return; }
    const y = dersYildizi(k, d), en = dersEnCokYildiz(d);
    const i = DUZEY1_DERSLERI.indexOf(d);
    const sonraki = DUZEY1_DERSLERI[i + 1];
    const rozet = d.kimlik === "d1-2-8"
      ? el("div", "d1-rozet", { role: "img", "aria-label": "Blok Ustası rozeti" }, el("span", "d1-rozet-simge", { "aria-hidden": "true" }, "🏅"), el("span", "", {}, "Blok Ustası"))
      : null;
    this.kok.replaceChildren(
      ust(d.ad, `Ders ${d.no}`, { adres: "#", ad: "Dersler" }),
      el("main", "d1 d1-son", {},
        el("section", "atolye-kart d1-son-kart", { "aria-labelledby": "d1-son-baslik" },
          el("p", "atolye-etiket", {}, "Ders sonu"),
          el("h1", "", { id: "d1-son-baslik", tabindex: "-1" }, `${d.ad} bitti!`),
          el("p", "d1-son-yildiz", {}, el("span", "d1-son-sayi", {}, `★ ${y}`), ` / ${en} yıldız`),
          rozet,
          rozet ? el("p", "", {}, "Ünite 2'yi bitirdin. Artık bloklarla Robi'ye her şeyi yaptırabilirsin.") : null,
          el("div", "atolye-dugmeler", {},
            sonraki ? el("a", "atolye-dugme atolye-dugme--ana d1-sonraki-ders", { href: `#${sonraki.kimlik}` }, `Sonraki ders: ${sonraki.ad}`) : null,
            el("a", "atolye-dugme", { href: `#${d.kimlik}/1` }, "Sahnelere dön"),
            el("a", "atolye-dugme", { href: "#" }, "Ders listesi")))));
  }
}
