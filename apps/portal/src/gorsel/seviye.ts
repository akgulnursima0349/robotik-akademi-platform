/* Seviye butonlarının fotoğrafları: assets/seviye/<atölye>/<modül>/<ders>.webp
   Her dersin kendi resmi var; resmi henüz olmayan ders, modülün renkli zeminiyle ve bir ikonla gösterilir. */
const DOSYALAR = import.meta.glob("../assets/seviye/*/*/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

/** Dersin fotoğrafının adresi; yoksa undefined */
export function seviyeGorseli(atolye: string, modul: string, ders: string): string | undefined {
  return DOSYALAR[`../assets/seviye/${atolye}/${modul}/${ders}.webp`];
}

/** Bir atölyede fotoğrafı olan derslerin sayısı (testler için) */
export function gorselSayisi(atolye?: string): number {
  return Object.keys(DOSYALAR).filter((k) => !atolye || k.startsWith(`../assets/seviye/${atolye}/`)).length;
}
