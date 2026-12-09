/* Görev verisinin biçimi. Görevler ve konuşmalar veri/ klasöründe; bu dosya yalnız türleri tanımlar. */
import type { BolgeAdi } from "../bolge/bolge";

export type LabAdi = "fener" | "sicaklik" | "cizgi" | "mors" | "iskele" | "gar" | "degirmen" | "medrese" | "kongre" | "labirent" | "park" | "tunel" | "pano" | "sumo" | "sumo-arkadas" | "seviye" | "kaplica" | "ezgi";

/** Bir adımın tamamlanması için olması gereken olay */
export type Kosul =
  | { tur: "yaklas"; hedef: string; uzaklik: number }
  | { tur: "etkilesim"; yer: string }
  | { tur: "lab"; lab: LabAdi }
  | { tur: "bolge"; bolge: BolgeAdi }
  | { tur: "surus" }
  /** dünyadaki uygulama (ör. Mors cevabı) doğru bitti */
  | { tur: "uygulama"; id: UygulamaAdi };

export type UygulamaAdi = "mors" | "iskele" | "gar" | "degirmen" | "medrese" | "kongre" | "labirent" | "park" | "tunel" | "pano" | "robot" | "sumo-1" | "sumo-2" | "sumo-3" | "dostluk" | "seviye" | "kaplica" | "ezgi";

/** Oyunun yapacağı iş: konuşma, laboratuvar, bölge değişimi… */
export type Eylem =
  | { tur: "diyalog"; id: string }
  | { tur: "lab"; lab: LabAdi }
  | { tur: "bolgeGec"; bolge: BolgeAdi; giris: string }
  | { tur: "sandikAc" }
  | { tur: "surus" }
  /** ara sahne (veri/sahneler.ts) */
  | { tur: "sahne"; id: string }
  /** il haritasında yolculuk, sonra yeni bölgeye geçiş */
  | { tur: "yolculuk"; id: string; bolge: BolgeAdi; giris: string }
  /** dünyadaki uygulamayı başlat (oyuncunun programı dünyada çalışır) */
  | { tur: "uygulama"; id: UygulamaAdi }
  /** küçük sınav (veri/sinavlar.ts) */
  | { tur: "sinav"; id: string }
  /** Sivas minibüs durağında yan bölge seçimi */
  | { tur: "yanYolculuk" };

export type Odul =
  | { tur: "parca"; id: string; adet?: number }
  | { tur: "aksesuar"; id: string; tak?: boolean }
  | { tur: "kart"; id: string };

export interface Adim {
  id: string;
  bolge: BolgeAdi;
  /** ekranın üstündeki görev yazısı */
  hedef: string;
  /** görev günlüğündeki kısa açıklama */
  aciklama?: string;
  /** zıplayan hedef işareti: bölgedeki adlı yer ya da "karabas" */
  isaret?: { yer: string; yukseklik?: number };
  /** bu adımda açılan etkileşim (E düğmesi) */
  etkilesim?: { yer: string; yazi: string; eylemler: Eylem[] };
  /** adım başlarken kendiliğinden yapılanlar */
  baslarken?: Eylem[];
  bitis: Kosul;
  /** adım bitince, ödül kartından önce yapılanlar */
  sonra?: Eylem[];
  oduller?: Odul[];
  /** adım bitince gösterilen kart */
  odulKarti?: { baslik: string; metin: string };
  /** ortam: gece düzeyi (0 gündüz, 1 gece), pusula görevi */
  ortam?: { gece?: number; pusula?: boolean };
  /** geliştirici kipinde bu adıma atlanınca oyuncunun konumu */
  atlama: { bolge: BolgeAdi; giris?: string; konum?: [number, number]; bakis?: number };
}

/** İsteğe bağlı yan görev: bir bölgede, ana hikâyenin bir adımı bittikten sonra açılır; aşamaları sırayla etkileşimle geçilir. */
export interface YanGorev {
  id: string;
  bolge: BolgeAdi;
  ad: string;
  aciklama: string;
  /** bu ana adım bitince açılır */
  acilis: string;
  asamalar: { yer: string; yazi: string; eylemler: Eylem[]; /** bu aşama geçilince gizlenen nesne */ gizle?: string; /** aşama yalnız bu olursa geçilir (laboratuvarı ya da dünyadaki düzeneği başarıyla bitirmek) */ bekle?: { tur: "lab"; lab: LabAdi } | { tur: "uygulama"; id: UygulamaAdi } }[];
  oduller: Odul[];
  odulKarti: { baslik: string; metin: string };
}

export interface Gorev {
  id: string;
  /** "1. Bölüm" gibi */
  etiket: string;
  ad: string;
  ozet: string;
  adimlar: Adim[];
  /** görev bitince gösterilen bölüm sonu kartı */
  bitisKarti: { baslik: string; metin: string; siradaki?: string };
}

/** Kayıtta tutulan görev ilerlemesi */
export interface GorevDurumu {
  gorev: string;
  adim: string;
  /** biten adımların kimlikleri */
  biten: string[];
  /** bütün görevler bitti mi */
  bitti: boolean;
}

/** ifade: konuşanın yüz ifadesi (gulumse, saskin, dusunceli, uzgun); yazılmazsa sakin */
export interface Konusma { kisi: string; metin: string; ifade?: "gulumse" | "saskin" | "dusunceli" | "uzgun" }
export interface Kisi { id: string; ad: string; renk: string; resim?: string }
