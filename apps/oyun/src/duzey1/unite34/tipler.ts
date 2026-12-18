/* Düzey I Ünite 3-4 (Arduino ve mBot) ders verisinin tipleri. */
import type { Devre } from "../../lab/devre/devre";
import type { Olcut } from "../../lab/kabuk/gozlem";
import type { EkOlcut } from "../../lab/kabuk/gozlemEk";
import type { OrtamDurumu } from "../../lab/kabuk/tanim";
import type { PistAdi } from "../../lab/cizgi";
import type { Prog } from "./dsl";

export type { OrtamDurumu, PistAdi };
/** sahnenin başarı ölçütü: laboratuvarın var olan ölçütleri ya da Ünite 3-4'ün ek ölçütleri */
export type HerOlcut = Olcut | EkOlcut;
/** öğrencinin benzetimde yaptıkları: [başlangıç, bitiş] ms aralığında (yalnız testlerde) */
export interface Olay { bas: number; bit: number; buton?: true; ortam?: string; mesafe?: number; seviye?: number; pot?: number }
export interface Senaryo { sure: number; olaylar?: Olay[] }

export type Rol = "gosteri" | "rehberli" | "serbest" | "hata" | "meydan" | "kit";

/* ---------- kart verileri (03-kart-sahneleri.md türleri) ---------- */
export type KartVeri =
  | { tur: "sec"; onGosteri?: string[]; sorular: { soru: string; resim?: string; secenekler: string[]; dogru: number; aciklama: string }[] }
  | { tur: "ayir"; onGosteri?: string[]; kutular: string[]; kartlar: { ad: string; simge: string; kutu: string; neden: string }[]; yerlesik?: { kart: string; kutu: string }[]; yanlisSayisi?: number }
  | { tur: "coklu-sec"; onGosteri?: string[]; secenekler: string[]; dogrular: number[]; siralaSonra?: boolean }
  | { tur: "doldur"; onGosteri?: string[]; basliklar?: [string, string, string]; satirlar: { ad: string; girdi: string | null; islem: string | null; cikti: string | null; secenekler: string[]; dogru: string }[] }
  | { tur: "akis"; kip: "yerlestir"; onGosteri?: string[]; dugumler: { kimlik: string; tur: "uc" | "is" | "karar"; yazi: string | null }[]; oklar: [string, string, ("evet" | "hayır")?][]; kartlar: string[]; dogru: Record<string, string> };

interface Temel { no: number; rol: Rol; ad: string; yonerge: string; ipucu?: string }
export interface KartSahnesi extends Temel { tur: "kart"; veri: KartVeri }

/** benzetim sahnesi: devreyi kur, programla ya da ikisi */
export interface DevreSahnesi extends Temel {
  tur: "devre";
  kip: "kur" | "program" | "ikisi";
  /** tepsideki parçalar (kur, ikisi) */
  tepsi?: [string, number][];
  /** sahne açılınca tahtada olan devre; program kipinde kilitlidir */
  hazirDevre?: Devre;
  /** araç kutusunda açık bloklar (program, ikisi) */
  bloklar?: string[];
  /** sahne açılınca program alanındaki program */
  baslangic?: Prog;
  /** kur kipinde başlangıç programı kilitli ve görünür (yalnız devre kurulur) */
  programKilitli?: boolean;
  /** öğrencinin dokunabileceği ayarlar: engel kaydırıcısı, su seviyesi, ortam düğmesi, buton */
  etkilesim?: string;
  ortamlar?: OrtamDurumu[];
  seriEkran?: boolean;
  /** başvuru çözümü */
  cozumDevre: Devre;
  cozum: Prog;
  basari: HerOlcut[];
  /** testlerde öğrencinin yerine yapılanlar */
  senaryo: Senaryo;
  /** geçmemesi gereken denemeler (yaygın yanlışlar) */
  yanlislar: { ad: string; devre?: Devre; prog?: Prog }[];
}

export interface MbotSahnesi extends Temel {
  tur: "mbot";
  pist: PistAdi;
  bloklar: string[];
  baslangic?: Prog;
  cozum: Prog;
  /** başarı: pistin sonu ("tamam") ya da duraklar pistinde 3. durakta durmak */
  basari: { sonuc: "tamam" } | { sonuc: "durdu"; ilerleme: [number, number] };
  yanlislar: { ad: string; prog: Prog }[];
}
export interface SumoSahnesi extends Temel {
  tur: "sumo";
  rakip: "bekleyen" | "arayan" | "kacan" | "saldiran";
  olcut: "kal" | "yen" | "mac";
  bloklar: string[];
  baslangic?: Prog;
  cozum: Prog;
  yanlislar: { ad: string; prog: Prog }[];
}
/** gerçek kitte aynı devre: öğretmen onayıyla açılır, yıldızsız */
export interface KitSahnesi extends Temel {
  tur: "kit";
  /** benzetimdeki karşılığı: bu dersin sahne numarası */
  benzetim: number;
  malzeme: [string, number][];
  adimlar: string[];
  guvenlik: string[];
  kanit: "fotograf" | "ogretmen";
}
/** öğretmenin yürüttüğü sınıf sahnesi (4.9, 4.10): ekranda kontrol listesi, öğretmen işaretler */
export interface SinifSahnesi extends Temel { tur: "sinif"; liste: string[] }

export type Sahne = KartSahnesi | DevreSahnesi | MbotSahnesi | SumoSahnesi | KitSahnesi | SinifSahnesi;

export interface Ders {
  kimlik: string; no: string; ad: string; unite: 3 | 4;
  hedef: string; mebKod: string;
  hikaye: [string, string];
  kavram: string[]; biliyor: string;
  etkinlik: string[]; ogretmen: string[];
  gorseller: [string, string][];
  /** yeni bloklar (ilk kez bu derste) */
  yeniBloklar: string[];
  sahneler: Sahne[];
}

/* ---------- blokların öğrencinin gördüğü kısa adları ---------- */
export const BLOK_ADI: Record<string, string> = {
  ard_baslangic: "Arduino başladığında", kontrol_surekli: "sürekli tekrarla", controls_repeat_ext: "N kez tekrarla", controls_if: "eğer",
  controls_whileUntil: "olduğu sürece tekrarla", kontrol_bekle_kadar: "olana kadar bekle", ard_pin_mod: "pin modu", ard_dijital_yaz: "dijital pin yaz",
  ard_dijital_oku: "dijital pin değeri", ard_seviye: "HIGH / LOW", ard_analog_oku: "analog pin değeri", ard_pwm_yaz: "PWM yaz", ard_bekle: "milisaniye bekle",
  ard_millis: "çalışma süresi", ard_seri_baslat: "seri iletişimi başlat", ard_seri_yaz: "seri ekrana yaz", ard_servo_yaz: "servo açısı", ard_mesafe: "mesafe sensörü (cm)",
  ard_ton: "buzzer çal", ard_ton_dur: "buzzer'ı sustur", ard_map: "aralık çevir", math_number: "sayı", math_arithmetic: "dört işlem", logic_compare: "karşılaştır",
  logic_operation: "ve / veya", logic_negate: "değil", text: "yazı", DEGISKENLER: "değişkenler",
  mbot_baslangic: "mBot başladığında", mbot_hareket: "güçle hareket et", mbot_hareket_sure: "saniye hareket et", mbot_dur: "dur", mbot_bekle: "saniye bekle",
  mbot_cizgi: "çizgi sensörü", mbot_uzaklik: "ultrasonik uzaklık"
};
export const PARCA_ADI: Record<string, string> = {
  "led-kirmizi": "kırmızı LED", "led-sari": "sarı LED", "led-yesil": "yeşil LED", r220: "220 Ω direnç", r1k: "1 kΩ direnç", r10k: "10 kΩ direnç", buton: "buton",
  pot: "potansiyometre", ldr: "LDR (ışık sensörü)", buzzer: "pasif buzzer", servo: "servo motor (SG90)", hcsr04: "HC-SR04 mesafe sensörü", su: "su seviyesi sensörü",
  l298n: "motor sürücü (L298N)", "dc-motor": "DC motor (pervaneli)", pil: "pil yuvası (4 × AA)", kablo: "erkek-erkek kablo", "usb": "USB kablo", "uno": "Arduino Uno", "breadboard": "breadboard",
  mbot: "mBot", "cizgi-pisti": "çizgi pisti", "sumo-ringi": "sumo ringi", "karton": "karton ve bant"
};
