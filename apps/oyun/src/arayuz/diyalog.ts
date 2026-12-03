/* Konuşma kutusu: ekranın altında, konuşanın adı ve yazısı. Tıklama, boşluk ya da Enter ile ilerler. */
import { el, odakTuzagi, seslendir } from "./el";
import type { Kisi, Konusma } from "../gorev/tipler";

export function diyalogGoster(kap: HTMLElement, satirlar: Konusma[], kisiler: Record<string, Kisi>, secenek: { sesli?: boolean; kahramanResmi?: string; satir?: (s: Konusma) => void; iptal?: AbortSignal } = {}): Promise<void> {
  return new Promise((coz) => {
    if (!satirlar.length || secenek.iptal?.aborted) { coz(); return; }
    let i = 0;
    const ad = el("div", "diyalog-ad");
    const metin = el("p", "diyalog-metin");
    const resim = el("div", "diyalog-resim", { "aria-hidden": "true" });
    const sayac = el("span", "diyalog-sayac");
    const ileri = el("button", "diyalog-ileri", { type: "button" });
    const kutu = el("div", "diyalog", { role: "dialog", "aria-modal": "true", "aria-label": "Konuşma" },
      resim, el("div", "diyalog-govde", {}, ad, metin, el("div", "diyalog-alt", {}, sayac, ileri)));
    const goster = () => {
      const s = satirlar[i], k = kisiler[s.kisi] ?? kisiler.anlatici;
      kutu.dataset.kisi = k.id;
      kutu.style.setProperty("--kisi", k.renk);
      ad.textContent = k.ad; ad.hidden = !k.ad;
      resim.className = "diyalog-resim diyalog-resim--" + k.id;
      if (k.id === "kahraman" && secenek.kahramanResmi) resim.classList.add("diyalog-resim--" + secenek.kahramanResmi);
      metin.textContent = s.metin;
      sayac.textContent = satirlar.length > 1 ? `${i + 1} / ${satirlar.length}` : "";
      ileri.textContent = i === satirlar.length - 1 ? "Tamam" : "İleri";
      if (secenek.sesli) seslendir(s.metin);
      secenek.satir?.(s);
    };
    let kapandi = false;
    const kapat = () => { if (kapandi) return; kapandi = true; birak(); kutu.remove(); removeEventListener("keydown", tus, true); coz(); };
    secenek.iptal?.addEventListener("abort", kapat, { once: true });
    const sonraki = () => { if (++i >= satirlar.length) kapat(); else goster(); };
    const tus = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") { e.preventDefault(); e.stopPropagation(); sonraki(); }
    };
    kutu.addEventListener("click", sonraki);
    addEventListener("keydown", tus, true);
    kap.append(kutu);
    const birak = odakTuzagi(kutu);
    goster(); ileri.focus();
  });
}
