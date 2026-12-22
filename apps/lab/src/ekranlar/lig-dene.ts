/* Sumo Ligi · "Ringde dene": maç kaydı değil, fizik o anda hesaplanır.
   - Kodum: editördeki hamle(robot) seçilen rakibe karşı canlı oynar.
   - Kendin sür: kırmızı Kenshin'i sol ve sağ teker sürgüleriyle (klavyede ok tuşları) sen sürersin.
   Her robotun motor gücü ayrı ayarlanır; güç düşükken itişmeyi kimin kazandığına bakmak tekerlerin tutuşunu ve bıçağı anlatır. */
import { dugme, el } from "@sra/tasarim";
import { DIZILISLER, type Dizilis, type SumoBeyni } from "@sra/robot-motoru";
import { ORNEK_ROBOTLAR, pythonBeyin } from "@sra/python";
import type { LigMasasi, Yonetici } from "../sahne3d/lig-masasi";
import { secici } from "./cizgi-ortak";

const DIZILIS_AD: Record<Dizilis, string> = { karsi: "Karşı karşıya", yan: "Yan yana", sirt: "Sırt sırta" };
const SEBEP = { dustu: "ringden düştü", sure: "süre bitti, ikisi de ringde", ikisi_dustu: "ikisi de düştü" } as const;

export interface DeneBaglanti {
  kod: () => string;
  adim: () => string;
  /** skor şeridindeki adlar */
  isimler: (a: string, b: string) => void;
  durum: (m: string) => void;
  kodHatasi: (satir: number, m: string) => void;
}

export function ringdeDene(sahne: LigMasasi, b: DeneBaglanti): HTMLElement {
  let kip: "kod" | "elle" = "kod";
  const rakipSec = el("select", "l-dene__sec", { id: "ld-rakip", "aria-label": "Rakip" },
    el("option", "", { value: "duran" }, "Duran Kenshin"),
    ...ORNEK_ROBOTLAR.map((r, i) => el("option", "", { value: String(i), ...(i === 1 ? { selected: "" } : {}) }, r.ad)));
  const dizilisSec = el("select", "l-dene__sec", { id: "ld-dizilis", "aria-label": "Başlangıç" }, ...DIZILISLER.map((d) => el("option", "", { value: d }, DIZILIS_AD[d])));
  const guc = (id: string, ad: string, renk: string, ilk = 100) => {
    const g = el("input", "", { id, type: "range", min: "20", max: "100", step: "5", value: String(ilk), "aria-label": `${ad} motor gücü` }) as HTMLInputElement;
    const yazi = el("b", "", {}, `%${ilk}`);
    g.addEventListener("input", () => { yazi.textContent = `%${g.value}`; });
    return { g, kap: el("label", "l-dene__guc", { for: id }, el("span", "l-dene__nokta", { style: `background:${renk}` }), el("span", "", {}, ad), g, yazi) };
  };
  const gucA = guc("ld-guc-a", "Senin Kenshin'in", "#d7262e"), gucB = guc("ld-guc-b", "Rakip", "#2a62d6");

  /* elle sürüş: iki teker sürgüsü (-100…100) ve klavye */
  const teker = (id: string, ad: string) => el("input", "", { id, type: "range", min: "-100", max: "100", step: "5", value: "0", "aria-label": `${ad} teker` }) as HTMLInputElement;
  const solT = teker("ld-sol", "Sol"), sagT = teker("ld-sag", "Sağ");
  const tekerYazi = el("span", "l-dene__teker-deger", { "aria-live": "off" }, "0 / 0");
  const tekerGuncelle = () => { tekerYazi.textContent = `${solT.value} / ${sagT.value}`; };
  [solT, sagT].forEach((x) => x.addEventListener("input", tekerGuncelle));
  const sifirla = () => { solT.value = sagT.value = "0"; tekerGuncelle(); };
  const duzB = dugme({ metin: "Düz saldır", tur: "ikincil", kucuk: true, id: "ld-duz" });
  duzB.addEventListener("click", () => { solT.value = sagT.value = "100"; tekerGuncelle(); });
  const durB = dugme({ metin: "Dur", tur: "ikincil", kucuk: true });
  durB.addEventListener("click", sifirla);
  const tuslar = new Set<string>();
  const tusBas = (e: KeyboardEvent) => {
    if (kip !== "elle" || !sahne.oynuyor || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    if ((e.target as HTMLElement)?.closest("textarea, input[type=text]")) return;
    e.preventDefault();
    if (e.type === "keydown") tuslar.add(e.key); else tuslar.delete(e.key);
  };
  addEventListener("keydown", tusBas); addEventListener("keyup", tusBas);
  addEventListener("hashchange", () => { removeEventListener("keydown", tusBas); removeEventListener("keyup", tusBas); }, { once: true });
  const elleOku = (): [number, number] => {
    if (tuslar.size) {
      const ileri = (tuslar.has("ArrowUp") ? 1 : 0) - (tuslar.has("ArrowDown") ? 1 : 0), don = (tuslar.has("ArrowRight") ? 1 : 0) - (tuslar.has("ArrowLeft") ? 1 : 0);
      const sol = ileri + don * 0.7, sag = ileri - don * 0.7, m = Math.max(1, Math.abs(sol), Math.abs(sag));
      return [sol / m, sag / m];
    }
    return [Number(solT.value) / 100, Number(sagT.value) / 100];
  };
  const elleKutu = el("div", "l-dene__elle", { hidden: "" },
    el("label", "l-dene__teker", { for: "ld-sol" }, el("span", "", {}, "Sol teker"), solT),
    el("label", "l-dene__teker", { for: "ld-sag" }, el("span", "", {}, "Sağ teker"), sagT),
    el("div", "l-dene__elle-alt", {}, tekerYazi, duzB, durB, el("small", "", {}, "Klavyede ok tuşlarıyla da sürebilirsin.")));

  /* kırmızının sensörleri: 5 rakip + 2 kenar */
  const rIsik = [0, 1, 2, 3, 4].map((i) => el("i", "r", { title: ["sol yan", "sol ön", "orta", "sağ ön", "sağ yan"][i] }));
  const kIsik = [0, 1].map((i) => el("i", "k", { title: i ? "sağ kenar" : "sol kenar" }));
  const isiklar = el("div", "l-dene__isik", { "aria-hidden": "true" }, el("small", "", {}, "Sensörler"), ...rIsik, el("b"), ...kIsik);
  sahne.sensorDinle = (g) => { g[0].rakip.forEach((v, i) => rIsik[i].classList.toggle("acik", !!v)); g[0].kenar.forEach((v, i) => kIsik[i].classList.toggle("acik", !!v)); };

  const sonucYazi = el("p", "l-dene__sonuc", { id: "ld-sonuc", "aria-live": "polite" });
  const baslatB = dugme({ metin: "Ringde başlat", ikon: "ok-sag", ikonSonda: true, id: "ld-baslat" }) as HTMLButtonElement;
  const kipSec = secici("Kim sürüyor", [["kod", "Kodum"], ["elle", "Kendin sür"]], "kod", (d) => { kip = d as "kod" | "elle"; elleKutu.hidden = kip !== "elle"; if (kip === "elle") sifirla(); });

  baslatB.addEventListener("click", async () => {
    if (sahne.oynuyor) { sahne.durdur(); return; }
    let benim: SumoBeyni | null = null;
    if (kip === "kod") {
      const r = pythonBeyin(b.kod());
      if (r.hata) { b.kodHatasi(r.hata.satir, r.hata.mesaj); return; }
      benim = r.beyin!;
    }
    const rv = rakipSec.value, rakipAd = rv === "duran" ? "Duran Kenshin" : ORNEK_ROBOTLAR[Number(rv)].ad;
    const rakipBeyin = rv === "duran" ? null : pythonBeyin(ORNEK_ROBOTLAR[Number(rv)].kod).beyin!;
    const ga = Number(gucA.g.value) / 100, gb = Number(gucB.g.value) / 100;
    const y: [Yonetici, Yonetici] = [
      benim ? { tur: "kod", beyin: benim, guc: ga } : { tur: "elle", oku: elleOku, guc: ga },
      rakipBeyin ? { tur: "kod", beyin: rakipBeyin, guc: gb } : { tur: "dur" }
    ];
    const ad = kip === "elle" ? "Sen (elle)" : b.adim();
    b.isimler(ad, rakipAd);
    const d = dizilisSec.value as Dizilis;
    b.durum(`Ringde deneme · ${DIZILIS_AD[d]} · canlı fizik`);
    sonucYazi.textContent = "";
    baslatB.querySelector(".sra-dugme__yazi")!.textContent = "Durdur";
    const s = await sahne.canli(y, d, 1 + Math.floor(Math.random() * 999));
    baslatB.querySelector(".sra-dugme__yazi")!.textContent = "Ringde başlat";
    tuslar.clear();
    if (!s) { sonucYazi.textContent = "Deneme durduruldu."; return; }
    const sure = s.sure.toFixed(1).replace(".", ",");
    sonucYazi.textContent = s.sebep === "dustu" ? `${s.kazanan === 0 ? rakipAd : ad} ${SEBEP.dustu} (${sure} sn). ${s.kazanan === 0 ? "Kazandın!" : "Bu sefer rakip kazandı."}` : `${SEBEP[s.sebep]}.`;
    if (s.hata) sonucYazi.textContent += ` Kodunda hata: ${s.hata}`;
  });

  return el("section", "l-dene sra-kart", { "aria-label": "Ringde dene" },
    el("div", "l-dene__baslik", {}, el("h2", "", {}, "Ringde dene"), kipSec),
    el("p", "l-dene__aciklama", {}, "Bu bir maç kaydı değil: fizik şu anda hesaplanıyor. Kodunu bir rakibe karşı dene ya da kırmızı Kenshin'i kendin sür. Motor gücünü düşürüp itişmeyi kimin kazandığına bak: çoğu zaman bıçağını alta sokan kazanır."),
    el("div", "l-dene__satir", {}, el("label", "l-dene__etiket", { for: "ld-rakip" }, "Rakip", rakipSec), el("label", "l-dene__etiket", { for: "ld-dizilis" }, "Başlangıç", dizilisSec)),
    el("div", "l-dene__gucler", {}, gucA.kap, gucB.kap),
    elleKutu,
    el("div", "l-dene__alt", {}, baslatB, isiklar),
    sonucYazi);
}
