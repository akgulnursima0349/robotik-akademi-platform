/* Öğretmen ekranı: Ctrl+Shift+S ya da logoya 1,5 sn basılı tutma, 4 haneli PIN. Sekmeler: Yol Bul, Fare, Ekransız. */
import { EKRANSIZ_DERSLER, FARE_KARTLARI, OO_BOLGELER, type OoTur } from "@sra/mufredat/okul-oncesi";
import { el } from "./cizim";
import { ilerleme } from "./ilerleme";
import { sus } from "./ses";
import { dersKarti, dersKartiniYazdir, kartlariYazdir } from "./baski";

const PIN_ANAHTARI = "sra-oyun-bahcesi-pin";
const pin = () => { try { return localStorage.getItem(PIN_ANAHTARI) || "1234"; } catch { return "1234"; } };
const TUR_ADI: Record<OoTur, string> = { sirala: "Sıralama", "ok-sec": "Ok seç", ritim: "Ritim", yol: "Yol", tas: "Taş", oruntu: "Örüntü", "oruntu-hata": "Örüntüde hata", "adim-izle": "Adım izle", final: "Final" };
const sure = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

let acik = false;

export function ogretmenGirisi() {
  addEventListener("keydown", (e) => { if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "s") { e.preventDefault(); pinSor(); } });
  let zaman: number | undefined;
  addEventListener("pointerdown", (e) => {
    const l = (e.target as HTMLElement).closest("[data-ogretmen]");
    if (!l) return;
    zaman = window.setTimeout(pinSor, 1500);
  });
  for (const t of ["pointerup", "pointercancel", "pointerleave"]) addEventListener(t, () => clearTimeout(zaman));
}

function pinSor() {
  if (acik) return;
  acik = true;
  sus();
  const girdi = el("input", "", { type: "password", inputmode: "numeric", maxlength: "4", autocomplete: "off", "aria-label": "PIN", pattern: "[0-9]*" });
  const hata = el("p", "ob-og-hata", { role: "alert" });
  const form = el("form", "ob-og-pin", {}, el("h2", "", {}, "Öğretmen girişi"), el("p", "", {}, "4 haneli PIN'i yazın."), girdi, hata,
    el("div", "ob-og-dugmeler", {}, el("button", "ob-og-dugme", { type: "button", "data-kapat": "" }, "Vazgeç"), el("button", "ob-og-dugme ob-og-dugme--ana", { type: "submit" }, "Aç")));
  const kat = el("div", "ob-og-katman", { role: "dialog", "aria-modal": "true", "aria-label": "Öğretmen girişi" }, form);
  const kapat = () => { kat.remove(); acik = false; };
  form.querySelector("[data-kapat]")!.addEventListener("click", kapat);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (girdi.value === pin()) { kat.remove(); panel(); }
    else { hata.textContent = "PIN yanlış."; girdi.value = ""; girdi.focus(); }
  });
  document.body.append(kat);
  girdi.focus();
}

function panel() {
  const sekmeler = ["Yol Bul", "Fare", "Ekransız"] as const;
  let secili: (typeof sekmeler)[number] = "Yol Bul";
  const govde = el("div", "ob-og-govde");
  const sekmeSatiri = el("div", "ob-og-sekmeler", { role: "tablist" });
  const kapat = el("button", "ob-og-dugme", { type: "button" }, "Kapat");
  const kat = el("div", "ob-og-katman ob-og-katman--panel sra2", { role: "dialog", "aria-modal": "true", "aria-label": "Öğretmen ekranı" },
    el("div", "ob-og-panel", {}, el("header", "ob-og-ust", {}, el("h2", "", {}, "Öğretmen ekranı"), sekmeSatiri, kapat), govde));
  kapat.addEventListener("click", () => { kat.remove(); acik = false; dispatchEvent(new HashChangeEvent("hashchange")); });
  const ciz = () => {
    sekmeSatiri.replaceChildren(...sekmeler.map((s) => {
      const b = el("button", `ob-og-sekme${s === secili ? " ob-secili" : ""}`, { type: "button", role: "tab", "aria-selected": String(s === secili) }, s);
      b.addEventListener("click", () => { secili = s; ciz(); });
      return b;
    }));
    govde.replaceChildren(secili === "Yol Bul" ? yolBulSekmesi(ciz) : secili === "Fare" ? fareSekmesi() : ekransizSekmesi());
  };
  ciz();
  document.body.append(kat);
}

function yolBulSekmesi(yenile: () => void): HTMLElement {
  const ad = el("input", "", { type: "text", value: ilerleme.ad, maxlength: "40", "aria-label": "Çocuğun adı" });
  ad.addEventListener("change", () => { ilerleme.ad = ad.value; });
  const kilitler = el("div", "ob-og-kilitler", {}, ...OO_BOLGELER.map((b) => {
    const c = el("input", "", { type: "checkbox" });
    c.checked = ilerleme.bolgeAcik(b.no);
    c.disabled = b.no === 1 || (ilerleme.bolgeBitenSayisi(b.no - 1) >= 13);
    c.addEventListener("change", () => ilerleme.bolgeAc(b.no, c.checked));
    return el("label", "", {}, c, ` ${b.no}. ${b.ad} (${b.dost})`);
  }));
  const kayitlar = OO_BOLGELER.flatMap((b) => b.bolumler.map((s) => ({ s, b, r: ilerleme.kayit(s.kimlik) })));
  const enCokYardim = kayitlar.filter((x) => x.r && x.r.yardim > 0).sort((a, c) => c.r!.yardim - a.r!.yardim || c.r!.deneme - a.r!.deneme).slice(0, 5);
  const bitenSayi = kayitlar.filter((x) => x.r?.bitti).length;
  const tablolar = OO_BOLGELER.map((b) => {
    const satirlar = b.bolumler.map((s) => {
      const r = ilerleme.kayit(s.kimlik);
      const git = el("a", "", { href: `#s/${s.kimlik}` }, "Aç");
      git.addEventListener("click", () => { document.querySelector(".ob-og-katman")?.remove(); acik = false; });
      return el("tr", r?.bitti ? "ob-og-bitti" : "", {},
        el("td", "", {}, s.kimlik), el("td", "", {}, s.ad), el("td", "", {}, TUR_ADI[s.tur]),
        el("td", "", {}, r?.bitti ? "Bitti" : "–"), el("td", "", {}, String(r?.deneme ?? 0)), el("td", "", {}, String(r?.yardim ?? 0)),
        el("td", "", {}, r?.bitti ? sure(r.sure) : "–"), el("td", "", {}, git));
    });
    return el("details", "ob-og-bolge", ilerleme.bolgeBitenSayisi(b.no) > 0 ? { open: "" } : {},
      el("summary", "", {}, `${b.no}. ${b.ad} · ${b.dost} · ${ilerleme.bolgeBitenSayisi(b.no)}/13`),
      el("table", "", {}, el("thead", "", {}, el("tr", "", {}, ...["Bölüm", "Ad", "Tür", "Durum", "Deneme", "Yardım (0-3)", "Süre", ""].map((h) => el("th", "", { scope: "col" }, h)))), el("tbody", "", {}, ...satirlar)));
  });
  const yeniPin = el("input", "", { type: "password", inputmode: "numeric", maxlength: "4", pattern: "[0-9]{4}", "aria-label": "Yeni PIN" });
  const pinKaydet = el("button", "ob-og-dugme", { type: "button" }, "PIN'i değiştir");
  const pinMesaj = el("span", "ob-og-not", { role: "status" });
  pinKaydet.addEventListener("click", () => {
    if (!/^\d{4}$/.test(yeniPin.value)) { pinMesaj.textContent = "PIN 4 rakam olmalı."; return; }
    try { localStorage.setItem(PIN_ANAHTARI, yeniPin.value); pinMesaj.textContent = "PIN değişti."; yeniPin.value = ""; } catch { pinMesaj.textContent = "Bu tarayıcı PIN'i saklayamıyor."; }
  });
  const sifirla = el("button", "ob-og-dugme ob-og-dugme--tehlike", { type: "button" }, "Bu cihazdaki ilerlemeyi sil");
  sifirla.addEventListener("click", () => { if (confirm("Bu cihazdaki bütün Yol Bul ilerlemesi silinsin mi? Bu geri alınamaz.")) { ilerleme.sifirla(); yenile(); } });
  return el("div", "ob-og-sekme-govde", {},
    el("section", "ob-og-kart", {}, el("h3", "", {}, "Çocuk"), el("label", "ob-og-alan", {}, "Ad (belgede yazar) ", ad),
      el("p", "ob-og-not", {}, `${bitenSayi} / 78 bölüm bitti.`)),
    el("section", "ob-og-kart", {}, el("h3", "", {}, "Bölgeler"), el("p", "ob-og-not", {}, "Bir bölge, önceki bitince kendiliğinden açılır. Sırayı beklemeden açmak için işaretleyin."), kilitler),
    el("section", "ob-og-kart", {}, el("h3", "", {}, "En çok yardım istenen 5 bölüm"),
      enCokYardim.length ? el("ol", "", {}, ...enCokYardim.map((x) => el("li", "", {}, `${x.s.kimlik} ${x.s.ad}: yardım ${x.r!.yardim}, deneme ${x.r!.deneme}`))) : el("p", "ob-og-not", {}, "Henüz yardım istenmedi.")),
    el("section", "ob-og-kart ob-og-kart--genis", {}, el("h3", "", {}, "Rapor"), ...tablolar),
    el("section", "ob-og-kart", {}, el("h3", "", {}, "Ayarlar"), el("div", "ob-og-satir", {}, yeniPin, pinKaydet, pinMesaj), sifirla));
}

function fareSekmesi(): HTMLElement {
  return el("div", "ob-og-sekme-govde", {},
    el("p", "ob-og-not ob-og-kart--genis", {}, "Fare oyununun kendi ilerlemesi ve öğretmen paneli oyunun içindedir; bu sekme yalnız ders kartlarını gösterir."),
    el("div", "ob-og-fare", {}, ...FARE_KARTLARI.map((k) => el("article", "ob-og-kart ob-fare-karti", {},
      el("header", "", {}, el("span", "ob-fare-no", {}, String(k.seviye)), el("h3", "", {}, k.ad), el("span", "ob-og-etiket", {}, k.beceri)),
      el("blockquote", "", {}, k.giris),
      el("p", "", {}, el("b", "", {}, "Hedef: "), k.hedef),
      el("p", "", {}, el("b", "", {}, "Isınma: "), k.isinma),
      el("div", "", {}, el("b", "", {}, "Gözlem"), el("ul", "", {}, ...k.gozlem.map((g) => el("li", "", {}, g)))),
      el("p", "", {}, el("b", "", {}, "Sık takılma: "), k.takilma),
      el("a", "ob-og-dugme", { href: `../fare/?screen=level${k.seviye}`, target: "_blank", rel: "noopener" }, "Seviyeyi aç")))));
}

function ekransizSekmesi(): HTMLElement {
  let secili = EKRANSIZ_DERSLER[0];
  const liste = el("nav", "ob-og-ders-listesi", { "aria-label": "Ekransız dersler" });
  const alan = el("div", "ob-og-ders");
  const ciz = () => {
    liste.replaceChildren(...EKRANSIZ_DERSLER.map((d) => {
      const b = el("button", `ob-og-ders-dugme${d === secili ? " ob-secili" : ""}`, { type: "button" }, `${d.no}. ${d.ad}`, el("small", "", {}, d.oyunAdi));
      b.addEventListener("click", () => { secili = d; ciz(); });
      return b;
    }));
    const yaz = el("button", "ob-og-dugme", { type: "button" }, "Ders kartını yazdır");
    yaz.addEventListener("click", () => dersKartiniYazdir(secili));
    const kart = el("button", "ob-og-dugme ob-og-dugme--ana", { type: "button" }, "Kartları yazdır");
    kart.addEventListener("click", () => kartlariYazdir(secili));
    alan.replaceChildren(el("div", "ob-og-satir", {}, yaz, kart, el("span", "ob-og-not", {}, `Basılacak: ${secili.basilacak.join(", ")}`)), dersKarti(secili));
  };
  ciz();
  return el("div", "ob-og-sekme-govde ob-og-ekransiz", {}, liste, alan);
}
