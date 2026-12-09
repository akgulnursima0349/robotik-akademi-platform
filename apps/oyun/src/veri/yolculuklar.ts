/* Bölgeler arası yolculuklar: il haritasındaki rota ([boylam, enlem]) ve ardından anlatıcının satırı. */
import type { HaritaNoktasi } from "../arayuz/yolculuk";

const KANGAL: HaritaNoktasi = { ad: "Kangal", konum: [37.4758, 39.4075] };
const SIVAS: HaritaNoktasi = { ad: "Sivas · Eğri Köprü", konum: [37.0411, 39.7263] };
const HAFIK: HaritaNoktasi = { ad: "Hafik Gölü", konum: [37.3785, 39.8705] };
const BATI_KIYI: HaritaNoktasi = { ad: "Kızılırmak'ın batı kıyısı", konum: [36.8873, 39.728] };
const GAR: HaritaNoktasi = { ad: "Sivas Garı", konum: [37.0058, 39.7397] };
const DEGIRMEN: HaritaNoktasi = { ad: "Mısmılırmak değirmeni", konum: [37.031, 39.7345] };
const MERKEZ: HaritaNoktasi = { ad: "Sivas merkez", konum: [37.0152, 39.7469] };
const CETINKAYA: HaritaNoktasi = { ad: "Çetinkaya (Kangal)", konum: [37.6078, 39.2493] };
const DIVRIGI: HaritaNoktasi = { ad: "Divriği", konum: [38.1178, 39.3717] };
const YAYLA: HaritaNoktasi = { ad: "Karlı yayla", konum: [38.06, 39.45] };
const MADEN: HaritaNoktasi = { ad: "Divriği demir madeni", konum: [38.0805, 39.4228] };
const GURUN: HaritaNoktasi = { ad: "Gürün", konum: [37.2742, 38.7239] };
const GOKPINAR: HaritaNoktasi = { ad: "Gökpınar Gölü", konum: [37.3044, 38.656] };
const KAPLICA: HaritaNoktasi = { ad: "Balıklı Kaplıca", konum: [37.4685, 39.3139] };
const SARKISLA: HaritaNoktasi = { ad: "Şarkışla", konum: [36.4089, 39.3519] };
const SIVRIALAN: HaritaNoktasi = { ad: "Sivrialan", konum: [36.1664, 39.4595] };

/** once: yola çıkış sahnesi (eski bölgede), sonra: varış sahnesi (yeni bölgede) */
export const YOLCULUKLAR: Record<string, { yazi: string; rota: HaritaNoktasi[]; once: string; sonra: string }> = {
  sivas: { yazi: "Kangal → Sivas", rota: [KANGAL, SIVAS], once: "minibus-binis", sonra: "minibus-inis" },
  hafik: { yazi: "Kızılırmak kıyısı → Hafik Gölü", rota: [BATI_KIYI, SIVAS, HAFIK], once: "sabah-cikis", sonra: "hafik-varis" },
  orman: { yazi: "Sivas → Kızılırmak'ın batı kıyısı", rota: [SIVAS, BATI_KIYI], once: "bati-yuruyus", sonra: "kulube-isigi" },
  "sivas-gar": { yazi: "Hafik Gölü → Sivas Garı", rota: [HAFIK, GAR], once: "hafik-dolmus", sonra: "gar-varis" },
  degirmen: { yazi: "Sivas Garı → Mısmılırmak değirmeni", rota: [GAR, DEGIRMEN], once: "", sonra: "degirmen-varis" },
  merkez: { yazi: "Değirmen → Sivas merkez", rota: [DEGIRMEN, MERKEZ], once: "", sonra: "medrese-varis" },
  divrigi: { yazi: "Sivas Garı → Divriği", rota: [MERKEZ, GAR, CETINKAYA, DIVRIGI], once: "divrigi-binis", sonra: "yayla-varis" },
  maden: { yazi: "Karlı yayla → Divriği demir madeni", rota: [YAYLA, MADEN], once: "", sonra: "maden-varis" },
  "divrigi-ilce": { yazi: "Demir madeni → Divriği", rota: [MADEN, DIVRIGI], once: "", sonra: "divrigi-varis" },
  turnuva: { yazi: "Divriği → Sivas", rota: [DIVRIGI, CETINKAYA, MERKEZ], once: "", sonra: "turnuva-varis" },
  gokpinar: { yazi: "Sivas → Gürün, Gökpınar Gölü", rota: [MERKEZ, KANGAL, GURUN, GOKPINAR], once: "", sonra: "gokpinar-varis" },
  kaplica: { yazi: "Sivas → Kangal, Balıklı Kaplıca", rota: [MERKEZ, KANGAL, KAPLICA], once: "", sonra: "kaplica-varis" },
  sarkisla: { yazi: "Sivas → Şarkışla, Sivrialan", rota: [MERKEZ, SARKISLA, SIVRIALAN], once: "", sonra: "sarkisla-varis" },
  "gokpinar-don": { yazi: "Gökpınar Gölü → Sivas", rota: [GOKPINAR, GURUN, KANGAL, MERKEZ], once: "", sonra: "" },
  "kaplica-don": { yazi: "Balıklı Kaplıca → Sivas", rota: [KAPLICA, KANGAL, MERKEZ], once: "", sonra: "" },
  "sarkisla-don": { yazi: "Sivrialan → Sivas", rota: [SIVRIALAN, SARKISLA, MERKEZ], once: "", sonra: "" },
  "divrigi-sivas": { yazi: "Divriği → Sivas", rota: [DIVRIGI, CETINKAYA, MERKEZ], once: "", sonra: "" },
  "divrigi-don": { yazi: "Sivas → Divriği", rota: [MERKEZ, CETINKAYA, DIVRIGI], once: "", sonra: "" }
};
