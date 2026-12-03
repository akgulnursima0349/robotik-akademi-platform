/* Küçük sınav kartı: soru, seçenekler, açıklama. Yanlış seçenek kapanır, açıklama gösterilir, oyuncu tekrar dener. */
import { el, odakTuzagi } from "./el";
import { Sinav, type SinavSonucu, type SinavTanimi } from "../gorev/sinav";

export function sinavGoster(kap: HTMLElement, tanim: SinavTanimi): Promise<SinavSonucu> {
  return new Promise((coz) => {
    const s = new Sinav(tanim);
    const sayac = el("span", "sinav-sayac"), soru = el("h2", "sinav-soru"), kod = el("pre", "sinav-kod");
    const secenekler = el("div", "sinav-secenekler", { role: "group" }), aciklama = el("p", "sinav-aciklama", { role: "status", "aria-live": "polite" });
    const devam = el("button", "ana-dugme sinav-devam", { type: "button" }, "Devam");
    const kutu = el("div", "sinav", { role: "dialog", "aria-modal": "true", "aria-label": tanim.baslik },
      el("div", "sinav-ust", {}, el("span", "sinav-etiket", {}, tanim.baslik), sayac), soru, kod, secenekler, aciklama, devam);
    kap.append(kutu);
    const birak = odakTuzagi(kutu);
    const goster = () => {
      const q = s.soru!;
      sayac.textContent = tanim.sorular.length > 1 ? `${s.siraNo + 1} / ${tanim.sorular.length}` : "";
      soru.textContent = q.metin;
      kod.textContent = q.kod ?? ""; kod.hidden = !q.kod;
      aciklama.textContent = ""; aciklama.className = "sinav-aciklama";
      devam.hidden = true;
      secenekler.replaceChildren(...q.secenekler.map((m, i) => {
        const b = el("button", "sinav-secenek", { type: "button" }, m);
        b.addEventListener("click", () => {
          if (s.cozuldu || s.kapali.has(i)) return;
          const y = s.yanitla(i);
          b.classList.add(y.dogru ? "dogru" : "yanlis"); b.disabled = !y.dogru;
          aciklama.textContent = (y.dogru ? "Doğru! " : "Olmadı, bir daha dene. ") + y.aciklama;
          aciklama.classList.add(y.dogru ? "dogru" : "yanlis");
          if (y.dogru) { for (const x of secenekler.children) (x as HTMLButtonElement).disabled = true; devam.hidden = false; devam.textContent = s.siraNo === tanim.sorular.length - 1 ? "Bitir" : "Sonraki soru"; devam.focus(); }
        });
        return b;
      }));
      (secenekler.firstElementChild as HTMLElement | null)?.focus();
    };
    devam.addEventListener("click", () => {
      s.ilerle();
      if (s.bitti) { birak(); kutu.remove(); coz(s.sonuc()); } else goster();
    });
    goster();
  });
}
