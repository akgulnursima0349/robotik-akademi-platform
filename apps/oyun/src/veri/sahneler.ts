/* Ara sahneler. Noktalar kulübe modelinin adlı düğümleridir (araclar/modeller/uret.py: esik, kapi_ici, ocak_onu, dis_bakis, ic_bakis, kapi_kanadi, ocak_isik). */
import type { Sahne } from "../sahne/sahne";

const esik = { nesne: "kulube", dugum: "esik" } as const;
const ocak = { nesne: "kulube", dugum: "ocak_onu" } as const;
const ic = { nesne: "kulube", dugum: "ic_bakis" } as const;

export const SAHNELER: Record<string, Sahne> = {
  /* Kapıyı yaşlı bir bilim insanı açtı. Karabaş ateşin yanına kıvrıldı bile. */
  kulube: {
    id: "kulube",
    adimlar: [
      { t: "koy", kim: "hoca", hedef: { ...ocak }, bak: { ...esik } },
      { t: "yuru", kim: "oyuncu", hedef: { nesne: "kulube", dugum: "kapi_onu" }, hiz: 2.2, bak: { ...esik } },
      { t: "kamera", konum: { nesne: "kulube", dugum: "dis_bakis" }, bak: { ...esik, yukari: 1.3 }, sure: 1200 },
      { t: "birlikte", adimlar: [
        { t: "kapi", nesne: "kulube", dugum: "kapi_kanadi", aci: 1.75, sure: 1300 },
        { t: "isik", nesne: "kulube", dugum: "ocak_isik", guc: 6, sure: 1300 },
        { t: "yuru", kim: "hoca", hedef: { ...esik }, hiz: 1.6 }
      ] },
      { t: "diyalog", id: "kulube-kapi" },
      { t: "birlikte", adimlar: [
        { t: "yuru", kim: "karabas", hedef: { nesne: "kulube", dugum: "kapi_ici" }, hiz: 3.4 },
        { t: "kamera", konum: { ...ic }, bak: { ...ocak, yukari: 0.3 }, sure: 1800 }
      ] },
      { t: "yuru", kim: "karabas", hedef: { ...ocak }, hiz: 2.4 },
      { t: "anim", kim: "karabas", ad: "Yat" },
      { t: "bekle", sure: 900 },
      { t: "diyalog", id: "kulube-karabas" }
    ]
  }
};
