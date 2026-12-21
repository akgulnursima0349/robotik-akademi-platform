/* Çizimler: hazır görsel varsa (gorsel/dosyalar.json) o, yoksa Pamuk renginde yuvarlak kare + tek çizgi ikon.
   Oklar, tekrar halkası, taş, su, dur düğmesi ve Robi'nin arkadan pozları kodla çizilir. Çocuk ekranında yazı yoktur. */
import dog from "lucide-static/icons/dog.svg?raw";
import bird from "lucide-static/icons/bird.svg?raw";
import squirrel from "lucide-static/icons/squirrel.svg?raw";
import fish from "lucide-static/icons/fish.svg?raw";
import cat from "lucide-static/icons/cat.svg?raw";
import feather from "lucide-static/icons/feather.svg?raw";
import bone from "lucide-static/icons/bone.svg?raw";
import leaf from "lucide-static/icons/leaf.svg?raw";
import apple from "lucide-static/icons/apple.svg?raw";
import mail from "lucide-static/icons/mail.svg?raw";
import circleDot from "lucide-static/icons/circle-dot.svg?raw";
import wheat from "lucide-static/icons/wheat.svg?raw";
import flower from "lucide-static/icons/flower-2.svg?raw";
import tree from "lucide-static/icons/tree-deciduous.svg?raw";
import mountain from "lucide-static/icons/mountain.svg?raw";
import fence from "lucide-static/icons/fence.svg?raw";
import house from "lucide-static/icons/house.svg?raw";
import egg from "lucide-static/icons/egg.svg?raw";
import basket from "lucide-static/icons/shopping-basket.svg?raw";
import wind from "lucide-static/icons/wind.svg?raw";
import pkg from "lucide-static/icons/package.svg?raw";
import sun from "lucide-static/icons/sun.svg?raw";
import sprout from "lucide-static/icons/sprout.svg?raw";
import grid from "lucide-static/icons/grid-3x3.svg?raw";
import gem from "lucide-static/icons/gem.svg?raw";
import star from "lucide-static/icons/star.svg?raw";
import waves from "lucide-static/icons/waves.svg?raw";
import party from "lucide-static/icons/party-popper.svg?raw";
import scroll from "lucide-static/icons/scroll.svg?raw";
import baby from "lucide-static/icons/baby.svg?raw";
import music from "lucide-static/icons/music.svg?raw";
import volume from "lucide-static/icons/volume-2.svg?raw";
import play from "lucide-static/icons/play.svg?raw";
import rotate from "lucide-static/icons/rotate-ccw.svg?raw";
import lock from "lucide-static/icons/lock.svg?raw";
import trainIkon from "lucide-static/icons/train-front.svg?raw";
import hand from "lucide-static/icons/hand.svg?raw";
import footprints from "lucide-static/icons/footprints.svg?raw";
import bookOpen from "lucide-static/icons/book-open.svg?raw";
import map from "lucide-static/icons/map.svg?raw";
import { SIRALAMA_RESIMLERI } from "./kartlar";

export const IKON = { dog, bird, squirrel, fish, cat, feather, bone, leaf, apple, mail, circleDot, wheat, flower, tree, mountain, fence, house, egg, basket, wind, pkg, sun, sprout, grid, gem, star, waves, party, scroll, baby, music, volume, play, rotate, lock, train: trainIkon, hand, footprints, bookOpen, map } as const;
export type IkonAdi = keyof typeof IKON;

let hazir = new Set<string>();
export const gorselListesi = fetch("./gorsel/dosyalar.json").then((r) => (r.ok ? r.json() : [])).then((x: string[]) => { hazir = new Set(x); }).catch(() => undefined);

/** Altı dostun rengi ve yer tutucu ikonu (bölge sırasıyla) */
export const DOST: { renk: string; zemin: string; ikon: IkonAdi }[] = [
  { renk: "#B5651D", zemin: "#FFE7D1", ikon: "dog" },
  { renk: "#3E6FD8", zemin: "#E1EBFF", ikon: "bird" },
  { renk: "#8A5A2B", zemin: "#F5E8D6", ikon: "squirrel" },
  { renk: "#1D8FA8", zemin: "#D7F3F8", ikon: "fish" },
  { renk: "#C2477B", zemin: "#FFE1EC", ikon: "cat" },
  { renk: "#6A48F0", zemin: "#EDE9FF", ikon: "feather" }
];

/* görsel adının başına göre yer tutucu ikonu */
const YER_TUTUCU: [RegExp, IkonAdi][] = [
  [/^karabas|kulube/, "dog"], [/^lale|^yuva$/, "bird"], [/^pitircik|yuva-kirpi/, "squirrel"], [/^pul/, "fish"], [/^minnos|sepet/, "cat"], [/^bilge/, "feather"],
  [/kemik/, "bone"], [/dal/, "leaf"], [/elma/, "apple"], [/mektup/, "mail"], [/yumak/, "circleDot"], [/cuval/, "wheat"],
  [/cicek/, "flower"], [/agac/, "tree"], [/saman/, "wheat"], [/kaya/, "mountain"], [/tezgah/, "grid"], [/cit/, "fence"],
  [/degirmen|cark/, "wind"], [/motif/, "gem"], [/^bg-/, "sun"], [/uyan|yika|kahvalti/, "baby"], [/fide|sula|topla/, "sprout"],
  [/robi/, "star"], [/meydan|dans/, "party"], [/belge/, "scroll"], [/ritim/, "music"]
];

export function ikonSvg(ad: IkonAdi, boy = 24): string {
  return IKON[ad].replace(/<!--.*?-->/s, "").replace(/width="24"/, `width="${boy}"`).replace(/height="24"/, `height="${boy}"`).replace("<svg", '<svg aria-hidden="true" focusable="false"');
}

export function el<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", ozellik: Record<string, string> = {}, ...cocuk: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(ozellik)) e.setAttribute(k, v);
  e.append(...cocuk);
  return e;
}

/** bolge: 1-6 ya da "ortak". Hazır görsel yoksa yer tutucu. */
export function gorsel(bolge: number | "ortak", ad: string, sinif = ""): HTMLElement {
  const yol = `${bolge === "ortak" ? "ortak" : "b" + bolge}/${ad}`;
  if (hazir.has(yol)) {
    const i = el("img", `ob-gorsel ${sinif}`, { src: `./gorsel/${yol}.webp`, alt: "", draggable: "false" });
    return i;
  }
  /* hazır dosyası yoksa kodla çizilmiş resmi (sıralama kartları) */
  const cizili = SIRALAMA_RESIMLERI[yol];
  if (cizili) {
    const s = el("span", `ob-gorsel ob-cizili ${sinif}`, { "data-gorsel": yol, "aria-hidden": "true" });
    s.innerHTML = cizili;
    return s;
  }
  const d = typeof bolge === "number" ? DOST[bolge - 1] : DOST[5];
  const ikon = YER_TUTUCU.find(([r]) => r.test(ad))?.[1] ?? d.ikon;
  const k = el("span", `ob-gorsel ob-yer-tutucu ${sinif}`, { "data-gorsel": yol, "aria-hidden": "true" });
  k.style.setProperty("--yt-renk", d.renk);
  k.style.setProperty("--yt-zemin", d.zemin);
  k.innerHTML = ikonSvg(ikon, 48);
  return k;
}

export type Yon = "R" | "L" | "U" | "D";
const ACI: Record<Yon, number> = { R: 0, D: 90, L: 180, U: 270 };
export const YON_ADI: Record<Yon, string> = { R: "sağ", L: "sol", U: "yukarı", D: "aşağı" };

/** Kalın, yuvarlak uçlu ok. Yön yalnız şekilden anlaşılır (gri baskıda da). */
export function okSvg(y: Yon): string {
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(${ACI[y]} 32 32)">`
    + `<path d="M12 32h30" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>`
    + `<path d="M34 16l18 16-18 16z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></g></svg>`;
}

export function noktalar(n: number): string {
  const xs = n === 2 ? [22, 42] : n === 3 ? [14, 32, 50] : [8, 24, 40, 56];
  return `<svg viewBox="0 0 64 16" aria-hidden="true">${xs.map((x) => `<circle cx="${x}" cy="8" r="6" fill="currentColor"/>`).join("")}</svg>`;
}

export const tasSvg = () => `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="38" rx="24" ry="16" fill="#9AA0AE"/><ellipse cx="32" cy="34" rx="22" ry="14" fill="#C5C9D3"/><ellipse cx="24" cy="29" rx="7" ry="3.5" fill="#E4E6EC"/></svg>`;

export const durSvg = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 4h40l26 26v40L70 96H30L4 70V30z" fill="#E3262F" stroke="#A9161E" stroke-width="5" stroke-linejoin="round"/><rect x="26" y="42" width="48" height="16" rx="8" fill="#fff"/></svg>`;

/** Robi arkadan (Bölge 2 ok seçme): kol kaldırma ya da yön gösterme */
export function robiArkaSvg(poz: Yon | null): string {
  const G = "#7CC444", GK = "#4E8E26", T = "#17144A", O = "#F2793A";
  const kol = (taraf: "sol" | "sag", kalk: "yukari" | "yan" | "asagi" | "dur") => {
    const x = taraf === "sol" ? 34 : 86, s = taraf === "sol" ? -1 : 1;
    const uc = kalk === "yukari" ? [x + s * 6, 30] : kalk === "yan" ? [x + s * 30, 78] : kalk === "asagi" ? [x + s * 10, 128] : [x + s * 6, 108];
    return `<path d="M${x} 82L${uc[0]} ${uc[1]}" stroke="${T}" stroke-width="17" stroke-linecap="round"/><path d="M${x} 82L${uc[0]} ${uc[1]}" stroke="${G}" stroke-width="11" stroke-linecap="round"/><circle cx="${uc[0]}" cy="${uc[1]}" r="9" fill="${O}" stroke="${T}" stroke-width="3"/>`;
  };
  /* arkadan bakınca robotun sağ eli ekranın sağındadır */
  const sol = poz === "L" ? kol("sol", "yan") : poz === "U" ? kol("sol", "yukari") : kol("sol", "dur");
  const sag = poz === "R" ? kol("sag", "yan") : poz === "D" ? kol("sag", "asagi") : kol("sag", "dur");
  return `<svg viewBox="0 0 120 150" aria-hidden="true">${sol}${sag}`
    + `<rect x="40" y="70" width="40" height="52" rx="18" fill="${G}" stroke="${T}" stroke-width="4"/>`
    + `<rect x="44" y="118" width="13" height="22" rx="6" fill="${G}" stroke="${T}" stroke-width="4"/><rect x="63" y="118" width="13" height="22" rx="6" fill="${G}" stroke="${T}" stroke-width="4"/>`
    + `<ellipse cx="60" cy="46" rx="34" ry="28" fill="${G}" stroke="${T}" stroke-width="4"/><ellipse cx="60" cy="54" rx="24" ry="14" fill="${GK}" opacity=".35"/>`
    + `<rect x="54" y="12" width="12" height="8" rx="3" fill="${O}" stroke="${T}" stroke-width="3"/><circle cx="60" cy="8" r="6" fill="#FFC531" stroke="${T}" stroke-width="3"/></svg>`;
}

/** Robi'nin hâlleri: fare oyunundaki Robi'nin çizimleri */
export type RobiHali = "bekliyor" | "mutlu" | "seviniyor" | "dusunuyor" | "konusuyor" | "el-salliyor";
export const robi = (hal: RobiHali = "bekliyor", sinif = "") => gorsel("ortak", `robi-${hal}`, `ob-robi ${sinif}`);

export function dugme(ikon: IkonAdi | string, etiket: string, sinif: string, tikla: () => void): HTMLButtonElement {
  const b = el("button", `ob-dugme ${sinif}`, { type: "button", "aria-label": etiket });
  b.innerHTML = ikon in IKON ? ikonSvg(ikon as IkonAdi, 36) : ikon;
  b.addEventListener("click", tikla);
  return b;
}
