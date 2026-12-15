/* Arduino Atölyesi: portaldaki atölyenin dersleri burada, oyunun laboratuvar masasında açılır.
   Adres: atolye.html#<ders>. Önce kısa bir giriş kartı, sonra masa. Ders bitince yıldız ve program tarayıcıda saklanır
   (sra-arduino-v1); portal aynı kaydı okuyup atölye sayfasında gösterir. Portalda giriş yapmış öğrencide kayıt buluta
   eşitlenir (platformla aynı oturum); öğretmen sınıf raporunda Arduino derslerini görür. */
import "../arayuz/yazitipi/yazitipleri.css";
import "../arayuz/stil.css";
import "./atolye.css";
import { ARDUINO_KAYIT_ANAHTARI, ARDUINO_MODULLERI, arduinoBirlestir, arduinoDersi, arduinoSonraki, type ArduinoDersi, type ArduinoKaydi } from "@sra/mufredat/arduino";
import { baglantiKur, IlerlemeEsitleyici, Ogrenci, Oturum, type PlatformAyari } from "@sra/bulut";
import { el } from "../arayuz/el";
import { platformSeridi } from "@sra/tasarim/serit";
import type { LabAdi } from "../gorev/tipler";
import type { LabKaydi } from "../lab/kabuk/lab";
import { labKaydiOku } from "../lab/donusum";

declare global { interface Window { SRA_AYAR?: PlatformAyari } }
type AtolyeKaydi = ArduinoKaydi;
const ATOLYE_ADRESI = "../#atolye/arduino";
let esitleyici: IlerlemeEsitleyici<AtolyeKaydi> | null = null;

export function kayitOku(): AtolyeKaydi {
  try {
    const v = JSON.parse(localStorage.getItem(ARDUINO_KAYIT_ANAHTARI) ?? "null");
    if (v && typeof v === "object") return { gorevler: v.gorevler ?? {}, programlar: v.programlar ?? {} };
  } catch { /* bozuk ya da kapalı depolama */ }
  return bellek ? structuredClone(bellek) : { gorevler: {}, programlar: {} };
}
let bellek: AtolyeKaydi | null = null; // depolama kapalıysa bu ziyaretin kaydı
function yereleYaz(k: AtolyeKaydi) { bellek = k; try { localStorage.setItem(ARDUINO_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* gizli pencere: yalnız bu ziyaret */ } }
function kayitYaz(k: AtolyeKaydi) { yereleYaz(k); esitleyici?.degisti(0); }
/** Sayfadan çıkmadan önce bulut kaydının bitmesini kısa bir süre bekler */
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
  const e = new IlerlemeEsitleyici<AtolyeKaydi>(oturum, "arduino", { veri: () => kayitOku(), birlestir: (u) => yereleYaz(arduinoBirlestir(kayitOku(), u)) });
  esitleyici = e;
  await e.baslat();
  if (!sayfa.hidden) goster();
}

/** dersin açık olup olmadığı: modülün ilk dersi hep açık, sonrakiler bir öncekinin yıldızıyla */
export function dersAcik(kimlik: string, k: AtolyeKaydi): boolean {
  for (const m of ARDUINO_MODULLERI) {
    const i = m.dersler.findIndex((x) => x.kimlik === kimlik);
    if (i < 0) continue;
    return i === 0 || (k.gorevler[m.dersler[i - 1].kimlik]?.yildiz ?? 0) > 0;
  }
  return false;
}

const kok = document.getElementById("atolye")!;
const labKap = el("div", "lab-kap");
/** platform şeridi: dersin yeri ve atölyeye dönüş; masa açıkken de üstte kalır */
let serit: HTMLElement | null = null;
function seritKur(d: ArduinoDersi) {
  const m = modulu(d);
  const yeni = platformSeridi({ kok: "../", atolyeAdresi: "#atolye/arduino", atolye: "Arduino", baslik: d.ad, konum: `${m.ad} · ${m.dersler.indexOf(d) + 1}/${m.dersler.length}`, sonAdres: `oyun/atolye.html#${d.kimlik}` });
  if (serit) serit.replaceWith(yeni); else kok.before(yeni);
  serit = yeni;
}
const sayfa = el("main", "atolye");
kok.append(sayfa, labKap);

function modulu(d: ArduinoDersi) { return ARDUINO_MODULLERI.find((m) => m.dersler.includes(d))!; }

function giris(d: ArduinoDersi) {
  const k = kayitOku(), yildiz = k.gorevler[d.kimlik]?.yildiz ?? 0;
  document.title = `${d.ad} · Arduino Atölyesi`;
  const acik = dersAcik(d.kimlik, k);
  const basla = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "atolye-basla" }, yildiz ? "Masaya yeniden otur" : "Masaya otur");
  basla.addEventListener("click", () => void masa(d));
  if (!acik) basla.setAttribute("disabled", "");
  const yildizlar = el("span", "atolye-yildiz", { "aria-label": `${yildiz} yıldız` }, ..."★★★".split("").map((y, i) => el("span", i < yildiz ? "dolu" : "", {}, y)));
  sayfa.replaceChildren(
    el("section", "atolye-kart", { "aria-labelledby": "atolye-baslik" },
      el("p", "atolye-etiket", {}, d.ogretir),
      el("h1", "", { id: "atolye-baslik" }, d.ad),
      yildizlar,
      el("p", "atolye-gorev", {}, d.gorev),
      el("h2", "", {}, "Bu derste"),
      el("ul", "atolye-maddeler", {}, ...d.maddeler.map((x) => el("li", "", {}, x))),
      acik ? el("p", "atolye-ipucu", {}, "Masada sağdaki adımları sırayla yap; takılırsan İpucu düğmesine bas. Bloklarla ya da C++ koduyla yazabilirsin.")
        : el("p", "atolye-ipucu atolye-ipucu--kilit", {}, "Bu ders, modüldeki bir önceki dersi bitirince açılır."),
      el("div", "atolye-dugmeler", {}, basla, el("a", "atolye-dugme", { href: ATOLYE_ADRESI }, "Atölyeye dön"))));
  basla.focus();
}

async function masa(d: ArduinoDersi) {
  const [{ labKabugu }, { LABLAR }] = await Promise.all([import("../lab/kabuk/lab"), import("../veri/lablar"), import("../lab/lab.css")]);
  const t0 = LABLAR[d.kimlik as LabAdi];
  const sonraki = arduinoSonraki(d.kimlik);
  const t = { ...t0, baslik: d.ad, gorev: d.gorev, sonuc: { baslik: d.sonuc.baslik, metin: d.sonuc.metin, dugme: sonraki ? "Sonraki ders" : "Atölyeye dön" } };
  const onceki = labKaydiOku(kayitOku().programlar[d.kimlik]) as LabKaydi | undefined;
  sayfa.hidden = true;
  labKabugu(labKap, t, onceki, async (c) => {
    labKap.replaceChildren();
    sayfa.hidden = false;
    const k = kayitOku();
    k.programlar[d.kimlik] = c.kayit;
    if (c.basarili) k.gorevler[d.kimlik] = { yildiz: 3 };
    kayitYaz(k);
    if (c.basarili) { if (sonraki) location.hash = sonraki.kimlik; else { await kaydiBekle(); location.href = ATOLYE_ADRESI; } }
    else giris(d);
  });
}

function goster() {
  const d = arduinoDersi(decodeURIComponent(location.hash.slice(1)));
  if (!d) { location.replace(ATOLYE_ADRESI); return; }
  labKap.replaceChildren(); sayfa.hidden = false;
  seritKur(d);
  giris(d);
}
addEventListener("hashchange", goster);
goster();
void bulutaBaglan();
/* atölyeye dönen bağlantılar: bulut kaydı bitmeden sayfadan çıkılmasın */
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a || !esitleyici || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  void kaydiBekle().then(() => { location.href = a.href; });
});
/* uçtan uca testler için */
(window as unknown as { __atolye: unknown }).__atolye = { kayitOku };
