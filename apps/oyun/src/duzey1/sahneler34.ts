/* Düzey I Ünite 3-4'ün benzetim dışı sahneleri: kart sahnesinin veri çevirisi, gerçek kit sahnesi ve sınıf sahnesi.
   Kit fotoğrafı yalnız bu cihazda küçük resim olarak tutulur; hiçbir yere gönderilmez. */
import type { EtkinlikVerisi } from "@sra/mufredat/etkinlik";
import { el, seslendir } from "../arayuz/el";
import type { KartVeri, KitSahnesi, SinifSahnesi } from "./unite34/tipler";
import { PARCA_ADI } from "./unite34/tipler";

export type Temizleyici = () => void;

/** "buton-foto: Robi …" gibi görsel adıyla başlayan balon cümlesinden görsel adını atar */
export const gorselOnekiniAt = (c: string) => c.replace(/^[a-z0-9]+(?:-[a-z0-9]+)+:\s*/, "");

/** Robi'nin anlatım cümlelerinin başındaki görsel adları (cümle görselsizse null) */
export const onGosteriGorselleri = (v: KartVeri) => (v.onGosteri ?? []).map((c) => /^([a-z0-9]+(?:-[a-z0-9]+)+):\s/.exec(c)?.[1] ?? null);

/** Ünite 3-4 kart verisini etkinlik oynatıcısının verisine çevirir */
export function kartVerisi(v: KartVeri): EtkinlikVerisi {
  const onGosteri = v.onGosteri?.map(gorselOnekiniAt);
  const ortak = onGosteri?.length ? { onGosteri } : {};
  switch (v.tur) {
    case "sec":
      return { tur: "sec", ...ortak, sorular: v.sorular.map((q) => ({ soru: q.soru, ...(q.resim ? { resim: q.resim } : {}), secenekler: q.secenekler.map((yazi) => ({ yazi })), dogru: q.dogru, aciklama: q.aciklama })) };
    case "ayir":
      return {
        tur: "ayir", ...ortak, kutular: v.kutular.map((k) => ({ kimlik: k, ad: k, simge: "" })),
        kartlar: v.kartlar.map((k) => ({ ad: k.ad, simge: k.simge, kutu: k.kutu, neden: k.neden })), ...(v.yerlesik ? { yerlesik: v.yerlesik } : {})
      };
    case "coklu-sec":
      return { tur: "coklu-sec", ...ortak, secenekler: v.secenekler, dogrular: v.dogrular, ...(v.siralaSonra ? { siralaSonra: true } : {}) };
    case "doldur":
      return { tur: "doldur", ...ortak, satirlar: v.satirlar.map((s) => ({ ad: s.ad, girdi: s.girdi, islem: s.islem, cikti: s.cikti, secenekler: s.secenekler, dogru: s.dogru })) };
    case "akis":
      return { tur: "akis", ...ortak, kip: "yerlestir", dugumler: v.dugumler, oklar: v.oklar.map((o) => (o[2] ? [o[0], o[1], o[2]] : [o[0], o[1]])), kartlar: v.kartlar, dogru: v.dogru };
  }
}

/* ---------- kit fotoğrafı: yalnız bu cihazda ---------- */
const FOTO_ANAHTARI = "sra-duzey1-kit-foto-v1";
export function kitFotografi(kimlik: string): string | null {
  try { return (JSON.parse(localStorage.getItem(FOTO_ANAHTARI) ?? "{}") as Record<string, string>)[kimlik] ?? null; } catch { return null; }
}
function kitFotografiYaz(kimlik: string, veri: string) {
  try {
    const t = JSON.parse(localStorage.getItem(FOTO_ANAHTARI) ?? "{}") as Record<string, string>;
    t[kimlik] = veri;
    localStorage.setItem(FOTO_ANAHTARI, JSON.stringify(t));
  } catch { /* depolama dolu ya da kapalı: fotoğraf yalnız bu ekranda kalır */ }
}
/** fotoğrafı 240 px küçük resme indirir (cihazda saklanacak kadar küçük) */
async function kucukResim(dosya: File): Promise<string | null> {
  try {
    const bmp = await createImageBitmap(dosya);
    const o = Math.min(1, 240 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * o); c.height = Math.round(bmp.height * o);
    c.getContext("2d")?.drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.7);
  } catch { return null; }
}

/** işaretlenebilir liste; hepsi işaretlenince `tamam` çağrılır */
function kontrolListesi(baslik: string, maddeler: string[], tamam: () => void) {
  const say = el("p", "d1-liste-say", { "aria-live": "polite" });
  const kutular: HTMLInputElement[] = [];
  const guncelle = () => {
    const n = kutular.filter((k) => k.checked).length;
    say.textContent = `${n}/${maddeler.length}`;
    if (n === maddeler.length) tamam();
  };
  const liste = el("ul", "d1-kontrol", {}, ...maddeler.map((m, i) => {
    const k = el("input", "", { type: "checkbox", id: `d1-k-${baslik.length}-${i}` }) as HTMLInputElement;
    k.addEventListener("change", guncelle);
    kutular.push(k);
    return el("li", "", {}, el("label", "d1-kontrol-madde", { for: k.id }, k, el("span", "", {}, m)));
  }));
  guncelle();
  return el("section", "d1-kontrol-kart", { "aria-label": baslik }, el("div", "d1-kontrol-ust", {}, el("h3", "", {}, baslik), say), liste);
}

/* ======================= kit sahnesi ======================= */
export interface KitOlayi { bitti(rozet: boolean): void }
export function kitSahnesiKur(alan: HTMLElement, dersKimlik: string, s: KitSahnesi, olay: KitOlayi, kameraVar = true): Temizleyici {
  let bitti = false;
  const kok = el("div", "d1-kit", {});
  const atla = el("button", "d1-kit-atla", { type: "button" }, "Bu sınıfta kit yok, atla");
  atla.addEventListener("click", () => { if (bitti) return; bitti = true; kok.replaceChildren(el("p", "d1-durum d1-durum--bilgi", { role: "status" }, "Kit adımı atlandı. Ders yine tamamlandı.")); olay.bitti(false); });
  const adim = el("div", "d1-kit-adim", {});
  const asama = el("p", "d1-kit-asama", {});
  kok.append(asama, adim, el("div", "d1-kit-alt", {}, atla));
  alan.replaceChildren(kok);
  const goster = (n: number, ad: string, ...icerik: (Node | null)[]) => {
    asama.textContent = `${n}/4 · ${ad}`;
    adim.replaceChildren(...icerik.filter((x): x is Node => !!x));
    adim.querySelector<HTMLElement>("input,button")?.focus({ preventScroll: true });
  };
  const ileriDugme = (yazi: string, f: () => void) => {
    const b = el("button", "atolye-dugme atolye-dugme--ana", { type: "button", disabled: "" }, yazi) as HTMLButtonElement;
    b.addEventListener("click", f);
    return b;
  };

  /* 1. malzeme */
  const malzeme = () => {
    const ileri = ileriDugme("Malzemeler hazır", guvenlik);
    goster(1, "Malzeme", kontrolListesi("Malzeme listesi", s.malzeme.map(([t, n]) => `${n} × ${PARCA_ADI[t] ?? t}`), () => { ileri.disabled = false; }), el("div", "atolye-dugmeler", {}, ileri));
  };
  /* 2. güvenlik: sesli okunur, "Okudum" ile geçilir */
  const guvenlik = () => {
    seslendir(s.guvenlik.join(" "));
    const okudum = ileriDugme("Okudum", adimlar);
    okudum.disabled = false;
    const dinle = el("button", "etk-dinle d1-dinle", { type: "button", "aria-label": "Güvenlik kurallarını yeniden dinle" }, "🔊 Dinle");
    dinle.addEventListener("click", () => seslendir(s.guvenlik.join(" ")));
    goster(2, "Güvenlik", el("section", "d1-kit-guvenlik", { "aria-label": "Güvenlik" }, el("h3", "", {}, "Önce güvenlik"), el("ul", "", {}, ...s.guvenlik.map((g) => el("li", "", {}, g))), dinle), el("div", "atolye-dugmeler", {}, okudum));
  };
  /* 3. adımlar */
  const adimlar = () => {
    const ileri = ileriDugme("Devre çalışıyor", kanit);
    goster(3, "Kurulum", kontrolListesi("Adımlar", s.adimlar, () => { ileri.disabled = false; }), el("div", "atolye-dugmeler", {}, ileri));
  };
  /* 4. kanıt: öğretmen onayı (2 saniye basılı tut) ya da fotoğraf */
  const tamamla = () => {
    if (bitti) return;
    bitti = true; atla.remove();
    adim.append(el("p", "d1-durum d1-durum--dogru", { role: "status" }, "Gerçek devre tamam! Ders sonunda rozetin seni bekliyor."));
    olay.bitti(true);
  };
  const ogretmenOnayi = () => {
    const b = el("button", "atolye-dugme atolye-dugme--ana d1-basili-tut", { type: "button", "aria-describedby": "d1-basili-not" }, el("span", "d1-basili-dolgu", { "aria-hidden": "true" }), el("span", "", {}, "Öğretmen onayı")) as HTMLButtonElement;
    let zaman: ReturnType<typeof setTimeout> | undefined;
    const birak = () => { clearTimeout(zaman); b.classList.remove("d1-basili-tut--basili"); };
    const bas = (e: Event) => {
      e.preventDefault();
      if (bitti || b.classList.contains("d1-basili-tut--basili")) return;
      b.classList.add("d1-basili-tut--basili");
      zaman = setTimeout(() => { b.classList.remove("d1-basili-tut--basili"); b.disabled = true; tamamla(); }, kitAyar.basiliSure);
    };
    b.addEventListener("pointerdown", bas);
    b.addEventListener("pointerup", birak); b.addEventListener("pointerleave", birak); b.addEventListener("pointercancel", birak);
    b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) bas(e); });
    b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") birak(); });
    b.addEventListener("click", (e) => e.preventDefault());
    return [b, el("p", "d1-not", { id: "d1-basili-not" }, "Öğretmen düğmeye 2 saniye basılı tutar.")] as const;
  };
  const kanit = () => {
    if (s.kanit === "fotograf" && kameraVar) {
      const girdi = el("input", "d1-gizli", { type: "file", accept: "image/*", capture: "environment", id: "d1-kit-foto" }) as HTMLInputElement;
      const kamera = el("label", "atolye-dugme atolye-dugme--ana", { for: "d1-kit-foto" }, "📷 Fotoğraf çek");
      const onizleme = el("div", "d1-kit-onizleme", {});
      girdi.addEventListener("change", async () => {
        const f = girdi.files?.[0];
        if (!f) return;
        const r = await kucukResim(f);
        if (r) { kitFotografiYaz(dersKimlik, r); onizleme.replaceChildren(el("img", "", { src: r, alt: "Kurduğun devrenin fotoğrafı" })); }
        tamamla();
      });
      const [onay, not] = ogretmenOnayi();
      goster(4, "Kanıt", el("p", "", {}, "Çalışan devrenin fotoğrafını çek. Fotoğraf yalnız bu cihazda kalır."), el("div", "atolye-dugmeler", {}, girdi, kamera), onizleme,
        el("details", "d1-kit-yedek", {}, el("summary", "", {}, "Kamera yok mu? Öğretmen onaylasın"), onay, not));
    } else {
      const [onay, not] = ogretmenOnayi();
      goster(4, "Kanıt", el("p", "", {}, "Devre çalışınca öğretmenine göster."), onay, not);
    }
  };
  malzeme();
  return () => { bitti = true; };
}
/** basılı tutma süresi; testlerde kısaltılır */
export const kitAyar = { basiliSure: 2000 };

/* ======================= sınıf sahnesi ======================= */
export function sinifSahnesiKur(alan: HTMLElement, s: SinifSahnesi, olay: { bitti(): void }): Temizleyici {
  const devam = el("button", "atolye-dugme atolye-dugme--ana d1-sinif-devam", { type: "button", disabled: "" }, "Devam") as HTMLButtonElement;
  let bitti = false;
  devam.addEventListener("click", () => { if (bitti) return; bitti = true; devam.disabled = true; olay.bitti(); });
  alan.replaceChildren(el("div", "d1-sinif", {},
    el("p", "d1-not", {}, "Bu sahneyi öğretmenin yürütür. Yaptıklarınızı birlikte işaretleyin."),
    kontrolListesi("Kontrol listesi", s.liste, () => { devam.disabled = false; }),
    el("div", "atolye-dugmeler", {}, devam)));
  return () => { bitti = true; };
}
