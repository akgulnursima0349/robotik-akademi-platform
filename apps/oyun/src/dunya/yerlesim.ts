/* Bir bölgenin yerleşim dosyasının biçimi. Arazi gerçek veriden gelir; görev yerleri, yapılar ve yollar burada elle yerleştirilir.
   Yeni bir bölge: araclar/arazi ile veri hazırla, bu biçimde bir yerleşim dosyası yaz, bolgeler listesine ekle. */
import type { BolgeAdi } from "../bolge/bolge";
import type { BitkiKurali } from "./bitki";
import type { Mevsim } from "./boya";

export type XZ = [number, number];

export interface YerlesimNesnesi {
  /** oyunun durumuna göre gizlenip gösterilebilen nesnelerin adı (ör. "sandik-acik") */
  ad?: string;
  /** model dosyası ("survival_pack/Tent") ya da kodla kurulan yapı ("kapi") */
  model: string;
  konum: XZ;
  boy: number;
  aci?: number;
  /** çarpışma yarıçapı */
  engel?: number;
  gizli?: boolean;
  /** zeminin altına ya da üstüne kaydır */
  yukari?: number;
}
export interface YerlesimIsigi {
  ad: string;
  konum: XZ;
  yukseklik: number;
  renk: number;
  guc: number;
  mesafe: number;
  /** "gece": yalnız gece yanar; "ates": titrer, gece daha güçlü */
  tur: "gece" | "ates";
}
export interface YerlesimYolu {
  ad: string;
  noktalar: XZ[];
  /** yarı genişlik (metre) */
  yari: number;
}
export interface Yerlesim {
  ad: BolgeAdi;
  baslik: string;
  /** veri klasörü: public/bolgeler/<veri>/ */
  veri: string;
  mevsim: Mevsim;
  soguk: boolean;
  isik: { parlama: number; pozlama: number };
  /** oyuncunun dolaşabildiği dikdörtgen */
  sinir: { x0: number; x1: number; z0: number; z1: number };
  /** açılış menüsünde kameranın döndüğü yer ve baktığı nokta */
  acilis: { merkez: XZ; bak: XZ; yukseklik: number; yaricap: number };
  girisler: Record<string, { konum: XZ; bakis: number }>;
  /** görev işaretleri ve haritadaki yerler */
  yerler: Record<string, XZ>;
  etkilesimler: { ad: string; yer: string; yaricap: number }[];
  haritaYerleri: { yer: string; etiket: string; renk: string }[];
  /** düzleştirilen alanlar (kamp yeri, kulübe önü…) */
  duzlukler: { konum: XZ; r: number; gecis?: number }[];
  /** toprak yollar: düzleşir, toprak rengine boyanır, ağaç bitmez */
  yollar: YerlesimYolu[];
  /** kemerli taş köprü: iki ucuyla, ya da OpenStreetMap'teki adıyla (ekseni oradan; Eğri Köprü gibi) */
  kopru?: { bas: XZ; son: XZ; genislik?: number } | { osm: string; kemer: number; genislik?: number };
  /** OSM'deki demiryolunu çiz */
  demiryolu?: boolean;
  /** elle çizilen dar raylar (maden dekovili): noktalar */
  raylar?: XZ[][];
  /** şehir dokusu: OpenStreetMap'teki bina izleri basit yapılar olarak yükselir (görev yerlerinin çevresi boş kalır) */
  /** büyük yapıların tabanını kaplayan ek çarpışma daireleri */
  engeller?: { konum: XZ; r: number }[];
  binalar?: { kat: [number, number]; katYuksekligi: number; renkler: string[]; bosluk: { konum: XZ; r: number }[] };
  nesneler: YerlesimNesnesi[];
  isiklar: YerlesimIsigi[];
  bitkiler: BitkiKurali[];
  /** bitki bitmeyen alanlar (ad → yarıçap) */
  bosYerler: Record<string, number>;
  /** bölgede duran kişiler (konuşmayan ya da görevde konuşan) */
  kisiler?: { ad: string; model: string; konum: XZ; aci: number }[];
  /** suyun rengi (Gökpınar'ın turkuazı gibi); yoksa nehir yeşili */
  suRengi?: number;
  /** sürünün başında bekleyen yetişkin Kangallar */
  kopekler?: { konum: XZ; aci: number; boy: number }[];
  /** otlayan sürüler */
  surular?: { model: string; merkez: XZ; yaricap: number; adet: number }[];
  /** gece yolun çevresinde uçuşan ateş böcekleri */
  atesBocekleri?: { yol: string; genislik: number; adet: number };
  /** bir ışık kaynağı olmadan geçilemeyen köprü */
  karanlikGecit?: { aksesuar: string; mesaj: string };
  /** pusula görevinde izlenen yol ve yön */
  pusula?: { yol: string; sapma: number };
}
