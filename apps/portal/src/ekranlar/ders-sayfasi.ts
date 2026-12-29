/* Ders oynatıcı: portal/#ders/<kimlik>
   Anlat → Dene → Görev → Gerçek robotta. Bölümler sırayla açılır (öğretmende hepsi açık); ilerleme bu cihazda saklanır,
   giriş yapmış öğrencide buluta eşitlenir. Görseller (E3) ve deney bileşenleri (E4) kayıt defterlerinden yüklenir;
   olmayanların yerinde sade bir yer tutucu durur. */
import { adimCubugu, bildirim, dugme, el, hap, ikon, kok, konusmaBalonu, maskot, sesServisi, seviyeGostergesi, yildizlar } from "@sra/tasarim/v2";
import { IlerlemeEsitleyici, Ogrenci, Ogretmen } from "@sra/bulut";
import {
  bolumAcik, DERS_BOLUMLERI, DersDeposu, dersBul, dersDurumu, DERSLER, dersXp, ilkBolum, kayitOku, LAB_KAYIT_ANAHTARI, labGorevYildizi, PARCALAR, ROBOTIK, SAHNE_ANLARI,
  seviyeHesapla, XP, type DersBolumu, type DersTanimi
} from "@sra/mufredat";
import { sonYeriYaz } from "@sra/tasarim/serit";
import { uygulama } from "../uygulama";
import { acilisSeviyesi } from "../atolyeler";
import { stilEkle, ustCubuk } from "./ana-sayfa";
import { cizimGorseli, sahneGorseli } from "../gorsel";
import { DENEYLER, stilEkle as deneyStiliEkle } from "../deney";
import { cizgiSimulasyonu } from "../deney/cizgi-simulasyonu";
import { stratejiGorevi } from "../deney/sumo";
import { rotaGorevi, sisGorevi } from "../deney/labirent";
import { kartGorevi, tasarimGorevi } from "../deney/kart-programi";
import { bilmeceGorevi, cizgiGorevi } from "../deney/mbot";
import { kontrolGorevi } from "../deney/kontrol";

/** Deney bileşenleri (deney/): ayar ve "bu değer denendi" bildirimiyle bir öğe kurar */
export type DeneyBileseni = (ayar: Record<string, unknown>, denendi: (deger: string | number) => void) => HTMLElement;
export const DENEY_BILESENLERI: Record<string, DeneyBileseni> = DENEYLER;
/** Anlatım görselleri: çizim kelimeye göre belirsin diye okuma olaylarını alır; adım değişince kapatılır */
export interface GorselOynatici { kap: HTMLElement; olay?: { basladi?: () => void; kelime?: (i: number) => void; bitti?: () => void }; kapat?: () => void }
export type GorselCizici = (ad: string, ayar: Record<string, unknown> | undefined) => GorselOynatici;
export const GORSELLER: { sahne?: GorselCizici; cizim?: GorselCizici } = { sahne: sahneGorseli, cizim: cizimGorseli };

const depoAl = (): Storage | null => { try { return localStorage; } catch { return null; } };
let depo: DersDeposu | null = null;
let esitleyici: IlerlemeEsitleyici<unknown> | null = null;
/** Sayfanın ders deposu; giriş yapmış öğrencide bulutla eşitlenir (bir kez kurulur) */
export function dersDeposu(): DersDeposu {
  if (!depo) depo = new DersDeposu(depoAl());
  if (!esitleyici && uygulama.oturum && uygulama.kullanici instanceof Ogrenci) {
    esitleyici = new IlerlemeEsitleyici(uygulama.oturum, "dersler", depo);
    depo.degisince(() => esitleyici?.degisti());
    void esitleyici.baslat();
  }
  return depo;
}
const labKaydi = () => { try { return kayitOku(localStorage.getItem(LAB_KAYIT_ANAHTARI)); } catch { return kayitOku(null); } };
const labYildizi = (d: DersTanimi) => labGorevYildizi(d, labKaydi());
/* öğretmen onayları: yalnız giriş yapmış öğrencide sunucudan okunur, bellekte tutulur (misafirde ve çevrimdışıyken yok) */
let onaylar: Record<string, string> = {};
let onayOkundu: Promise<boolean> | null = null;
/** Onayları bir kez okur; değiştiyse true */
function onaylariOku(): Promise<boolean> {
  if (!(uygulama.oturum && uygulama.kullanici instanceof Ogrenci)) return Promise.resolve(false);
  return (onayOkundu ??= uygulama.oturum.dersOnaylarim().then((o) => {
    const degisti = JSON.stringify(o) !== JSON.stringify(onaylar);
    onaylar = o;
    return degisti;
  }).catch(() => false).finally(() => { setTimeout(() => { onayOkundu = null; }, 0); }));
}
const onayli = (d: DersTanimi) => d.kimlik in onaylar;
/** Bütün derslerden toplanan XP (öğretmen onayı dahil) */
export function toplamXp(): number { const dp = dersDeposu(); return DERSLER.reduce((t, d) => t + dersXp(dersDurumu(d, dp.kayit(d.kimlik), labYildizi(d), onayli(d))), 0); }

const STIL = `
.dr-ust{padding-bottom:28px}
.dr-bas{max-width:1184px;margin:22px auto 0;display:flex;flex-wrap:wrap;gap:14px 24px;align-items:flex-end;justify-content:space-between}
.dr-bas h1{font-size:var(--sra2-boy-6);margin:0 0 6px}
.dr-bas p{margin:0;max-width:62ch;color:var(--sra2-murekkep-2);font-weight:600}
.dr-bolumler{max-width:1184px;margin:22px auto 0;display:flex;gap:0;padding:0;list-style:none;counter-reset:dr}
.dr-bolumler li{flex:1;min-width:0;position:relative;display:flex;justify-content:center}
.dr-bolumler li + li::before{content:"";position:absolute;top:22px;right:calc(50% + 26px);left:calc(-50% + 26px);height:6px;border-radius:3px;background:var(--sra2-lavanta-taban)}
.dr-bolumler li:has(> button.bitti) + li::before,.dr-bolumler li:has(> button.bitti) + li:has(> button[aria-current="step"])::before{background:var(--sra2-yesil)}
.dr-bolumler button{display:flex;flex-direction:column;align-items:center;gap:6px;min-height:var(--sra2-hedef);padding:0 4px;border:0;background:none;color:var(--sra2-murekkep);font:800 var(--sra2-boy-2) var(--sra2-yazi);cursor:pointer;max-width:100%}
.dr-bolumler button > .s2-ikon{box-sizing:content-box;width:22px;height:22px;padding:11px;border-radius:50%;background:#fff;color:var(--sra2-mor-taban);box-shadow:0 var(--sra2-taban-1) 0 var(--sra2-lavanta-taban)}
.dr-bolumler button.bitti > .s2-ikon{background:var(--sra2-yesil);color:#fff;box-shadow:0 var(--sra2-taban-1) 0 var(--sra2-yesil-taban)}
.dr-bolumler button[aria-current="step"] > .s2-ikon{background:var(--sra2-mor);color:#fff;box-shadow:0 var(--sra2-taban-1) 0 var(--sra2-mor-taban),0 0 0 6px rgba(106,72,240,.18)}
.dr-bolumler button[aria-current="step"] .dr-bolum__ad{color:var(--sra2-mor-taban)}
.dr-bolumler button:disabled{cursor:not-allowed;color:#605B78}
.dr-bolumler button:disabled > .s2-ikon{background:#EFEAE0;color:#605B78;box-shadow:none}
.dr-bolumler button:focus-visible{outline:none}.dr-bolumler button:focus-visible > .s2-ikon{box-shadow:var(--sra2-odak)}
.dr-bolum__ad{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.dr-bolumler .dr-istege{font-weight:700;font-size:var(--sra2-boy-1);color:var(--sra2-murekkep-2);margin-top:-4px}
.dr-bolumler .dr-bolum-istege::before{background:repeating-linear-gradient(90deg,var(--sra2-lavanta-taban) 0 8px,transparent 8px 14px) !important}
.dr-adim-bas{display:flex;align-items:center;gap:14px}
.dr-adim-bas .s2-adim-cubugu{flex:1}
.dr-adim-bas .dr-adimsay{flex:none}
.dr-istege{font-weight:700;font-size:12px;opacity:.8;margin-left:2px}
.dr-ipucu{max-width:1184px;margin:12px auto 0;font-weight:700;color:var(--sra2-murekkep-2)}
.dr-etiketler{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 8px}
.dr-sure{font-weight:800;color:var(--sra2-murekkep-2);font-size:var(--sra2-boy-1)}
.dr-kazanim{margin-top:8px;font-weight:600;color:var(--sra2-murekkep-2)}
.dr-kazanim summary{cursor:pointer;font-weight:800;color:var(--sra2-mor-taban)}
.dr-kazanim p{margin:6px 0 0;max-width:62ch}
@media (max-width:700px){
  .dr-ust{padding-bottom:16px}
  .dr-bas{margin-top:12px;align-items:flex-start}
  .dr-bas h1{font-size:var(--sra2-boy-5)}
  #dr-xp{display:none}
  .dr-bolumler{margin-top:14px}
  .dr-bolumler button{font-size:var(--sra2-boy-1);gap:4px}
  .dr-bolum__ad{white-space:normal;text-align:center;line-height:1.15}
  .dr-bolumler .dr-istege{display:none}
  .dr-ipucu{font-size:var(--sra2-boy-1);margin-top:6px}
}
.dr-govde{flex:1;width:100%;max-width:1232px;margin:0 auto;padding:28px clamp(16px,4vw,48px) 56px;display:flex;flex-direction:column;gap:20px}
.dr-anlat{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:24px;align-items:start}
.dr-gorsel{aspect-ratio:4/3;border-radius:var(--sra2-kose-3);background:var(--sra2-gece);color:var(--sra2-murekkep-acik);display:grid;place-items:center;text-align:center;padding:20px;box-shadow:0 var(--sra2-taban-2) 0 var(--sra2-gece-taban);overflow:hidden}
.dr-adimsay.dr-denendi{align-self:flex-start;display:inline-flex;margin:4px 0 0;padding:6px 14px;border-radius:999px;background:var(--sra2-lavanta);color:var(--sra2-mor-taban);font-weight:800;font-size:var(--sra2-boy-2)}
.dr-onay{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.dr-gorsel--dolu{padding:0;display:block;position:relative}
.dr-gorsel--dolu[data-tur=cizim]{aspect-ratio:auto;align-self:start;background:#FFF8EC;box-shadow:0 var(--sra2-taban-2) 0 var(--sra2-kart-taban)}
.dr-yukleniyor{position:absolute;inset:0;display:grid;place-items:center;font-weight:800}
.dr-gorsel b{display:block;color:#fff;font:800 var(--sra2-boy-4) var(--sra2-yazi-baslik);margin-bottom:6px}
.dr-sag{display:flex;flex-direction:column;gap:16px}
.dr-adimsay{font-weight:800;color:var(--sra2-murekkep-2);font-size:var(--sra2-boy-1)}
.dr-soru{display:flex;flex-direction:column;gap:10px}
.dr-soru h3{font-size:var(--sra2-boy-4);margin:0}
.dr-secenekler{display:flex;flex-direction:column;gap:8px}
.dr-secenekler button{min-height:52px;padding:10px 16px;border:2px solid var(--sra2-kart-taban);border-radius:var(--sra2-kose-2);background:#fff;text-align:left;font:700 var(--sra2-boy-3) var(--sra2-yazi);color:var(--sra2-murekkep);cursor:pointer}
.dr-secenekler button:hover{border-color:var(--sra2-mor)}
.dr-secenekler button[aria-pressed="true"].dogru{border-color:var(--sra2-yesil);background:var(--sra2-yesil-acik)}
.dr-secenekler button[aria-pressed="true"].yanlis{border-color:var(--sra2-hata);background:var(--sra2-hata-acik)}
.dr-gezinti{display:flex;gap:12px;align-items:center}
.dr-gezinti .s2-dugme:last-child{flex:1;justify-content:center;min-height:56px;font-size:var(--sra2-boy-3)}
.dr-gezinti #dr-geri{flex:none}
.dr-kart{display:flex;flex-direction:column;gap:14px}
.dr-kart h2{font-size:var(--sra2-boy-5);margin:0}
.dr-kart ul,.dr-kart ol{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px;font-weight:600}
.dr-adimlar{list-style:none;padding:0 !important}
.dr-adimlar label{display:flex;gap:12px;align-items:flex-start;min-height:44px;padding:8px 10px;border-radius:12px;background:var(--sra2-krem);cursor:pointer}
.dr-adimlar input{width:24px;height:24px;flex:none;accent-color:var(--sra2-yesil);margin-top:1px}
.dr-ogretmen{border:2px dashed var(--sra2-lavanta-taban);border-radius:var(--sra2-kose-2);padding:12px 14px;font-weight:600}
.dr-son{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.dr-bitti{display:flex;flex-direction:column;gap:16px;background:var(--sra2-lavanta) !important}
.dr-bitti .s2-dugme{max-width:100%;white-space:normal;text-align:left;height:auto}
.dr-masa{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);min-height:100dvh;background:#f1ede4}
.dr-masa__sol{position:sticky;top:0;height:100dvh;overflow:hidden}
.dr-masa__sahne{position:absolute;inset:0}
.dr-masa__sahne canvas{display:block;width:100%;height:100%;touch-action:none}
.dr-masa__kart{position:absolute;left:16px;top:16px;width:min(440px,calc(100% - 32px));z-index:3;border-radius:var(--sra2-kose-3);overflow:hidden;box-shadow:0 10px 30px -12px rgba(23,20,74,.35);background:#fff}
.dr-masa__kart:empty{display:none}
.dr-masa__aciklama{position:absolute;left:16px;right:16px;bottom:12px;margin:0;z-index:2;font-weight:700;font-size:var(--sra2-boy-1);color:var(--sra2-murekkep-2);background:rgba(255,253,248,.85);border-radius:12px;padding:8px 12px}
.dr-masa__sag{min-width:0;background:var(--sra2-krem,#fffaf0)}
.dr-masa .dr-anlat{grid-template-columns:1fr}
.dr-masa__sag .as-menu,.dr-masa>.as-ust .as-menu{display:none}
.dr-masa .dr-gorsel--masa{display:none}
.dr-masa__klasik{position:absolute;right:12px;top:12px;z-index:4;display:inline-flex;align-items:center;min-height:44px;font:700 13px var(--sra2-yazi);background:#fff;border-radius:999px;padding:0 16px;color:var(--sra2-mor-taban);text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.1)}
.dr-masa .etiket-katmani { position: absolute; inset: 0; pointer-events: none; overflow: hidden; } .dr-masa .etiket { position: absolute; left: 0; top: 0; width: 0; height: 0; } .dr-masa .etiket-nokta { position: absolute; left: -5px; top: -5px; width: 10px; height: 10px; border-radius: 50%; background: #e3262f; border: 2px solid #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.2); } .dr-masa .etiket-cizgi { position: absolute; left: 0; top: -0.5px; height: 1.5px; background: #17144a; transform-origin: 0 50%; opacity: .7; } .dr-masa .etiket-yazi { position: absolute; left: 0; top: 0; white-space: nowrap; pointer-events: auto; cursor: pointer; font: 700 12px "JetBrains Mono", monospace; letter-spacing: .04em; text-transform: uppercase; background: var(--beyaz); color: #17144a; border: 1px solid rgba(23,20,74,.25); border-radius: 7px; padding: 4px 8px; box-shadow: 0 4px 12px -4px rgba(23,20,74,.35); } .dr-masa .etiket-yazi:hover { background: #17144a; color: #fff; }
@media (max-width:900px){.dr-masa{grid-template-columns:1fr}.dr-masa__sol{position:relative;height:46svh}}
@media (max-width:600px){.dr-masa__kart{top:52px}}
@media (max-width:900px){.dr-anlat{grid-template-columns:1fr}.dr-gorsel{aspect-ratio:16/9}.dr-gorsel--dolu[data-tur=cizim]{aspect-ratio:auto}}
@media print{
  .as-ust,.as-alt,.dr-bolumler,.dr-yazdirma,.dr-bitti,.no-print{display:none !important}
  .dr-govde{padding:0}.s2-kart{box-shadow:none;border:1px solid #ccc}
  body,.sra2{background:#fff !important}
}
`;

let klavye: ((e: KeyboardEvent) => void) | null = null;

/** masa görünümü (Faz 3) olan dersler; "<kimlik>/klasik" adresi bu sayfayı açar */
const MASA_DERSLERI = new Set(["itme-fizigi"]);
/** öteki derslerinde solda canlı masa olan modüller (masa-zemini.ts'teki MASA_MODULLERI ile aynı; 3D kodu sayfaya taşınmasın diye burada da yazılı) */
const MASA_MODULLERI = new Set<string>(["sumo", "cizgi", "labirent"]);
export function dersSayfasi(root: HTMLElement, adres: string): boolean {
  const klasik = adres.endsWith("/klasik"), kimlik = klasik ? adres.slice(0, -"/klasik".length) : adres;
  const d = dersBul(kimlik);
  if (!d) return false;
  /* sumo ve çizgi izleyen deneyleri gerçek fizikte: motorlar şimdiden yüklenmeye başlar */
  if (d.modul === "sumo" || d.modul === "cizgi") void import("../deney/fizik").then((m) => m.fizikHazir());
  if (!klasik && MASA_DERSLERI.has(d.kimlik)) { void import("./masa-dersi").then((m) => m.masaDersi(root, d)); return true; }
  /* Mini Sumo, Çizgi İzleyen ve Labirent dersleri: solda canlı masa, sağda dersin bölümleri */
  const masaModu = !klasik && MASA_MODULLERI.has(d.modul);
  stilEkle();
  if (!document.getElementById("dr-stil")) document.head.append(el("style", "", { id: "dr-stil" }, STIL));
  const k = uygulama.kullanici, ogretmen = k instanceof Ogretmen;
  const dp = dersDeposu();
  const ses = sesServisi();
  const deneyVar = !!DENEY_BILESENLERI[d.dene.bilesen];
  const durum = () => dersDurumu(d, dp.kayit(d.kimlik), labYildizi(d), onayli(d));
  let bolum: DersBolumu = ilkBolum(durum(), { ogretmen, deneyVar });
  let adim = Math.min(dp.kayit(d.kimlik).anlat?.adim ?? 0, d.anlat.length - 1);
  let aktifGorsel: GorselOynatici | null = null;
  /* deney ve ayar görevi bir kez kurulur: sayfa yeniden çizilince (ders bitince bitiş paneli gibi) koşu ve ayarlar kaybolmasın */
  let deneOnbellek: HTMLElement | null = null, gorevOnbellek: HTMLElement | null = null;
  if (durum().anlat && bolum === "anlat") adim = 0;
  let soruCozuldu = new Set<number>();
  const oncekiBitti = durum().bitti;

  const sayfa = kok(el("div", "as"), acilisSeviyesi(depoAl(), k instanceof Ogrenci ? k.kurs : undefined));
  const modul = ROBOTIK.moduller.find((m) => m.kimlik === d.modul);
  const xpYeri = el("div", "", { id: "dr-xp" });
  const bolumNav = el("ol", "dr-bolumler", { "aria-label": "Dersin bölümleri" });
  const icerik = el("main", "dr-govde", { id: "ana", tabindex: "-1" });
  /* başlık kısa: atölyeye dönüş, modül etiketi, dersin adı; kazanım öğretmene, öğrenciye süre ve robot */
  const bolumIpucu = el("p", "dr-ipucu", { id: "dr-ipucu", "aria-live": "polite" });
  const ust = el("header", "as-ust dr-ust", {}, ustCubuk(),
    el("div", "dr-bas", {},
      el("div", "", {},
        el("a", "at-geri", { href: `#atolye/${d.atolye}` }, ikon("geri"), `${ROBOTIK.ad} atölyesi`),
        el("div", "dr-etiketler", {}, modul ? hap(modul.ad, "mor", "robot") : null, el("span", "dr-sure", {}, `${d.sure} dk${d.robot ? " · " + d.robot : ""}`)),
        el("h1", "s2-baslik", {}, d.ad),
        ogretmen ? el("details", "dr-kazanim", {}, el("summary", "", {}, "Öğretmen için: kazanım"), el("p", "", {}, d.kazanim)) : null),
      xpYeri),
    bolumNav, bolumIpucu);
  sonYeriYaz({ adres: `#ders/${d.kimlik}`, ad: d.ad, atolye: ROBOTIK.ad });
  sayfa.append(ust, icerik, el("footer", "as-alt", {}, el("div", "", {}, el("span", "", {}, "© Sivas Robotik Akademi"), el("span", "", {}, `${d.sure} dakika · ${d.robot ?? ""}`))));
  /* masa düzeni: 3D masa ayrı parça olarak yüklenir; sayfadan çıkılınca kapanır */
  let masa: import("../gorsel/masa-zemini").MasaZemini | null = null;
  const masaKart = el("div", "dr-masa__kart");
  if (masaModu) {
    const sol = el("div", "dr-masa__sol", {}, el("a", "dr-masa__klasik", { href: `#ders/${d.kimlik}/klasik` }, "Klasik görünüm"), masaKart);
    const kok = el("div", "dr-masa", {}, sol, el("div", "dr-masa__sag", {}, sayfa));
    root.replaceChildren(kok);
    /* dar ekranda masa üstte, sağ sütun altta kalır: site başlığı masanın üstüne alınır */
    const dar = matchMedia("(max-width:900px)");
    const basligiYerlestir = () => { if (dar.matches) kok.prepend(ust); else sayfa.prepend(ust); };
    basligiYerlestir();
    dar.addEventListener("change", basligiYerlestir);
    void import("../gorsel/masa-zemini").then(({ MasaZemini }) => {
      if (!sol.isConnected) return;
      masa = new MasaZemini(d.modul as import("../gorsel/masa-zemini").MasaModulu); sol.prepend(masa.kap); sol.append(masa.aciklama);
      masaAniUygula();
      const ayril = () => { if (!sol.isConnected || location.hash !== `#ders/${d.kimlik}`) { masa?.kapat(); masa = null; dar.removeEventListener("change", basligiYerlestir); removeEventListener("hashchange", ayril); } };
      addEventListener("hashchange", ayril);
    });
  } else root.replaceChildren(sayfa);
  /** anlatımın şimdiki adımı masada: sahne anıysa kamera ve vurgu, çizimse masanın üstünde kart */
  let masaAni: { tur: "sahne" | "cizim"; ad: string } | null = null;
  const masaAniUygula = () => {
    if (!masa) return;
    if (masaAni?.tur === "sahne" && SAHNE_ANLARI[masaAni.ad]) masa.an(SAHNE_ANLARI[masaAni.ad]);
    else masa.genel();
  };
  document.title = `${d.ad} · Sivas Robotik Akademi`;

  /** XP göstergesi ve bölüm düğmeleri (içerik yeniden kurulmadan da güncellenebilir) */
  const ustBolum = () => {
    const s = durum();
    const xp = toplamXp(), sv = seviyeHesapla(xp);
    xpYeri.replaceChildren(seviyeGostergesi(sv.seviye, `${xp} XP`, sv.doluluk));
    const bitmis: Record<DersBolumu, boolean> = { anlat: s.anlat, dene: s.dene, gorev: s.gorev, gercek: s.gercek };
    bolumNav.replaceChildren(...DERS_BOLUMLERI.map(([b, ad]) => {
      const acik = bolumAcik(s, b, { ogretmen, deneyVar });
      const istege = b === "gercek";
      const btn = el("button", bitmis[b] ? "bitti" : "", { type: "button", "data-bolum": b }, ikon(bitmis[b] ? "tamam" : acik ? "oynat" : "kilit"),
        el("span", "dr-bolum__ad", {}, ad), istege ? el("small", "dr-istege", {}, "isteğe bağlı") : null);
      if (!acik) { btn.disabled = true; btn.title = b === "dene" ? "Önce anlatımı bitir" : "Önce denemeyi bitir"; }
      if (b === bolum) btn.setAttribute("aria-current", "step");
      btn.addEventListener("click", () => { bolum = b; if (b === "anlat") adim = 0; ciz(); icerik.focus({ preventScroll: true }); });
      return el("li", istege ? "dr-bolum-istege" : "", {}, btn);
    }));
    /* şimdi ne yapmalı: kilitli bölümler sessizce durmasın, neyin onları açacağı yazsın */
    bolumIpucu.textContent = s.bitti ? "Ders bitti. İstersen gerçek robotta dene ya da sıradaki derse geç."
      : !s.anlat ? "Önce anlatımı sonuna kadar izle; bitince Dene açılır."
      : !s.dene && deneyVar ? "Şimdi Dene: deneyde farklı değerler dene; bitince Görev açılır."
      : !s.gorev ? "Şimdi Görev: görevi başarınca ders biter."
      : "Dersi bitirmek için Dene bölümü de bitmeli.";
  };
  const ciz = () => {
    ses.durdur();
    aktifGorsel?.kapat?.(); aktifGorsel = null;
    if (masaModu && bolum !== "anlat") { masaAni = null; masaKart.replaceChildren(); masaAniUygula(); }
    const s = durum();
    ustBolum();
    const parcalar: Node[] = [];
    if (s.bitti) parcalar.push(bitisPaneli());
    parcalar.push(bolum === "anlat" ? anlatim() : bolum === "dene" ? deneme() : bolum === "gorev" ? gorev() : gercek());
    icerik.replaceChildren(...parcalar);
    icerik.dataset.bolum = bolum;
  };
  const ilerle = (ek: Parameters<DersDeposu["ilerle"]>[1]) => { dp.ilerle(d.kimlik, ek); };

  /* ---------- Anlat ---------- */
  const anlatim = () => {
    const a = d.anlat[adim], son = adim === d.anlat.length - 1;
    if (masaModu) {
      masaAni = a.gorsel ? { tur: a.gorsel.tur, ad: a.gorsel.ad } : null;
      masaKart.replaceChildren();
      aktifGorsel = a.gorsel?.tur === "cizim" && GORSELLER.cizim ? GORSELLER.cizim(a.gorsel.ad, a.gorsel.ayar) : null;
      if (aktifGorsel) masaKart.append(aktifGorsel.kap);
      masaAniUygula();
    } else
    aktifGorsel = a.gorsel && GORSELLER[a.gorsel.tur] ? GORSELLER[a.gorsel.tur]!(a.gorsel.ad, a.gorsel.ayar) : null;
    const gorsel = aktifGorsel && !masaModu
      ? el("div", "dr-gorsel dr-gorsel--dolu", { "data-gorsel": a.gorsel!.ad, "data-tur": a.gorsel!.tur }, aktifGorsel.kap)
      : el("figure", "dr-gorsel", { style: "margin:0", "data-gorsel": a.gorsel?.ad ?? "" },
          el("figcaption", "", {}, el("b", "", {}, a.gorsel ? (a.gorsel.tur === "sahne" ? "3D sahne" : "Çizim") : d.robot ?? "Bit"),
            a.gorsel ? `${a.gorsel.ad.replace(/-/g, " ")} · görsel hazırlanıyor` : ""), a.gorsel ? null : maskot(a.bit, 160, true));
    const sag = el("div", "dr-sag", {},
      el("div", "dr-adim-bas", {}, el("span", "dr-adimsay", { "aria-live": "polite" }, `Adım ${adim + 1} / ${d.anlat.length}`), adimCubugu(d.anlat.length, adim, "Anlatım")),
      konusmaBalonu({ metin: a.metin, seslendirme: a.seslendirme, hal: a.bit, ses, olay: aktifGorsel?.olay }));
    let gecebilir = !a.soru || soruCozuldu.has(adim);
    const ileriBtn = dugme({ metin: son ? "Anlatımı bitir" : "Devam", tur: "ana", ikon: son ? "tamam" : "ileri", ikonSonda: true, id: "dr-ileri" }) as HTMLButtonElement;
    if (a.soru) {
      const q = a.soru, geri = el("div", "", { "aria-live": "polite" });
      const secenekler = el("div", "dr-secenekler", { role: "group", "aria-label": q.soru });
      q.secenekler.forEach((sc) => {
        const b = el("button", "", { type: "button", "aria-pressed": "false" }, sc.metin);
        b.addEventListener("click", () => {
          secenekler.querySelectorAll("button").forEach((x) => { x.setAttribute("aria-pressed", "false"); x.classList.remove("dogru", "yanlis"); });
          b.setAttribute("aria-pressed", "true"); b.classList.add(sc.dogru ? "dogru" : "yanlis");
          if (sc.dogru) { soruCozuldu.add(adim); gecebilir = true; ileriBtn.disabled = false; geri.replaceChildren(konusmaBalonu({ metin: "Doğru! " + q.aciklama, hal: "seviniyor", ses, kendiliginden: false })); }
          else geri.replaceChildren(konusmaBalonu({ metin: "Tam değil. Anlatımı bir daha düşün ve tekrar seç.", hal: "sasiriyor", ses, kendiliginden: false }));
          geri.dataset.sonuc = sc.dogru ? "dogru" : "yanlis";
        });
        secenekler.append(b);
      });
      sag.append(el("div", "s2-kart dr-soru", { id: "dr-soru" }, el("h3", "s2-baslik", {}, "Anladın mı?"), el("p", "", { style: "margin:0;font-weight:700" }, q.soru), secenekler, geri));
    }
    ileriBtn.disabled = !gecebilir;
    ileriBtn.addEventListener("click", () => {
      if (!gecebilir) return;
      if (son) { ilerle({ anlat: { adim, bitti: true } }); bolum = bolumAcik(durum(), "dene", { ogretmen, deneyVar }) ? "dene" : "anlat"; }
      else { adim++; ilerle({ anlat: { adim, bitti: false } }); }
      ciz();
    });
    const geriBtn = dugme({ metin: "Geri", ikon: "geri", id: "dr-geri", devreDisi: adim === 0 });
    geriBtn.addEventListener("click", () => { if (adim > 0) { adim--; ciz(); } });
    sag.append(el("div", "dr-gezinti", {}, geriBtn, ileriBtn));
    if (masaModu) gorsel.classList.add("dr-gorsel--masa");
    return el("section", "dr-anlat", { "aria-label": "Anlat" }, gorsel, sag);
  };

  /* ---------- Dene ---------- */
  const deneme = () => {
    if (deneOnbellek) return deneOnbellek;
    const kap = el("section", "s2-kart dr-kart", { "aria-label": "Dene" }, el("h2", "s2-baslik", {}, "Dene"), konusmaBalonu({ metin: d.dene.yonerge, hal: "ipucu", ses }));
    const bilesen = DENEY_BILESENLERI[d.dene.bilesen];
    if (!bilesen) {
      kap.append(bildirim("bilgi", "Bu deney hazırlanıyor.", " Şimdilik göreve geçebilirsin; deney eklenince ders tamamlanabilecek."),
        el("div", "dr-son", {}, dugme({ metin: "Göreve geç", tur: "mor", ikon: "ileri", ikonSonda: true, id: "dr-goreve" })));
      kap.querySelector("#dr-goreve")!.addEventListener("click", () => { bolum = "gorev"; ciz(); });
      return kap;
    }
    /* farklı değerler bu oturumda sayılır; kayıttaki sayı (önceki oturum) altına düşülmez */
    const gorulen = new Set<string>();
    const kayitli = () => dp.kayit(d.kimlik).dene?.degerler ?? 0;
    const sayac = el("p", "dr-adimsay dr-denendi", { "aria-live": "polite" }, "");
    const yaz = () => { sayac.textContent = `${Math.min(Math.max(gorulen.size, kayitli()), d.dene.enAzFarkliDeger)} / ${d.dene.enAzFarkliDeger} denendi`; };
    const sonBlok = () => {
      if (kap.querySelector("#dr-goreve")) return;
      const b = el("div", "dr-son", {}, bildirim("basari", "Deneme tamam.", " Şimdi görev seni bekliyor."), dugme({ metin: "Göreve geç", tur: "mor", ikon: "ileri", ikonSonda: true, href: "#ders/" + d.kimlik, id: "dr-goreve" }));
      b.querySelector("#dr-goreve")!.addEventListener("click", (e) => { e.preventDefault(); bolum = "gorev"; ciz(); icerik.focus({ preventScroll: true }); });
      kap.append(b);
    };
    yaz();
    kap.append(sayac, bilesen(d.dene.ayar, (v) => {
      const once = durum();
      gorulen.add(String(v));
      if (gorulen.size > kayitli()) ilerle({ dene: { degerler: gorulen.size, bitti: gorulen.size >= d.dene.enAzFarkliDeger } });
      yaz();
      const simdi = durum();
      /* deney sürerken içerik yeniden kurulmaz (öğrencinin elindeki robot kaybolmasın); yalnız üst kısım ve bitiş bildirimi */
      if (simdi.dene && !once.dene) {
        if (simdi.bitti) { ciz(); return; }
        ustBolum(); sonBlok();
      }
    }));
    if (durum().dene) sonBlok();
    deneOnbellek = kap;
    return kap;
  };

  /* ---------- Görev ---------- */
  const gorev = () => {
    const kap = el("section", "s2-kart dr-kart", { "aria-label": "Görev" }, el("h2", "s2-baslik", {}, "Görev"));
    const g = d.gorev;
    if (g.tur === "lab" && g.modul === "lig") {
      /* Lab'daki Mini Sumo Ligi: robot ligde kayıtlıysa görev yapılmış */
      const y = labYildizi(d);
      kap.append(konusmaBalonu({ metin: g.yonerge, hal: "anlatiyor", ses }),
        el("div", "dr-son", {}, el("span", "", { style: "font-weight:800", id: "dr-gorev-yildiz" }, y ? "Robotun ligde kayıtlı" : "Henüz ligde robotun yok"),
          dugme({ metin: y ? "Lige git" : "Lab'daki lige git", tur: "ana", ikon: "oynat", ikonSonda: true, href: "lab/#lig", id: "dr-lab" })));
      if (y && !durum().dene) kap.append(bildirim("ipucu", "Görev tamam.", " Dersi bitirmek için Dene bölümü de bitmeli."));
    } else if (g.tur === "lab") {
      const y = labYildizi(d);
      kap.append(konusmaBalonu({ metin: g.yonerge, hal: "anlatiyor", ses }),
        el("div", "dr-son", {}, yildizlar(3, y), el("span", "", { style: "font-weight:800", id: "dr-gorev-yildiz" }, y ? `${y} / 3 yıldız` : "Henüz yıldız yok"),
          dugme({ metin: y ? "Lab'da tekrar dene" : "Lab'da aç", tur: "ana", ikon: "oynat", ikonSonda: true, href: `lab/#${g.modul}/${g.gorev}`, id: "dr-lab" })));
      if (y && !durum().dene) kap.append(bildirim("ipucu", "Görev tamam.", " Dersi bitirmek için Dene bölümü de bitmeli."));
    } else if (g.tur === "strateji") {
      /* strateji görevi: kartlar hazır rakiplere karşı oynar; en iyi yıldız ders kaydına */
      deneyStiliEkle();
      if (gorevOnbellek) return gorevOnbellek;
      const enIyi = () => dp.kayit(d.kimlik).gorev?.yildiz ?? 0;
      const rekor = el("span", "", { style: "font-weight:800", id: "dr-gorev-yildiz" }, "");
      const rekorYaz = () => { rekor.textContent = enIyi() ? `En iyi: ${enIyi()} / 3 yıldız` : "Henüz yıldız yok"; };
      rekorYaz();
      kap.append(konusmaBalonu({ metin: g.yonerge, hal: "anlatiyor", ses }), el("div", "dr-son", {}, rekor),
        stratejiGorevi(g.acik, g.sabit, g.degerlendirme, (n) => {
          if (n <= enIyi()) return;
          const once = durum();
          ilerle({ gorev: { yildiz: n } });
          rekorYaz();
          if (durum().bitti && !once.bitti) ciz(); else ustBolum();
        }));
      if (enIyi() && !durum().dene) kap.append(bildirim("ipucu", "Görev tamam.", " Dersi bitirmek için Dene bölümü de bitmeli."));
      gorevOnbellek = kap;
    } else if (g.tur === "ayar") {
      /* ayar görevi: kaydırıcılarla kitin değerleri; en iyi yıldız ders kaydına yazılır */
      const enIyi = () => dp.kayit(d.kimlik).gorev?.yildiz ?? 0;
      const rekor = el("span", "", { style: "font-weight:800", id: "dr-gorev-yildiz" }, "");
      const rekorYaz = () => { rekor.textContent = enIyi() ? `En iyi: ${enIyi()} / 3 yıldız` : "Henüz yıldız yok"; };
      rekorYaz();
      deneyStiliEkle();
      if (gorevOnbellek) return gorevOnbellek;
      kap.append(konusmaBalonu({ metin: g.yonerge, hal: "anlatiyor", ses }), el("div", "dr-son", {}, rekor),
        cizgiSimulasyonu({ pist: g.pist, acik: g.acik, sabit: g.sabit }, {
          degerlendirme: g.degerlendirme,
          yildiz: (n) => {
            if (n <= enIyi()) return;
            const once = durum();
            ilerle({ gorev: { yildiz: n } });
            rekorYaz();
            /* koşu ekranı yeniden kurulmaz; ders bittiyse bitiş paneli için bütün sayfa */
            if (durum().bitti && !once.bitti) ciz(); else ustBolum();
          }
        }));
      if (enIyi() && !durum().dene) kap.append(bildirim("ipucu", "Görev tamam.", " Dersi bitirmek için Dene bölümü de bitmeli."));
      gorevOnbellek = kap;
    } else if (g.tur === "sis" || g.tur === "rota" || g.tur === "kart" || g.tur === "bilmece" || g.tur === "cizgi-tablo" || g.tur === "tasarim" || g.tur === "kontrol") {
      /* ders sayfasındaki kodsuz görevler (labirent: sis, rota; ilkokul: kart, bilmece, çizgi tablosu, tasarım); en iyi yıldız ders kaydına */
      deneyStiliEkle();
      if (gorevOnbellek) return gorevOnbellek;
      const enIyi = () => dp.kayit(d.kimlik).gorev?.yildiz ?? 0;
      const rekor = el("span", "", { style: "font-weight:800", id: "dr-gorev-yildiz" }, "");
      const rekorYaz = () => { rekor.textContent = enIyi() ? `En iyi: ${enIyi()} / 3 yıldız` : "Henüz yıldız yok"; };
      rekorYaz();
      const yildiz = (n: number) => {
        if (n <= enIyi()) return;
        const once = durum();
        ilerle({ gorev: { yildiz: n } });
        rekorYaz();
        if (durum().bitti && !once.bitti) ciz(); else ustBolum();
      };
      kap.append(konusmaBalonu({ metin: g.yonerge, hal: "anlatiyor", ses }), el("div", "dr-son", {}, rekor), g.tur === "sis" ? sisGorevi(g.gorev, yildiz) : g.tur === "rota" ? rotaGorevi(g.gorev, yildiz) : g.tur === "kart" ? kartGorevi(g.gorev, yildiz)
        : g.tur === "bilmece" ? bilmeceGorevi(g.sorular, yildiz) : g.tur === "cizgi-tablo" ? cizgiGorevi(yildiz) : g.tur === "kontrol" ? kontrolGorevi(g.gorev, yildiz) : tasarimGorevi(yildiz));
      if (enIyi() && !durum().dene) kap.append(bildirim("ipucu", "Görev tamam.", " Dersi bitirmek için Dene bölümü de bitmeli."));
      gorevOnbellek = kap;
    } else kap.append(bildirim("bilgi", "Bu görev hazırlanıyor.", ""));
    return kap;
  };

  /* ---------- Gerçek robotta ---------- */
  const gercek = () => {
    const kap = el("section", "s2-kart dr-kart dr-etkinlik", { "aria-label": "Gerçek robotta" }, el("h2", "s2-baslik", {}, `Gerçek robotta · ${d.ad}`));
    const gr = d.gercek;
    if (!gr) { kap.append(el("p", "", {}, "Bu dersin sınıf etkinliği yok.")); return kap; }
    const yapti = !!dp.kayit(d.kimlik).gercek?.ogrenci || onayli(d);
    kap.append(
      el("div", "", {}, el("h3", "s2-baslik", { style: "margin:0 0 6px" }, "Malzeme"), el("ul", "", {}, ...gr.malzeme.map((m) => el("li", "", {}, `${m.adet} × ${PARCALAR[m.parca] ?? m.parca}`)))),
      el("div", "", {}, el("h3", "s2-baslik", { style: "margin:0 0 6px" }, "Adımlar"),
        el("ol", "dr-adimlar", {}, ...gr.adimlar.map((a, i) => el("li", "", {}, el("label", "", {}, el("input", "", { type: "checkbox", id: `dr-a${i}` }), el("span", "", {}, `${i + 1}. ${a}`)))))),
      gr.guvenlik ? bildirim("ipucu", "Güvenlik", " " + gr.guvenlik) : el("span"));
    if (ogretmen && gr.ogretmenNotu) kap.append(el("p", "dr-ogretmen", { id: "dr-ogretmen-notu" }, el("b", "", {}, "Öğretmen notu: "), gr.ogretmenNotu));
    const yaptim = dugme({ metin: yapti ? "Sınıfta yaptın" : "Sınıfta yaptım", tur: yapti ? "ikincil" : "ana", ikon: "tamam", id: "dr-yaptim" }) as HTMLButtonElement;
    yaptim.setAttribute("aria-pressed", String(yapti));
    yaptim.addEventListener("click", () => { if (!yapti) { ilerle({ gercek: { ogrenci: true } }); ciz(); } });
    const yazdir = dugme({ metin: "Yazdır", ikon: "panel", id: "dr-yazdir" });
    yazdir.addEventListener("click", () => print());
    kap.append(el("div", "dr-son dr-yazdirma", {}, yaptim, yazdir, yapti ? hap("+20 XP", "sari", "yildiz") : null));
    if (onayli(d)) kap.append(el("div", "dr-onay", { id: "dr-onay" }, bildirim("basari", "Öğretmenin onayladı.", " Bu etkinliği sınıfta yaptığını öğretmenin gördü."), hap(`+${XP.onay} XP`, "yesil", "yildiz")));
    return kap;
  };

  /* ---------- bitiş ---------- */
  const bitisPaneli = () => {
    const s = durum(), xp = dersXp(s);
    const sira = modul ? modul.dersler.findIndex((x) => x.anahtar === d.kimlik) : -1;
    const sonraki = modul && sira >= 0 ? modul.dersler[sira + 1] : undefined;
    return el("section", "s2-kart s2-kart--lavanta dr-bitti", { id: "dr-bitti", "aria-label": "Ders bitti" },
      konusmaBalonu({ metin: oncekiBitti ? `Bu dersi bitirdin. Bu dersten ${xp} XP kazandın.` : `Harika, dersi bitirdin! ${xp} XP kazandın.`, hal: "seviniyor", ses, kendiliginden: false }),
      el("div", "dr-son", {}, sonraki ? dugme({ metin: `Sıradaki: ${sonraki.ad}`, tur: "ana", ikon: "ileri", ikonSonda: true, href: sonraki.adres, id: "dr-sonraki" }) : null,
        dugme({ metin: "Atölyeye dön", href: `#atolye/${d.atolye}` })));
  };

  /* klavye: ← → anlatımda gezinme (yazı alanında değilken) */
  if (klavye) removeEventListener("keydown", klavye);
  klavye = (e) => {
    if (!document.body.contains(icerik)) { removeEventListener("keydown", klavye!); klavye = null; return; }
    if (bolum !== "anlat" || e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowRight") { const b = document.getElementById("dr-ileri") as HTMLButtonElement | null; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
    if (e.key === "ArrowLeft") { const b = document.getElementById("dr-geri") as HTMLButtonElement | null; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  };
  addEventListener("keydown", klavye);
  /* Lab'dan dönünce (sekme ya da geri) yıldızları yeniden oku */
  addEventListener("pageshow", () => { if (document.body.contains(icerik)) ciz(); });
  /* öğretmen onayı sunucudan gelince: deney sürüyorsa içerik bozulmasın diye yalnız üst kısım yenilenir */
  const onayYenile = () => void onaylariOku().then((degisti) => {
    if (!degisti || !document.body.contains(icerik)) return;
    if (bolum === "dene") ustBolum(); else ciz();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && document.body.contains(icerik)) { ciz(); onayYenile(); } });
  ciz();
  onayYenile();
  return true;
}
