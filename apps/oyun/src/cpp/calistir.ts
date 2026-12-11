/* C++ Atölyesi: öğrencinin programını konsol kipinde derler ve çalıştırır (int main, cout, cin).
   Program sayfayı dondurmasın diye adım sınırı var; sınır dolarsa sonsuz döngü uyarısı verilir. */
import { derle, Yorumlayici, type Kart } from "../lab/arduino/yorumlayici";
import { CalismaHatasi, DerlemeHatasi } from "../lab/arduino/hata";

export interface CppSonucu {
  /** cout'a yazılanlar */
  cikti: string;
  /** derleme ya da çalışma hatası; sure: adım sınırı doldu (büyük olasılıkla sonsuz döngü) */
  hata: { tur: "derleme" | "calisma" | "sure"; mesaj: string; satir: number } | null;
  /** derleyicinin öğretici uyarıları (programı durdurmaz) */
  uyarilar: { mesaj: string; satir: number }[];
}

/** cout'a çok yazan program sayfayı şişirmesin */
const EN_COK_CIKTI = 20000;

export function cppCalistir(kod: string, girdi = "", enCokAdim = 3_000_000): CppSonucu {
  let derleme;
  try { derleme = derle(kod, "konsol"); }
  catch (h) {
    if (h instanceof DerlemeHatasi) return { cikti: "", hata: { tur: "derleme", mesaj: h.message, satir: h.satir }, uyarilar: [] };
    throw h;
  }
  let cikti = "", kesildi = false;
  const uyarilar = [...derleme.uyarilar];
  const yok = () => { throw new CalismaHatasi("Bu komut Arduino kartına özgü; C++ Atölyesi'nde kullanılamaz.", 0); };
  const kart: Kart = {
    girdi,
    pinMode: yok, digitalWrite: yok, digitalRead: yok, analogWrite: yok, analogRead: yok, tone: yok, noTone: yok, seriBaslat: () => {},
    seriYaz: (m) => { if (cikti.length < EN_COK_CIKTI) cikti += m; else kesildi = true; },
    nesne: yok,
    uyari: (mesaj, satir) => { uyarilar.push({ mesaj, satir }); }
  };
  const y = new Yorumlayici(derleme.program, kart);
  let adim = 0;
  while (y.durum === "calisiyor" && adim < enCokAdim) adim += y.calistir(Number.MAX_SAFE_INTEGER, Math.min(200_000, enCokAdim - adim)) || 1;
  if (kesildi) cikti += "\n… (çıktı çok uzun, gerisi gösterilmiyor)";
  if (y.durum === "hata" && y.hata) return { cikti, hata: { tur: "calisma", mesaj: y.hata.message, satir: y.hata.satir }, uyarilar };
  if (y.durum === "calisiyor") {
    y.durdur();
    return { cikti, hata: { tur: "sure", mesaj: "Program bitmedi: çok uzun sürdü. Bir döngü hiç durmuyor olabilir; döngünün koşulu bir gün yanlış olmalı.", satir: y.satir }, uyarilar };
  }
  return { cikti, hata: null, uyarilar };
}

export { ciktiDuzle } from "./karsilastir";
