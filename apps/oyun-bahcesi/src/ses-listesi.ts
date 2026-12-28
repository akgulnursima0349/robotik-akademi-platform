/* Robi'nin okul öncesinde söylediği bütün cümleler: ses kimliği ve metni. Seslendirme betiği (araclar/ses/uret.mjs)
   bu listeyi okur ve her kimlik için ses/<kimlik>.mp3 üretir; oyun aynı kimliklerle soyle() çağırır. */
import { OO_BOLGELER } from "@sra/mufredat/okul-oncesi";

export const YUMUSAK = ["Hmm, bir daha bakalım.", "Neredeyse oldu!", "Birlikte deneyelim.", "Az kaldı, tekrar dene."];
export const BASARI = ["Yaşasın!", "Başardın!", "Harika bir yol buldun!"];
export const SABIT_SESLER = {
  "oo-once-burasi": "Önce burayı bitirelim!",
  "oo-belge": "Tebrikler! Bütün dostlarına yardım ettin.",
  "oo-erken-dur": "Bu adım doğruydu, izlemeye devam!"
} as const;

export interface SesSatiri { kimlik: string; metin: string }

export function sesListesi(): SesSatiri[] {
  const l: SesSatiri[] = [];
  YUMUSAK.forEach((m, i) => l.push({ kimlik: `oo-yumusak-${i + 1}`, metin: m }));
  BASARI.forEach((m, i) => l.push({ kimlik: `oo-basari-${i + 1}`, metin: m }));
  for (const [kimlik, metin] of Object.entries(SABIT_SESLER)) l.push({ kimlik, metin });
  for (const b of OO_BOLGELER) {
    l.push({ kimlik: b.ses.hikaye, metin: b.hikaye.join(" ") }, { kimlik: b.ses.sevinc, metin: b.sevinc });
    for (const s of b.bolumler) {
      l.push({ kimlik: s.ses.yonerge, metin: s.yonerge }, { kimlik: s.ses.yardim, metin: s.yardim });
      if (s.tur === "sirala") s.kartlar.forEach((k, i) => l.push({ kimlik: `b${b.no}-${s.no}-kart-${i}`, metin: k.cumle }));
      if (s.tur === "final") s.gorevler.forEach((g, i) => l.push({ kimlik: `b${b.no}-${s.no}-gorev-${i + 1}`, metin: `${g.dost}: ${g.gorev}` }));
    }
  }
  return l;
}
