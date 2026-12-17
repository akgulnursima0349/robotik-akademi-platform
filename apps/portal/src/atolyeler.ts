/* Atölyeler ve seviyeler: hangi seviyede hangi atölye açık, hangisi yakında; kart bugünkü hangi kursa gider.
   Saf veri ve fonksiyonlar (DOM yok): birim testleri apps/portal/test/atolyeler.test.ts. */
import type { KursKimligi } from "@sra/bulut";

export type Seviye = "okul-oncesi" | "ilkokul" | "ortaokul" | "lise";
export const SEVIYE_ADLARI: [Seviye, string][] = [["okul-oncesi", "Okul öncesi"], ["ilkokul", "İlkokul"], ["ortaokul", "Ortaokul"], ["lise", "Lise"]];
export const VARSAYILAN_SEVIYE: Seviye = "ilkokul";
export type AtolyeKimligi = "bilgisayar" | "fare" | "blok" | "python" | "cpp" | "arduino" | "robotik";

/** Kartın gittiği yer: bugünkü kurslardan biri ya da Lab. null → yakında. */
export type Hedef = { kurs: KursKimligi | "lab"; yol: string } | null;
export interface Atolye { kimlik: AtolyeKimligi; ad: string; aciklama: string; hedef: Hedef }

/* kartlar atölye sayfalarına gider; dersler ve kurslar oradan açılır */
const BLOK: Hedef = { kurs: "ilkokul", yol: "#atolye/kodla-oyna" };
const JUNIOR: Hedef = { kurs: "junior", yol: "#atolye/python" };
const PYTHON: Hedef = { kurs: "ortaokul", yol: "#atolye/python" };
/** Robotik atölyesinin kendi sayfası (modüller, dersler, ilerleme); görevler Lab'da açılır */
const LAB: Hedef = { kurs: "lab", yol: "#atolye/robotik" };
/** Arduino atölyesi: dersler oyunun laboratuvar masasında açılır */
const ARDUINO: Hedef = { kurs: "lab", yol: "#atolye/arduino" };
/** C++ atölyesi (ortaokul): dersler oyunun C++ sayfasında, tarayıcıda çalışan derleyiciyle açılır */
const CPP: Hedef = { kurs: "lab", yol: "#atolye/cpp" };
/** Bilgisayarla Tanışma: fare, klavye, dosyalar ve internette güvenlik oyunları (oyunun etkinlik sayfasında) */
const BILGISAYAR: Hedef = { kurs: "lab", yol: "#atolye/bilgisayar" };
/** Fareyi Öğreniyorum (okul öncesi): 15 bölümlük fare oyunu; derlemede dist/fare/ altına kopyalanır */
const FARE: Hedef = { kurs: "lab", yol: "fare/" };
/** İlk Robotum (okul öncesi): robotun parçaları, yönleri ve sensörleri */
const ILK_ROBOT: Hedef = { kurs: "lab", yol: "#atolye/ilk-robot" };

const a = (kimlik: AtolyeKimligi, ad: string, aciklama: string, hedef: Hedef): Atolye => ({ kimlik, ad, aciklama, hedef });

/** Seviye → atölyeler (açıklar önce, yakında olanlar sonra) */
export const SEVIYE_ATOLYELERI: Record<Seviye, Atolye[]> = {
  "okul-oncesi": [
    a("blok", "Kodla Oyna", "Bloklarla robotu yürüt; her yönerge sesli okunur.", BLOK),
    a("fare", "Fareyi Öğreniyorum", "Robi ile 15 bölüm: tıkla, sürükle, topla.", FARE),
    a("robotik", "İlk Robotum", "Robotun parçalarını tanı, ona yol göster.", ILK_ROBOT)
  ],
  ilkokul: [
    a("blok", "Kodla Oyna", "Sürükle-bırak bloklarla bulmaca çöz.", BLOK),
    a("python", "Python", "Adım adım Python ve yapay zekâ (4–6. sınıf).", JUNIOR),
    a("robotik", "Robotik", "Akademinin robotları 3D: SiroLine, Kenshin, RizBot.", LAB),
    a("bilgisayar", "Bilgisayarla Tanışma", "Klavye, dosya, internet güvenliği.", BILGISAYAR)
  ],
  ortaokul: [
    a("python", "Python", "Gerçek Python ve yapay zekâ laboratuvarları.", PYTHON),
    a("robotik", "Robotik", "Kenshin'i kodla, sumo liginde yarıştır.", LAB),
    a("arduino", "Arduino", "LED, sensör, motor: devre kur, kodla.", ARDUINO),
    a("cpp", "C++", "Yaz, çalıştır, görevle öğren: robotların dili.", CPP)
  ],
  lise: [
    a("python", "Python", "Gerçek Python ve makine öğrenmesi.", PYTHON),
    a("robotik", "Robotik", "Gerçek fizikle robot tasarla ve yarıştır.", LAB),
    a("arduino", "Arduino", "Sensörler, LCD, kumanda ve mBot.", ARDUINO),
    a("cpp", "C++", "Algoritmalar, bit işlemleri ve gömülü sistem mantığı.", CPP)
  ]
};

export const seviyeMi = (x: unknown): x is Seviye => typeof x === "string" && SEVIYE_ADLARI.some(([s]) => s === x);

/** Öğrencinin seviyesi, sınıfının kursundan. Junior 4–6. sınıfı kapsar; ilkokul listesinde yer aldığı için ilkokul. */
export function kursSeviyesi(kurs: KursKimligi): Seviye {
  return kurs === "ortaokul" ? "ortaokul" : "ilkokul";
}

const ANAHTAR = "sra-seviye";
/** Hatırlanan seviye; yoksa, bozuksa ya da depolama kapalıysa varsayılan */
export function seviyeOku(depo: Pick<Storage, "getItem"> | null): Seviye {
  try { const s = depo?.getItem(ANAHTAR); return seviyeMi(s) ? s : VARSAYILAN_SEVIYE; } catch { return VARSAYILAN_SEVIYE; }
}
export function seviyeYaz(depo: Pick<Storage, "setItem"> | null, s: Seviye): void {
  try { depo?.setItem(ANAHTAR, s); } catch { /* gizli pencere ya da kapalı depolama: yalnız bu ziyarette geçerli */ }
}
/** Sayfanın açılacağı seviye: öğrencide sınıfından, değilse hatırlanandan */
export function acilisSeviyesi(depo: Pick<Storage, "getItem"> | null, ogrenciKursu?: KursKimligi): Seviye {
  return ogrenciKursu ? kursSeviyesi(ogrenciKursu) : seviyeOku(depo);
}
