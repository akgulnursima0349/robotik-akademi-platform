import { BOLGE_1 } from "./bolge-1";
import { BOLGE_2 } from "./bolge-2";
import { BOLGE_3 } from "./bolge-3";
import { BOLGE_4 } from "./bolge-4";
import { BOLGE_5 } from "./bolge-5";
import { BOLGE_6 } from "./bolge-6";
import type { OoBolge, OoBolgeGirdisi, OoBolum } from "./tipler";

export * from "./tipler";

export const OYUN_BAHCESI_KAYIT_ANAHTARI = "sra-oyun-bahcesi-v1";

const hazirla = (b: OoBolgeGirdisi): OoBolge => ({
  ...b,
  ses: { hikaye: `b${b.no}-hikaye`, sevinc: `b${b.no}-sevinc` },
  bolumler: b.bolumler.map((s) => ({
    ...s,
    bolge: b.no,
    kimlik: `${b.no}.${s.no}`,
    ses: { yonerge: `b${b.no}-${s.no}-yonerge`, yardim: `b${b.no}-${s.no}-yardim` },
  })) as OoBolum[],
});

/** Modül 2 · Robi ile Yol Bul: 6 bölge × 13 bölüm (Bölge 6'nın 13. bölümü final). */
export const OO_BOLGELER: readonly OoBolge[] = [BOLGE_1, BOLGE_2, BOLGE_3, BOLGE_4, BOLGE_5, BOLGE_6].map(hazirla);

export const ooBolum = (kimlik: string): OoBolum | undefined => {
  const [b, s] = kimlik.split(".").map(Number);
  return OO_BOLGELER[b - 1]?.bolumler[s - 1];
};

/** Bir bölgenin sıradaki bölümü; bölge bitince undefined. */
export const ooSonraki = (kimlik: string): OoBolum | undefined => {
  const [b, s] = kimlik.split(".").map(Number);
  return OO_BOLGELER[b - 1]?.bolumler[s];
};

export { FARE_KARTLARI, type FareKarti } from "./fare-kartlari";
export { EKRANSIZ_DERSLER, type EkransizDers, type BasilacakKimlik } from "./ekransiz";
