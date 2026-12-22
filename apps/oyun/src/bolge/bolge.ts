/* Bölge: oyuncunun içinde dolaştığı yer (Kızılırmak kıyısı, karlı yayla…). Bütün bölgeler bu arayüzü uygular. */
import type * as THREE from "three";

export type BolgeAdi = "kangal" | "egri-kopru" | "kizilirmak" | "hafik" | "sivas-gar" | "degirmen" | "sivas-merkez" | "yayla" | "maden" | "divrigi" | "gokpinar" | "kaplica" | "sarkisla" | "turnuva";
/** daire engel; nesnesi gizlenince (ör. kaldırılan iskele) engel de kalkar */
export interface Engel { x: number; z: number; r: number; nesne?: { visible: boolean } }
export interface Etkilesim { ad: string; konum: THREE.Vector3; yaricap: number }
export interface Giris { konum: THREE.Vector3; bakis: number }
/** haritada gösterilen adlı yer */
export interface HaritaYeri { ad: string; etiket: string; konum: THREE.Vector3; renk: string }
export interface BolgeHaritasi {
  /** dünya koordinatında haritanın kapsadığı alan */
  sinir: { x0: number; x1: number; z0: number; z1: number };
  /** zemin rengi */
  zemin: string;
  /** nehir, yol, iz gibi çizgiler: X ve Z dünya → piksel dönüşümleri */
  ciz(c: CanvasRenderingContext2D, X: (x: number) => number, Z: (z: number) => number, olcek: number): void;
  yerler(): HaritaYeri[];
  /** büyük haritanın köşesindeki veri kaynağı notu */
  kaynak?: string;
}

export interface Bolge {
  readonly ad: BolgeAdi;
  readonly baslik: string;
  readonly sahne: THREE.Scene;
  readonly engeller: Engel[];
  readonly etkilesimler: Etkilesim[];
  /** adlı girişler: oyuncu bölgeye nereden girer */
  readonly girisler: Record<string, Giris>;
  /** ışıma (bloom) gücü ve pozlama */
  readonly isik: { parlama: number; pozlama: number };
  /** soğuk bölge: kışlık giyilmezse vücut ısısı düşer */
  readonly soguk: boolean;
  readonly harita: BolgeHaritasi;
  /** 0 gündüz, 1 gece */
  gece: number;
  carpisma(p: THREE.Vector3, r?: number): void;
  guncelle(dt: number, t: number, oyuncu: THREE.Vector3): void;
  /** grafik kalitesi değişince (ayarlardan ya da oyun yavaşlayınca): bölgenin kaliteye bağlı süsleri */
  kaliteUygula?(yogunluk: number): void;
  yukseklik(x: number, z: number): number;
  /** görev işaretleri için adlı yerin konumu (yoksa null) */
  yer(ad: string): THREE.Vector3 | null;
}
