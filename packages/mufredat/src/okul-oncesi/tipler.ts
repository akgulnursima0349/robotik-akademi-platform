/* Okul öncesi (4-6 yaş) · Modül 2 "Robi ile Yol Bul" veri tipleri. Oklar mutlak yöndür. */
export type OoYon = "R" | "L" | "U" | "D";
export type OoPaletBlogu = OoYon | "tekrar";
export type OoKare = [number, number];
export type OoRol = "tanisma" | "oyun" | "hata" | "senlik";
export type OoTur = "sirala" | "ok-sec" | "ritim" | "yol" | "tas" | "oruntu" | "oruntu-hata" | "adim-izle" | "final";

interface OrtakGirdi { no: number; rol: OoRol; ad: string; yonerge: string; yardim: string }

export interface OoFinalGorevi {
  dost: string; gorev: string; harita: string[]; palet: OoPaletBlogu[]; cozum: string;
  tepsi?: Partial<Record<OoPaletBlogu, number>>; tekrarZorunlu?: boolean;
  tasSayisi?: number; taslar?: OoKare[]; baslangic?: string; degisiklik?: number;
}

export type OoBolumGirdisi =
  | (OrtakGirdi & { tur: "sirala"; kartlar: { gorsel: string; cumle: string }[]; karisik: number[] })
  | (OrtakGirdi & { tur: "ok-sec"; sorular: OoYon[] })
  | (OrtakGirdi & { tur: "ritim"; sorular: number[]; secenekler: number[]; hareket: "alkis" | "ziplama" | "dokun"; tersYon?: boolean })
  | (OrtakGirdi & { tur: "yol"; harita: string[]; palet: OoPaletBlogu[]; cozum: string; tepsi?: Partial<Record<OoPaletBlogu, number>>;
      tekrarZorunlu?: boolean; baslangic?: string; degisiklik?: number })
  | (OrtakGirdi & { tur: "tas"; harita: string[]; palet: OoPaletBlogu[]; cozum: string; tasSayisi: number; taslar: OoKare[];
      kilitli?: boolean; baslangic?: string; baslangicTaslar?: OoKare[]; degisiklik?: number })
  | (OrtakGirdi & { tur: "oruntu"; dizi: (string | null)[]; secenekler: string[]; dogru: string[] })
  | (OrtakGirdi & { tur: "oruntu-hata"; dizi: string[]; secenekler: string[]; yanlis: number; dogruDeger: string })
  | (OrtakGirdi & { tur: "adim-izle"; harita: string[]; program: string; yanlisAdim: number })
  | (OrtakGirdi & { tur: "final"; gorevler: OoFinalGorevi[] });

/** Ses kimlikleri: ses/<kimlik>.mp3 varsa çalınır, yoksa tarayıcının Türkçe sesi okur. */
export type OoBolum = OoBolumGirdisi & { bolge: number; kimlik: string; ses: { yonerge: string; yardim: string } };

export interface OoGorsel { ad: string; tanim: string }

export interface OoBolgeGirdisi {
  no: number; ad: string; yer: string; dost: string; dostTanim: string; izgara: string;
  hedefNesne: string; varisNesne: string; hikaye: string[]; sevinc: string; palet: OoPaletBlogu[];
  gorseller: OoGorsel[]; bolumler: OoBolumGirdisi[];
}

export interface OoBolge extends Omit<OoBolgeGirdisi, "bolumler"> {
  ses: { hikaye: string; sevinc: string };
  bolumler: OoBolum[];
}
