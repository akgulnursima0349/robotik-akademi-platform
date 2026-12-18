/* Düzey I Ünite 3-4 benzetim sahneleri: devre (Arduino), mBot pisti ve sumo. Laboratuvarın masası, kod paneli, seri ekranı
   ve benzetim motoru ders oynatıcısının sahne alanına gömülür; üst çubuk yerine oynatıcının yönergesi ve ipucu düğmesi kullanılır.
   Bu dosya Blockly'yi yüklediği için oynatıcı onu yalnız bu sahnelerde ister (dinamik import). */
import "../lab/lab.css";
import { el } from "../arayuz/el";
import { Masa } from "../lab/kabuk/masa";
import { PistMasasi } from "../lab/kabuk/pist";
import { SumoMasasi } from "../lab/kabuk/sumoMasa";
import { KodPaneli } from "../lab/kabuk/kodPaneli";
import { Gozlemci, type Anlik, type Olcut } from "../lab/kabuk/gozlem";
import { EkGozlemci, EK_TURLER, type EkOlcut } from "../lab/kabuk/gozlemEk";
import { derle, Yorumlayici } from "../lab/arduino/yorumlayici";
import { DerlemeHatasi } from "../lab/arduino/hata";
import { SanalKart } from "../lab/devre/kart";
import { motorDurumu } from "../lab/devre/motor";
import { PARCA_TANIMLARI, type Ortam, type ParcaTuru } from "../lab/devre/parcalar";
import type { Devre } from "../lab/devre/devre";
import { calistir, DERS_PISTLERI, type Sonuc } from "../lab/cizgi";
import { kodKontrolcusu } from "../lab/mbot/mbot";
import { mbotSumoBeyni, rakipBeyni, sumoMaciOyna, RAKIP_ADLARI } from "../lab/mbot/sumo";
import { blocklyJson, type Prog } from "./unite34/dsl";
import type { DevreSahnesi, MbotSahnesi, SumoSahnesi } from "./unite34/tipler";
import { benzetimYildizi } from "./unite34/yildiz";

export interface BenzetimOlayi {
  /** sahne bitti: yıldız başarısız çalıştırma sayısından (§7) */
  bitti(yildiz: number): void;
}
export type Temizleyici = () => void;
/** açık benzetim sahnesi (uçtan uca testler ve geliştirici için) */
export const d1Benzetim: { etkin: null | { masa: Masa | null; kod: KodPaneli; yukle: () => Promise<void>; basarisiz: () => number; hiz: (x: number) => void } } = { etkin: null };

/** her palette bulunan bloklar: başlangıç bloğu, sayı ve HIGH/LOW */
const ORTAK = ["ard_baslangic", "mbot_baslangic", "math_number", "ard_seviye"];
const HIZLAR = [0.5, 1, 2, 4];

/** rehberli sahnede hazır bloklar yerinden oynamaz ve silinmez (01 §3) */
function kilitle(json: ReturnType<typeof blocklyJson>): object {
  const gez = (b: unknown) => {
    if (!b || typeof b !== "object") return;
    const o = b as Record<string, unknown>;
    if (typeof o.type === "string") { o.deletable = false; o.movable = false; }
    for (const [k, v] of Object.entries(o)) if (k !== "fields") Array.isArray(v) ? v.forEach(gez) : gez(v);
  };
  const kopya = structuredClone(json);
  gez(kopya.blocks);
  return kopya;
}
function kodPaneli(s: DevreSahnesi | MbotSahnesi | SumoSahnesi, bas: Prog["bas"], kilitli: boolean) {
  const pr: Prog = s.baslangic ?? { bas, kurulum: [] };
  const json = blocklyJson(pr);
  const acik = [...new Set([...(s.bloklar ?? []), ...ORTAK])];
  return new KodPaneli(bas === "mbot_baslangic" ? "mbot.ino" : "sahne.ino", acik, { kip: "blok", bloklar: s.rol === "rehberli" ? kilitle(json) : json, kod: "" }, { kilitli, kodSaltOkunur: true });
}
/** hız seçiciye listede olmayan bir hız da verilebilir (uçtan uca testler hızlı oynatır) */
function hizAyarla(sec: HTMLSelectElement, x: number) {
  if (![...sec.options].some((o) => o.value === String(x))) sec.append(el("option", "", { value: String(x) }, `${x}×`));
  sec.value = String(x);
}
function hizSecici() {
  return el("select", "lab-hiz", { "aria-label": "Benzetim hızı" }, ...HIZLAR.map((x) => el("option", "", { value: String(x), ...(x === 1 ? { selected: "" } : {}) }, x === 1 ? "Gerçek hız" : `${x}×`)));
}
function konsol() {
  const k = el("div", "lab-konsol", { role: "log", "aria-live": "polite" });
  const yaz = (m: string, tur = "") => { k.append(el("div", tur, {}, m)); while (k.childElementCount > 40) k.firstElementChild!.remove(); k.scrollTop = k.scrollHeight; };
  return { k, yaz, temizle: () => k.replaceChildren() };
}
/** sahne bitince Robi'nin kısa balonu */
function olduBalonu(kap: HTMLElement) {
  const b = el("div", "d1-oldu", { role: "status" }, el("span", "d1-balon-robi", { "aria-hidden": "true" }, "🤖"), el("p", "", {}, "Oldu!"));
  kap.append(b);
  setTimeout(() => b.remove(), 2600);
}
const sonrakiKare = (f: (t: number) => void) => requestAnimationFrame(f);

/* ======================= devre sahnesi ======================= */
export function devreSahnesiKur(alan: HTMLElement, s: DevreSahnesi, olay: BenzetimOlayi): Temizleyici {
  const kur = s.kip !== "program";
  const programKilitli = s.kip === "kur";
  const tepsi = (s.tepsi ?? []).filter(([t]) => t in PARCA_TANIMLARI).map(([tur, adet]) => ({ tur: tur as ParcaTuru, adet }));
  const not = kur
    ? ["Parçaları tepsiden sürükle, breadboard'a bırak.", "Kablo: önce bir pine, sonra bir deliğe dokun.", "LED'e tıkla: yönü çevrilir.", "Kabloya tıkla: sökülür."]
    : ["Devre hazır ve kilitli.", "Bloklarla programı yaz, sonra Karta yükle.", "Çalışırken butona basabilir,", "kaydırıcıları sürükleyebilirsin."];
  const masa = new Masa({ tepsi, not });
  masa.koruma = true;
  for (const p of s.hazirDevre?.parcalar ?? []) masa.yerlestir(structuredClone(p), p.konum);
  for (const k of s.hazirDevre?.kablolar ?? []) masa.kabloEkle(k.a, k.b);
  masa.kilitli = !kur;
  masa.ciz();
  const kod = kodPaneli(s, "ard_baslangic", programKilitli);
  const { k: konsolEl, yaz, temizle: konsolTemizle } = konsol();
  const yukleD = el("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "▶ Karta yükle");
  const durdurD = el("button", "lab-dugme lab-dugme--ikinci", { type: "button", disabled: "" }, "■ Durdur") as HTMLButtonElement;
  const hizSec = hizSecici() as HTMLSelectElement;

  let kart: SanalKart | null = null, yorum: Yorumlayici | null = null, calisiyor = false, basarili = false;
  let basarisiz = 0, denemeAcik = false, dongu = 0, sonKare = 0, oncekiUyari = 0, sonMotorUyari = "";
  /* ortam düğmesi (gündüz / gece gibi) ve seri ekran */
  const ortam: Ortam = { sicaklik: 20, nem: 40, isik: 100, ...(s.ortamlar?.[0]?.ortam ?? {}) };
  let ortamSirasi = 0;
  const ortamD = s.ortamlar?.length ? el("button", "lab-dugme lab-dugme--pencere", { type: "button" }) : null;
  const ortamCiz = () => {
    if (!s.ortamlar || !ortamD) return;
    const o = s.ortamlar[ortamSirasi];
    Object.assign(ortam, o.ortam);
    ortamD.replaceChildren(el("span", "lab-pencere-simge" + (ortamSirasi === 0 ? " acik" : ""), { "aria-hidden": "true" }), o.etiket);
    ortamD.setAttribute("aria-label", `Ortam: ${o.etiket}. Değiştirmek için bas.`);
    kart?.bozul();
  };
  ortamD?.addEventListener("click", () => { ortamSirasi = (ortamSirasi + 1) % s.ortamlar!.length; ortamCiz(); });
  const seri = el("pre", "lab-seri", { role: "log", "aria-live": "off", "aria-label": "Seri ekran" });
  const seriKart = s.seriEkran ? el("section", "lab-kart lab-kart--seri", {}, el("div", "lab-kod-ust", {}, el("span", "lab-dosya", {}, "Seri ekran"), el("span", "", {}, "9600 baud")), seri) : null;

  const kok = el("div", "d1-lab lab-gomulu", { "data-kip": s.kip },
    el("div", "d1-lab-sol", {},
      el("div", "lab-masa", {}, el("p", "lab-kaydir", {}, "Masayı yana kaydırabilirsin."), masa.svg),
      ortamD ? el("div", "lab-satir d1-lab-ortam", {}, ortamD) : null,
      seriKart,
      el("section", "lab-kart lab-kart--konsol", {}, el("div", "lab-kod-ust", {}, el("span", "lab-dosya", {}, "Mesajlar")), konsolEl)),
    el("div", "d1-lab-sag", {},
      programKilitli ? el("p", "d1-lab-not", {}, "Program hazır ve kilitli; bu sahnede yalnız devreyi kuruyorsun.") : null,
      kod.kok,
      el("div", "lab-satir lab-kontrol", {}, yukleD, durdurD, hizSec)));
  alan.replaceChildren(kok);
  kok.addEventListener("keydown", (e) => e.stopPropagation());
  ortamCiz();

  /* gözlem: laboratuvarın ölçütleri ve Ünite 3-4'ün ek ölçütleri */
  const eski = s.basari.filter((o) => !EK_TURLER.has(o.t)) as Olcut[], yeni = s.basari.filter((o) => EK_TURLER.has(o.t)) as EkOlcut[];
  const g1 = new Gozlemci(eski), g2 = new EkGozlemci(yeni);
  /** açık deneme başarıya ulaşmadan biterse bir başarısız çalıştırma sayılır */
  const denemeyiKapat = () => { if (denemeAcik && !basarili) basarisiz++; denemeAcik = false; };
  const anlik = (): Anlik => {
    const ses = kart && calisiyor ? kart.buzzerCaliyor() : null;
    return {
      devre: masa.devre, durum: kart && calisiyor ? kart.durum : null, calisiyor, ortam: s.ortamlar ? s.ortamlar[ortamSirasi].id : null,
      sicaklik: ortam.sicaklik, seri: kart?.seri ?? "", pistBitti: false, pistIlerleme: 0,
      servolar: kart && calisiyor ? kart.servolar() : undefined, lcd: kart && calisiyor ? kart.lcdGoruntu() : null,
      buzzer: !!ses, buzzerFrekans: ses?.frekans ?? null, motor: kart && calisiyor ? motorDurumu(masa.devre, kart) : null, kart: kart ?? undefined
    };
  };
  const gozle = (dt: number) => {
    if (basarili) return;
    const a = anlik();
    const r = [...g1.guncelle(a, dt), ...g2.guncelle(a, dt)];
    if (r.every(Boolean) && calisiyor) basar();
  };
  const sifirla = () => { g1.sifirla(); g2.sifirla(); };
  /* çalışırken devre ya da program değişirse o deneme başarısız sayılır (§7); benzetim laboratuvardaki gibi sürer */
  masa.degisti = () => { kart?.bozul(); if (calisiyor) denemeyiKapat(); sifirla(); };
  masa.girdiDegisti = () => kart?.bozul();
  kod.degisti = () => { if (calisiyor && denemeAcik) { denemeyiKapat(); yaz("Program değişti. Kartta eski program çalışıyor; yeniden yükle.", "soluk"); } };

  function durdur(mesaj?: string) {
    calisiyor = false; yorum?.durdur(); yorum = null; durdurD.disabled = true;
    cancelAnimationFrame(dongu);
    masa.durumGoster(null, null); masa.motorGoster(null);
    sesDurdur();
    if (mesaj) yaz(mesaj, "soluk");
  }
  let yukleniyor = false;
  async function yukle() {
    if (yukleniyor || basarili) return;
    yukleniyor = true; yukleD.disabled = true;
    try {
      if (calisiyor) denemeyiKapat();
      durdur(); konsolTemizle();
      let derleme;
      try { derleme = derle(kod.kod); }
      catch (h) {
        if (h instanceof DerlemeHatasi) { yaz(`${h.satir}. satır: ${h.message}`, "kirmizi"); kod.hataGoster(h.satir); basarisiz++; return; }
        throw h;
      }
      for (const u of derleme.uyarilar) yaz(`${u.satir}. satır: ${u.mesaj}`, "sari");
      yaz("Karta yüklendi.", "yesil");
      for (const m of masa.bostaUcMesajlari()) yaz(m, "sari");
      sifirla();
      kart = new SanalKart(masa.devre, ortam);
      kart.koruma = true;
      yorum = new Yorumlayici(derleme.program, kart);
      const y = yorum;
      kart.zaman = () => y.zaman;
      oncekiUyari = 0; sonMotorUyari = ""; calisiyor = true; denemeAcik = true; durdurD.disabled = false;
      seri.textContent = "";
      sonKare = performance.now();
      dongu = sonrakiKare(kare);
    } finally { yukleniyor = false; yukleD.disabled = basarili; }
  }
  function kare(simdi: number) {
    if (!calisiyor || !yorum || !kart) return;
    const hiz = Number(hizSec.value), dt = Math.min(100, simdi - sonKare); sonKare = simdi;
    /* hızlı oynatmada ya da yavaş karede kısa sesler ve aralar kaçmasın diye benzetim en çok 20 ms'lik adımlarla ilerler ve her adım gözlenir */
    const toplam = dt * hiz, adim = Math.max(1, Math.ceil(toplam / 20));
    for (let i = 0; i < adim && calisiyor && !basarili; i++) {
      yorum.calistir(yorum.zaman + (toplam / adim) * 1000, 150000);
      if (yorum.durum === "hata" && yorum.hata) { yaz(`${yorum.hata.satir}. satırda çalışma hatası: ${yorum.hata.message}`, "kirmizi"); kod.hataGoster(yorum.hata.satir); denemeyiKapat(); durdur(); return; }
      gozle(toplam / adim);
    }
    if (!calisiyor || !kart) return;
    masa.durumGoster(kart.durum, kart.buzzerCaliyor(), kart.servolar(), kart.lcdGoruntu());
    const m = motorDurumu(masa.devre, kart);
    masa.motorGoster(m);
    if (m?.uyari && m.uyari !== sonMotorUyari) { sonMotorUyari = m.uyari; yaz(m.uyari, "sari"); }
    sesGuncelle(kart.buzzerCaliyor());
    for (; oncekiUyari < kart.uyarilar.length; oncekiUyari++) { const u = kart.uyarilar[oncekiUyari]; yaz(u.satir ? `${u.satir}. satır: ${u.mesaj}` : u.mesaj, "sari"); }
    if (seri.textContent !== kart.seri) { seri.textContent = kart.seri.split("\n").slice(-40).join("\n"); seri.scrollTop = seri.scrollHeight; }
    if (calisiyor) dongu = sonrakiKare(kare);
  }
  function basar() {
    basarili = true; denemeAcik = false;
    yukleD.disabled = true;
    yaz("Bütün ölçütler sağlandı.", "yesil");
    olduBalonu(kok);
    olay.bitti(benzetimYildizi(basarisiz));
  }
  yukleD.addEventListener("click", () => void yukle());
  durdurD.addEventListener("click", () => { denemeyiKapat(); durdur("Program durduruldu."); });

  /* buzzer sesi */
  let ses: { ctx: AudioContext; osc: OscillatorNode } | null = null;
  function sesGuncelle(b: { frekans: number } | null) {
    try {
      if (!b) { sesDurdur(); return; }
      if (!ses) { const ctx = new AudioContext(), osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "square"; g.gain.value = 0.04; osc.connect(g).connect(ctx.destination); osc.start(); ses = { ctx, osc }; }
      ses.osc.frequency.value = Math.max(20, Math.min(8000, b.frekans));
    } catch { /* ses yoksa sessiz */ }
  }
  function sesDurdur() { if (ses) { try { ses.osc.stop(); void ses.ctx.close(); } catch { /* yok */ } ses = null; } }

  d1Benzetim.etkin = { masa, kod, yukle, basarisiz: () => basarisiz, hiz: (x) => hizAyarla(hizSec, x) };
  return () => { calisiyor = false; cancelAnimationFrame(dongu); yorum?.durdur(); sesDurdur(); kod.yokEt(); d1Benzetim.etkin = null; };
}

/* ======================= mBot sahnesi ======================= */
export function mbotSahnesiKur(alan: HTMLElement, s: MbotSahnesi, olay: BenzetimOlayi): Temizleyici {
  const P = DERS_PISTLERI[s.pist];
  const pist = new PistMasasi(P);
  const kod = kodPaneli(s, "mbot_baslangic", false);
  const { k: konsolEl, yaz, temizle: konsolTemizle } = konsol();
  const yukleD = el("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "▶ mBot'a yükle ve çalıştır");
  const durdurD = el("button", "lab-dugme lab-dugme--ikinci", { type: "button", disabled: "" }, "■ Durdur") as HTMLButtonElement;
  const hizSec = hizSecici() as HTMLSelectElement;
  const kok = el("div", "d1-lab d1-lab--mbot lab-gomulu", {},
    el("div", "d1-lab-sol", {}, el("div", "lab-masa", {}, pist.kok),
      el("section", "lab-kart lab-kart--konsol", {}, el("div", "lab-kod-ust", {}, el("span", "lab-dosya", {}, "Mesajlar")), konsolEl)),
    el("div", "d1-lab-sag", {}, kod.kok, el("div", "lab-satir lab-kontrol", {}, yukleD, durdurD, hizSec)));
  alan.replaceChildren(kok);
  kok.addEventListener("keydown", (e) => e.stopPropagation());
  pist.ciz();
  let calisiyor = false, basarili = false, basarisiz = 0, dongu = 0;
  const uygun = (r: Sonuc) => s.basari.sonuc === "tamam" ? r.sonuc === "tamam" : r.sonuc === "durdu" && r.ilerleme >= s.basari.ilerleme[0] && r.ilerleme <= s.basari.ilerleme[1];
  const durdur = () => { calisiyor = false; cancelAnimationFrame(dongu); durdurD.disabled = true; };
  kod.degisti = () => { if (calisiyor) { basarisiz++; durdur(); yaz("Program değişti; yeniden yükle.", "soluk"); } };
  async function yukle() {
    if (calisiyor || basarili) return;
    konsolTemizle();
    let k;
    try { k = kodKontrolcusu(kod.kod); }
    catch (h) { yaz(h instanceof Error ? h.message : String(h), "kirmizi"); basarisiz++; return; }
    const r = calistir(P, k, 90);
    pist.iz = []; pist.robot = r.iz[0];
    calisiyor = true; durdurD.disabled = false;
    let t0 = 0, i = 0;
    const kare = (z: number) => {
      if (!calisiyor) return;
      if (!t0) t0 = z;
      const tt = ((z - t0) / 1000) * Number(hizSec.value);
      while (i < r.iz.length - 1 && i * 0.04 < tt) { i++; pist.iz.push(r.iz[i]); }
      pist.robot = r.iz[i]; pist.sure(i * 0.04); pist.ciz();
      if (i < r.iz.length - 1) { dongu = sonrakiKare(kare); return; }
      calisiyor = false; durdurD.disabled = true;
      if (uygun(r)) {
        basarili = true; yukleD.disabled = true;
        yaz(r.sonuc === "tamam" ? `Pist ${r.sure.toFixed(1)} saniyede bitti.` : "mBot doğru yerde durdu.", "yesil");
        olduBalonu(kok);
        olay.bitti(benzetimYildizi(basarisiz));
      } else {
        basarisiz++;
        yaz(`mBot pistin %${Math.round(r.ilerleme * 100)} kadarını gitti.`, "soluk");
        yaz(mbotAciklama(r, s), "sari");
      }
    };
    dongu = sonrakiKare(kare);
  }
  yukleD.addEventListener("click", () => void yukle());
  durdurD.addEventListener("click", () => { if (calisiyor) { basarisiz++; durdur(); yaz("Durduruldu.", "soluk"); } });
  d1Benzetim.etkin = { masa: null, kod, yukle, basarisiz: () => basarisiz, hiz: (x) => hizAyarla(hizSec, x) };
  return () => { durdur(); kod.yokEt(); pist.yokEt(); d1Benzetim.etkin = null; };
}
function mbotAciklama(r: Sonuc, s: MbotSahnesi): string {
  if (r.sonuc === "hata") return `Program hata verdi: ${r.hata}`;
  if (r.sonuc === "carpti") return "mBot duvara çarptı. Uzaklık küçükken ne yapacağını ya da dönüşlerin süresini değiştir.";
  if (s.basari.sonuc === "durdu") return r.sonuc === "durdu" ? "mBot durdu ama istenen yerde değil. Kaçıncı durakta olduğunu saymayı dene." : "mBot durmadan devam etti. Durakları say ve istenen durakta dur.";
  if (r.sonuc === "cikti") return "mBot çizgiden çıktı. Çizgi soldaki gözün altında kaldıysa sola, sağdakinin altındaysa sağa dönmeli.";
  if (r.sonuc === "durdu") return `mBot durdu: sol göz ${r.gozler[0]}, sağ göz ${r.gozler[1]} gördü ama programda bu durum için hareket yok.`;
  return "mBot pistin sonuna varamadı. Hareket bloklarını kontrol et.";
}

/* ======================= sumo sahnesi ======================= */
export function sumoSahnesiKur(alan: HTMLElement, s: SumoSahnesi, olay: BenzetimOlayi): Temizleyici {
  const ring = new SumoMasasi();
  const kod = kodPaneli(s, "mbot_baslangic", false);
  const { k: konsolEl, yaz, temizle: konsolTemizle } = konsol();
  const rakipAd = RAKIP_ADLARI[s.rakip];
  const yukleD = el("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "▶ Maçı başlat");
  const hizSec = hizSecici() as HTMLSelectElement;
  const kok = el("div", "d1-lab d1-lab--sumo lab-gomulu", {},
    el("div", "d1-lab-sol", {}, el("div", "lab-masa", {}, ring.kok),
      el("section", "lab-kart lab-kart--konsol", {}, el("div", "lab-kod-ust", {}, el("span", "lab-dosya", {}, `Rakip: ${rakipAd}`)), konsolEl)),
    el("div", "d1-lab-sag", {}, kod.kok, el("div", "lab-satir lab-kontrol", {}, yukleD, hizSec)));
  alan.replaceChildren(kok);
  kok.addEventListener("keydown", (e) => e.stopPropagation());
  ring.ciz();
  let calisiyor = false, basarili = false, kaybedilen = 0, dongu = 0;
  const OLCUT_AD = { kal: "Ringde kal", yen: "Bir raunt kazan", mac: "Maçı kazan" } as const;
  async function yukle() {
    if (calisiyor || basarili) return;
    konsolTemizle();
    let beyin;
    try { beyin = mbotSumoBeyni(kod.kod); }
    catch (h) { yaz(h instanceof Error ? h.message : String(h), "kirmizi"); kaybedilen++; return; }
    const m = sumoMaciOyna(beyin, () => rakipBeyni(s.rakip));
    calisiyor = true; yukleD.disabled = true;
    const dustu = m.rauntlar.some((r) => (r.kazanan === 1 && r.sebep === "dustu") || !!r.hatalar[0]);
    const gecti = s.olcut === "mac" ? m.kazanan === 0 : s.olcut === "yen" ? m.raunt[0] >= 1 : !dustu;
    let ri = 0, t0 = 0;
    const kare = (z: number) => {
      if (!calisiyor) return;
      if (!t0) t0 = z;
      const r = m.rauntlar[ri], tt = ((z - t0) / 1000) * Number(hizSec.value), i = Math.min(r.kareler.length - 1, Math.floor(tt / 0.02));
      ring.kare = r.kareler[i]; ring.ciz();
      ring.skorYaz(`Raunt ${ri + 1} · Skor ${m.rauntlar.slice(0, ri).filter((x) => x.kazanan === 0).length}–${m.rauntlar.slice(0, ri).filter((x) => x.kazanan === 1).length}`);
      if (i >= r.kareler.length - 1) {
        yaz(`Raunt ${ri + 1}: ${r.kazanan === null ? "berabere" : r.kazanan === 0 ? `${rakipAd} ringden çıktı` : "senin mBot'un ringden çıktı"}.`, r.kazanan === 0 ? "yesil" : r.kazanan === 1 ? "kirmizi" : "soluk");
        if (r.hatalar[0]) yaz(`Program hata verdi: ${r.hatalar[0]}`, "kirmizi");
        ri++; t0 = z + 700 / Number(hizSec.value);
        if (ri >= m.rauntlar.length) { bitir(); return; }
      }
      dongu = sonrakiKare(kare);
    };
    const bitir = () => {
      calisiyor = false;
      ring.skorYaz(`Maç bitti: ${m.raunt[0]}–${m.raunt[1]}`);
      if (gecti) {
        basarili = true;
        yaz(`${OLCUT_AD[s.olcut]}: başardın!`, "yesil");
        olduBalonu(kok);
        olay.bitti(benzetimYildizi(kaybedilen));
      } else {
        kaybedilen++; yukleD.disabled = false;
        yaz(dustu ? "mBot ringden düştü. Çizgi sensörü beyaz kenarı görünce geri çekilip dön." : "Rakibi ringden çıkaramadın. Ultrasonik sensör rakibi görünce tam güçle ileri git; görmüyorsan dönerek ara.", "sari");
      }
    };
    dongu = sonrakiKare(kare);
  }
  yukleD.addEventListener("click", () => void yukle());
  d1Benzetim.etkin = { masa: null, kod, yukle, basarisiz: () => kaybedilen, hiz: (x) => hizAyarla(hizSec, x) };
  return () => { calisiyor = false; cancelAnimationFrame(dongu); kod.yokEt(); ring.yokEt(); d1Benzetim.etkin = null; };
}

export type { Devre };
