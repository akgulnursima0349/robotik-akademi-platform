/* Bölgeler arası yolculuk: Sivas il haritasında rota çizilir, kahramanın simgesi rotada ilerler.
   "Geç" ile atlanır; az hareket ayarında rota hemen çizili gelir. */
import { el } from "./el";
import { IL_SINIRI, KIZILIRMAK_HATTI } from "../veri/il-haritasi";

export interface HaritaNoktasi { ad: string; konum: [number, number] }

const G = 360, Y = 300, PAY = 14;
const SVG = "http://www.w3.org/2000/svg";
const s = <K extends keyof SVGElementTagNameMap>(ad: K, oz: Record<string, string | number> = {}) => {
  const e = document.createElementNS(SVG, ad);
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, String(v));
  return e;
};

/** boylam–enlem → SVG: enlemin kosinüsüyle düzeltilmiş eşit dikdörtgen izdüşüm */
function izdusum() {
  const xs = IL_SINIRI.map((p) => p[0]), ys = IL_SINIRI.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.cos(((y0 + y1) / 2) * Math.PI / 180);
  const olcek = Math.min((G - 2 * PAY) / ((x1 - x0) * k), (Y - 2 * PAY) / (y1 - y0));
  const ox = (G - (x1 - x0) * k * olcek) / 2, oy = (Y - (y1 - y0) * olcek) / 2;
  return ([x, y]: [number, number]): [number, number] => [ox + (x - x0) * k * olcek, oy + (y1 - y) * olcek];
}

export function yolculukGoster(kap: HTMLElement, secenek: { yazi: string; rota: HaritaNoktasi[]; sure?: number; azHareket?: boolean }): Promise<void> {
  return new Promise((coz) => {
    const p = izdusum();
    const yol = (n: [number, number][]) => n.map((q, i) => (i ? "L" : "M") + p(q).map((v) => v.toFixed(1)).join(" ")).join("");
    const svg = s("svg", { viewBox: `0 0 ${G} ${Y}`, class: "yolculuk-harita", role: "img", "aria-label": `Sivas il haritası: ${secenek.yazi}` });
    svg.append(s("path", { d: yol(IL_SINIRI) + "Z", class: "yolculuk-il" }));
    for (const h of KIZILIRMAK_HATTI) svg.append(s("path", { d: yol(h), class: "yolculuk-nehir" }));
    const nehirAdi = s("text", { x: p([36.55, 39.62])[0], y: p([36.55, 39.62])[1], class: "yolculuk-nehir-adi" }); nehirAdi.textContent = "Kızılırmak";
    svg.append(nehirAdi);
    const noktalar = secenek.rota.map((n) => p(n.konum));
    const rota = s("path", { d: noktalar.map((q, i) => (i ? "L" : "M") + q.join(" ")).join(""), class: "yolculuk-rota" });
    svg.append(rota);
    secenek.rota.forEach((n, i) => {
      const [x, y] = noktalar[i];
      svg.append(s("circle", { cx: x, cy: y, r: 5, class: "yolculuk-durak" }));
      const t = s("text", { x: x + 8, y: y - 7, class: "yolculuk-ad" }); t.textContent = n.ad; svg.append(t);
    });
    const simge = s("circle", { r: 7, class: "yolculuk-simge", cx: noktalar[0][0], cy: noktalar[0][1] });
    svg.append(simge);

    const gec = el("button", "ikinci-dugme yolculuk-gec", { type: "button" }, "Geç");
    const kutu = el("div", "yolculuk", { role: "dialog", "aria-label": "Yolculuk" },
      el("div", "yolculuk-kart", {}, el("p", "yolculuk-yazi", {}, secenek.yazi), svg, el("p", "yolculuk-kaynak", {}, "Harita: © OpenStreetMap katkıcıları"), gec));
    kap.append(kutu);

    const toplam = rota.getTotalLength?.() ?? 0;
    const sure = secenek.azHareket ? 0 : secenek.sure ?? 3600;
    rota.style.strokeDasharray = `${toplam}`;
    let bas = 0, kare = 0, bitti = false;
    const bitir = () => {
      if (bitti) return; bitti = true;
      cancelAnimationFrame(kare); clearTimeout(bekle);
      kutu.remove(); removeEventListener("keydown", tus, true); coz();
    };
    const ciz = (t: number) => {
      bas ||= t;
      const o = sure ? Math.min(1, (t - bas) / sure) : 1, e = o < 0.5 ? 2 * o * o : 1 - (-2 * o + 2) ** 2 / 2;
      rota.style.strokeDashoffset = `${toplam * (1 - e)}`;
      if (toplam) { const q = rota.getPointAtLength(toplam * e); simge.setAttribute("cx", String(q.x)); simge.setAttribute("cy", String(q.y)); }
      if (o < 1) kare = requestAnimationFrame(ciz);
    };
    const tus = (e: KeyboardEvent) => { if (e.code === "Escape" || e.code === "Space" || e.code === "Enter") { e.preventDefault(); e.stopPropagation(); bitir(); } };
    addEventListener("keydown", tus, true);
    gec.addEventListener("click", bitir);
    kare = requestAnimationFrame(ciz);
    const bekle = setTimeout(bitir, sure + 900);
    gec.focus();
  });
}
