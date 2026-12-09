/* Ortak laboratuvar kabuğu: görev kartı, masa (devre ya da mBot pisti), bloklar | kod, seri ekran, karta yükleme.
   Görev bir veri dosyasıdır (veri/lablar); başarı, benzetimin gözlemine bakılarak verilir. */
import { bekle, h } from "./dom";
import { Masa } from "./masa";
import { PistMasasi } from "./pist";
import { KodPaneli, type KodDurumu } from "./kodPaneli";
import { Gozlemci, type Anlik } from "./gozlem";
import type { LabTanimi } from "./tanim";
import { derle, Yorumlayici } from "../arduino/yorumlayici";
import { DerlemeHatasi } from "../arduino/hata";
import { SanalKart } from "../devre/kart";
import type { Devre } from "../devre/devre";
import type { Ortam } from "../devre/parcalar";
import { calistir, MASA_PISTI, type Sonuc } from "../cizgi";
import { kodKontrolcusu } from "../mbot/mbot";

/** laboratuvardan oyuna dönen: yazılan program ve kurulan devre (bir dahaki açılışta geri gelir) */
export interface LabKaydi { kod: KodDurumu; devre?: Devre }
export interface LabCikisi { basarili: boolean; kayit: LabKaydi }

const HIZLAR = [0.5, 1, 2, 4];

export function labKabugu(kap: HTMLElement, t: LabTanimi, onceki: LabKaydi | undefined, bitti: (c: LabCikisi) => void) {
  const mbot = t.tur === "mbot";
  let calisiyor = false, basarili = false;
  let kart: SanalKart | null = null, yorum: Yorumlayici | null = null;
  let pistSonuc: Sonuc | null = null, pistIlerleme = 0, pistBitti = false;
  /* ---------- parçalar ---------- */
  const kalk = h("button", "lab-dugme lab-dugme--kapat", { type: "button" }, "Masadan kalk");
  const adimListe = h("ol", "lab-adimlar");
  const adimEl = t.adimlar.map((a, i) => { const li = h("li", "", {}, h("span", "lab-adim-no", {}, String(i + 1)), h("span", "", {}, a.ad)); adimListe.append(li); return li; });
  const ipucuKutu = h("p", "lab-ipucu", { "aria-live": "polite" });
  const ipucuD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "İpucu");
  const kod = new KodPaneli(t.dosya, t.bloklar, onceki?.kod ?? t.baslangic);
  const yukleD = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, mbot ? "▶ mBot'a yükle ve çalıştır" : "▶ Karta yükle");
  const durdurD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button", disabled: "" }, "■ Durdur");
  const hizSec = h("select", "lab-hiz", { "aria-label": "Benzetim hızı" }, ...HIZLAR.map((x) => h("option", "", { value: String(x), ...(x === 1 ? { selected: "" } : {}) }, x === 1 ? "Gerçek hız" : `${x}×`)));
  const konsol = h("div", "lab-konsol", { role: "log", "aria-live": "polite" });
  const sonucEl = h("div", "lab-sonuc", { hidden: "" });

  /* masa */
  let masa: Masa | null = null, pist: PistMasasi | null = null;
  if (mbot) pist = new PistMasasi(t.pist ?? MASA_PISTI);
  else {
    masa = new Masa({ tepsi: t.tepsi ?? [], not: t.not ?? [] });
    if (onceki?.devre) { for (const p of onceki.devre.parcalar) masa.yerlestir(p, p.konum); for (const k of onceki.devre.kablolar) masa.kabloEkle(k.a, k.b); masa.ciz(); }
  }
  /* ortam ve seri ekran */
  const ortam: Ortam = { sicaklik: 20, nem: 40, isik: 100, ...t.ortam };
  let ortamSirasi = 0;
  const ortamD = t.ortamDugmesi ? h("button", "lab-dugme lab-dugme--pencere", { type: "button" }) : null;
  const ortamCiz = () => {
    if (!t.ortamDugmesi || !ortamD) return;
    const o = t.ortamDugmesi[ortamSirasi];
    Object.assign(ortam, o.ortam);
    ortamD.replaceChildren(h("span", "lab-pencere-simge" + (ortamSirasi === 0 ? " acik" : ""), { "aria-hidden": "true" }), o.etiket);
    ortamD.setAttribute("aria-pressed", String(ortamSirasi === 0));
    kart?.bozul();
  };
  ortamD?.addEventListener("click", () => { ortamSirasi = (ortamSirasi + 1) % t.ortamDugmesi!.length; ortamCiz(); });
  const seri = h("pre", "lab-seri", { role: "log", "aria-live": "off", "aria-label": "Seri ekran" });
  const baudSec = h("select", "lab-baud", { "aria-label": "Seri ekran hızı" }, ...[9600, 115200].map((b) => h("option", "", { value: String(b) }, `${b} baud`)));
  const seriKart = t.seriEkran ? h("section", "lab-kart lab-kart--seri", {}, h("div", "lab-kod-ust", {}, h("span", "lab-dosya", {}, "Seri ekran"), baudSec), seri, ortamD ? h("div", "lab-satir", {}, ortamD) : null) : null;

  const gorevKart = h("section", "lab-kart lab-kart--gorev", {}, h("div", "lab-etiket", {}, "GÖREV"), h("p", "lab-gorev", {}, t.gorev), adimListe, h("div", "lab-satir", {}, ipucuD), ipucuKutu);
  const kontrol = h("div", "lab-satir lab-kontrol", {}, yukleD, durdurD, hizSec);
  const kok = h("div", `lab lab--yeni${mbot ? " lab--mbot" : ""}`, { role: "dialog", "aria-modal": "true", "aria-label": `${t.baslik} laboratuvarı` },
    h("header", "lab-ust", {}, h("span", "lab-etiket lab-etiket--sari", {}, "LAB"), h("h2", "", {}, t.baslik),
      h("span", "lab-bilgi", {}, mbot ? "Bloklarla programla · Yükle · Robotu izle" : "Parçaları sürükle · LED'e tıkla: çevir · Kabloya tıkla: sök · Butona bas: basılı tut"), kalk),
    h("div", "lab-sol", {}, h("div", "lab-masa", {}, mbot ? null : h("p", "lab-kaydir", {}, "Masayı yana kaydırabilirsin. Kablo için önce pine, sonra deliğe dokun."), mbot ? pist!.kok : masa!.svg), seriKart, h("section", "lab-kart lab-kart--konsol", {}, h("div", "lab-kod-ust", {}, h("span", "lab-dosya", {}, "Mesajlar")), konsol)),
    h("div", "lab-sag", {}, gorevKart, kod.kok, kontrol, sonucEl));
  kap.replaceChildren(kok);
  kok.addEventListener("keydown", (e) => e.stopPropagation());
  ortamCiz();
  pist?.ciz();

  /* ---------- konsol ---------- */
  const yaz = (m: string, tur = "") => { konsol.append(h("div", tur, {}, m)); while (konsol.childElementCount > 60) konsol.firstElementChild!.remove(); konsol.scrollTop = konsol.scrollHeight; };

  /* ---------- gözlem ve adımlar ---------- */
  const adimGozlem = new Gozlemci(t.adimlar.flatMap((a) => a.olcutler));
  const basariGozlem = new Gozlemci(t.basari);
  const anlik = (): Anlik => ({
    devre: masa?.devre ?? { parcalar: [], kablolar: [] }, durum: kart && calisiyor ? kart.durum : null, calisiyor,
    ortam: t.ortamDugmesi ? t.ortamDugmesi[ortamSirasi].id : null, sicaklik: ortam.sicaklik, seri: kart?.seri ?? "", pistBitti, pistIlerleme,
    servolar: kart && calisiyor ? kart.servolar() : undefined
  });
  let simdikiAdim = 0;
  const adimlariGuncelle = (dt: number) => {
    const a = anlik();
    const sonuclar = adimGozlem.guncelle(a, dt);
    let k = 0;
    const tamam = t.adimlar.map((ad) => { const r = ad.olcutler.every((_, i) => sonuclar[k + i]); k += ad.olcutler.length; return r; });
    const ilk = tamam.findIndex((x) => !x);
    adimEl.forEach((li, i) => { li.classList.toggle("tamam", tamam[i] || basarili); li.classList.toggle("simdi", !basarili && i === ilk); });
    simdikiAdim = ilk < 0 ? t.adimlar.length - 1 : ilk;
    if (!basarili && basariGozlem.guncelle(a, dt).every(Boolean)) basar();
  };
  ipucuD.addEventListener("click", () => { ipucuKutu.textContent = t.adimlar[simdikiAdim].ipucu; });

  /* ---------- devre değişince ---------- */
  if (masa) {
    masa.degisti = () => { kart?.bozul(); adimGozlem.sifirla(); if (!basarili) basariGozlem.sifirla(); adimlariGuncelle(0); };
    masa.girdiDegisti = () => kart?.bozul();
  }

  /* ---------- yükleme ---------- */
  let yukleniyor = false;
  const durdur = (mesaj?: string) => {
    calisiyor = false; yorum?.durdur(); yorum = null; durdurD.disabled = true;
    if (masa) masa.durumGoster(null, null);
    sesDurdur();
    if (mesaj) yaz(mesaj, "soluk");
    adimlariGuncelle(0);
  };
  async function yukle() {
    if (yukleniyor) return;
    yukleniyor = true; yukleD.disabled = true;
    try {
      durdur(); konsol.replaceChildren(); sonucEl.hidden = sonucEl.hidden || !basarili;
      yaz("Derleniyor…", "soluk");
      await bekle(250);
      let derleme;
      try { derleme = derle(kod.kod); }
      catch (h_) {
        if (h_ instanceof DerlemeHatasi) { yaz(`${t.dosya}:${h_.satir}: hata`, "kirmizi"); yaz(h_.message, "kirmizi"); kod.hataGoster(h_.satir); return; }
        throw h_;
      }
      for (const u of derleme.uyarilar) yaz(`${u.satir}. satır: ${u.mesaj}`, "sari");
      yaz(`Taslak ${1400 + kod.kod.length * 3} bayt program alanı kullanıyor (en çok 32256).`, "soluk");
      yaz(mbot ? "mBot'a yükleniyor…" : "Karta yükleniyor…");
      masa?.yukleniyor(true); await bekle(600); masa?.yukleniyor(false);
      yaz("Yükleme tamamlandı.", "yesil");
      adimGozlem.sifirla(); if (!basarili) basariGozlem.sifirla();
      if (mbot) pistBaslat(); else devreBaslat(derleme.program);
    } finally { yukleniyor = false; yukleD.disabled = false; }
  }
  yukleD.addEventListener("click", () => void yukle());
  durdurD.addEventListener("click", () => durdur("Program durduruldu."));

  /* ---------- devre benzetimi ---------- */
  let oncekiUyari = 0, sonKare = 0, dongu = 0;
  function devreBaslat(program: ReturnType<typeof derle>["program"]) {
    kart = new SanalKart(masa!.devre, ortam);
    kart.ekranBaud = Number(baudSec.value);
    kart.degisti = () => {};
    yorum = new Yorumlayici(program, kart);
    const y = yorum, k = kart;
    k.zaman = () => y.zaman;
    oncekiUyari = 0; calisiyor = true; durdurD.disabled = false;
    seri.textContent = "";
    sonKare = performance.now();
    kareIptal(dongu);
    dongu = sonrakiKare(devreKare);
  }
  let yanikTemizle = 0;
  function devreKare(simdi: number) {
    const dt = Math.min(100, simdi - sonKare); sonKare = simdi;
    if (calisiyor && yorum && kart) {
      const hiz = Number(hizSec.value);
      yorum.calistir(yorum.zaman + dt * 1000 * hiz, 150000);
      if (yorum.durum === "hata" && yorum.hata) { yaz(`${yorum.hata.satir}. satırda çalışma hatası: ${yorum.hata.message}`, "kirmizi"); kod.hataGoster(yorum.hata.satir); durdur(); }
      const d = kart.durum;
      masa!.durumGoster(d, kart.buzzerCaliyor(), kart.servolar());
      sesGuncelle(kart.buzzerCaliyor());
      for (; oncekiUyari < kart.uyarilar.length; oncekiUyari++) { const u = kart.uyarilar[oncekiUyari]; yaz(u.satir ? `${u.satir}. satır: ${u.mesaj}` : u.mesaj, "sari"); }
      if (seri.textContent !== kart.seri) { seri.textContent = kart.seri.split("\n").slice(-40).join("\n"); seri.scrollTop = seri.scrollHeight; }
      if (kart.yananLedler.size && !yanikTemizle) {
        yanikTemizle = window.setTimeout(() => { yanikTemizle = 0; const ids = [...(kart?.yananLedler ?? [])]; kart?.yananLedler.clear(); masa!.yanikLedleriKaldir(ids); yaz("Yanan LED'i masadan aldım; tepside yenisi var. Bu kez araya direnç koy.", "soluk"); }, 1400);
      }
      adimlariGuncelle(dt * hiz);
    } else adimlariGuncelle(0);
    dongu = sonrakiKare(devreKare);
  }
  baudSec.addEventListener("change", () => { if (kart) { kart.ekranBaud = Number(baudSec.value); kart.seri = ""; } });

  /* ---------- buzzer sesi (WebAudio, kare dalga) ---------- */
  let ses: { ctx: AudioContext; osc: OscillatorNode; kazanc: GainNode } | null = null;
  function sesGuncelle(b: { frekans: number } | null) {
    try {
      if (!b) { sesDurdur(); return; }
      if (!ses) {
        const ctx = new AudioContext(), osc = ctx.createOscillator(), kazanc = ctx.createGain();
        osc.type = "square"; kazanc.gain.value = 0.04; osc.connect(kazanc).connect(ctx.destination); osc.start();
        ses = { ctx, osc, kazanc };
      }
      ses.osc.frequency.value = Math.max(20, Math.min(8000, b.frekans));
    } catch { /* ses yoksa sessiz devam */ }
  }
  function sesDurdur() { if (ses) { try { ses.osc.stop(); void ses.ctx.close(); } catch { /* yok */ } ses = null; } }

  /* ---------- mBot pisti ---------- */
  function pistBaslat() {
    let k;
    try { k = kodKontrolcusu(kod.kod); }
    catch (h_) { yaz(h_ instanceof Error ? h_.message : String(h_), "kirmizi"); return; }
    const s = calistir(t.pist ?? MASA_PISTI, k, 90);
    pistSonuc = s; pistBitti = false; pistIlerleme = 0;
    pist!.iz = []; pist!.robot = s.iz[0];
    calisiyor = true; durdurD.disabled = false;
    let t0 = performance.now(), i = 0;
    kareIptal(dongu);
    const kare = (zaman: number) => {
      if (!calisiyor) return;
      const tt = ((zaman - t0) / 1000) * Number(hizSec.value);
      while (i < s.iz.length - 1 && i * 0.04 < tt) { i++; pist!.iz.push(s.iz[i]); }
      pist!.robot = s.iz[i];
      pistIlerleme = s.ilerleme * (i / Math.max(1, s.iz.length - 1));
      pist!.sure(i * 0.04); pist!.ciz();
      adimlariGuncelle(16);
      if (i < s.iz.length - 1) { dongu = sonrakiKare(kare); return; }
      pistBitir(s);
    };
    dongu = sonrakiKare((z) => { t0 = z; kare(z); });
  }
  function pistBitir(s: Sonuc) {
    calisiyor = false; durdurD.disabled = true;
    pistIlerleme = s.ilerleme;
    if (s.sonuc === "tamam") { pistBitti = true; yaz(`Pist ${s.sure.toFixed(1)} saniyede bitti.`, "yesil"); }
    else {
      yaz(`Robot pistin %${Math.round(s.ilerleme * 100)} kadarını gitti.`, "soluk");
      yaz(pistAciklama(s), "sari");
    }
    adimlariGuncelle(0);
  }
  function pistAciklama(s: Sonuc): string {
    if (s.sonuc === "hata") return `Program hata verdi: ${s.hata}`;
    if (s.sonuc === "cikti") return s.gozler[0] === "beyaz" && s.gozler[1] === "beyaz" && s.ilerleme > 0.6
      ? "Robot çizginin kesildiği yerde yolunu kaybetti. İki göz de beyazı görünce ne yapacağını yazdın mı? Biraz ileri giderse çizgiyi yeniden bulur."
      : "Robot çizgiden çıktı. Çizgi soldaki gözün altında kaldıysa (solu siyah, sağı beyaz) sola, sağdakinin altındaysa sağa dönmeli. Virajda savruluyorsa gücü düşür.";
    if (s.sonuc === "durdu") return s.gozler[0] === "beyaz" && s.gozler[1] === "beyaz"
      ? "Robot durdu: iki göz de beyaz gördü ve bu durumda ne yapacağını bilmiyordu. Pistte çizgi kesiliyor: \"ikisi de beyaz\" için bir \"eğer\" ekle."
      : `Robot durdu: sol göz ${s.gozler[0]}, sağ göz ${s.gozler[1]} gördü ama programda bu durum için hareket yok.`;
    return "Robot çok yavaş ilerledi ya da yerinde döndü. Hareket bloklarını kontrol et.";
  }

  /* ---------- başarı ---------- */
  function basar() {
    basarili = true;
    adimEl.forEach((li) => { li.classList.add("tamam"); li.classList.remove("simdi"); });
    sonucEl.replaceChildren(h("div", "lab-etiket lab-etiket--yesil", {}, "BAŞARDIN"), h("h3", "", {}, t.sonuc.baslik), h("p", "", {}, t.sonuc.metin));
    const al = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, t.sonuc.dugme);
    al.addEventListener("click", () => kapat(true));
    sonucEl.append(al); sonucEl.hidden = false;
    sonucEl.scrollIntoView({ block: "nearest" });
    al.focus();
  }
  function kapat(b: boolean) {
    kareIptal(dongu); calisiyor = false; sesDurdur(); clearTimeout(yanikTemizle);
    const kayit: LabKaydi = { kod: kod.durum(), devre: masa ? structuredClone(masa.devre) : undefined };
    kod.yokEt(); pist?.yokEt();
    delete (window as unknown as { __lab?: unknown }).__lab;
    bitti({ basarili: b, kayit });
  }
  kalk.addEventListener("click", () => kapat(false));
  if (!mbot) dongu = sonrakiKare(devreKare); else adimlariGuncelle(0);

  /* uçtan uca testler için */
  (window as unknown as { __lab: unknown }).__lab = {
    parca: (tur: Parameters<Masa["parcaEkle"]>[0], sutun: number, satir: Parameters<Masa["parcaEkle"]>[2], yon: 1 | -1 = 1) => masa!.parcaEkle(tur, sutun, satir, yon),
    kablo: (a: Parameters<Masa["kabloEkle"]>[0], b: Parameters<Masa["kabloEkle"]>[1]) => masa!.kabloEkle(a, b),
    bas: (id: string, v: boolean) => masa!.bas(id, v),
    ayar: (id: string, v: number) => masa!.ayarla(id, v),
    bloklar: (json: object) => kod.bloklariYukle(json),
    kod: (m: string) => kod.koduYaz(m),
    koduOku: () => kod.kod,
    yukle: () => yukle(),
    ortam: (sira: number) => { ortamSirasi = sira; ortamCiz(); },
    hiz: (x: number) => { hizSec.value = String(x); },
    /** görevin örnek devresini kurar ve örnek çözümü kod paneline yazar; dönüş: örnek devredeki kimlik → masadaki kimlik */
    ornek: () => {
      const kimlik: Record<string, string> = {};
      for (const x of t.ornekDevre?.parcalar ?? []) { const id = masa!.parcaEkle(x.tur, x.konum.sutun, x.konum.satir, x.yon); if (id) { kimlik[x.id] = id; if (x.ayar !== undefined) masa!.ayarla(id, x.ayar); } }
      for (const k of t.ornekDevre?.kablolar ?? []) masa!.kabloEkle(k.a, k.b);
      kod.koduYaz(t.cozum);
      return kimlik;
    },
    durum: () => ({
      calisiyor, basarili, adim: simdikiAdim, seri: kart?.seri ?? "", konsol: konsol.textContent ?? "", kip: kod.kip,
      ledler: kart && calisiyor ? [...kart.durum.ledler.values()].map((l) => ({ parlaklik: l.parlaklik, yandi: l.yandi })) : [],
      pist: pistSonuc && { sonuc: pistSonuc.sonuc, ilerleme: pistSonuc.ilerleme }
    })
  };
}

/** Sıradaki kare: tarayıcı kare çizmeyi bekletse de (arka planda, ağır 3B çizimde) benzetim kısa bir zamanlayıcıyla sürer. */
function sonrakiKare(f: (t: number) => void): number {
  let bitti = false;
  const r = requestAnimationFrame((t) => { if (bitti) return; bitti = true; clearTimeout(z); bekleyenKareler.delete(r); f(t); });
  const z = window.setTimeout(() => { if (bitti) return; bitti = true; cancelAnimationFrame(r); bekleyenKareler.delete(r); f(performance.now()); }, 80);
  bekleyenKareler.set(r, z);
  return r;
}
const bekleyenKareler = new Map<number, number>();
function kareIptal(r: number) { cancelAnimationFrame(r); const z = bekleyenKareler.get(r); if (z !== undefined) clearTimeout(z); bekleyenKareler.delete(r); }
