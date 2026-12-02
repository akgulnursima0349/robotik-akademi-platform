/* Laboratuvarlara tek giriş: oyun hangi masayı açacağını söyler, sonucu bekler.
   Laboratuvarlar ana pakete gömülür; ayrı parça olarak indirilmeleri gerekmez (çevrimdışı ve gömülü sürüm için). */
import "./lab.css";
import type { LabAdi } from "../gorev/tipler";
import type { Kural } from "./cizgi";
import { cizgiLab } from "./cizgiLab";
import { devreLab } from "./devreLab";

export interface LabSonucu { basarili: boolean; veri?: unknown }

/** Laboratuvarı kabın içinde açar; tamamlanınca ya da kapatılınca kap boşaltılır. */
export function labAc(ad: LabAdi, kap: HTMLElement, onceki?: unknown): Promise<LabSonucu> {
  return new Promise((coz) => {
    const kapat = (s: LabSonucu) => { kap.replaceChildren(); coz(s); };
    if (ad === "cizgi") cizgiLab(kap, (program) => kapat({ basarili: true, veri: program }), () => kapat({ basarili: false }), onceki as Kural[] | undefined);
    else devreLab(kap, () => kapat({ basarili: true }), () => kapat({ basarili: false }), ad);
  });
}
