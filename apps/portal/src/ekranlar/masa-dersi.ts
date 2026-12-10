/* Masa görünümü (Faz 3): "İtme fiziği" dersi canlı 3D çalışma masasında. portal/#ders/itme-fizigi
   Ders içeriği ders tanımından gelir (değiştirilmez); sunuş yenidir. İlerleme klasik ders sayfasıyla aynı kayda yazılır.
   Klasik görünüm: #ders/itme-fizigi/klasik */
import "./masa-dersi.css";
import * as THREE from "three";
import { dersDurumu, PARCALAR, SUMO_DERSLERI, type DersTanimi } from "@sra/mufredat";
import { maskotSvg, type MaskotHali } from "@sra/tasarim/v2";
import { dersDeposu } from "./ders-sayfasi";
import { BASLANGIC_KARTLARI, DIZILISLER, DURUMLAR, HAMLELER, HAZIR_RAKIPLER, RAUNT_SURESI, STRATEJI_TOHUMU, hareketEtti, kartBeyni, type Dizilis, type Durum, type Hamle, type RauntSonucu, type StratejiKartlari } from "@sra/robot-motoru";
import { KENSHIN_FIZIK as P } from "@sra/fizik/kenshin-parametreleri";
import { Sahne } from "@sra/sahne/masa";
import { Arena, STANDART, rauntKareleri, type Kare, type Ozellik } from "@sra/sahne/masa-arena";
import { kenshin, type ParcaAdi } from "@sra/sahne/kenshin-ayrintili";
import { murekkeple } from "@sra/sahne/masa";

let aktifSahne: Sahne | null = null;
/** başka sayfaya geçilince sahne kapanır */
export function masaKapat() { aktifSahne?.kapat(); aktifSahne = null; }

/* ---------- küçük yardımcılar ---------- */
function el<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", ozellik: Record<string, string> = {}, ...cocuk: (Node | string | null | false)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(ozellik)) e.setAttribute(k, v);
  for (const c of cocuk) if (c !== null && c !== false) e.append(c);
  return e;
}
const sayi = (n: number, b = 1) => n.toFixed(b).replace(".", ",");
export function masaDersi(root: HTMLElement, ders: DersTanimi): void {
masaKapat();
const dersNo = SUMO_DERSLERI.findIndex((d) => d.kimlik === ders.kimlik);
const dp = dersDeposu();
const kayitAl = () => dp.kayit(ders.kimlik);
/* başka sayfaya geçilince sahne kapanır */
const ayril = () => { if (location.hash !== `#ders/${ders.kimlik}`) { masaKapat(); removeEventListener("hashchange", ayril); } };
addEventListener("hashchange", ayril);
document.title = `${ders.ad} · Sivas Robotik Akademi`;

/* ---------- parça bilgileri (Kenshin parametre dosyasından) ---------- */
const PARCA_BILGI: Record<ParcaAdi, { ad: string; kisa: string; metin: string }> = {
  bicak: { ad: "Bıçak", kisa: "Çelik · 49°", metin: `Bükülmüş çelik plaka, yaklaşık 49° eğimli. Ucu yerden ${sayi(P.bicak.ucBosluk * 1000)} mm yukarıda: rakibin ${sayi(P.tabanBoslugu * 1000)} mm'lik taban boşluğunun altına girer. Alt kenarda kapton bant var; kurallar gereği kâğıdı kesmez.` },
  tekerler: { ad: "Tekerler", kisa: "30 mm · silikon", metin: `30 mm çaplı, ${P.tekerEni * 1000} mm genişliğinde silikon lastik; motorlar göbeğin içinde, boşta ${Math.round((P.motor.bosDevir * 60) / (2 * Math.PI))} devir/dk. İtme gücü lastiğin zemine bastığı kuvvetle sınırlıdır.` },
  yanSensorler: { ad: "Yan sensörler", kisa: "Rakip · 60 cm", metin: "İki yanda kızılötesi mesafe sensörü: yandan yaklaşan rakibi görür. Önde, bıçağın pencerelerinin arkasında üç sensör daha var." },
  baslatma: { ad: "Başlatma modülü", kisa: "Kızılötesi", metin: "Hakemin kumandasından gelen başla ve dur komutunu alır. Maç başında robot bu komutu bekler." },
  pil: { ad: "Pil", kisa: "2S LiPo", metin: "İki hücreli lityum polimer pil (7,4 V). Robotun en ağır parçalarından biri; yeri kütle merkezini belirler." },
  kart: { ad: "Ana kart", kisa: "Beyin ve sürücü", metin: "Mikrodenetleyici, motor sürücüsü ve sensör bağlantıları bu yeşil kartta. Kodun çalıştığı yer burası." },
  servo: { ad: "Servo ve bayraklar", kisa: "Takım rengi", metin: "Mikro servo maç başında iki bayrağı yana açar. Bayrak şeridi robotun takım rengidir." }
};

/* ---------- iskelet ---------- */
const kok = el("div", "masa-dersi");
root.replaceChildren(kok);
const sahneKap = el("div", "sahne-kap");
const panelGovde = el("div", "panel-govde");
const sekmeler = el("div", "sekmeler", { role: "tablist", "aria-label": "Ders bölümleri" });
const panel = el("aside", "panel", { "aria-label": "Ders" }, sekmeler, panelGovde);
const bildirim = el("div", "bildirim", { role: "status", "aria-live": "polite", hidden: "" });
const parcaKarti = el("div", "parca-karti", { hidden: "", role: "dialog", "aria-label": "Parça bilgisi" });
const sahneAciklama = el("p", "gizli", { id: "sahne-aciklama", "aria-live": "polite" });
const arac = el("div", "arac", { role: "toolbar", "aria-label": "Sahne araçları" });
const dersSeridi = el("nav", "ders-seridi", { "aria-label": "Mini Sumo dersleri" });
const ust = el("header", "ust", {},
  el("a", "marka", { href: "#", "aria-label": "Sivas Robotik Akademi ana sayfa" }, el("span", "marka-isaret", { "aria-hidden": "true" }), el("span", "marka-yazi", {}, el("b", "", {}, "SİVAS ROBOTİK"), el("small", "", {}, "AKADEMİ"))),
  el("nav", "yol", { "aria-label": "Konum" }, el("a", "", { href: "#atolye/robotik" }, "Robotik"), el("i", "", { "aria-hidden": "true" }, "/"), el("a", "", { href: "#atolye/robotik" }, "Mini Sumo"), el("i", "", { "aria-hidden": "true" }, "/"), el("b", "", {}, ders.ad)),
  el("div", "ust-sag", {}, el("span", "rozet", {}, `DERS ${dersNo + 1} / ${SUMO_DERSLERI.length}`), el("span", "rozet rozet--sure", {}, `${ders.sure} DK`), el("a", "rozet rozet--klasik", { href: `#ders/${ders.kimlik}/klasik`, title: "Dersin klasik görünümü" }, "KLASİK")));
kok.append(el("div", "uyg", {}, sahneKap, ust, el("div", "sahne-alt", {}, arac, dersSeridi), panel, bildirim, parcaKarti, sahneAciklama));
sahneKap.setAttribute("role", "img"); sahneKap.setAttribute("aria-describedby", "sahne-aciklama");

const sahne = new Sahne(sahneKap);
aktifSahne = sahne;
const arena = new Arena(sahne);
arena.fizikYok = () => {
  const u = el("div", "fizik-uyari", { role: "alert" }, el("b", "", {}, "Fizik motoru bu sayfada açılamadı."), " Tarayıcı ya da sayfanın güvenlik ayarı WebAssembly'ye izin vermiyor. Sahneye bakılabilir ama robotlar hareket etmez.");
  if (!document.querySelector(".fizik-uyari")) kok.append(u);
};
addEventListener("unhandledrejection", (e) => { if (String(e.reason).includes("WebAssembly")) e.preventDefault(); });
sahne.guncelle = (dt) => { arena.ilerle(dt); adimGuncelle?.(dt); };

/* tartıdaki üçüncü Kenshin (anlatımın son adımı için) */
const tartiRobotu = kenshin(0x7b5cff); tartiRobotu.bayraklar(0); tartiRobotu.bayrakGorunur(false); murekkeple(tartiRobotu.kok, 35, 0.42);
tartiRobotu.kok.rotation.y = 0.5; sahne.tarti.tabla.add(tartiRobotu.kok); tartiRobotu.kok.visible = false;

/* ---------- parça etiketleri (mor robot) ---------- */
const mor = arena.modeller[0];
/* sahnede etiketli parçalar (az ve öz); diğerleri tıklanınca bilgi verir */
const ETIKETLI: ParcaAdi[] = ["bicak", "tekerler", "pil", "yanSensorler"];
const parcaEtiketleri = ETIKETLI.map((p) => {
  const e = sahne.etiketEkle(`${PARCA_BILGI[p].ad} · ${PARCA_BILGI[p].kisa}`, mor.kok, mor.igneler[p].clone(), 60, -40);
  e.isinsal = 64; e.merkez = new THREE.Vector3(-5, 15, 0);
  e.el.dataset.parca = p;
  e.el.querySelector(".etiket-yazi")!.addEventListener("click", () => parcaSec(p));
  return e;
});
const isimEtiketleri = [sahne.etiketEkle("SEN", arena.modeller[0].kok, new THREE.Vector3(-20, 60, 0), 0, -34, "etiket--ad etiket--mor"), sahne.etiketEkle("RAKİP", arena.modeller[1].kok, new THREE.Vector3(-20, 60, 0), 0, -34, "etiket--ad etiket--kirmizi")];
let etiketAcik = true;
const etiketleriGoster = (parca: boolean, isim: boolean) => { parcaEtiketleri.forEach((e) => (e.gorunur = parca && etiketAcik)); isimEtiketleri.forEach((e) => (e.gorunur = isim)); };

/* parça seçimi: üstüne gelince kontur, tıklayınca bilgi kartı */
const parcaAdaylari = () => (Object.keys(mor.parcalar) as ParcaAdi[]).map((k) => mor.parcalar[k]);
const parcaBul = (o: THREE.Object3D): ParcaAdi | undefined => { for (let p: THREE.Object3D | null = o; p; p = p.parent) { const k = (Object.keys(mor.parcalar) as ParcaAdi[]).find((a) => mor.parcalar[a] === p); if (k) return k; } return undefined; };
let basXY: [number, number] | null = null;
sahne.renderer.domElement.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse") return;
  const v = sahne.isinla(e.clientX, e.clientY, parcaAdaylari()), p = v && parcaBul(v.object);
  sahne.vurgu.selectedObjects = p ? [mor.parcalar[p]] : [];
  sahne.renderer.domElement.style.cursor = p ? "pointer" : "";
});
sahne.renderer.domElement.addEventListener("pointerdown", (e) => { basXY = [e.clientX, e.clientY]; });
sahne.renderer.domElement.addEventListener("pointerup", (e) => {
  if (!basXY || Math.hypot(e.clientX - basXY[0], e.clientY - basXY[1]) > 5) return;
  const v = sahne.isinla(e.clientX, e.clientY, parcaAdaylari()), p = v && parcaBul(v.object);
  if (p) parcaSec(p); else parcaKapat();
});
function parcaSec(p: ParcaAdi) {
  sahne.secim.selectedObjects = [mor.parcalar[p]];
  const b = PARCA_BILGI[p];
  const kapat = el("button", "ikon-dugme", { type: "button", "aria-label": "Kapat" }, "×");
  kapat.addEventListener("click", parcaKapat);
  parcaKarti.replaceChildren(el("div", "parca-ust", {}, el("span", "kucuk-baslik", {}, "PARÇA"), kapat), el("h3", "", {}, b.ad), el("p", "parca-kisa", {}, b.kisa), el("p", "", {}, b.metin));
  parcaKarti.hidden = false;
  kapat.focus();
}
function parcaKapat() { parcaKarti.hidden = true; sahne.secim.selectedObjects = []; }
kok.addEventListener("keydown", (e) => { if (e.key === "Escape") parcaKapat(); });

/* ---------- bakış açıları ---------- */
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const BAKIS = {
  genel: [V(0.62, 0.48, 0.74), V(0, 0.03, 0)],
  ring: [V(0.1, 0.78, 1.12), V(0.02, 0, 0.03)],
  yandan: [V(0.08, 0.27, 0.6), V(0, 0.03, 0)],
  yakinYan: [V(-0.02, 0.16, 0.36), V(-0.03, 0.03, 0)],
  tarti: [V(0.0, 0.0, 0.0), V(0, 0, 0)],
  kagit: [V(-0.2, 0.42, 0.98), V(-0.2, 0.0, 0.5)]
} as const;
function tartiBakisi(): [THREE.Vector3, THREE.Vector3] {
  /* tartının ekranı da görünsün: kamera tartının önünden (yerel +z) bakar */
  const h = new THREE.Vector3(); sahne.tarti.tabla.getWorldPosition(h); h.y += 0.015;
  const k = sahne.tarti.kok.localToWorld(V(0.06, 0.2, 0.38));
  return [k, h];
}
const git = (b: readonly [THREE.Vector3, THREE.Vector3], sure = 1.4) => sahne.kameraGit(b[0], b[1], sure);

/* ---------- araç çubuğu ---------- */
const aracDugme = (metin: string, ikon: string, ozellik: Record<string, string> = {}) => el("button", "arac-dugme", { type: "button", ...ozellik }, el("span", "arac-ikon", { "aria-hidden": "true" }, ikon), el("span", "", {}, metin));
const sifirlaD = aracDugme("Görünümü sıfırla", "⟲");
const etiketD = aracDugme("Etiketler", "◉", { "aria-pressed": "true" });
const okD = aracDugme("Kuvvet okları", "↧", { "aria-pressed": "true" });
const agirD = aracDugme("Ağır çekim", "◐", { disabled: "" });
arac.append(sifirlaD, etiketD, okD, agirD);
let sonBakis: readonly [THREE.Vector3, THREE.Vector3] = BAKIS.genel;
sifirlaD.addEventListener("click", () => git(sonBakis, 1));
etiketD.addEventListener("click", () => { etiketAcik = !etiketAcik; etiketD.setAttribute("aria-pressed", String(etiketAcik)); parcaEtiketleri.forEach((e) => (e.gorunur = etiketAcik && parcaEtiketAktif)); });
okD.addEventListener("click", () => { arena.okGoster = !arena.okGoster; okD.setAttribute("aria-pressed", String(arena.okGoster)); });
let parcaEtiketAktif = true;

/* ---------- ders şeridi ---------- */
SUMO_DERSLERI.forEach((d, i) => {
  const simdi = i === dersNo;
  const bitti = dersDurumu(d, dp.kayit(d.kimlik), 0).bitti;
  const k = el(simdi ? "div" : "a", "ders-kart" + (simdi ? " ders-kart--simdi" : ""), simdi ? { "aria-current": "page" } : { href: `#ders/${d.kimlik}` },
    el("span", "ders-no", {}, String(i + 1).padStart(2, "0")), el("span", "ders-ad", {}, d.ad.split(":")[0]),
    bitti ? el("span", "ders-bitti", { "aria-label": "bitti" }, "✓") : null);
  dersSeridi.append(k);
});

/* ---------- bildirim ---------- */
let bildirimZaman = 0;
function bildir(metin: string, tur: "bilgi" | "iyi" | "kotu" = "bilgi", sure = 2600) {
  bildirim.textContent = metin; bildirim.dataset.tur = tur; bildirim.hidden = false;
  clearTimeout(bildirimZaman); bildirimZaman = window.setTimeout(() => (bildirim.hidden = true), sure);
}

/* ---------- canlı ölçüm (teker yükleri) ---------- */
function yukPaneli(adlar: string[]) {
  const satirlar = adlar.map((ad, i) => {
    const sol = el("i"), sag = el("i"), deger = el("span", "yuk-deger", {}, "–");
    return { kap: el("div", "yuk-satir", { "data-robot": String(i) }, el("span", "yuk-ad", {}, ad), el("span", "yuk-cubuk", { title: "Sol teker" }, sol), el("span", "yuk-cubuk", { title: "Sağ teker" }, sag), deger), sol, sag, deger };
  });
  const kap = el("div", "yuk-panel", {}, el("div", "kucuk-baslik", {}, "TEKERLERİN ZEMİNE BASTIĞI KUVVET"), ...satirlar.map((s) => s.kap), el("p", "yuk-not", {}, "Bir robot ayakta dururken iki tekerine toplam yaklaşık 3,3 N biner. Kaldırılınca bu düşer; tutuşu da düşer."));
  return {
    kap, guncelle(k: Kare) {
      k.robotlar.forEach((r, i) => {
        const s = satirlar[i]; if (!s || !r.yuk) return;
        s.sol.style.width = `${Math.min(100, (r.yuk[0] / 3.5) * 100)}%`; s.sag.style.width = `${Math.min(100, (r.yuk[1] / 3.5) * 100)}%`;
        s.deger.textContent = `${sayi(r.yuk[0] + r.yuk[1])} N`;
        s.kap.classList.toggle("kalkti", r.kalkti);
      });
    }
  };
}

/* ---------- sekmeler ---------- */
type Sekme = "anlat" | "dene" | "gorev" | "gercek";
const SEKMELER: [Sekme, string][] = [["anlat", "Anlat"], ["dene", "Dene"], ["gorev", "Görev"], ["gercek", "Gerçek robotta"]];
const durum = { denenen: new Set<string>(), gorevYildiz: 0, anlatBitti: false };
const sekmeDugmeleri = SEKMELER.map(([k, ad], i) => {
  const b = el("button", "sekme", { type: "button", role: "tab", id: `sekme-${k}`, "aria-selected": "false", "aria-controls": "panel-govde" }, el("span", "sekme-no", {}, String(i + 1)), el("span", "", {}, ad), el("span", "sekme-tamam", { "aria-hidden": "true" }));
  b.addEventListener("click", () => sekmeAc(k));
  sekmeler.append(b);
  return b;
});
panelGovde.id = "panel-govde"; panelGovde.setAttribute("role", "tabpanel");
let adimGuncelle: ((dt: number) => void) | null = null;
function tamamIsaretle(k: Sekme, tamam: boolean) { sekmeDugmeleri[SEKMELER.findIndex((s) => s[0] === k)].classList.toggle("tamam", tamam); }

function sahneyiTemizle() {
  arena.durdur(); adimGuncelle = null; arena.karede = null; parcaKapat();
  tartiRobotu.kok.visible = false; sahne.tartiyaYaz("0 g");
  agirD.disabled = true; agirD.onclick = null;
}
function sekmeAc(k: Sekme) {
  sekmeDugmeleri.forEach((b, i) => b.setAttribute("aria-selected", String(SEKMELER[i][0] === k)));
  sahneyiTemizle();
  panelGovde.replaceChildren();
  panelGovde.scrollTop = 0;
  if (k === "anlat") anlat(0);
  else if (k === "dene") dene();
  else if (k === "gorev") gorev();
  else gercek();
}

/* ---------- ANLAT ---------- */
const sesVar = "speechSynthesis" in window;
function seslendir(metin: string) {
  if (!sesVar) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(metin); u.lang = "tr-TR"; u.rate = 0.98;
  const tr = speechSynthesis.getVoices().find((v) => v.lang.startsWith("tr")); if (tr) u.voice = tr;
  speechSynthesis.speak(u);
}
/** anlatımın her adımında sahnede ne olacağı */
const ANLAT_SAHNESI: ((tekrar: () => void) => Promise<void>)[] = [
  /* 1: burun buruna itiş, iki robot da tam güç; teker yükü okları */
  async () => {
    sonBakis = BAKIS.yandan; git(BAKIS.yandan);
    etiketleriGoster(false, true); parcaEtiketAktif = false;
    const dongu = async () => {
      await arena.kur([{ x: -0.075, z: 0, yon: 0 }, { x: 0.075, z: 0, yon: Math.PI }]);
      arena.baslat(() => [0.85, 0.85], 3.2, () => setTimeout(() => { if (adimNo === 0 && aktifSekme() === "anlat") void dongu(); }, 900));
    };
    await dongu();
    sahneAciklama.textContent = "Ringin ortasında iki Kenshin burun buruna itişiyor. Tekerlerin üstündeki yeşil oklar zemine bastıkları kuvveti gösteriyor.";
  },
  /* 2: bıçak duran rakibin altına girer; rakibin teker yükü düşer */
  async () => {
    sonBakis = BAKIS.yakinYan; git(BAKIS.yakinYan);
    etiketleriGoster(false, true); parcaEtiketAktif = false;
    const yp = yukPaneli(["Sen", "Rakip"]); panelEk(yp.kap);
    arena.karede = (k) => yp.guncelle(k);
    const dongu = async () => {
      await arena.kur([{ x: -0.13, z: 0, yon: 0 }, { x: 0.02, z: 0, yon: 0 }]);
      arena.baslat((t, i) => (i === 0 && t > 0.4 ? [0.55, 0.55] : [0, 0]), 2.6, () => setTimeout(() => { if (adimNo === 1 && aktifSekme() === "anlat") void dongu(); }, 1100));
    };
    await dongu();
    sahneAciklama.textContent = "Mor Kenshin duran rakibe arkadan yaklaşıyor; bıçağı rakibin altına giriyor ve rakibin tekerleri yükünü kaybediyor.";
  },
  /* 3: tartıda Kenshin, bıçağa yakın bakış */
  async () => {
    await arena.kur([{ x: -0.1, z: -0.12, yon: 0.4 }, { x: 0.12, z: 0.1, yon: Math.PI + 0.4 }]);
    tartiRobotu.kok.visible = true; sahne.tartiyaYaz("470 g");
    const b = tartiBakisi(); sonBakis = b; git(b, 1.8);
    etiketleriGoster(false, false); parcaEtiketAktif = false;
    sahneAciklama.textContent = "Mutfak tartısının üstünde bir Kenshin: ekranda 470 gram yazıyor. Mini sumoda üst sınır 500 gram.";
  }
];
let adimNo = 0;
const aktifSekme = (): Sekme => SEKMELER[sekmeDugmeleri.findIndex((b) => b.getAttribute("aria-selected") === "true")]?.[0] ?? "anlat";
function panelEk(...n: Node[]) { panelGovde.querySelector(".anlat-ek")?.append(...n); }
async function anlat(no: number) {
  adimNo = no;
  sahneyiTemizle();
  dp.ilerle(ders.kimlik, { anlat: { adim: no, bitti: !!kayitAl().anlat?.bitti } });
  const a = ders.anlat[no];
  const hal: MaskotHali = a.bit === "dusunuyor" ? "dusunuyor" : a.bit === "ipucu" ? "ipucu" : "anlatiyor";
  const noktalar = el("ol", "adim-noktalari", { "aria-label": `Adım ${no + 1} / ${ders.anlat.length}` }, ...ders.anlat.map((_, i) => el("li", i < no ? "gecti" : i === no ? "simdi" : "")));
  const dinle = el("button", "kucuk-dugme", { type: "button" }, "▶ Dinle");
  dinle.addEventListener("click", () => seslendir(a.seslendirme ?? a.metin));
  const ileri = el("button", "ana-dugme", { type: "button" }, no === ders.anlat.length - 1 ? "Anlatımı bitir" : "İleri →");
  const geri = el("button", "ikinci-dugme", { type: "button" }, "← Geri");
  if (!no) geri.disabled = true;
  geri.addEventListener("click", () => void anlat(no - 1));
  ileri.addEventListener("click", () => {
    speechSynthesis?.cancel?.();
    if (no < ders.anlat.length - 1) void anlat(no + 1);
    else { durum.anlatBitti = true; dp.ilerle(ders.kimlik, { anlat: { adim: no, bitti: true } }); tamamIsaretle("anlat", true); sekmeAc("dene"); }
  });
  const kutu = el("div", "anlat", {},
    el("div", "anlat-ust", {}, noktalar, el("span", "kucuk-baslik", {}, `ADIM ${no + 1} / ${ders.anlat.length}`)),
    el("div", "anlat-konusma", {}, el("div", "bit", { "aria-hidden": "true" }), el("div", "balon", {}, el("p", "", {}, a.metin), sesVar ? dinle : null)),
    el("div", "anlat-ek"));
  kutu.querySelector(".bit")!.innerHTML = maskotSvg(hal);
  if (a.soru) {
    ileri.disabled = true;
    const s = a.soru;
    const aciklama = el("p", "soru-aciklama", { "aria-live": "polite" });
    const secenekler = s.secenekler.map((x) => {
      const b = el("button", "secenek", { type: "button" }, x.metin);
      b.addEventListener("click", () => {
        b.classList.add(x.dogru ? "dogru" : "yanlis");
        if (x.dogru) { ileri.disabled = false; aciklama.textContent = s.aciklama; secenekListesi.querySelectorAll("button").forEach((d) => ((d as HTMLButtonElement).disabled = true)); }
        else aciklama.textContent = "Bir daha düşün: kaldırılan robotun tekerleri zemine ne kadar basar?";
      });
      return b;
    });
    const secenekListesi = el("div", "secenekler", {}, ...secenekler);
    kutu.append(el("div", "soru", {}, el("span", "kucuk-baslik", {}, "SORU"), el("p", "soru-metni", {}, s.soru), secenekListesi, aciklama));
  }
  kutu.append(el("div", "gezinme", {}, geri, ileri));
  panelGovde.replaceChildren(kutu);
  await ANLAT_SAHNESI[no](() => {});
}

/* ---------- DENE ---------- */
function kaydirici(etiket: string, en: number, ust: number, adim: number, deger: number, bicim: (v: number) => string, degisti: (v: number) => void) {
  const g = el("input", "", { type: "range", min: String(en), max: String(ust), step: String(adim), value: String(deger), "aria-label": etiket });
  const d = el("output", "kaydirici-deger", {}, bicim(deger));
  g.addEventListener("input", () => { d.textContent = bicim(Number(g.value)); degisti(Number(g.value)); });
  return el("label", "kaydirici", {}, el("span", "kaydirici-ust", {}, el("span", "", {}, etiket), d), g);
}
function dene() {
  const oz: Ozellik = { ...STANDART };
  sonBakis = BAKIS.ring; git(BAKIS.ring, 1.4);
  etiketleriGoster(true, true); parcaEtiketAktif = true;
  const yp = yukPaneli(["Sen", "Rakip"]);
  const sonuc = el("p", "sonuc", { "aria-live": "polite" }, "Ayarları seç ve iki robotu birbirine sür.");
  const sayac = el("span", "sayac", {}, `0 / ${ders.dene.enAzFarkliDeger} ayar denendi`);
  const baslat = el("button", "ana-dugme", { type: "button" }, "▶ İtişmeyi başlat");
  const bicakSec = el("div", "secici", { role: "group", "aria-label": "Bıçak" }, ...([["var", "Bıçak var"], ["yok", "Bıçak yok"]] as const).map(([k, ad]) => {
    const b = el("button", "", { type: "button", "aria-pressed": String(k === "var"), "data-deger": k }, ad);
    b.addEventListener("click", () => { oz.bicak = k === "var"; bicakSec.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); void hazirla(); });
    return b;
  }));
  const hazirla = async () => { agirD.disabled = true; await arena.kur([{ x: -0.09, z: 0, yon: 0 }, { x: 0.09, z: 0, yon: Math.PI }], [oz, STANDART]); };
  arena.karede = (k) => yp.guncelle(k);
  let ilkTemas = -1;
  baslat.addEventListener("click", async () => {
    baslat.disabled = true; sonuc.textContent = "İtişiyorlar…"; ilkTemas = -1;
    await hazirla();
    arena.karede = (k) => { yp.guncelle(k); if (k.temas && ilkTemas < 0) ilkTemas = k.t; };
    arena.baslat(() => [1, 1], 6, (kayit) => {
      baslat.disabled = false;
      const son = kayit[kayit.length - 1], [ben] = son.robotlar;
      const x0 = kayit[0].robotlar[0].p[0], ilerleme = (ben.p[0] - x0) * 100;
      /* önce düşen kaybeder (kazanan da hızla kenara gidip arkasından düşebilir) */
      const ilk = kayit.find((k) => k.robotlar.some((r) => r.dustu));
      const kaybeden = !ilk ? -1 : ilk.robotlar[0].dustu && ilk.robotlar[1].dustu ? 2 : ilk.robotlar[0].dustu ? 0 : 1;
      sonuc.textContent = kaybeden === 1 ? `Senin robotun itti: rakip ${sayi(ilk!.t)}. saniyede ringden düştü.`
        : kaybeden === 0 ? `Rakip itti: senin robotun ${sayi(ilk!.t)}. saniyede düştü.`
        : kaybeden === 2 ? "İkisi aynı anda düştü."
        : `Kimse düşmedi: ${ilerleme > 3 ? `senin robotun ${sayi(ilerleme, 0)} cm ilerledi` : ilerleme < -3 ? `rakip seni ${sayi(-ilerleme, 0)} cm geri itti` : "ikisi de olduğu yerde kaldı"}.`;
      bildir(sonuc.textContent, kaybeden === 1 ? "iyi" : kaybeden === 0 ? "kotu" : "bilgi");
      durum.denenen.add(`${oz.kutle}|${oz.tutus}|${oz.bicak}`);
      if (durum.denenen.size > (kayitAl().dene?.degerler ?? 0)) dp.ilerle(ders.kimlik, { dene: { degerler: durum.denenen.size, bitti: durum.denenen.size >= ders.dene.enAzFarkliDeger } });
      sayac.textContent = `${Math.min(durum.denenen.size, ders.dene.enAzFarkliDeger)} / ${ders.dene.enAzFarkliDeger} ayar denendi`;
      if (durum.denenen.size >= ders.dene.enAzFarkliDeger) { tamamIsaretle("dene", true); sayac.classList.add("tamam"); }
      if (ilkTemas >= 0) {
        agirD.disabled = false;
        agirD.onclick = () => agirCekim(kayit, ilkTemas);
      }
    });
  });
  panelGovde.append(el("div", "dene", {},
    el("p", "yonerge", {}, ders.dene.yonerge),
    el("div", "ayar-kutusu", {},
      el("div", "kucuk-baslik", {}, "SENİN ROBOTUN (MOR)"),
      kaydirici("Ağırlık", 300, 500, 10, oz.kutle * 1000, (v) => `${v} g`, (v) => { oz.kutle = v / 1000; void hazirla(); }),
      kaydirici("Lastik tutuşu", 0.5, 1.5, 0.1, oz.tutus, (v) => sayi(v), (v) => { oz.tutus = v; void hazirla(); }),
      el("div", "secici-satir", {}, el("span", "", {}, "Bıçak"), bicakSec),
      el("p", "not", {}, "Kırmızı robot standart Kenshin: 470 g, tutuş 1,0, bıçaklı. İki robot da tam güçle ileri sürer.")),
    el("div", "eylem", {}, baslat, sayac), sonuc, yp.kap));
  void hazirla();
  sahneAciklama.textContent = "Ringin ortasında iki Kenshin karşı karşıya: solda mor robot (senin ayarların), sağda kırmızı standart Kenshin.";
}
/** son itişmenin temas anını ağır çekimde, yakından oynat */
function agirCekim(kayit: Kare[], t: number) {
  const k = kayit.find((x) => x.t >= t) ?? kayit[0];
  const a = k.robotlar[0].p, b = k.robotlar[1].p, m = V((a[0] + b[0]) / 2, 0.035, (a[2] + b[2]) / 2);
  const ofset = V(-0.04, 0.13, 0.38);
  git([m.clone().add(ofset), m], 0.8);
  bildir("Ağır çekim · 6 kat yavaş", "bilgi", 2000);
  agirD.disabled = true;
  const etiketVardi = etiketAcik; parcaEtiketleri.forEach((e) => (e.gorunur = false));
  const eskiKarede = arena.karede;
  setTimeout(() => {
    /* kamera iki robotun ortasını izler */
    arena.karede = (k) => {
      eskiKarede?.(k);
      const [a, b] = k.robotlar, orta = V((a.p[0] + b.p[0]) / 2, 0.035, (a.p[2] + b.p[2]) / 2);
      sahne.kontrol.target.lerp(orta, 0.08); sahne.kamera.position.lerp(orta.clone().add(ofset), 0.08);
    };
    arena.tekrarOynat(kayit, 1 / 6, t - 0.25, t + 1.4, () => {
      arena.karede = eskiKarede; agirD.disabled = false; git(sonBakis, 1); arena.goster(kayit[kayit.length - 1]);
      parcaEtiketleri.forEach((e) => (e.gorunur = etiketVardi && parcaEtiketAktif));
    });
  }, 600);
}

/* ---------- GÖREV ---------- */
const DIZILIS_AD: Record<Dizilis, string> = { karsi: "Karşı karşıya", yan: "Yan yana", sirt: "Sırt sırta" };
function gorev() {
  const g = ders.gorev; if (g.tur !== "strateji") return;
  const kartlar: StratejiKartlari = { ...BASLANGIC_KARTLARI, "kenar-sol": "geri-saga", "kenar-sag": "geri-sola", hicbiri: "saga-don" };
  const rakip = HAZIR_RAKIPLER[g.degerlendirme.rakipler[0]];
  sonBakis = BAKIS.genel; git(BAKIS.genel);
  etiketleriGoster(false, true); parcaEtiketAktif = false;
  void arena.kur([{ x: -0.13, z: 0, yon: 0 }, { x: 0.13, z: 0, yon: Math.PI }]);
  const tablo = el("div", "kart-tablo", { role: "table", "aria-label": "Strateji kartları" },
    el("div", "kart-satir kart-baslik", { role: "row" }, el("span", "", { role: "columnheader" }, "Durum"), el("span", "", { role: "columnheader" }, "Hamle")),
    ...DURUMLAR.map((d) => {
      const sec = el("select", "", { "aria-label": `${d.ad}: hamle` }, ...(Object.keys(HAMLELER) as Hamle[]).map((h) => { const o = el("option", "", { value: h }, HAMLELER[h].ad); if (kartlar[d.k as Durum] === h) o.selected = true; return o; }));
      sec.addEventListener("change", () => { kartlar[d.k as Durum] = sec.value as Hamle; });
      return el("label", "kart-satir", { role: "row", title: d.aciklama }, el("span", "kart-durum", { role: "cell" }, d.ad), el("span", "", { role: "cell" }, sec));
    }));
  const oyna = el("button", "ana-dugme", { type: "button" }, "▶ Üç raundu oyna");
  const durumYazi = el("p", "sonuc", { "aria-live": "polite" }, "");
  const rauntListesi = el("ol", "raunt-listesi");
  const yildizKutusu = el("div", "yildizlar", { "aria-label": "Yıldız" }, ...[0, 1, 2].map(() => el("span", "yildiz", {}, "★")));
  const yildizGoster = (n: number) => yildizKutusu.querySelectorAll(".yildiz").forEach((y, i) => y.classList.toggle("dolu", i < n));
  yildizGoster(durum.gorevYildiz);
  oyna.addEventListener("click", async () => {
    oyna.disabled = true; rauntListesi.replaceChildren();
    const { fizikliRauntOyna } = await import("@sra/fizik/sumo-raunt");
    const sonuclar: { diz: Dizilis; s: RauntSonucu; iyi: boolean }[] = [];
    for (const [i, diz] of DIZILISLER.entries()) {
      durumYazi.textContent = `${i + 1}. raunt hesaplanıyor (gerçek fizik)…`;
      await new Promise((r) => setTimeout(r, 30));
      const s = await fizikliRauntOyna([kartBeyni(kartlar), kartBeyni(rakip.kartlar)], diz, STRATEJI_TOHUMU * 7 + i, RAUNT_SURESI);
      sonuclar.push({ diz, s, iyi: s.kazanan !== 1 && hareketEtti(s, 0) });
    }
    /* rauntları sırayla oynat */
    for (const [i, r] of sonuclar.entries()) {
      if (aktifSekme() !== "gorev") return;
      durumYazi.textContent = `${i + 1}. raunt · ${DIZILIS_AD[r.diz]}`;
      git(BAKIS.genel, 0.8);
      await new Promise<void>((bitti) => arena.tekrarOynat(rauntKareleri(r.s), 1.6, 0, Infinity, bitti));
      const metin = r.s.kazanan === 1 ? "düştün" : r.s.kazanan === 0 ? "rakibi düşürdün" : !hareketEtti(r.s, 0) ? "hiç kıpırdamadın" : "ringde kaldın";
      rauntListesi.append(el("li", r.iyi ? "iyi" : "kotu", {}, el("b", "", {}, r.iyi ? "✓" : "✗"), ` ${DIZILIS_AD[r.diz]}: ${metin}`));
      bildir(`${DIZILIS_AD[r.diz]}: ${metin}`, r.iyi ? "iyi" : "kotu", 1600);
      await new Promise((x) => setTimeout(x, 900));
    }
    const n = sonuclar.filter((x) => x.iyi).length;
    durum.gorevYildiz = Math.max(durum.gorevYildiz, n); yildizGoster(durum.gorevYildiz);
    dp.ilerle(ders.kimlik, { gorev: { yildiz: durum.gorevYildiz } });
    durumYazi.textContent = n === 3 ? "Üç raundun üçünde de ringde kaldın. Görev tamam!" : `${n} / 3 raundda ringde kaldın. Kartlarını değiştirip yeniden dene.`;
    if (n) tamamIsaretle("gorev", true);
    oyna.disabled = false;
  });
  panelGovde.append(el("div", "gorev", {},
    el("p", "yonerge", {}, g.yonerge),
    el("div", "rakip-kart", {}, el("span", "kucuk-baslik", {}, "RAKİP"), el("b", "", {}, rakip.ad), el("span", "", {}, rakip.aciklama)),
    tablo, el("p", "not", {}, "Rauntlar gerçek fizikle hesaplanır: bıçak, tutuş ve kaldırılma gerçekten olur."),
    el("div", "eylem", {}, oyna, yildizKutusu), durumYazi, rauntListesi));
  sahneAciklama.textContent = "Ringde iki Kenshin başlangıç çizgilerinin arkasında. Görevde senin kartlarınla oynayan mor robot, saldıran kırmızı rakibe karşı üç raunt oynar.";
}

/* ---------- GERÇEK ROBOTTA ---------- */
function gercek() {
  const gr = ders.gercek!;
  void arena.kur([{ x: -0.09, z: 0, yon: 0 }, { x: 0.09, z: 0, yon: Math.PI }]);
  tartiRobotu.kok.visible = true; sahne.tartiyaYaz("470 g");
  sonBakis = BAKIS.kagit; git(BAKIS.genel);
  etiketleriGoster(true, false); parcaEtiketAktif = true;
  panelGovde.append(el("div", "gercek", {},
    el("div", "kucuk-baslik", {}, "MALZEME"),
    el("ul", "malzeme", {}, ...gr.malzeme.map((m) => el("li", "", {}, el("b", "", {}, `${m.adet}×`), " ", PARCALAR[m.parca] ?? m.parca))),
    el("div", "kucuk-baslik", {}, "ADIMLAR"),
    el("ol", "adimlar", {}, ...gr.adimlar.map((a, i) => el("li", "", {}, el("label", "", {}, el("input", "", { type: "checkbox", "aria-label": `Adım ${i + 1} yapıldı` }), el("span", "", {}, a))))),
    gr.guvenlik ? el("div", "guvenlik", { role: "note" }, el("b", "", {}, "Güvenlik "), gr.guvenlik) : null,
    gr.ogretmenNotu ? el("details", "ogretmen", {}, el("summary", "", {}, "Öğretmen notu"), el("p", "", {}, gr.ogretmenNotu)) : null));
  panelGovde.querySelectorAll<HTMLInputElement>(".adimlar input").forEach((c) => c.addEventListener("change", () => {
    const hepsi = [...panelGovde.querySelectorAll<HTMLInputElement>(".adimlar input")].every((x) => x.checked);
    tamamIsaretle("gercek", hepsi || !!kayitAl().gercek?.ogrenci);
    if (hepsi) dp.ilerle(ders.kimlik, { gercek: { ogrenci: true } });
  }));
  sahneAciklama.textContent = "Çalışma masası: ring, iki Kenshin, mutfak tartısında bir Kenshin (470 g), cetvel ve A4 kâğıt.";
}

/* ---------- açılış: kayıttaki durum işaretlenir ---------- */
const k0 = kayitAl();
durum.anlatBitti = !!k0.anlat?.bitti; durum.gorevYildiz = k0.gorev?.yildiz ?? 0;
tamamIsaretle("anlat", durum.anlatBitti); tamamIsaretle("dene", !!k0.dene?.bitti); tamamIsaretle("gorev", durum.gorevYildiz > 0); tamamIsaretle("gercek", !!k0.gercek?.ogrenci);
sahne.kamera.position.set(1.4, 1.0, 1.5);
sekmeAc("anlat");
}
