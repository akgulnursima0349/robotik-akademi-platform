/* Robi ile Yol Bul (okul öncesi): # köy, #koy/<bölge> (bölge yeni bitti), #b/<bölge> patika, #s/<bölge.bölüm> bölüm, #album[/<sayfa>], #belge */
import "@sra/tasarim/v2";
import "./stil.css";
import { IlerlemeEsitleyici, Ogrenci } from "@sra/bulut";
import { uygulama } from "./uygulama";
import { ilerleme } from "./ilerleme";
import { gorselListesi } from "./cizim";
import { bolumEkrani, bolumuKapat } from "./bolum";
import { albumEkrani, belgeEkrani, koyEkrani, patikaEkrani } from "./ekranlar";
import { ogretmenGirisi } from "./ogretmen";

const kok = document.getElementById("app")!;
kok.classList.add("sra2", "ob-kok");
kok.dataset.seviye = "okul-oncesi";

/* dikey telefonda yan çevir (yazısız) */
const cevir = document.createElement("div");
cevir.className = "ob-cevir";
cevir.setAttribute("aria-hidden", "true");
cevir.innerHTML = `<svg viewBox="0 0 120 120"><rect class="ob-cevir-tel" x="38" y="18" width="44" height="84" rx="8" fill="#fff" stroke="#5563C1" stroke-width="6"/><circle cx="60" cy="92" r="4" fill="#5563C1"/><path d="M96 46a40 40 0 0 1-8 44" fill="none" stroke="#F2A08F" stroke-width="6" stroke-linecap="round"/><path d="M82 88l7 5 2-9" fill="none" stroke="#F2A08F" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><p class="ob-cevir-yazi">Ekranı yan çevir</p>`;
document.body.append(cevir);

function yonlendir() {
  document.body.removeAttribute("data-hazir");
  if (!location.hash.startsWith("#s/")) bolumuKapat();
  const h = location.hash.replace(/^#\/?/, "");
  const [yol, arg] = h.split("/");
  if (yol === "s" && arg) bolumEkrani(kok, arg);
  else if (yol === "b" && arg) patikaEkrani(kok, Number(arg));
  else if (yol === "album") albumEkrani(kok, Number(arg) || 1);
  else if (yol === "belge") belgeEkrani(kok);
  else koyEkrani(kok, yol === "koy" ? Number(arg) : undefined);
  window.scrollTo({ top: 0 });
  document.body.dataset.hazir = "1";
}

addEventListener("hashchange", yonlendir);
ogretmenGirisi();
Promise.all([gorselListesi, uygulama.yenile().catch(() => undefined)]).finally(async () => {
  /* giriş yapmış öğrenci: ilerleme her cihazda aynı */
  if (uygulama.kullanici instanceof Ogrenci && uygulama.oturum) {
    const e = new IlerlemeEsitleyici(uygulama.oturum, "oyun-bahcesi", ilerleme);
    ilerleme.dinle(() => e.degisti());
    await e.baslat().catch(() => undefined);
  }
  yonlendir();
});
