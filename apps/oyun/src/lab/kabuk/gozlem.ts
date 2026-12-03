/* Gözlem dili: görevin adımları ve başarısı koda değil, benzetimde olan bitene bakar.
   "LED 2 saniye yandı", "dışarısı donarken LED yanıyor, içerisi sıcakken sönük", "mBot pistin sonuna vardı". */
import type { Devre, DevreSonucu } from "../devre/devre";
import { baglantilar } from "../devre/devre";
import { ledMi, type ParcaTuru } from "../devre/parcalar";
import type { PinAdi } from "../devre/tahta";

/** bir parça bacağı ya da kart pini */
export type Uc = { parca: ParcaTuru; bacak: number } | { pin: PinAdi | "dijital" };

export type Olcut =
  /** tahtada bu türden (ya da bunlardan biri) bir parça var */
  | { t: "parca"; tur: ParcaTuru | ParcaTuru[] }
  /** iki uç aynı düğümde (aynı sütun ya da kabloyla bağlı) */
  | { t: "bagli"; a: Uc; b: Uc }
  /** bir LED'in bacaklarından biri bu parçanın bacağıyla aynı düğümde (seri bağlantı) */
  | { t: "seri"; parca: ParcaTuru | ParcaTuru[] }
  /** bu pinden (ya da herhangi bir dijital pinden) bir kablo çekilmiş */
  | { t: "kablo"; pin: PinAdi | "dijital" }
  /** program yüklendi ve hatasız çalışıyor */
  | { t: "calisiyor" }
  /** bir LED en az bu parlaklıkla kesintisiz bu kadar milisaniye yandı */
  | { t: "led"; sure: number; enAz?: number; enCok?: number }
  /** ortam bu durumdayken LED (yanik/sonuk) bu kadar süre kaldı */
  | { t: "led-ortamda"; ortam: string; durum: "yanik" | "sonuk"; sure: number }
  /** buton bu durumdayken LED (yanik/sonuk) kesintisiz bu kadar süre kaldı */
  | { t: "butonla"; buton: "basili" | "birakik"; led: "yanik" | "sonuk"; sure: number }
  /** seri ekranda bir sayı (ör. analogRead değeri) yazıldı */
  | { t: "seri-sayi" }
  /** seri ekranda ortamın sıcaklığı yazıldı */
  | { t: "seri-sicaklik" }
  /** mBot pistin sonuna vardı */
  | { t: "pist" }
  /** mBot pistin en az bu kadarını (0–1) gitti */
  | { t: "pist-ilerleme"; enAz: number };

/** gözlemcinin her karede gördükleri */
export interface Anlik {
  devre: Devre;
  durum: DevreSonucu | null;
  calisiyor: boolean;
  /** şu anki ortam düğmesi durumu (ör. "disari") */
  ortam: string | null;
  sicaklik: number;
  seri: string;
  pistBitti: boolean;
  pistIlerleme: number;
}

/** süreye bağlı ölçütler bir kez sağlanınca devre ya da program değişene kadar sağlanmış sayılır */
export class Gozlemci {
  private sure = new Map<number, number>();
  private tutuldu = new Set<number>();
  constructor(readonly olcutler: Olcut[]) {}
  sifirla() { this.sure.clear(); this.tutuldu.clear(); }
  /** dt: milisaniye; dönüş: her ölçütün sağlanıp sağlanmadığı */
  guncelle(a: Anlik, dt: number): boolean[] {
    return this.olcutler.map((o, i) => {
      if (this.tutuldu.has(i)) return true;
      const anlik = anlikBak(o, a);
      if (anlik === "anlik-evet") return true;
      if (anlik === "anlik-hayir") return false;
      const sure = anlik ? (this.sure.get(i) ?? 0) + dt : 0;
      this.sure.set(i, sure);
      const gereken = "sure" in o ? o.sure : 0;
      if (sure >= gereken) { this.tutuldu.add(i); return true; }
      return false;
    });
  }
}

/** anlık ölçütler "anlik-evet/hayır" döner; süreli ölçütler o anda koşulun sağlanıp sağlanmadığını */
function anlikBak(o: Olcut, a: Anlik): "anlik-evet" | "anlik-hayir" | boolean {
  const evet = (x: boolean) => (x ? "anlik-evet" : "anlik-hayir");
  const turler = (t: ParcaTuru | ParcaTuru[]) => (Array.isArray(t) ? t : [t]);
  switch (o.t) {
    case "parca": return evet(a.devre.parcalar.some((p) => turler(o.tur).includes(p.tur)));
    case "bagli": {
      const b = baglantilar(a.devre);
      const DIJITAL = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"];
      const dugumler = (u: Uc): string[] => "pin" in u ? (u.pin === "dijital" ? DIJITAL : [u.pin]).map((p) => b.dugum(`pin:${p}`)) : a.devre.parcalar.filter((p) => p.tur === u.parca).map((p) => b.bacaklar.get(p.id)?.[u.bacak]).filter((x): x is string => !!x);
      const x = dugumler(o.a), y = dugumler(o.b);
      return evet(x.some((d) => y.includes(d)));
    }
    case "seri": {
      const b = baglantilar(a.devre);
      const ledDugumleri = new Set(a.devre.parcalar.filter((p) => ledMi(p.tur)).flatMap((p) => b.bacaklar.get(p.id) ?? []).filter(Boolean));
      return evet(a.devre.parcalar.some((p) => turler(o.parca).includes(p.tur) && (b.bacaklar.get(p.id) ?? []).some((d) => d && ledDugumleri.has(d))));
    }
    case "kablo": {
      const dijital = (p: string) => /^\d+$/.test(p);
      return evet(a.devre.kablolar.some((k) => [k.a, k.b].some((u) => u.tur === "pin" && (o.pin === "dijital" ? dijital(u.pin) : u.pin === o.pin))));
    }
    case "calisiyor": return evet(a.calisiyor);
    case "led": {
      if (!a.calisiyor || !a.durum) return false;
      const enAz = o.enAz ?? 0.5, enCok = o.enCok ?? Infinity;
      return [...a.durum.ledler.values()].some((l) => !l.yandi && l.parlaklik >= enAz && l.parlaklik <= enCok);
    }
    case "led-ortamda": {
      if (!a.calisiyor || !a.durum || a.ortam !== o.ortam) return false;
      const yanik = [...a.durum.ledler.values()].some((l) => !l.yandi && l.parlaklik >= 0.5);
      return o.durum === "yanik" ? yanik : !yanik && a.durum.ledler.size > 0;
    }
    case "butonla": {
      const butonlar = a.devre.parcalar.filter((p) => p.tur === "buton");
      if (!a.calisiyor || !a.durum || !butonlar.length || !a.durum.ledler.size) return false;
      if (butonlar.some((p) => !!p.basili) !== (o.buton === "basili")) return false;
      const yanik = [...a.durum.ledler.values()].some((l) => !l.yandi && l.parlaklik >= 0.5);
      return o.led === "yanik" ? yanik : !yanik;
    }
    case "seri-sayi": return evet(a.calisiyor && a.seri.split("\n").slice(-4).some((s) => /^-?\d+(\.\d+)?$/.test(s.trim())));
    case "seri-sicaklik": {
      const satirlar = a.seri.split("\n").slice(-4);
      return evet(a.calisiyor && satirlar.some((s) => s.trim() !== "" && Math.abs(Number(s.trim()) - a.sicaklik) <= 1));
    }
    case "pist": return evet(a.pistBitti);
    case "pist-ilerleme": return evet(a.pistIlerleme >= o.enAz);
  }
}
