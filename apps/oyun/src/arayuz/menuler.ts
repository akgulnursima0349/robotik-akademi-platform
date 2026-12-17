/* Ana menü, kayıt yerleri, ayarlar, hakkında ve duraklatma menüsü. */
import { el, dugme, odakTuzagi } from "./el";
import { KAYIT_YERI_SAYISI, type Cinsiyet, type Kayit, type KayitDefteri } from "../kayit/kayit";
import { KALITE_ADI, type Ayarlar, type Kalite } from "../ayar/ayar";
import { GOREVLER } from "../veri/gorevler";
import { LISANSLAR } from "../veri/esyalar";

export const OYUN_ADI = "Kızılırmak Macerası";

/** kayıt yerinin özeti: bölüm, görev, süre, tarih */
export function kayitOzeti(k: Kayit): { bolum: string; hedef: string; sure: string; tarih: string } {
  const g = GOREVLER.find((x) => x.id === k.gorev.gorev);
  const a = g?.adimlar.find((x) => x.id === k.gorev.adim);
  const dk = Math.floor(k.sure / 60);
  return {
    bolum: k.gorev.bitti ? "Oyun tamamlandı" : g ? `${g.etiket} · ${g.ad}` : "",
    hedef: k.gorev.bitti ? "Bütün görevler bitti" : a?.hedef ?? "",
    sure: dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa ${dk % 60} dk`,
    tarih: new Date(k.zaman).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })
  };
}

function logo() {
  return el("div", "logo", {}, el("span", "logo-isaret", { "aria-hidden": "true" }), el("span", "", {}, el("b", "", {}, "SİVAS ROBOTİK"), el("small", "", {}, "EĞİTİCİ OYUN")));
}

export interface AnaMenuSecenekleri {
  kayitlar: KayitDefteri;
  ayarlar: Ayarlar;
  ayarDegisti(a: Ayarlar): void;
  /** yeni oyun: kayıt yeri ve kahraman */
  yeniOyun(yer: number, kahraman: Cinsiyet): void;
  /** kayıttan devam */
  yukle(yer: number): void;
}

/** Ana menü. Kap boşaltılıp menü çizilir; oyun başlayınca kap temizlenir. */
export function anaMenu(kap: HTMLElement, s: AnaMenuSecenekleri) {
  let birak = () => {};
  const goster = (icerik: HTMLElement, odak?: string) => {
    birak();
    const kart = el("div", "acilis", { role: "dialog", "aria-modal": "true", "aria-label": OYUN_ADI }, logo(), icerik);
    kap.replaceChildren(kart);
    birak = odakTuzagi(kart, odak === "ana" ? undefined : () => ana());
    (kart.querySelector<HTMLElement>(odak && odak !== "ana" ? odak : ".menu-dugme, button") ?? kart).focus();
  };
  const geri = () => dugme("ikinci-dugme geri-dugme", ["← Geri"], () => ana());
  const bitir = (f: () => void) => () => { birak(); kap.replaceChildren(); f(); };

  function ana() {
    const son = s.kayitlar.sonYer();
    const sonKayit = son !== null ? s.kayitlar.oku(son) : null;
    const dolu = s.kayitlar.hepsi().some(Boolean);
    const md = (ad: string, alt: string, f: () => void, sinif = "") => dugme("menu-dugme " + sinif, [el("b", "", {}, ad), el("span", "", {}, alt)], f);
    goster(el("div", "menu", {},
      el("h1", "", {}, OYUN_ADI),
      el("p", "alt", {}, "Sivas'ın yollarında Arduino, sensörler ve robotlarla bir macera. Ormanı geçmek için ışık, yolu bulmak için pusula, donmamak için bilim lazım."),
      el("nav", "menu-dugmeler", { "aria-label": "Ana menü" },
        sonKayit && son !== null ? md("Devam et", `${kayitOzeti(sonKayit).bolum} · ${kayitOzeti(sonKayit).hedef}`, bitir(() => s.yukle(son)), "menu-dugme--devam") : null,
        md("Yeni oyun", "Kahramanını seç, baştan başla", () => yeni()),
        md("Kayıt yükle", dolu ? "Kayıtlı oyunlarından birini aç" : "Henüz kayıt yok", () => kayitlar("yukle")),
        md("Ayarlar", "Grafik, ses, kontrol, yazı boyutu", () => goster(el("div", "menu", {}, el("h2", "", {}, "Ayarlar"), ayarPaneli(s.ayarlar, s.ayarDegisti), geri()))),
        md("Hakkında", "Oyun, kaynaklar ve lisanslar", () => goster(hakkinda(geri()))))), "ana");
  }

  function yeni() {
    const bos = s.kayitlar.bosYer();
    if (bos !== null) kahraman(bos);
    else kayitlar("yeni");
  }
  function kahraman(yer: number) {
    const kart = (c: Cinsiyet, ad: string) => dugme("kahraman", [el("span", "kahraman-resim kahraman-" + c, { "aria-hidden": "true" }), el("b", "", {}, ad), el("span", "", {}, "Bu kahramanla oyna")], bitir(() => s.yeniOyun(yer, c)));
    goster(el("div", "menu", {}, el("h2", "", {}, "Kahramanını seç"), el("p", "alt", {}, `Oyunun ${yer + 1}. kayıt yerine kaydedilecek.`),
      el("div", "kahramanlar", {}, kart("kiz", "Kız kahraman"), kart("erkek", "Erkek kahraman")), geri()), ".kahraman");
  }
  /** kayıt yerleri: yükleme ya da (hepsi doluysa) üzerine yazma */
  function kayitlar(amac: "yukle" | "yeni") {
    const liste = el("div", "kayit-yerleri");
    const ciz = () => {
      liste.replaceChildren(...Array.from({ length: KAYIT_YERI_SAYISI }, (_, i) => {
        const k = s.kayitlar.oku(i);
        if (!k) return el("div", "kayit-yeri bos", {}, el("span", "kayit-no", {}, String(i + 1)), el("div", "kayit-bilgi", {}, el("b", "", {}, "Boş kayıt yeri")),
          amac === "yeni" ? dugme("ana-dugme", ["Burada başla"], () => kahraman(i)) : null);
        const o = kayitOzeti(k);
        const sil = dugme("ikinci-dugme", ["Sil"], () => {
          const onay = el("div", "kayit-onay", { role: "alertdialog", "aria-label": "Kaydı sil" }, el("span", "", {}, `${i + 1}. kayıt silinsin mi? Geri alınamaz.`),
            dugme("ana-dugme", ["Evet, sil"], () => { s.kayitlar.sil(i); ciz(); (liste.querySelector("button") as HTMLElement | null)?.focus(); }),
            dugme("ikinci-dugme", ["Vazgeç"], () => { ciz(); }));
          satir.replaceChildren(onay); (onay.querySelector(".ikinci-dugme") as HTMLElement).focus();
        });
        const satir = el("div", "kayit-yeri", {}, el("span", "kayit-no", {}, String(i + 1)),
          el("span", "kayit-resim kahraman-" + k.kahraman, { "aria-hidden": "true" }),
          el("div", "kayit-bilgi", {}, el("b", "", {}, o.bolum), el("span", "", {}, o.hedef), el("small", "", {}, `${o.sure} oynandı · ${o.tarih}`)),
          el("div", "kayit-dugmeler", {}, amac === "yukle" ? dugme("ana-dugme", ["Yükle"], bitir(() => s.yukle(i))) : dugme("ana-dugme", ["Üzerine yaz"], () => kahraman(i)), sil));
        return satir;
      }));
    };
    ciz();
    goster(el("div", "menu", {}, el("h2", "", {}, amac === "yukle" ? "Kayıt yükle" : "Kayıt yerleri dolu"),
      amac === "yeni" ? el("p", "alt", {}, "Yeni oyun için bir kaydın üzerine yaz ya da bir kaydı sil.") : null, liste, geri()), ".kayit-yeri button");
  }
  ana();
  return { kapat: () => { birak(); kap.replaceChildren(); } };
}

/** ayar denetimleri (ana menüde ve duraklatma menüsünde aynı) */
export function ayarPaneli(a: Ayarlar, degisti: (a: Ayarlar) => void): HTMLElement {
  const yaz = () => degisti({ ...a });
  const secim = <T extends string>(etiket: string, deger: T, secenekler: [T, string][], f: (v: T) => void) => {
    const grup = el("div", "ayar-secim", { role: "radiogroup", "aria-label": etiket });
    const ciz = (v: T) => grup.replaceChildren(...secenekler.map(([d, ad]) => dugme("ayar-secenek", [ad], () => { f(d); yaz(); ciz(d); (grup.querySelector("[aria-checked='true']") as HTMLElement)?.focus(); }, { role: "radio", "aria-checked": String(d === v) })));
    ciz(deger);
    return el("div", "ayar-satir", {}, el("span", "ayar-ad", {}, etiket), grup);
  };
  const kaydirac = (etiket: string, deger: number, min: number, max: number, adim: number, f: (v: number) => void, bicim: (v: number) => string) => {
    const g = el("input", "", { type: "range", min: String(min), max: String(max), step: String(adim), value: String(deger), "aria-label": etiket }) as HTMLInputElement;
    const y = el("output", "ayar-deger", {}, bicim(deger));
    g.addEventListener("input", () => { f(Number(g.value)); y.textContent = bicim(Number(g.value)); yaz(); });
    return el("label", "ayar-satir", {}, el("span", "ayar-ad", {}, etiket), el("span", "ayar-kaydirac", {}, g, y));
  };
  const yuzde = (v: number) => `%${Math.round(v * 100)}`;
  const kutu = (etiket: string, deger: boolean, f: (v: boolean) => void) => {
    const g = el("input", "", { type: "checkbox", ...(deger ? { checked: "" } : {}) }) as HTMLInputElement;
    g.addEventListener("change", () => { f(g.checked); yaz(); });
    return el("label", "ayar-satir ayar-satir--kutu", {}, el("span", "ayar-ad", {}, etiket), g);
  };
  return el("div", "ayarlar", {},
    el("h3", "", {}, "Görüntü"),
    secim<Kalite>("Grafik kalitesi", a.kalite, (["dusuk", "orta", "yuksek"] as Kalite[]).map((k) => [k, KALITE_ADI[k]]), (v) => { a.kalite = v; a.kaliteOto = false; }),
    el("p", "ayar-not", {}, "Oyun takılırsa kaliteyi kendisi düşürür. Okul bilgisayarında hâlâ yavaşsa Düşük'ü seç: gölgeler ve parlamalar kapanır, ağaçlar azalır."),
    secim("Yazı boyutu", a.yazi, [["normal", "Normal"], ["buyuk", "Büyük"]], (v) => (a.yazi = v)),
    el("h3", "", {}, "Ses"),
    kaydirac("Müzik", a.muzik, 0, 1, 0.05, (v) => (a.muzik = v), yuzde),
    kaydirac("Ortam sesleri", a.ortam, 0, 1, 0.05, (v) => (a.ortam = v), yuzde),
    kaydirac("Efektler ve sesli okuma", a.efekt, 0, 1, 0.05, (v) => (a.efekt = v), yuzde),
    kaydirac("Arayüz sesleri", a.arayuz, 0, 1, 0.05, (v) => (a.arayuz = v), yuzde),
    el("h3", "", {}, "Kontrol"),
    kaydirac("Fare hassasiyeti", a.hassasiyet, 0.4, 2, 0.1, (v) => (a.hassasiyet = v), (v) => `${v.toFixed(1)}×`),
    kutu("Dikey bakışı ters çevir", a.tersY, (v) => (a.tersY = v)));
}

function hakkinda(geri: HTMLElement): HTMLElement {
  return el("div", "menu hakkinda", {},
    el("h2", "", {}, "Hakkında"),
    el("p", "", {}, `${OYUN_ADI}, Sivas Robotik Akademi'nin ortaokul öğrencileri için hazırladığı eğitici bir oyundur. Oyunda kurulan devreler, yazılan Arduino kodları ve robot programları sınıftaki gerçek parçalarla aynı kurallara uyar.`),
    el("p", "", {}, "Oyun hesap istemez; kayıtlar yalnızca bu tarayıcıda tutulur."),
    el("h3", "", {}, "Kontroller"),
    el("ul", "kontrol-listesi", {},
      el("li", "", {}, el("kbd", "", {}, "W A S D"), " ya da ok tuşları: yürü · ", el("kbd", "", {}, "Shift"), ": koş"),
      el("li", "", {}, "Fareyle sürükle: etrafına bak · Tekerlek: yakınlaş"),
      el("li", "", {}, el("kbd", "", {}, "E"), ": etkileşim · ", el("kbd", "", {}, "G"), ": günlük · ", el("kbd", "", {}, "M"), ": harita · ", el("kbd", "", {}, "I"), ": çanta · ", el("kbd", "", {}, "Esc"), ": menü")),
    el("h3", "", {}, "Lisanslar"),
    el("ul", "lisans-listesi", {}, ...LISANSLAR.map((l) => el("li", "", {}, el("a", "", { href: l.adres, target: "_blank", rel: "noopener" }, l.ad), ` · ${l.sahibi} · ${l.lisans}`))),
    el("p", "ayar-not", {}, "Robotlar, devre parçaları, köprü, Divriği kapısı, arazi ve nehir oyunun kendi koduyla üretilmiştir."),
    geri);
}

export interface DuraklatmaSecenekleri {
  ayarlar: Ayarlar;
  ayarDegisti(a: Ayarlar): void;
  kaydet(): boolean;
  anaMenuyeDon(): void;
  devam(): void;
}
/** Esc menüsü. Kapatma işlevi döndürür. */
export function duraklatma(kap: HTMLElement, s: DuraklatmaSecenekleri): () => void {
  let birak = () => {};
  const kok = el("div", "duraklat-arka");
  const kapat = () => { birak(); kok.remove(); };
  const goster = (icerik: HTMLElement) => {
    birak();
    const k = el("div", "duraklat", { role: "dialog", "aria-modal": "true", "aria-label": "Oyun duraklatıldı" }, icerik);
    kok.replaceChildren(k);
    birak = odakTuzagi(k, () => { kapat(); s.devam(); });
    k.querySelector<HTMLElement>("button")?.focus();
  };
  const ana = () => {
    const durum = el("p", "kayit-durum", { role: "status", "aria-live": "polite" });
    goster(el("div", "menu", {}, el("h2", "", {}, "Duraklatıldı"),
      el("nav", "duraklat-dugmeler", { "aria-label": "Duraklatma menüsü" },
        dugme("ana-dugme", ["Oyuna dön"], () => { kapat(); s.devam(); }),
        dugme("ikinci-dugme", ["Kaydet"], () => { durum.textContent = s.kaydet() ? "Kaydedildi." : "Kaydedilemedi: tarayıcı depolamaya izin vermiyor."; }),
        dugme("ikinci-dugme", ["Ayarlar"], () => goster(el("div", "menu", {}, el("h2", "", {}, "Ayarlar"), ayarPaneli(s.ayarlar, s.ayarDegisti), dugme("ikinci-dugme geri-dugme", ["← Geri"], ana)))),
        dugme("ikinci-dugme", ["Kaydet ve ana menüye dön"], () => { s.kaydet(); kapat(); s.anaMenuyeDon(); })),
      durum, el("p", "ayar-not", {}, "Oyun her görev adımında kendiliğinden kaydedilir.")));
  };
  kap.append(kok);
  ana();
  return kapat;
}
