/* Bölgeler arası yolculuklar: il haritasındaki rota ([boylam, enlem]) ve ardından anlatıcının satırı. */
import type { HaritaNoktasi } from "../arayuz/yolculuk";

const KANGAL: HaritaNoktasi = { ad: "Kangal", konum: [37.4758, 39.4075] };
const SIVAS: HaritaNoktasi = { ad: "Sivas · Eğri Köprü", konum: [37.0411, 39.7263] };
const HAFIK: HaritaNoktasi = { ad: "Hafik Gölü", konum: [37.3785, 39.8705] };
const BATI_KIYI: HaritaNoktasi = { ad: "Kızılırmak'ın batı kıyısı", konum: [36.8873, 39.728] };

/** once: yola çıkış sahnesi (eski bölgede), sonra: varış sahnesi (yeni bölgede) */
export const YOLCULUKLAR: Record<string, { yazi: string; rota: HaritaNoktasi[]; once: string; sonra: string }> = {
  sivas: { yazi: "Kangal → Sivas", rota: [KANGAL, SIVAS], once: "minibus-binis", sonra: "minibus-inis" },
  hafik: { yazi: "Kızılırmak kıyısı → Hafik Gölü", rota: [BATI_KIYI, SIVAS, HAFIK], once: "sabah-cikis", sonra: "hafik-varis" },
  orman: { yazi: "Sivas → Kızılırmak'ın batı kıyısı", rota: [SIVAS, BATI_KIYI], once: "bati-yuruyus", sonra: "kulube-isigi" }
};
