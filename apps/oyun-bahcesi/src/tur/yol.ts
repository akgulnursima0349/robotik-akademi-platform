/* Yol ve taş bölümleri (ve finalin mini haritaları): ızgara, blok tepsisi, program şeridi, yürüt. */
import { ac, birBlokDuzelt, calistir, coz, type Blok, type Kare, type Program, type Yon } from "@sra/robot-motoru/yol-bul";
import type { OoBolge, OoPaletBlogu } from "@sra/mufredat/okul-oncesi";
import { dugme, el, gorsel, noktalar, okSvg, robi, tasSvg, YON_ADI } from "../cizim";
import { surukle } from "../surukle";
import { bekle, parla, salla, type TurEkrani } from "./ortak";

export interface YolTanimi {
  harita: string[];
  palet: OoPaletBlogu[];
  cozum: string;
  tepsi?: Partial<Record<OoPaletBlogu, number>>;
  baslangic?: string;
  /** taş bölümü */
  tasSayisi?: number;
  taslar?: [number, number][];
  baslangicTaslar?: [number, number][];
  kilitli?: boolean;
}

const EN_COK_YUVA = 8;
const ADIM_MS = 600;

/** Bölgenin engel, nesne ve varış görselleri */
function parcalar(b: OoBolge) {
  const ad = (r: RegExp) => b.gorseller.find((g) => r.test(g.ad) || r.test(g.tanim))?.ad ?? "";
  return { engel: ad(/^engel-/), nesne: ad(/^nesne-/), varis: ad(/\(varış\)/) };
}

export function yolEkrani(o: { alan: HTMLElement; bolge: OoBolge; tanim: YolTanimi; mini?: boolean; dogru(): void; yanlis(): void; robiHal(h: "dusunuyor" | "seviniyor" | "bekliyor"): void }): TurEkrani {
  const { tanim: t, bolge } = o;
  const h = t.harita, G = h[0].length, Y = h.length;
  const p = parcalar(bolge);
  const tasli = t.tasSayisi !== undefined;
  const dogruProgram = coz(t.cozum);
  const baslangicProgrami = (): Program => (t.kilitli ? coz(t.baslangic ?? t.cozum) : t.baslangic ? coz(t.baslangic) : []);
  let program: Program = baslangicProgrami();
  let taslar: Kare[] = (t.baslangicTaslar ?? []).map(([x, y]) => [x, y]);
  let seciliHalka: number | null = null;
  let seciliTas = false;
  let calisiyor = false;
  let bitti = false;

  const kok = el("div", `ob-yol${o.mini ? " ob-yol--mini" : ""}`);
  const izgara = el("div", "ob-izgara", { role: "img", "aria-label": "Robi'nin haritası" });
  izgara.style.setProperty("--g", String(G));
  izgara.style.setProperty("--y", String(Y));
  const kareler: HTMLElement[][] = [];
  const nesneler = new Map<string, HTMLElement>();
  let robiX = 0, robiY = 0;
  h.forEach((satir, y) => {
    kareler[y] = [];
    [...satir].forEach((c, x) => {
      const k = el("div", "ob-kare", { "data-x": String(x), "data-y": String(y) });
      if (c === "#") { k.classList.add("ob-kare--engel"); k.append(gorsel(bolge.no, p.engel)); }
      if (c === "~") {
        k.classList.add("ob-kare--su");
        k.dataset.birak = "su";
        k.addEventListener("click", () => tasaDokun(x, y));
      }
      if (c === "H") { const n = gorsel(bolge.no, p.nesne, "ob-nesne"); k.append(n); nesneler.set(`${x},${y}`, n); }
      if (c === "F") { k.classList.add("ob-kare--varis"); k.append(gorsel(bolge.no, p.varis, "ob-varis")); }
      if (c === "R") { robiX = x; robiY = y; k.classList.add("ob-kare--baslangic"); }
      kareler[y][x] = k;
      izgara.append(k);
    });
  });
  const robiEl = el("div", "ob-izgara-robi", { "aria-hidden": "true" }, robi("bekliyor"));
  izgara.append(robiEl);
  const katman = el("div", "ob-izgara-katman", { "aria-hidden": "true" });
  izgara.append(katman);
  const robiyiKoy = (x: number, y: number) => { robiEl.style.setProperty("--x", String(x)); robiEl.style.setProperty("--yy", String(y)); };
  const bas: Kare = [robiX, robiY];
  robiyiKoy(...bas);

  /* tepsi */
  const tepsi = el("div", "ob-tepsi", { role: "group", "aria-label": "Bloklar" });
  const serit = el("div", "ob-serit", { role: "list", "aria-label": "Robi'nin programı", "data-birak": "serit" });
  /* şeridin boş yerine dokunmak tekrar halkasının seçimini kaldırır: sonraki ok halkanın dışına gelir */
  serit.addEventListener("click", (e) => {
    const h = e.target as HTMLElement;
    if (seciliHalka !== null && (h === serit || h.classList.contains("ob-yuva"))) { seciliHalka = null; ciz(); }
  });
  const yurut = dugme("play", "Yürüt", "ob-dugme--yurut", () => void calistirAnim());
  const bastan = dugme("rotate", "Baştan", "ob-dugme--bastan", () => { if (!calisiyor) { program = baslangicProgrami(); taslar = (t.baslangicTaslar ?? []).map(([x, y]) => [x, y]); seciliHalka = null; ciz(); } });

  const kullanilan = () => {
    const s: Record<string, number> = {};
    for (const b of program) {
      if (typeof b === "string") s[b] = (s[b] ?? 0) + 1;
      else { s.tekrar = (s.tekrar ?? 0) + 1; for (const i of b.ic) s[i] = (s[i] ?? 0) + 1; }
    }
    return s;
  };
  const kalan = (k: OoPaletBlogu) => (t.tepsi ? (t.tepsi[k] ?? 0) - (kullanilan()[k] ?? 0) : Infinity);

  function blokEkle(k: OoPaletBlogu, halka: number | null = seciliHalka) {
    if (calisiyor || t.kilitli || kalan(k) <= 0) return;
    if (k === "tekrar") {
      if (program.length >= EN_COK_YUVA) return;
      program.push({ tekrar: 2, ic: [] as Yon[] } as Blok);
      seciliHalka = program.length - 1;
    } else {
      const hk = halka !== null ? program[halka] : null;
      if (hk && typeof hk !== "string" && hk.ic.length < 3) hk.ic.push(k);
      else if (program.length < EN_COK_YUVA) { program.push(k); seciliHalka = null; }
      else return;
    }
    ciz();
  }

  function tasaDokun(x: number, y: number) {
    if (calisiyor || !tasli) return;
    const i = taslar.findIndex(([a, b]) => a === x && b === y);
    if (i >= 0) taslar.splice(i, 1);
    else if (taslar.length < (t.tasSayisi ?? 0)) taslar.push([x, y]);
    else return;
    seciliTas = false;
    ciz();
  }

  function blokOgesi(k: OoPaletBlogu, sinif = "") {
    const b = el("button", `ob-blok ob-blok--${k === "tekrar" ? "tekrar" : "ok"} ${sinif}`, { type: "button", "aria-label": k === "tekrar" ? "tekrar bloğu" : `${YON_ADI[k]} ok` });
    b.innerHTML = k === "tekrar" ? `<span class="ob-halka-mini"></span>` : okSvg(k);
    return b;
  }

  function ciz() {
    /* tepsi */
    tepsi.replaceChildren();
    if (!t.kilitli) {
      for (const k of t.palet) {
        const b = blokOgesi(k, "ob-tepsi-blok");
        const n = kalan(k);
        if (Number.isFinite(n)) {
          const s = el("span", "ob-kalan", { "aria-hidden": "true" });
          s.innerHTML = Array.from({ length: Math.max(0, n) }, () => "<i></i>").join("");
          b.append(s);
          b.setAttribute("aria-label", `${b.getAttribute("aria-label")}, ${Math.max(0, n)} tane`);
        }
        b.disabled = n <= 0 || calisiyor;
        b.addEventListener("click", () => blokEkle(k));
        surukle(b, (hedef) => {
          const hi = hedef.dataset.halka;
          if (hi !== undefined && k !== "tekrar") blokEkle(k, Number(hi));
          else if (hedef.dataset.birak === "serit") { seciliHalka = null; blokEkle(k, null); }
        });
        tepsi.append(b);
      }
    }
    if (tasli) {
      const kalanTas = (t.tasSayisi ?? 0) - taslar.length;
      const tb = el("button", `ob-blok ob-blok--tas${seciliTas ? " ob-secili" : ""}`, { type: "button", "aria-label": `köprü taşı, ${kalanTas} tane` });
      tb.innerHTML = tasSvg();
      const s = el("span", "ob-kalan", { "aria-hidden": "true" });
      s.innerHTML = Array.from({ length: kalanTas }, () => "<i></i>").join("");
      tb.append(s);
      tb.disabled = kalanTas <= 0 || calisiyor;
      tb.addEventListener("click", () => { seciliTas = !seciliTas; ciz(); });
      surukle(tb, (hedef) => { if (hedef.dataset.birak === "su") tasaDokun(Number(hedef.dataset.x), Number(hedef.dataset.y)); });
      tepsi.append(tb);
    }
    izgara.classList.toggle("ob-izgara--tas-sec", seciliTas);

    /* şerit */
    serit.replaceChildren();
    serit.classList.toggle("ob-serit--kilitli", !!t.kilitli);
    program.forEach((b, i) => {
      if (typeof b === "string") {
        const e = blokOgesi(b, "ob-serit-blok");
        e.setAttribute("role", "listitem");
        e.dataset.sira = String(i);
        e.disabled = !!t.kilitli;
        e.addEventListener("click", () => { if (!calisiyor && !t.kilitli) { program.splice(i, 1); seciliHalka = null; ciz(); } });
        serit.append(e);
      } else {
        const hk = el("div", `ob-halka${seciliHalka === i ? " ob-secili" : ""}`, { role: "listitem", "data-halka": String(i), "data-birak": "halka", "data-sira": String(i) });
        const nk = el("button", "ob-halka-nokta", { type: "button", "aria-label": `${b.tekrar} kez tekrar; değiştir` });
        nk.innerHTML = noktalar(b.tekrar);
        nk.disabled = !!t.kilitli;
        nk.addEventListener("click", (e) => { e.stopPropagation(); if (calisiyor || t.kilitli) return; b.tekrar = (b.tekrar === 4 ? 2 : b.tekrar + 1) as 2 | 3 | 4; seciliHalka = i; ciz(); });
        const ic = el("div", "ob-halka-ic");
        b.ic.forEach((y, j) => {
          const e = blokOgesi(y, "ob-serit-blok ob-serit-blok--ic");
          e.disabled = !!t.kilitli;
          e.addEventListener("click", (ev) => { ev.stopPropagation(); if (!calisiyor && !t.kilitli) { b.ic.splice(j, 1); seciliHalka = i; ciz(); } });
          ic.append(e);
        });
        for (let j = b.ic.length; j < 3 && !t.kilitli; j++) ic.append(el("span", "ob-halka-bos", { "aria-hidden": "true" }));
        hk.append(nk, ic);
        hk.addEventListener("click", () => {
          if (calisiyor || t.kilitli) return;
          if (b.ic.length === 0 && seciliHalka === i) { program.splice(i, 1); seciliHalka = null; } else seciliHalka = i;
          ciz();
        });
        serit.append(hk);
      }
    });
    for (let i = program.length; i < EN_COK_YUVA && !t.kilitli; i++) serit.append(el("span", "ob-yuva", { "aria-hidden": "true" }));

    /* taşlar ızgarada */
    for (const s of izgara.querySelectorAll(".ob-kare--su")) {
      const x = Number((s as HTMLElement).dataset.x), y = Number((s as HTMLElement).dataset.y);
      const var_ = taslar.some(([a, b]) => a === x && b === y);
      s.classList.toggle("ob-kare--tasli", var_);
      s.innerHTML = var_ ? tasSvg() : "";
      s.setAttribute("aria-label", var_ ? "taş" : "su");
    }
    yurut.disabled = calisiyor || program.length === 0;
    bastan.disabled = calisiyor;
  }

  /** açılmış adımın şeritteki bloğu */
  function adimBlogu(adim: number): HTMLElement | null {
    let say = 0;
    for (let i = 0; i < program.length; i++) {
      const b = program[i];
      say += typeof b === "string" ? 1 : b.tekrar * b.ic.length;
      if (say >= adim) return serit.querySelector(`[data-sira="${i}"]`);
    }
    return null;
  }

  async function calistirAnim() {
    if (calisiyor || bitti || !program.length) return;
    const bos = program.findIndex((b) => typeof b !== "string" && b.ic.length === 0);
    if (bos >= 0) { const e = serit.querySelector(`[data-sira="${bos}"]`); if (e) salla(e); return; }
    calisiyor = true; seciliHalka = null; seciliTas = false;
    ciz();
    const r = calistir(h, program, taslar);
    for (const n of nesneler.values()) n.classList.remove("ob-toplandi");
    robiEl.classList.add("ob-yuruyor");
    for (let i = 1; i < r.iz.length; i++) {
      const [x, y] = r.iz[i];
      const blok = adimBlogu(i);
      blok?.classList.add("ob-aktif");
      robiyiKoy(x, y);
      await bekle(ADIM_MS);
      blok?.classList.remove("ob-aktif");
      nesneler.get(`${x},${y}`)?.classList.add("ob-toplandi");
    }
    robiEl.classList.remove("ob-yuruyor");
    if (r.basari) {
      bitti = true;
      robiEl.classList.add("ob-sevinc");
      o.robiHal("seviniyor");
      await bekle(700);
      o.dogru();
      return;
    }
    if (r.durduguAdim) {
      robiEl.classList.add("ob-carpti");
      const b = adimBlogu(r.durduguAdim);
      if (b) salla(b);
    } else robiEl.classList.add("ob-kasiniyor");
    o.robiHal("dusunuyor");
    await bekle(1100);
    robiEl.classList.remove("ob-carpti", "ob-kasiniyor");
    robiyiKoy(...bas);
    for (const n of nesneler.values()) n.classList.remove("ob-toplandi");
    await bekle(300);
    calisiyor = false;
    ciz();
    o.yanlis();
  }

  const govde = el("div", "ob-yol-govde", {}, el("div", "ob-izgara-kap", {}, izgara), tepsi);
  const alt = el("div", "ob-yol-alt", {}, serit, el("div", "ob-yol-dugmeler", {}, yurut, bastan));
  kok.append(govde, alt);
  o.alan.append(kok);
  ciz();

  return {
    hayalet() {
      katman.replaceChildren();
      const iz = calistir(h, dogruProgram, t.taslar ?? []).iz;
      iz.slice(1).forEach(([x, y], i) => {
        const a = el("span", "ob-ayak-izi");
        a.style.setProperty("--x", String(x)); a.style.setProperty("--yy", String(y)); a.style.setProperty("--i", String(i));
        katman.append(a);
      });
      for (const [x, y] of t.taslar ?? []) {
        const s = el("span", "ob-hayalet-tas"); s.innerHTML = tasSvg();
        s.style.setProperty("--x", String(x)); s.style.setProperty("--yy", String(y));
        katman.append(s);
      }
      katman.classList.add("ob-gorunur");
      setTimeout(() => { katman.classList.remove("ob-gorunur"); katman.replaceChildren(); }, 2000);
    },
    robiKoyar() {
      if (calisiyor) return;
      const dogruTas = (t.taslar ?? []).map(([x, y]) => `${x},${y}`);
      const yanlisTas = taslar.findIndex(([x, y]) => !dogruTas.includes(`${x},${y}`));
      const eksikTas = (t.taslar ?? []).find(([x, y]) => !taslar.some(([a, b]) => a === x && b === y));
      if (tasli && yanlisTas >= 0 && eksikTas) taslar[yanlisTas] = [eksikTas[0], eksikTas[1]];
      else if (tasli && eksikTas) taslar.push([eksikTas[0], eksikTas[1]]);
      else if (!t.kilitli) {
        const yeni = birBlokDuzelt(program, dogruProgram);
        const fark = yeni.findIndex((b, i) => JSON.stringify(b) !== JSON.stringify(program[i]));
        program = yeni;
        seciliHalka = null;
        ciz();
        const e = serit.querySelector(`[data-sira="${fark >= 0 ? fark : program.length - 1}"]`);
        if (e) parla(e, 1500);
        return;
      }
      ciz();
      const s = izgara.querySelector(".ob-kare--tasli:not(.ob-parla)");
      if (s) parla(s, 1500);
    }
  };
}

/** test ve öğretmen önizlemesi için: tanımın doğru programı açılmış hâliyle */
export const acilmisCozum = (t: YolTanimi) => ac(t.cozum);
