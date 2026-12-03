/* Laboratuvarlara tek giriş: oyun hangi masayı açacağını söyler, sonucu bekler.
   Laboratuvar (blok editörü, yorumlayıcı, devre benzetimi) ilk masa açılırken indirilir; oyunun ilk açılışını ağırlaştırmaz. */
import type { LabAdi } from "../gorev/tipler";
import type { LabKaydi } from "./kabuk/lab";
import { LABLAR } from "../veri/lablar";

export type { LabKaydi };
export interface LabSonucu { basarili: boolean; kayit: LabKaydi }

/** Laboratuvarı kabın içinde açar; tamamlanınca ya da masadan kalkınca kap boşaltılır. */
export async function labAc(ad: LabAdi, kap: HTMLElement, onceki?: LabKaydi): Promise<LabSonucu> {
  const [{ labKabugu }] = await Promise.all([import("./kabuk/lab"), import("./lab.css")]);
  return new Promise((coz) => {
    labKabugu(kap, LABLAR[ad], onceki, (c) => { kap.replaceChildren(); coz(c); });
  });
}
