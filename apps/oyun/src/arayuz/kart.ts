/* Ortadaki kart: ödül, bölüm sonu, uyarı. Seçilen düğmenin kimliğini döndürür. */
import { el, odakTuzagi } from "./el";

export interface KartSecenegi {
  etiket?: { yazi: string; renk?: "yesil" | "sari" | "kirmizi" | "mor" };
  baslik: string;
  metin: string;
  /** kazanılanlar: kısa adlar */
  kazanilanlar?: string[];
  siradaki?: string;
  isik?: boolean;
  dugmeler: { id: string; yazi: string; ana?: boolean }[];
}

export function kartGoster(kap: HTMLElement, s: KartSecenegi): Promise<string> {
  return new Promise((coz) => {
    const k = el("div", "odul" + (s.etiket ? " son" : ""), { role: "dialog", "aria-modal": "true", "aria-label": s.baslik },
      s.isik ? el("div", "odul-isik", { "aria-hidden": "true" }) : null,
      s.etiket ? el("span", "son-etiket son-etiket--" + (s.etiket.renk ?? "yesil"), {}, s.etiket.yazi) : null,
      el("h2", "", {}, s.baslik),
      el("p", "", {}, s.metin),
      s.kazanilanlar?.length ? el("ul", "kazanilanlar", { "aria-label": "Kazandıkların" }, ...s.kazanilanlar.map((x) => el("li", "", {}, x))) : null,
      s.siradaki ? el("div", "siradaki", {}, el("b", "", {}, "Sıradaki görev"), el("span", "", {}, s.siradaki)) : null);
    const satir = el("div", "odul-dugmeler");
    let birak = () => {};
    for (const d of s.dugmeler) {
      const b = el("button", d.ana ? "ana-dugme" : "ikinci-dugme", { type: "button", "data-id": d.id }, d.yazi);
      b.addEventListener("click", () => { birak(); k.remove(); coz(d.id); });
      satir.append(b);
    }
    k.append(satir);
    kap.append(k);
    birak = odakTuzagi(k);
    (satir.querySelector<HTMLElement>(".ana-dugme") ?? (satir.firstElementChild as HTMLElement | null))?.focus();
  });
}

/** yükleniyor yazısı; kaldırma işlevi döndürür */
export function yukleniyor(kap: HTMLElement, yazi: string): () => void {
  const y = el("div", "yukleniyor", { role: "status" }, yazi);
  kap.append(y);
  return () => y.remove();
}
