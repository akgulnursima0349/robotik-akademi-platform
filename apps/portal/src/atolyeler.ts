/* Atölyeler ve seviyeler: hangi seviyede hangi atölye açık, hangisi yakında; kart bugünkü hangi kursa gider.
   Saf veri ve fonksiyonlar (DOM yok): birim testleri apps/portal/test/atolyeler.test.ts. */
import type { KursKimligi } from "@sra/bulut";

export type Seviye = "okul-oncesi" | "ilkokul" | "ortaokul" | "lise";
export const SEVIYE_ADLARI: [Seviye, string][] = [["okul-oncesi", "Okul öncesi"], ["ilkokul", "İlkokul"], ["ortaokul", "Ortaokul"], ["lise", "Lise"]];
export const VARSAYILAN_SEVIYE: Seviye = "ilkokul";
export type AtolyeKimligi = "bilgisayar" | "fare" | "blok" | "python" | "cpp" | "arduino" | "robotik" | "duzey1";

/** Kartın gittiği yer: bugünkü kurslardan biri ya da Lab. null → yakında. */
export type Hedef = { kurs: KursKimligi | "lab"; yol: string } | null;
/** meta: kartın altındaki kısa bilgi (ders ve görev sayısı); sayılar testte müfredatla karşılaştırılır */
export interface Atolye { kimlik: AtolyeKimligi; ad: string; aciklama: string; hedef: Hedef; meta?: string; gorsel?: string }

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
/** Klavye Kaptanı (ilkokul 1-2. sınıf): 6 ada, 30 bölümlük fare ve klavye oyunu; derlemede dist/klavye/ altına kopyalanır */
const KLAVYE: Hedef = { kurs: "lab", yol: "klavye/" };
/** Robi ile Yol Bul (okul öncesi): yazısız, sesli 6 bölgelik oklarla kodlama oyunu; derlemede dist/oyun-bahcesi/ */
const YOL_BUL: Hedef = { kurs: "lab", yol: "oyun-bahcesi/" };
/** Düzey I (5-6. sınıf): robotlar, algoritmalar ve blok kodlama dersleri; oyunun Düzey I sayfasında açılır */
const DUZEY1: Hedef = { kurs: "lab", yol: "oyun/duzey1.html" };
/** İlk Robotum (okul öncesi): robotun parçaları, yönleri ve sensörleri */
const ILK_ROBOT: Hedef = { kurs: "lab", yol: "#atolye/ilk-robot" };

/** Atölye kartlarının çizimleri (public/gorseller altında, saydam arka planlı) */
const ATOLYE_GORSELI: Partial<Record<AtolyeKimligi, string>> = {
  python: "gorseller/atolye-python.webp",
  blok: "gorseller/atolye-blok.webp",
  robotik: "gorseller/atolye-robotik.webp",
  cpp: "gorseller/atolye-cpp.webp",
  bilgisayar: "gorseller/atolye-bilgisayar.webp",
  arduino: "gorseller/atolye-arduino.webp",
  fare: "gorseller/atolye-fare.webp"
};

const a = (kimlik: AtolyeKimligi, ad: string, aciklama: string, hedef: Hedef, meta?: string, gorsel?: string): Atolye => ({ kimlik, ad, aciklama, hedef, meta, gorsel: gorsel ?? ATOLYE_GORSELI[kimlik] });

/** Seviye → atölyeler (açıklar önce, yakında olanlar sonra) */
export const SEVIYE_ATOLYELERI: Record<Seviye, Atolye[]> = {
  "okul-oncesi": [
    a("blok", "Robi ile Yol Bul", "Oklarla Robi'yi köydeki dostlarına götür; her şey sesli.", YOL_BUL, "78 bölüm · 6 bölge"),
    a("fare", "Fareyi Öğreniyorum", "Robi ile tıkla, sürükle, topla.", FARE, "15 bölüm"),
    a("robotik", "İlk Robotum", "Robotun parçalarını tanı, ona yol göster.", ILK_ROBOT, "4 oyun", "gorseller/atolye-ilk-robot.webp")
  ],
  ilkokul: [
    a("fare", "Klavye Kaptanı", "Fareyi ve klavyeyi öğren: 6 adada tuşları geri topla.", KLAVYE, "30 bölüm · 1-2. sınıf"),
    a("blok", "Kodla Oyna", "Eğer, döngü ve hata ayıklama: bloklarla bulmaca çöz.", BLOK, "17 bölüm · 4 dünya"),
    a("python", "Python", "Adım adım Python ve yapay zekâ (4–6. sınıf).", JUNIOR, "Tarayıcıda gerçek Python"),
    a("robotik", "Robotik", "Akademinin robotları 3D: SiroLine, Kenshin, RizBot.", LAB, "8 ders · 6 görev"),
    a("bilgisayar", "Bilgisayarla Tanışma", "Bilgisayarın içi, klavye, dosyalar, araştırma ve güvenlik.", BILGISAYAR, "17 oyun · 5 konu")
  ],
  ortaokul: [
    a("duzey1", "Robotik Düzey I", "5-6. sınıf: robotu tanı, algoritma kur, bloklarla kodla.", DUZEY1, "32 ders · 4 ünite"),
    a("python", "Python", "Gerçek Python ve yapay zekâ laboratuvarları.", PYTHON, "Tarayıcıda gerçek Python"),
    a("robotik", "Robotik", "Kenshin'i kodla, sumo liginde yarıştır.", LAB, "18 ders · 15 görev"),
    a("arduino", "Arduino", "LED, sensör, motor: devre kur, kodla.", ARDUINO, "17 görev"),
    a("cpp", "C++", "Yaz, çalıştır, görevle öğren: robotların dili.", CPP, "10 görev")
  ],
  lise: [
    a("python", "Python", "Gerçek Python ve makine öğrenmesi.", PYTHON, "Tarayıcıda gerçek Python"),
    a("robotik", "Robotik", "Gerçek fizikle robot tasarla ve yarıştır.", LAB, "24 ders · 9 görev"),
    a("arduino", "Arduino", "Sensörler, LCD, kumanda ve mBot.", ARDUINO, "17 görev"),
    a("cpp", "C++", "Algoritmalar, bit işlemleri ve gömülü sistem mantığı.", CPP, "16 görev")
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
