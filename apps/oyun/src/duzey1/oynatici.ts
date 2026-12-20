/* Düzey I ders oynatıcısı (5-6. sınıf). Ünite 1-2 (kart, blok, kod sahneleri) ve Ünite 3-4 (kart, devre, mBot, sumo, kit, sınıf). Adresler: duzey1.html (ders listesi), #d1-2-3 (dersin girişi: hikâye ve kavram kartı),
   #d1-2-3/4 (4. sahne), #d1-2-3/son (ders sonu kartı). İlerleme yalnız bu tarayıcıda tutulur (sra-duzey1-v1), sunucuya gitmez.
   Bir sahneye, önceki sahnelerin hepsi bitince geçilir; dersler kilitli değildir (öğretmen sınıfı istediği derse götürür). */
import {
  DUZEY1_DERSLERI, dersEnCokYildiz, type DuzeyBirDersi, type DuzeyBirSahnesi
} from "@sra/mufredat/duzey1";
import { el, seslendir } from "../arayuz/el";
import { balon, blokSahnesiKur, kartSahnesiKur, kodSahnesiKur, type Temizleyici } from "./sahneler";
import { SVG_CIZIMLERI } from "../etkinlik/yardimci";
import { CIZIM_ADLARI, cizim } from "./cizimler";
import { kartVerisi, kitFotografi, kitSahnesiKur, onGosteriGorselleri, sinifSahnesiKur } from "./sahneler34";
import { UNITE34_DERSLERI, type DevreDersi } from "./unite34";

/* kodla çizilmiş teknik görseller kart simgelerinde, soru resimlerinde ve Robi'nin anlatımında kullanılır */
for (const ad of CIZIM_ADLARI) SVG_CIZIMLERI.set(ad, cizim(ad)!);

/** oynatıcının açtığı ders: Ünite 1-2 (müfredat paketi) ya da Ünite 3-4 */
export type OynaticiDersi = DuzeyBirDersi | DevreDersi;
type OynaticiSahnesi = OynaticiDersi["sahneler"][number];
export const TUM_DERSLER: readonly OynaticiDersi[] = [...DUZEY1_DERSLERI, ...UNITE34_DERSLERI];
const ilkUnite = (d: OynaticiDersi): d is DuzeyBirDersi => !("unite" in d);
/** yıldızsız sahne: gösteri, gerçek kit ve sınıf sahnesi (04 §7) */
export const yildizsiz = (s: OynaticiSahnesi) => s.rol === "gosteri" || s.tur === "kit" || s.tur === "sinif";
/** "ders bitti" şartına girmeyen sahne: gerçek kit (04 §8) */
const istege = (s: OynaticiSahnesi) => s.tur === "kit";
/** dersin en çok yıldızı */
export const enCokYildiz = (d: OynaticiDersi) => ilkUnite(d) ? dersEnCokYildiz(d) : d.sahneler.filter((s) => !yildizsiz(s)).length * 3;

/* ---------- kayıt ---------- */
export const DUZEY1_KAYIT_ANAHTARI = "sra-duzey1-v1";
export interface DuzeyBirKaydi { dersler: Record<string, { sahneler: Record<string, number> }> }

/** ham kaydı doğrular: bilinmeyen ders ve sahneler, geçersiz yıldızlar atılır (gösteri ve sınıf sahnesi 0 ile "geçildi",
    kit sahnesi 1 ile "yapıldı", 0 ile "atlandı" sayılır) */
export function duzeyBirKaydiDuzelt(v: unknown): DuzeyBirKaydi {
  const k: DuzeyBirKaydi = { dersler: {} };
  const dersler = (v as { dersler?: unknown } | null)?.dersler;
  if (!dersler || typeof dersler !== "object") return k;
  for (const d of TUM_DERSLER) {
    const s = (dersler as Record<string, { sahneler?: unknown }>)[d.kimlik]?.sahneler;
    if (!s || typeof s !== "object") continue;
    const sahneler: Record<string, number> = {};
    for (const sahne of d.sahneler) {
      const y = Number((s as Record<string, unknown>)[sahne.no]);
      if (Number.isFinite(y) && y >= 0) sahneler[sahne.no] = sahne.tur === "kit" ? (y >= 1 ? 1 : 0) : yildizsiz(sahne) ? 0 : Math.max(0, Math.min(3, Math.floor(y)));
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
const sahneYildizi = (k: DuzeyBirKaydi, d: OynaticiDersi, no: number) => k.dersler[d.kimlik]?.sahneler[no];
const sahneBitti = (k: DuzeyBirKaydi, d: OynaticiDersi, s: OynaticiSahnesi) => sahneYildizi(k, d, s.no) !== undefined;
/** dersteki toplam yıldız (gösteri, kit ve sınıf sahneleri hariç) */
export const dersYildizi = (k: DuzeyBirKaydi, d: OynaticiDersi) => d.sahneler.filter((s) => !yildizsiz(s)).reduce((a, s) => a + (sahneYildizi(k, d, s.no) ?? 0), 0);
/** "ders bitti" şartındaki sahnelerin kaçı bitti / kaç tane (kit sahnesi şarta girmez) */
const bitenSahne = (k: DuzeyBirKaydi, d: OynaticiDersi) => d.sahneler.filter((s) => !istege(s) && sahneBitti(k, d, s)).length;
const sartliSahne = (d: OynaticiDersi) => d.sahneler.filter((s) => !istege(s)).length;
/** ilk bitmemiş zorunlu sahnenin sırası (1'den); hepsi bittiyse null */
const ilkEksik = (k: DuzeyBirKaydi, d: OynaticiDersi) => { const i = d.sahneler.findIndex((s) => !istege(s) && !sahneBitti(k, d, s)); return i < 0 ? null : i + 1; };
/** n. sahne (1'den) açık mı: önceki zorunlu sahnelerin hepsi bitmiş olmalı (kit sahnesi yolu kapatmaz) */
export const sahneAcik = (k: DuzeyBirKaydi, d: OynaticiDersi, n: number) => d.sahneler.slice(0, n - 1).every((s) => istege(s) || sahneBitti(k, d, s));
/** cihazda kamera var mı (yoksa kit kanıtı öğretmen onayına düşer) */
const kameraVar = () => !!navigator.mediaDevices?.getUserMedia || /Android|iPhone|iPad/i.test(navigator.userAgent);
/** dersteki gerçek kit tamamlandı mı (rozet) */
export const kitYapildi = (k: DuzeyBirKaydi, d: OynaticiDersi) => d.sahneler.some((s) => s.tur === "kit" && sahneYildizi(k, d, s.no) === 1);

/* ---------- yardımcılar ---------- */
export const UNITELER: { no: string; ad: string }[] = [
  { no: "1", ad: "Robot ve problem çözme" }, { no: "2", ad: "Blok kodlama" }, { no: "3", ad: "Arduino ile devre" }, { no: "4", ad: "Projeler ve mBot" }
];
const ROL_AD: Record<DuzeyBirSahnesi["rol"] | OynaticiSahnesi["rol"], string> = { gosteri: "İzle", rehberli: "Birlikte", serbest: "Sen yap", hata: "Hatayı bul", meydan: "Meydan okuma", kod: "Kod", kit: "Gerçek kit" };
export const dersBul = (kimlik: string) => TUM_DERSLER.find((d) => d.kimlik === kimlik);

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
      else if (!sahneAcik(kayitOku(), d, n)) this.sahne(d, ilkEksik(kayitOku(), d) ?? n);
      else this.sahne(d, n);
    }
    this.kok.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }

  /* ---- ders listesi ---- */
  private liste() {
    document.title = "Düzey I · Sivas Robotik";
    const k = kayitOku();
    const bolumler = UNITELER.map((u) => {
      const dersler = TUM_DERSLER.filter((d) => d.no.startsWith(`${u.no}.`));
      return el("section", "d1-unite", { "aria-labelledby": `d1-unite-${u.no}` },
        el("h2", "", { id: `d1-unite-${u.no}` }, `Ünite ${u.no} · ${u.ad}`),
        el("ol", "d1-ders-listesi", {}, ...dersler.map((d) => {
          const y = dersYildizi(k, d), en = enCokYildiz(d), biten = bitenSahne(k, d);
          return el("li", "", {}, el("a", `d1-ders-kart${biten === sartliSahne(d) ? " d1-ders-kart--bitti" : ""}`, { href: `#${d.kimlik}`, "data-ders": d.kimlik },
            el("span", "d1-ders-no", {}, d.no),
            el("span", "d1-ders-ad", {}, d.ad),
            el("span", "d1-ders-bilgi", {}, biten ? `${biten}/${sartliSahne(d)} sahne · ★ ${y}/${en}` : `${d.sahneler.length} sahne`)));
        })));
    });
    this.kok.replaceChildren(
      ust("Düzey I", "5-6. sınıf", { adres: this.platformAdresi, ad: "Platform" }),
      el("main", "d1 d1-liste-sayfa", {},
        el("h1", "", { tabindex: "-1" }, "Düzey I dersleri"),
        el("p", "d1-giris-not", {}, "Robotları tanı, algoritma kur, bloklarla Robi'yi programla, Arduino ile devre kur ve mBot'u yarıştır. Her ders kısa bir hikâye, bir kavram kartı ve sahnelerden oluşur."),
        ...bolumler));
  }

  /* ---- giriş: hikâye, kavram kartı, öğretmen notu ---- */
  private giris(d: OynaticiDersi) {
    document.title = `${d.no} ${d.ad} · Düzey I`;
    const k = kayitOku();
    const biten = bitenSahne(k, d), eksik = ilkEksik(k, d);
    const devam = eksik === null ? "son" : String(eksik);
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
        el("div", "atolye-dugmeler", {}, el("a", "atolye-dugme atolye-dugme--ana d1-basla", { href: `#${d.kimlik}/${devam}` }, biten ? (devam === "son" ? "Ders sonuna git" : `${devam}. sahneden devam et`) : "Sahnelere başla")),
        ogretmen));
  }

  /* ---- sahne ---- */
  private adimlar(d: OynaticiDersi, simdi: number) {
    const k = kayitOku();
    return el("ol", "d1-adimlar", { "aria-label": "Sahneler" }, ...d.sahneler.map((s, i) => {
      const n = i + 1, y = sahneYildizi(k, d, s.no);
      const acik = sahneAcik(k, d, n);
      const ad = `${n}. sahne: ${s.ad}${y !== undefined ? (yildizsiz(s) ? (s.tur === "kit" ? (y ? ", yapıldı" : ", atlandı") : ", geçildi") : `, ${y} yıldız`) : acik ? "" : ", kilitli"}`;
      const ic = acik
        ? el("a", "d1-adim", { href: `#${d.kimlik}/${n}`, "aria-label": ad, ...(n === simdi ? { "aria-current": "step" } : {}) }, String(n))
        : el("span", "d1-adim d1-adim--kilit", { "aria-label": ad }, String(n));
      if (y !== undefined) ic.classList.add("d1-adim--bitti");
      return el("li", "", {}, ic);
    }));
  }

  private sahne(d: OynaticiDersi, n: number) {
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
      onceki !== undefined && !yildizsiz(s) ? yildizlar(onceki) : null);
    const yonerge = el("div", "d1-yonerge", {}, el("p", "", {}, s.yonerge), dinleDugmesi(s.yonerge, "Yönergeyi sesli dinle"), ipucuD);
    const alan = el("div", "d1-sahne-alani", {});
    const sonuc = el("div", "d1-sonuc", {});
    this.kok.replaceChildren(
      ust(d.ad, `Ders ${d.no}`, { adres: `#${d.kimlik}`, ad: "Ders" }),
      el("main", "d1 d1-sahne", { "data-sahne": String(n), "data-rol": s.rol }, this.adimlar(d, n), bas, yonerge, ipucuMetni, alan, sonuc));
    const ileriAdres = n < d.sahneler.length ? `#${d.kimlik}/${n + 1}` : `#${d.kimlik}/son`;
    /** yıldız null: yıldızsız sahne; kayit: yıldızsız sahnenin kaydı (kit: 1 yapıldı, 0 atlandı) */
    const bitti = (yildiz: number | null, kayit = 0) => {
      sahneKaydet(d.kimlik, s.no, yildiz ?? kayit);
      const k = kayitOku();
      this.kok.querySelector(".d1-adimlar")?.replaceWith(this.adimlar(d, n));
      const ileri = el("a", "atolye-dugme atolye-dugme--ana d1-sonraki", { href: ileriAdres }, n < d.sahneler.length ? "Sonraki sahne" : "Dersi bitir");
      const panel = yildiz === null
        ? el("div", "d1-basari d1-basari--gosteri", { role: "status" }, el("div", "atolye-dugmeler", {}, ileri))
        : el("div", "d1-basari", { role: "status", tabindex: "-1" },
          el("p", "d1-basari-baslik", {}, yildiz === 3 ? "Harika!" : "Başardın!"), yildizlar(yildiz),
          yildiz < 3 ? el("p", "etk-not", {}, s.tur === "blok" ? "Daha az blokla üç yıldız alabilirsin. İstersen yeniden dene."
            : s.tur === "devre" || s.tur === "mbot" || s.tur === "sumo" ? "Daha az denemeyle üç yıldız alabilirsin. İstersen yeniden dene." : "Daha az yanlışla üç yıldız alabilirsin.") : null,
          el("div", "atolye-dugmeler", {}, ileri, this.yenidenDugmesi(d, n)));
      sonuc.replaceChildren(panel);
      if (yildiz !== null) {
        bas.querySelector(".atolye-yildiz")?.remove();
        bas.append(yildizlar(sahneYildizi(k, d, s.no) ?? yildiz));
        panel.focus();
      }
    };
    const olay = { bitti: (y: number | null) => bitti(y) };
    this.temizle = this.sahneKur(alan, d, s, olay, bitti);
  }
  /** sahne türüne göre alanı kurar; benzetim sahneleri (Blockly ve laboratuvar) ilk gerektiğinde yüklenir */
  private sahneKur(alan: HTMLElement, d: OynaticiDersi, s: OynaticiSahnesi, olay: { bitti(y: number | null): void }, bitti: (y: number | null, kayit?: number) => void): Temizleyici {
    if (ilkUnite(d)) {
      const t = s as DuzeyBirSahnesi;
      return t.tur === "blok" ? blokSahnesiKur(alan, d, t, olay) : t.tur === "kod" ? kodSahnesiKur(alan, d, t, olay) : kartSahnesiKur(alan, d, t, olay);
    }
    const t = s as DevreDersi["sahneler"][number];
    switch (t.tur) {
      case "kart":
        return kartSahnesiKur(alan, d as unknown as DuzeyBirDersi, { no: t.no, ad: t.ad, yonerge: t.yonerge, tur: "kart", rol: t.rol === "kit" ? "serbest" : t.rol, veri: kartVerisi(t.veri) }, olay, onGosteriGorselleri(t.veri));
      case "kit":
        return kitSahnesiKur(alan, d.kimlik, t, { bitti: (rozet) => bitti(null, rozet ? 1 : 0) }, kameraVar());
      case "sinif":
        return sinifSahnesiKur(alan, t, { bitti: () => bitti(null) });
      default: {
        let kapali = false, temizle: Temizleyici = () => {};
        alan.replaceChildren(el("p", "d1-yukleniyor", { role: "status" }, "Laboratuvar hazırlanıyor…"));
        import("./benzetim").then((m) => {
          if (kapali) return;
          temizle = t.tur === "devre" ? m.devreSahnesiKur(alan, t, olay) : t.tur === "mbot" ? m.mbotSahnesiKur(alan, t, olay) : m.sumoSahnesiKur(alan, t, olay);
        }).catch(() => { if (!kapali) alan.replaceChildren(el("p", "d1-durum d1-durum--hata", { role: "alert" }, "Laboratuvar yüklenemedi. Sayfayı yenileyip yeniden dene.")); });
        return () => { kapali = true; temizle(); };
      }
    }
  }
  private yenidenDugmesi(d: OynaticiDersi, n: number) {
    const b = el("button", "atolye-dugme d1-yeniden", { type: "button" }, "Yeniden dene");
    b.addEventListener("click", () => { this.temizle?.(); this.sahne(d, n); this.kok.querySelector<HTMLElement>("h1")?.focus(); });
    return b;
  }

  /* ---- ders sonu ---- */
  private son(d: OynaticiDersi) {
    document.title = `Ders sonu · ${d.no} ${d.ad}`;
    const k = kayitOku();
    const eksik = ilkEksik(k, d);
    if (eksik !== null) { this.sahne(d, eksik); return; }
    const y = dersYildizi(k, d), en = enCokYildiz(d);
    const i = TUM_DERSLER.indexOf(d);
    const sonraki = TUM_DERSLER[i + 1];
    const rozet = d.kimlik === "d1-2-8"
      ? el("div", "d1-rozet", { role: "img", "aria-label": "Blok Ustası rozeti" }, el("span", "d1-rozet-simge", { "aria-hidden": "true" }, "🏅"), el("span", "", {}, "Blok Ustası"))
      : null;
    const foto = kitYapildi(k, d) ? kitFotografi(d.kimlik) : null;
    const kitRozeti = kitYapildi(k, d)
      ? el("div", "d1-rozet d1-rozet--kit", { role: "img", "aria-label": "Gerçek devre rozeti" }, el("span", "d1-rozet-simge", { "aria-hidden": "true" }, "🔌"), el("span", "", {}, "Gerçek devre"))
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
          kitRozeti,
          foto ? el("img", "d1-kit-foto", { src: foto, alt: "Gerçek kitte kurduğun devrenin fotoğrafı" }) : null,
          el("div", "atolye-dugmeler", {},
            sonraki ? el("a", "atolye-dugme atolye-dugme--ana d1-sonraki-ders", { href: `#${sonraki.kimlik}` }, `Sonraki ders: ${sonraki.ad}`) : null,
            el("a", "atolye-dugme", { href: `#${d.kimlik}/1` }, "Sahnelere dön"),
            el("a", "atolye-dugme", { href: "#" }, "Ders listesi")))));
  }
}
