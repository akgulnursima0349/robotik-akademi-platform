/* Arduino Atölyesi: portaldaki atölyenin dersleri burada, oyunun laboratuvar masasında açılır.
   Adres: atolye.html#<ders>. Önce kısa bir giriş kartı, sonra masa. Ders bitince yıldız ve program tarayıcıda saklanır
   (sra-arduino-v1); portal aynı kaydı okuyup atölye sayfasında gösterir. */
import "../arayuz/yazitipi/yazitipleri.css";
import "../arayuz/stil.css";
import "./atolye.css";
import { ARDUINO_KAYIT_ANAHTARI, ARDUINO_MODULLERI, arduinoDersi, arduinoSonraki, type ArduinoDersi } from "@sra/mufredat/arduino";
import { el } from "../arayuz/el";
import type { LabAdi } from "../gorev/tipler";
import type { LabKaydi } from "../lab/kabuk/lab";
import { labKaydiOku } from "../lab/donusum";

interface AtolyeKaydi { gorevler: Record<string, { yildiz: number }>; programlar: Record<string, unknown> }
const ATOLYE_ADRESI = "../#atolye/arduino";

export function kayitOku(): AtolyeKaydi {
  try {
    const v = JSON.parse(localStorage.getItem(ARDUINO_KAYIT_ANAHTARI) ?? "null");
    if (v && typeof v === "object") return { gorevler: v.gorevler ?? {}, programlar: v.programlar ?? {} };
  } catch { /* bozuk ya da kapalı depolama */ }
  return { gorevler: {}, programlar: {} };
}
function kayitYaz(k: AtolyeKaydi) { try { localStorage.setItem(ARDUINO_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* gizli pencere: yalnız bu ziyaret */ } }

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
const sayfa = el("main", "atolye");
kok.append(sayfa, labKap);

function modulu(d: ArduinoDersi) { return ARDUINO_MODULLERI.find((m) => m.dersler.includes(d))!; }

function giris(d: ArduinoDersi) {
  const k = kayitOku(), m = modulu(d), sira = m.dersler.indexOf(d) + 1, yildiz = k.gorevler[d.kimlik]?.yildiz ?? 0;
  document.title = `${d.ad} · Arduino Atölyesi`;
  const acik = dersAcik(d.kimlik, k);
  const basla = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", id: "atolye-basla" }, yildiz ? "Masaya yeniden otur" : "Masaya otur");
  basla.addEventListener("click", () => void masa(d));
  if (!acik) basla.setAttribute("disabled", "");
  const yildizlar = el("span", "atolye-yildiz", { "aria-label": `${yildiz} yıldız` }, ..."★★★".split("").map((y, i) => el("span", i < yildiz ? "dolu" : "", {}, y)));
  sayfa.replaceChildren(
    el("header", "atolye-ust", {},
      el("a", "atolye-geri", { href: ATOLYE_ADRESI }, "← Arduino Atölyesi"),
      el("span", "atolye-modul", {}, `${m.ad} · ${sira}/${m.dersler.length}`)),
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
  labKabugu(labKap, t, onceki, (c) => {
    labKap.replaceChildren();
    sayfa.hidden = false;
    const k = kayitOku();
    k.programlar[d.kimlik] = c.kayit;
    if (c.basarili) k.gorevler[d.kimlik] = { yildiz: 3 };
    kayitYaz(k);
    if (c.basarili) { if (sonraki) location.hash = sonraki.kimlik; else location.href = ATOLYE_ADRESI; }
    else giris(d);
  });
}

function goster() {
  const d = arduinoDersi(decodeURIComponent(location.hash.slice(1)));
  if (!d) { location.replace(ATOLYE_ADRESI); return; }
  labKap.replaceChildren(); sayfa.hidden = false;
  giris(d);
}
addEventListener("hashchange", goster);
goster();
/* uçtan uca testler için */
(window as unknown as { __atolye: unknown }).__atolye = { kayitOku };
