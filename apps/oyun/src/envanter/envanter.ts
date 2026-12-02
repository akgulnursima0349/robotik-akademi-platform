/* Envanter: parçalar (Arduino, sensörler, mBot…), aksesuarlar (gözlük, bere…) ve Sivas kartları. Arayüzden bağımsız. */
import type { Odul } from "../gorev/tipler";

export type ParcaTuru = "kart" | "bilesen" | "sensor" | "robot" | "arac";
export interface ParcaTanimi {
  id: string; ad: string; tur: ParcaTuru; aciklama: string;
  /** sumo robotuna takılabilir mi */
  robotaTakilir: boolean;
}
export type AksesuarYeri = "bas" | "yuz" | "boyun" | "el";
export interface AksesuarTanimi { id: string; ad: string; yer: AksesuarYeri; aciklama: string }
export interface KartTanimi { id: string; ad: string; bolge: string; metin: string; kaynak: string }

export interface EnvanterDurumu {
  parcalar: Record<string, number>;
  /** parçanın ilk bulunduğu yer (görev adımı ya da bölge adı) */
  bulunduguYer: Record<string, string>;
  aksesuarlar: string[];
  takili: string[];
  kartlar: string[];
}

export function bosEnvanter(): EnvanterDurumu { return { parcalar: {}, bulunduguYer: {}, aksesuarlar: [], takili: [], kartlar: [] }; }

export class Envanter {
  constructor(public durum: EnvanterDurumu, private aksesuarTanimlari: AksesuarTanimi[]) {}
  parcaVar(id: string) { return (this.durum.parcalar[id] ?? 0) > 0; }
  aksesuarVar(id: string) { return this.durum.aksesuarlar.includes(id); }
  takili(id: string) { return this.durum.takili.includes(id); }
  kartVar(id: string) { return this.durum.kartlar.includes(id); }
  /** ödülü ekler; yeni bir şey eklendiyse true */
  ekle(o: Odul, nerede = ""): boolean {
    if (o.tur === "parca") {
      const once = this.durum.parcalar[o.id] ?? 0;
      this.durum.parcalar[o.id] = once + (o.adet ?? 1);
      if (!once && nerede) this.durum.bulunduguYer[o.id] = nerede;
      return !once;
    }
    if (o.tur === "aksesuar") {
      const yeni = !this.aksesuarVar(o.id);
      if (yeni) this.durum.aksesuarlar.push(o.id);
      if (o.tak) this.tak(o.id);
      return yeni;
    }
    if (this.kartVar(o.id)) return false;
    this.durum.kartlar.push(o.id); return true;
  }
  /** aksesuarı takar; aynı yerdeki başka aksesuar çıkar */
  tak(id: string) {
    if (!this.aksesuarVar(id) || this.takili(id)) return;
    const yer = this.aksesuarTanimlari.find((a) => a.id === id)?.yer;
    this.durum.takili = this.durum.takili.filter((t) => yer === undefined || this.aksesuarTanimlari.find((a) => a.id === t)?.yer !== yer);
    this.durum.takili.push(id);
  }
  cikar(id: string) { this.durum.takili = this.durum.takili.filter((t) => t !== id); }
  degistir(id: string) { if (this.takili(id)) this.cikar(id); else this.tak(id); }
}
