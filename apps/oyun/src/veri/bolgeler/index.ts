/* Veriden kurulan bölgeler. Yeni bölge: araclar/arazi ile veri hazırla, yerleşim dosyasını yaz, buraya ekle. */
import type { Yerlesim } from "../../dunya/yerlesim";
import { KANGAL } from "./kangal";
import { EGRI_KOPRU } from "./egri-kopru";
import { HAFIK } from "./hafik";
import { KIZILIRMAK } from "./kizilirmak";

export const VERI_BOLGELERI: Record<string, { yerlesim: Yerlesim; yukleniyor: string }> = {
  kangal: { yerlesim: KANGAL, yukleniyor: "Kangal'a gidiliyor…" },
  "egri-kopru": { yerlesim: EGRI_KOPRU, yukleniyor: "Eğri Köprü'ye gidiliyor…" },
  kizilirmak: { yerlesim: KIZILIRMAK, yukleniyor: "Kızılırmak kıyısı yükleniyor…" },
  hafik: { yerlesim: HAFIK, yukleniyor: "Hafik Gölü'ne gidiliyor…" }
};
/** oyunun başladığı ve açılış menüsünün arkasında görünen bölge */
export const BASLANGIC_BOLGESI = "kangal";
