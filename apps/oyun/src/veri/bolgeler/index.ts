/* Veriden kurulan bölgeler. Yeni bölge: araclar/arazi ile veri hazırla, yerleşim dosyasını yaz, buraya ekle. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { KANGAL } from "./kangal";
import { EGRI_KOPRU } from "./egri-kopru";
import { HAFIK } from "./hafik";
import { KIZILIRMAK } from "./kizilirmak";
import { SIVAS_GAR } from "./sivas-gar";
import { DEGIRMEN_BOLGESI } from "./degirmen";
import { SIVAS_MERKEZ } from "./sivas-merkez";
import { MADEN } from "./maden";
import { DIVRIGI_BOLGESI } from "./divrigi";
import { GOKPINAR } from "./gokpinar";
import { KAPLICA } from "./kaplica";
import { SARKISLA } from "./sarkisla";

export const VERI_BOLGELERI: Record<string, { yerlesim: Yerlesim; yukleniyor: string }> = {
  kangal: { yerlesim: KANGAL, yukleniyor: "Kangal'a gidiliyor…" },
  "egri-kopru": { yerlesim: EGRI_KOPRU, yukleniyor: "Eğri Köprü'ye gidiliyor…" },
  kizilirmak: { yerlesim: KIZILIRMAK, yukleniyor: "Kızılırmak kıyısı yükleniyor…" },
  hafik: { yerlesim: HAFIK, yukleniyor: "Hafik Gölü'ne gidiliyor…" },
  "sivas-gar": { yerlesim: SIVAS_GAR, yukleniyor: "Sivas Garı'na gidiliyor…" },
  degirmen: { yerlesim: DEGIRMEN_BOLGESI, yukleniyor: "Değirmene gidiliyor…" },
  "sivas-merkez": { yerlesim: SIVAS_MERKEZ, yukleniyor: "Sivas merkezine gidiliyor…" },
  maden: { yerlesim: MADEN, yukleniyor: "Demir madenine iniliyor…" },
  divrigi: { yerlesim: DIVRIGI_BOLGESI, yukleniyor: "Divriği'ye gidiliyor…" },
  gokpinar: { yerlesim: GOKPINAR, yukleniyor: "Gökpınar Gölü'ne gidiliyor…" },
  kaplica: { yerlesim: KAPLICA, yukleniyor: "Balıklı Kaplıca'ya gidiliyor…" },
  sarkisla: { yerlesim: SARKISLA, yukleniyor: "Sivrialan'a gidiliyor…" }
};
/** oyunun başladığı ve açılış menüsünün arkasında görünen bölge */
export const BASLANGIC_BOLGESI = "kangal";
