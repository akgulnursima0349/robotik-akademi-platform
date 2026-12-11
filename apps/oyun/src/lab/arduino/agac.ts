/* Sözdizim ağacı: ayrıştırıcının ürettiği, çalıştırıcının yürüttüğü yapı. */

/** Temel türler. Sınıf türleri (DHT, Servo, MeDCMotor…) adıyla tutulur. */
export type TemelTur = "void" | "int" | "uint" | "long" | "ulong" | "byte" | "char" | "bool" | "float" | "String" | "metin";
export interface Tur { ad: TemelTur | string; sinif?: boolean; sabit?: boolean }

export type Ifade =
  | { t: "sayi"; deger: number; tur: TemelTur; satir: number }
  | { t: "metin"; deger: string; satir: number }
  | { t: "karakter"; deger: number; satir: number }
  | { t: "ad"; ad: string; satir: number }
  | { t: "ikili"; op: string; sol: Ifade; sag: Ifade; satir: number }
  | { t: "tekli"; op: string; ifade: Ifade; satir: number }
  | { t: "artir"; op: "++" | "--"; once: boolean; hedef: Ifade; satir: number }
  | { t: "atama"; op: string; hedef: Ifade; deger: Ifade; satir: number }
  | { t: "kosul"; kosul: Ifade; evet: Ifade; hayir: Ifade; satir: number }
  | { t: "cagri"; ad: string; argumanlar: Ifade[]; satir: number }
  | { t: "metot"; nesne: Ifade; ad: string; argumanlar: Ifade[]; satir: number }
  | { t: "uye"; nesne: Ifade; ad: string; satir: number }
  | { t: "indeks"; dizi: Ifade; indeks: Ifade; satir: number }
  | { t: "donustur"; tur: TemelTur; ifade: Ifade; satir: number }
  | { t: "boyut"; ifade: Ifade; satir: number };

export interface Degisken {
  ad: string;
  tur: Tur;
  /** dizi ise uzunluk (verilmemişse başlangıç listesinden) */
  dizi?: Ifade | "bos";
  baslangic?: Ifade | Ifade[];
  /** sınıf nesnesi: kurucu argümanları */
  kurucu?: Ifade[];
  satir: number;
}

export type Deyim =
  | { t: "blok"; deyimler: Deyim[]; satir: number }
  | { t: "tanim"; degiskenler: Degisken[]; satir: number }
  | { t: "ifade"; ifade: Ifade; satir: number }
  | { t: "eger"; kosul: Ifade; evet: Deyim; hayir?: Deyim; satir: number }
  | { t: "iken"; kosul: Ifade; govde: Deyim; satir: number }
  | { t: "yap"; govde: Deyim; kosul: Ifade; satir: number }
  | { t: "icin"; baslangic?: Deyim; kosul?: Ifade; adim?: Ifade; govde: Deyim; satir: number }
  | { t: "sec"; ifade: Ifade; durumlar: { deger: Ifade | null; deyimler: Deyim[]; satir: number }[]; satir: number }
  | { t: "kir"; satir: number }
  | { t: "devam"; satir: number }
  | { t: "don"; ifade?: Ifade; satir: number }
  | { t: "bos"; satir: number };

export interface Fonksiyon {
  ad: string;
  donus: Tur;
  parametreler: { ad: string; tur: Tur; dizi: boolean; referans: boolean }[];
  govde: Deyim & { t: "blok" };
  satir: number;
}

export interface Program {
  kitapliklar: string[];
  globaller: (Deyim & { t: "tanim" })[];
  fonksiyonlar: Map<string, Fonksiyon>;
  /** C++ konsol kipi (C++ Atölyesi): int main(), cout ve cin; int 32 bit */
  konsol?: boolean;
}
