/* Atölye sayfası (tasarım sistemi v2): portal/#atolye/<kimlik>
   Atölyenin modülleri, her modülün dersleri ve öğrencinin nerede kaldığı. Seviye ana sayfadaki seçimden gelir: önerilen
   modüller önce. İlerleme atölyenin bugünkü kaydından okunur (Robotik: Lab'ın kaydı); dersler bugünkü ekranlarda açılır. */
import { dugme, el, hap, ikon, kok, parcaliIlerleme, secici, yildizlar } from "@sra/tasarim/v2";
import { Ogrenci, Ogretmen } from "@sra/bulut";
import { ARDUINO, ARDUINO_KAYIT_ANAHTARI, arduinoBirlestir, arduinoKaydiOku, atolyeOzeti, CPP, CPP_KAYIT_ANAHTARI, cppKaydiOku, BILGISAYAR, ILK_ROBOT, ETKINLIK_KAYIT_ANAHTARI, etkinlikBirlestir, etkinlikKaydiDuzelt, etkinlikKaydiOku, BLOK_KAYIT_ANAHTARI, blokKaydiOku, kaldigiYer, kayitOku, KODLA_OYNA, LAB_KAYIT_ANAHTARI, modulIlerlemeleri, PYTHON, ROBOTIK, seviyeSirasi, type Atolye, type IlerlemeKaydi, type Modul } from "@sra/mufredat";
import { uygulama } from "../uygulama";
import { acilisSeviyesi, SEVIYE_ADLARI, seviyeYaz } from "../atolyeler";
import { stilEkle, ustCubuk } from "./ana-sayfa";
import { dersDeposu } from "./ders-sayfasi";
import { seviyeGorseli } from "@sra/tasarim/seviye";

const oku = (anahtar: string) => { try { return localStorage.getItem(anahtar); } catch { return null; } };
const ATOLYELER: Record<string, { atolye: Atolye; kayit: () => IlerlemeKaydi }> = {
  robotik: { atolye: ROBOTIK, kayit: () => ({ ...kayitOku(oku(LAB_KAYIT_ANAHTARI)), dersler: dersDeposu().veri().dersler }) },
  "kodla-oyna": { atolye: KODLA_OYNA, kayit: () => blokKaydiOku(oku(BLOK_KAYIT_ANAHTARI)) },
  python: { atolye: PYTHON, kayit: () => kayitOku(null) },
  arduino: { atolye: ARDUINO, kayit: () => arduinoKaydiOku(oku(ARDUINO_KAYIT_ANAHTARI)) },
  cpp: { atolye: CPP, kayit: () => cppKaydiOku(oku(CPP_KAYIT_ANAHTARI)) },
  bilgisayar: { atolye: BILGISAYAR, kayit: () => etkinlikKaydiOku(oku(ETKINLIK_KAYIT_ANAHTARI)) },
  "ilk-robot": { atolye: ILK_ROBOT, kayit: () => etkinlikKaydiOku(oku(ETKINLIK_KAYIT_ANAHTARI)) }
};
function kursDugmesi(ad: string, ek: string, kendi: boolean, href: string, kurs: string) {
  const d = dugme({ metin: ad, ek, tur: kendi ? "ana" : "ikincil", ikon: "ileri", ikonSonda: true, href });
  d.dataset.kurs = kurs;
  return d;
}
export const atolyeVarMi = (k: string) => k in ATOLYELER;

const STIL = `
.at-ust{background:var(--sra2-lavanta);border-radius:0 0 40px 40px;padding:18px clamp(16px,4vw,48px) 36px;position:relative}
.at-bas{max-width:1184px;margin:28px auto 0;display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:32px;align-items:end}
.at-bas h1{font-size:var(--sra2-boy-8);margin:0 0 10px}
.at-bas p{margin:0;max-width:56ch;font-size:var(--sra2-boy-3);font-weight:600;color:var(--sra2-murekkep-2)}
.at-ozet{display:flex;flex-direction:column;gap:12px}
.at-ozet__sayi{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;font-weight:800}
.at-ozet__sayi b{font:800 var(--sra2-boy-6)/1 var(--sra2-yazi-baslik)}
.at-ozet__sayi span{color:var(--sra2-murekkep-2)}
.at-govde{flex:1;width:100%;max-width:1280px;margin:0 auto;padding:32px clamp(16px,4vw,48px) 56px;display:flex;flex-direction:column;gap:22px}
.at-grup{font-size:var(--sra2-boy-5);margin:12px 0 0}
.at-grup small{display:block;font:700 var(--sra2-boy-2) var(--sra2-yazi);color:var(--sra2-murekkep-2);margin-top:2px}
.at-moduller{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}
.at-govde{max-width:960px}
.at-grup-bas{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px 24px;margin-top:12px}
.at-grup-bas .at-grup{margin:0}
.at-serbest{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:14px}
.at-serbest a{display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit}
.at-serbest a > span{display:flex;flex-direction:column;gap:2px}
.at-serbest small{color:var(--sra2-murekkep-2);font-weight:700}
.at-serbest .s2-ikon{width:26px;height:26px;flex:none;color:var(--sra2-mor-taban)}
.at-serbest .s2-ikon:last-child{margin-left:auto;width:20px;height:20px}
.at-modul{display:flex;flex-direction:column;gap:12px}
.at-modul__ust{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.at-modul h3{font-size:var(--sra2-boy-5);margin:0}
.at-modul > p{margin:0;color:var(--sra2-murekkep-2);font-weight:600}
.at-modul__sayi{margin-left:auto;font-weight:800;color:var(--sra2-murekkep-2);font-size:var(--sra2-boy-1)}
.at-modul details summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center;gap:8px;list-style:none;color:var(--sra2-mor-taban)}
.at-modul details summary::-webkit-details-marker{display:none}
.at-modul details summary::before{content:"";width:10px;height:10px;border-right:3px solid currentColor;border-bottom:3px solid currentColor;transform:rotate(-45deg);transition:transform var(--sra2-hizli)}
.at-modul details[open] summary::before{transform:rotate(45deg)}
.at-dersler{list-style:none;margin:6px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,196px),1fr));gap:14px}
@media (max-width:560px){.at-dersler{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.at-ders__govde{padding:10px 10px 12px}.at-ders__no{min-width:30px;height:30px;border-radius:10px;left:8px;top:8px;font-size:var(--sra2-boy-2)}.at-ders__rozet{right:8px;top:8px;min-height:26px;padding:0 8px}.at-ders__rozet--kilit{width:28px;padding:0}.at-ders__devam{min-height:36px;padding:0 12px}}
.at-dersler > li{display:flex;min-width:0}
.at-ders{flex:1;display:flex;flex-direction:column;min-width:0;border-radius:var(--sra2-kose-3,20px);background:var(--sra2-beyaz);color:inherit;text-decoration:none;overflow:hidden;box-shadow:0 4px 0 var(--sra2-kart-taban),0 10px 22px rgba(23,20,74,.07);transition:transform var(--sra2-hizli),box-shadow var(--sra2-hizli)}
a.at-ders:hover{transform:translateY(-3px);box-shadow:0 7px 0 var(--sra2-kart-taban),0 16px 30px rgba(23,20,74,.11)}
a.at-ders:active{transform:translateY(2px);box-shadow:0 2px 0 var(--sra2-kart-taban)}
.at-ders__foto{position:relative;display:grid;place-items:center;aspect-ratio:16/10;background:linear-gradient(135deg,var(--sra2-lavanta),var(--sra2-lavanta-2));color:var(--sra2-mor-taban);overflow:hidden}
.at-ders__foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.at-ders__foto--bos > .s2-ikon{width:44px;height:44px;opacity:.55}
.at-ders__no{position:absolute;left:10px;top:10px;min-width:38px;height:38px;padding:0 8px;border-radius:12px;background:rgba(255,255,255,.94);display:grid;place-items:center;font:800 var(--sra2-boy-3)/1 var(--sra2-yazi-baslik);color:var(--sra2-murekkep)}
.at-ders__rozet{position:absolute;right:10px;top:10px;display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:0 10px;border-radius:999px;font-weight:800;font-size:var(--sra2-boy-1);background:var(--sra2-beyaz);color:var(--sra2-murekkep)}
.at-ders__rozet .s2-ikon{width:16px;height:16px}
.at-ders__rozet--bitti{background:var(--sra2-yesil);color:#fff}
.at-ders__rozet--simdi{background:var(--sra2-sari);color:var(--sra2-murekkep)}
.at-ders__rozet--kilit{width:34px;padding:0;justify-content:center;background:rgba(255,255,255,.94);color:#605B78}
.at-ders__govde{display:flex;flex-direction:column;gap:8px;padding:12px 14px 14px;flex:1}
.at-ders__metin{display:flex;flex-direction:column;min-width:0}
.at-ders__metin b{font-weight:800;line-height:1.25}
.at-ders__son{margin-top:auto;font-weight:800;font-size:var(--sra2-boy-1);color:var(--sra2-murekkep-2)}
.at-ders .s2-yildizlar{margin-top:auto}
.at-ders .s2-yildizlar .s2-ikon{width:20px;height:20px}
.at-ders.bitti .at-ders__son{color:var(--sra2-yesil)}
.at-ders.kilitli{box-shadow:none;background:var(--sra2-krem)}
.at-ders.kilitli .at-ders__foto img{filter:grayscale(.85) brightness(1.08);opacity:.55}
.at-ders.kilitli .at-ders__metin b{color:var(--sra2-murekkep-2)}
.at-ders[aria-current="step"]{outline:4px solid var(--sra2-sari);outline-offset:-4px}
.at-ders__devam{margin-top:auto;align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:12px;background:var(--sra2-mor);color:#fff;font-weight:800;box-shadow:0 3px 0 var(--sra2-mor-taban)}
.at-ders__devam .s2-ikon{width:18px;height:18px}
@media (prefers-reduced-motion:reduce){.at-ders{transition:none}a.at-ders:hover{transform:none}}
@media (max-width:900px){.at-bas{grid-template-columns:minmax(0,1fr);gap:20px}}
.at-ozet .s2-dugme{white-space:normal;text-align:left;min-height:var(--sra2-hedef-buyuk);padding-block:8px;flex-wrap:wrap;row-gap:2px}
@media (max-width:560px){.at-ozet .s2-dugme__ek{display:none}}
`;

export function atolyeSayfasi(root: HTMLElement, kimlik: string): void {
  stilEkle();
  if (!document.getElementById("at-stil")) document.head.append(el("style", "", { id: "at-stil" }, STIL));
  const { atolye, kayit } = ATOLYELER[kimlik];
  const k = uygulama.kullanici;
  const hepsiAcik = k instanceof Ogretmen;
  const seviye = acilisSeviyesi((() => { try { return localStorage; } catch { return null; } })(), k instanceof Ogrenci ? k.kurs : undefined);
  const veri = kayit();
  const ozet = atolyeOzeti(atolye, veri, hepsiAcik);
  const yer = kaldigiYer(atolye, veri, seviye, hepsiAcik);
  const { onerilen, diger } = seviyeSirasi(atolye, seviye);
  const seviyeAdi = SEVIYE_ADLARI.find(([s]) => s === seviye)![1];

  const sayfa = kok(el("div", "as"), seviye);
  const tumu = modulIlerlemeleri(atolye, veri, hepsiAcik);
  const kursluAtolye = ozet.sayilan === 0;
  const kendiKursu = k instanceof Ogrenci ? atolye.moduller.find((m) => m.dersler.some((d) => d.tur === "kurs" && d.kimlik === k.kurs)) : undefined;
  const onerilenKurs = kendiKursu ?? seviyeSirasi(atolye, seviye).onerilen[0] ?? atolye.moduller[0];
  const devam = kursluAtolye
    ? dugme({ metin: kendiKursu ? "Kursuna devam et" : "Önerilen kursa gir", ek: onerilenKurs.ad, tur: "ana", ikon: "oynat", ikonSonda: true, href: onerilenKurs.dersler[0].adres, id: "at-devam" })
    : yer
    ? dugme({ metin: ozet.biten ? "Kaldığın yerden devam et" : "Başla", ek: yer.ders.ad, tur: "ana", ikon: "oynat", ikonSonda: true, href: yer.ders.adres, id: "at-devam" })
    : hap("Bütün dersler bitti", "yesil", "tamam");
  const ust = el("header", "at-ust", {}, ustCubuk(),
    el("section", "at-bas", { "aria-labelledby": "at-baslik" },
      el("div", "", {},
        el("a", "at-geri", { href: "#atolyeler" }, ikon("geri"), "Atölyeler"),
        el("h1", "s2-baslik", { id: "at-baslik" }, atolye.ad),
        el("p", "", {}, atolye.aciklama)),
      el("div", "s2-kart s2-kart--lavanta at-ozet", { id: "at-ozet" },
        ...(kursluAtolye
          ? [el("div", "at-ozet__sayi", {}, el("b", "", {}, String(atolye.moduller.length)), el("span", "", {}, "kurs · ilerleme her kursun içinde"))]
          : [el("div", "at-ozet__sayi", {}, el("b", "", {}, `${ozet.biten} / ${ozet.sayilan}`), el("span", "", {}, "ders bitti"),
              el("span", "", { style: "margin-left:auto" }, `${ozet.yildiz} / ${ozet.enCokYildiz} yıldız`)),
            parcaliIlerleme(ozet.sayilan, ozet.biten, !!yer, `${atolye.ad} atölyesi`)]),
        devam)));

  const modulKarti = (m: Modul) => {
    const mi = tumu.get(m)!;
    if (mi.sayilan === 0 && m.dersler.every((d) => d.tur === "kurs")) {
      const d = m.dersler[0];
      return el("article", "s2-kart at-modul", { "data-modul": m.kimlik, "aria-labelledby": `at-m-${m.kimlik}`, ...(kendiKursu === m ? { "data-kendi": "" } : {}) },
        el("div", "at-modul__ust", {}, m.robot ? hap(m.robot, "mor", "robot") : null, kendiKursu === m ? hap("Senin kursun", "yesil", "tamam") : null),
        el("h3", "s2-baslik", { id: `at-m-${m.kimlik}` }, m.ad),
        el("p", "", {}, m.aciklama),
        el("div", "", {}, kursDugmesi(d.ad, d.ogretir, kendiKursu === m, d.adres, d.kimlik)));
    }
    const liste = el("ol", "at-dersler");
    mi.dersler.forEach((d, i) => {
      const simdi = yer?.ders === d.ders;
      const sinif = "at-ders " + (d.durum === "bitti" ? "bitti" : d.durum === "kilitli" ? "kilitli" : "");
      const son = d.ders.tur === "gorev"
        ? (d.durum === "kilitli" ? el("span", "at-ders__son", {}, "Önceki görevi bitir") : yildizlar(3, d.yildiz))
        : el("span", "at-ders__son", {}, d.ders.tur === "serbest" ? "Serbest çalışma" : d.durum === "bitti" ? (d.ders.tur === "lig" ? "Robotun kayıtlı" : "Bitti") : d.ders.tur === "lig" ? "Robotunu yaz" : d.ders.tur === "ders" ? (d.durum === "kilitli" ? "Önceki dersi bitir" : "") : "Rehber");
      /* seviye butonu: fotoğraf, sıra numarası, durum ve ad */
      const adres = seviyeGorseli(atolye.kimlik, m.kimlik, d.ders.kimlik);
      const foto = el("span", "at-ders__foto" + (adres ? "" : " at-ders__foto--bos"), { "aria-hidden": "true" },
        adres ? el("img", "", { src: adres, alt: "", loading: "lazy", decoding: "async", width: "640", height: "360" }) : ikon(m.robot ? "robot" : "yildiz"),
        el("span", "at-ders__no", {}, String(i + 1)),
        d.durum === "bitti" ? el("span", "at-ders__rozet at-ders__rozet--bitti", {}, ikon("tamam"), "Bitti")
          : d.durum === "kilitli" ? el("span", "at-ders__rozet at-ders__rozet--kilit", {}, ikon("kilit"))
          : simdi ? el("span", "at-ders__rozet at-ders__rozet--simdi", {}, "Sıradaki") : null);
      const metin = el("span", "at-ders__metin", {}, el("b", "", {}, d.ders.ad),
        el("span", "s2-gizli", {}, d.durum === "bitti" ? " (bitti)" : d.durum === "kilitli" ? " (kilitli)" : ""));
      const govdeK = el("span", "at-ders__govde", {}, metin, simdi && d.durum !== "kilitli" ? el("span", "at-ders__devam", {}, d.durum === "bitti" ? "Tekrar oyna" : "Devam et", ikon("ileri")) : son);
      const satir = d.durum === "kilitli"
        ? el("div", sinif, { "aria-disabled": "true" }, foto, govdeK)
        : el("a", sinif, { href: d.ders.adres, title: d.ders.ogretir }, foto, govdeK);
      satir.dataset.ders = d.ders.anahtar || d.ders.kimlik;
      if (simdi) satir.setAttribute("aria-current", "step");
      liste.append(el("li", "", {}, satir));
    });
    const acik = yer?.modul === m || (!yer && m === onerilen[0]);
    const detay = el("details", "", acik ? { open: "" } : {}, el("summary", "", {}, `Dersler · ${mi.biten} / ${mi.sayilan} bitti`), liste);
    return el("article", "s2-kart at-modul", { "data-modul": m.kimlik, "aria-labelledby": `at-m-${m.kimlik}` },
      el("div", "at-modul__ust", {}, m.robot ? hap(m.robot, "mor", "robot") : null, mi.enCokYildiz ? el("span", "at-modul__sayi", {}, `${mi.yildiz} / ${mi.enCokYildiz} yıldız`) : null),
      el("h3", "s2-baslik", { id: `at-m-${m.kimlik}` }, m.ad),
      el("p", "", {}, m.aciklama),
      parcaliIlerleme(mi.sayilan, mi.biten, false, m.ad),
      detay);
  };

  const govde = el("main", "at-govde", { id: "ana" });
  /* seviye bu sayfada da değişir: önerilen modüller yeniden sıralanır, seçim hatırlanır */
  const seviyeSec = secici("Seviyen", SEVIYE_ADLARI, seviye, (s) => { try { seviyeYaz(localStorage, s); } catch { /* kapalı depolama */ } atolyeSayfasi(root, kimlik); document.getElementById("as-seviye")?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus(); });
  seviyeSec.id = "as-seviye";
  const grupBasi = (baslik: string, alt: string | null, secim: HTMLElement | null) =>
    el("div", "at-grup-bas", {}, el("h2", "s2-baslik at-grup", {}, baslik, alt ? el("small", "", {}, alt) : null), secim);
  if (onerilen.length) govde.append(
    grupBasi(`${seviyeAdi} için önerilen`, "Kaldığın modül açık; ötekilere dokunarak derslerini görebilirsin.", k instanceof Ogrenci ? null : seviyeSec),
    el("div", "at-moduller", { id: "at-onerilen" }, ...onerilen.map(modulKarti)));
  if (diger.length) govde.append(
    grupBasi(onerilen.length ? "Diğer modüller" : "Modüller", onerilen.length ? null : `${seviyeAdi} için ayrı bir öneri yok; bütün modüller açık.`, onerilen.length || k instanceof Ogrenci ? null : seviyeSec),
    el("div", "at-moduller", { id: "at-diger" }, ...diger.map(modulKarti)));
  if (kimlik === "robotik") govde.append(
    grupBasi("Serbest çalışma", "Ders sırası olmadan: robotunu dilediğin gibi programla, ligde yarıştır.", null),
    el("div", "at-serbest", { id: "at-serbest" },
      el("a", "s2-kart", { href: "lab/" }, ikon("robot"), el("span", "", {}, el("b", "", {}, "Robotik Laboratuvarı"), el("small", "", {}, "Kar Küreme, Çizgi İzleyen, Labirent")), ikon("ileri")),
      el("a", "s2-kart", { href: "lab/#lig" }, ikon("yildiz"), el("span", "", {}, el("b", "", {}, "Mini Sumo Ligi"), el("small", "", {}, "Kenshin'ini kodla, herkesle yarış")), ikon("ileri"))));

  const alt = el("footer", "as-alt", {}, el("div", "", {},
    el("span", "", {}, "© Sivas Robotik Akademi"),
    el("span", "", {}, k instanceof Ogrenci ? "İlerleme hesabına kayıtlı" : "İlerleme bu cihazda")));
  sayfa.append(ust, govde, alt);
  root.replaceChildren(sayfa);
  document.title = `${atolye.ad} atölyesi · Sivas Robotik Akademi`;
  const bulut = BULUTLU[kimlik];
  if (bulut && k instanceof Ogrenci) void bulutundan(root, kimlik, bulut);
}

/* Arduino, C++ ve etkinlik (Bilgisayarla Tanışma, İlk Robotum) derslerinin kaydı oyunun sayfalarında buluta yazılır.
   Öğrenci başka bir cihazda portala girince buluttaki yıldızlar bu cihazın kaydıyla birleştirilir ve sayfa bir kez yenilenir. */
type Kayit = { gorevler: Record<string, { yildiz: number }> };
interface Bulutlu { uygulama: "arduino" | "cpp" | "etkinlik"; anahtar: string; birlestir: (yerelHam: unknown, uzak: unknown) => { yerel: Kayit; birlesik: Kayit } }
const programli = (yerelHam: unknown, uzak: unknown) => {
  const v = yerelHam as { gorevler?: Kayit["gorevler"]; programlar?: Record<string, unknown> } | null;
  const yerel = v && typeof v === "object" ? { gorevler: v.gorevler ?? {}, programlar: v.programlar ?? {} } : { gorevler: {}, programlar: {} };
  return { yerel, birlesik: arduinoBirlestir(yerel as Parameters<typeof arduinoBirlestir>[0], uzak as Parameters<typeof arduinoBirlestir>[1]) as Kayit };
};
const etkinlikli = (yerelHam: unknown, uzak: unknown) => {
  const yerel = etkinlikKaydiDuzelt(yerelHam);
  return { yerel, birlesik: etkinlikBirlestir(yerel, uzak as Kayit) };
};
const BULUTLU: Record<string, Bulutlu> = {
  arduino: { uygulama: "arduino", anahtar: ARDUINO_KAYIT_ANAHTARI, birlestir: programli },
  cpp: { uygulama: "cpp", anahtar: CPP_KAYIT_ANAHTARI, birlestir: programli },
  bilgisayar: { uygulama: "etkinlik", anahtar: ETKINLIK_KAYIT_ANAHTARI, birlestir: etkinlikli },
  "ilk-robot": { uygulama: "etkinlik", anahtar: ETKINLIK_KAYIT_ANAHTARI, birlestir: etkinlikli }
};
const cekilen = new Set<string>();
async function bulutundan(root: HTMLElement, kimlik: string, b: Bulutlu) {
  const o = uygulama.oturum;
  if (cekilen.has(kimlik) || !o) return;
  cekilen.add(kimlik);
  try {
    const uzak = await o.ilerlemeGetir<unknown>(b.uygulama);
    if (!uzak) return;
    let ham: unknown = null;
    try { ham = JSON.parse(oku(b.anahtar) ?? "null"); } catch { /* bozuk kayıt */ }
    const { yerel, birlesik } = b.birlestir(ham, uzak);
    if (JSON.stringify(birlesik.gorevler) === JSON.stringify(yerel.gorevler)) return;
    try { localStorage.setItem(b.anahtar, JSON.stringify(birlesik)); } catch { return; }
    if (location.hash === `#atolye/${kimlik}` && root.isConnected) atolyeSayfasi(root, kimlik);
  } catch { /* bulut yoksa bu cihazın kaydı gösterilir */ }
}
