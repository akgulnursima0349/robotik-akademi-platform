/* Ünite 3-4 derslerinin gözlem ölçütleri. Var olan ölçütlerin (gozlem.ts) yanında çalışır, onları değiştirmez.
   Beklenen: bir an için doğru ya da yanlış olan durum; Kosul: ölçütün bakıldığı durum (ortam, engel, su seviyesi …). */
import { engelUzakligi, type ParcaTuru } from "../devre/parcalar";
import type { Anlik } from "./gozlem";

export type Kosul = { ortam?: string | string[]; mesafe?: [number, number]; seviye?: [number, number]; pot?: [number, number]; buton?: "basili" | "birakik" };
export type Beklenen =
  /** led: parça türü (led-kirmizi), parça kimliği (yesil1) ya da herhangi / hepsi */
  | { led: ParcaTuru | string | "herhangi" | "hepsi"; yanik: boolean }
  /** kartın üstündeki L ışığı (13. pin çıkış ve HIGH) */
  | { dahili: boolean }
  | { ses: number | null | "var" }
  | { servo: [number, number] }
  | { motor: "ileri" | "geri" | "dur"; hiz?: [number, number] };
export type EkOlcut =
  /** koşul sağlanırken beklenenlerin hepsi kesintisiz bu kadar sürdü (koşul yokken sayaç bekler, sıfırlanmaz) */
  | { t: "durum"; kosul?: Kosul; beklenen: Beklenen[]; sure: number }
  /** adımlar sırayla görüldü; her adım en az enAz (en çok enCok) ms sürdü; adımlar arası boşluk en çok ara ms; tur kez */
  | { t: "sira"; adimlar: { beklenen: Beklenen[]; enAz: number; enCok?: number }[]; tur?: number; ara?: number; kosul?: Kosul }
  /** butona her basıp bırakışta LED durumu bir kez değişti ve bırakılınca öyle kaldı (en az basis kez); basılıyken birden çok değişirse sayaç sıfırlanır */
  | { t: "anahtar"; basis: number }
  /** buzzer yakında (≤ 20 cm) uzakta (40–80 cm) olduğundan daha sık ötüyor; ikisinde de ötüyor */
  | { t: "bip-hizlanir" }
  /** servo kolu 10°'nin altından 80°'nin üstüne en az 5 ara açıdan geçerek ve en az enAz ms'de çıktı */
  | { t: "servo-yavas"; enAz: number };
export const EK_TURLER = new Set(["durum", "sira", "anahtar", "bip-hizlanir", "servo-yavas"]);

const ledYanik = (a: Anlik, id: string) => { const l = a.durum?.ledler.get(id); return !!l && !l.yandi && l.parlaklik >= 0.5; };
export function kosulVar(k: Kosul | undefined, a: Anlik): boolean {
  if (!k) return true;
  if (k.ortam && !(Array.isArray(k.ortam) ? k.ortam.includes(a.ortam ?? "") : a.ortam === k.ortam)) return false;
  const ayar = (tur: string) => a.devre.parcalar.find((p) => p.tur === tur)?.ayar;
  if (k.mesafe) { const p = a.devre.parcalar.find((x) => x.tur === "hcsr04"); if (!p) return false; const m = engelUzakligi(p.ayar); if (m < k.mesafe[0] || m > k.mesafe[1]) return false; }
  if (k.seviye) { const v = ayar("su"); if (v === undefined || v < k.seviye[0] || v > k.seviye[1]) return false; }
  if (k.pot) { const v = ayar("pot"); if (v === undefined || v < k.pot[0] || v > k.pot[1]) return false; }
  if (k.buton) { const b = a.devre.parcalar.filter((p) => p.tur === "buton"); if (!b.length || b.some((p) => !!p.basili) !== (k.buton === "basili")) return false; }
  return true;
}
export function beklenenVar(e: Beklenen, a: Anlik): boolean {
  if (!a.calisiyor || !a.durum) return false;
  if ("led" in e) {
    const ledler = a.devre.parcalar.filter((p) => p.tur.startsWith("led-") && (e.led === "herhangi" || e.led === "hepsi" || p.tur === e.led || p.id === e.led));
    if (!ledler.length) return false;
    const y = ledler.map((p) => ledYanik(a, p.id));
    if (e.led === "herhangi") return e.yanik ? y.some(Boolean) : y.every((x) => !x);
    return y.every((x) => x === e.yanik);
  }
  if ("dahili" in e) { const s = a.kart?.surus.get("13"); const yanik = !!s && s.mod === "cikis" && (s.pwm ?? (s.v > 2.5 ? 1 : 0)) >= 0.5; return yanik === e.dahili; }
  if ("ses" in e) {
    const f = a.buzzer ? a.buzzerFrekans ?? null : null;
    if (e.ses === null) return f === null;
    if (e.ses === "var") return f !== null;
    return f !== null && Math.abs(f - e.ses) <= e.ses * 0.03;
  }
  if ("servo" in e) { const s = a.devre.parcalar.find((p) => p.tur === "servo"); const aci = s ? a.servolar?.get(s.id) : undefined; return aci !== undefined && aci >= e.servo[0] && aci <= e.servo[1]; }
  if ("motor" in e) { const m = a.motor; if (!m) return false; return m.yon === e.motor && (!e.hiz || (m.hiz >= e.hiz[0] && m.hiz <= e.hiz[1])); }
  return false;
}
const hepsi = (l: Beklenen[], a: Anlik) => l.every((e) => beklenenVar(e, a));

export class EkGozlemci {
  private d: { t: number; tamam: boolean; sure: number; i: number; tur: number; adim: number; bosluk: number; son: unknown; degisim: number[]; sayac: Record<string, number> }[];
  constructor(readonly olcutler: EkOlcut[]) { this.d = []; this.sifirla(); }
  /** devre ya da program değişince baştan */
  sifirla() { this.d = this.olcutler.map(() => ({ t: 0, tamam: false, sure: 0, i: 0, tur: 0, adim: 0, bosluk: 0, son: null, degisim: [], sayac: {} })); }
  guncelle(a: Anlik, dt: number): boolean[] {
    return this.olcutler.map((o, k) => {
      const g = this.d[k];
      if (g.tamam) return true;
      g.t += dt;
      if (o.t === "durum") {
        if (!kosulVar(o.kosul, a)) return false;
        g.sure = hepsi(o.beklenen, a) ? g.sure + dt : 0;
        if (g.sure >= o.sure) g.tamam = true;
      } else if (o.t === "sira") {
        if (!kosulVar(o.kosul, a)) { g.i = 0; g.adim = 0; g.tur = 0; return false; }
        const ad = o.adimlar[g.i];
        if (hepsi(ad.beklenen, a)) { g.adim += dt; g.bosluk = 0; }
        else if (g.adim > 0) {
          /* adım bitti: süresi tuttuysa sıradakine geç */
          const yeterli = g.adim >= ad.enAz && (ad.enCok === undefined || g.adim <= ad.enCok + dt);
          const sonraki = o.adimlar[(g.i + 1) % o.adimlar.length];
          if (yeterli && (hepsi(sonraki.beklenen, a) || g.bosluk + dt <= (o.ara ?? 60))) {
            if (!hepsi(sonraki.beklenen, a)) { g.bosluk += dt; return false; }
            g.i = (g.i + 1) % o.adimlar.length; if (g.i === 0) g.tur++; g.adim = dt; g.bosluk = 0;
          } else { g.i = 0; g.adim = hepsi(o.adimlar[0].beklenen, a) ? dt : 0; g.tur = 0; g.bosluk = 0; }
        }
        /* son adım en az süresine ulaşınca tamam */
        if (g.i === o.adimlar.length - 1 && g.tur === (o.tur ?? 1) - 1 && g.adim >= o.adimlar[g.i].enAz) g.tamam = true;
      } else if (o.t === "anahtar") {
        const basili = a.devre.parcalar.some((p) => p.tur === "buton" && p.basili);
        const yanik = beklenenVar({ led: "herhangi", yanik: true }, a);
        const s = g.son as { basili: boolean; oncekiYanik: boolean | null; bekleyen: number; sonYanik: boolean; degisim: number } | null;
        if (!s) { g.son = { basili, oncekiYanik: basili ? null : yanik, bekleyen: 0, sonYanik: yanik, degisim: 0 }; return false; }
        if (!a.calisiyor) return false;
        /* basılıyken LED birden çok kez değişirse (bırakılması beklenmiyor) bu basış sayılmaz */
        if (basili && yanik !== s.sonYanik) s.degisim++;
        s.sonYanik = yanik;
        if (s.basili && !basili) { s.bekleyen = 300; if (s.degisim > 1) { g.sayac.dogru = 0; s.oncekiYanik = null; s.bekleyen = 0; } }
        else if (!s.basili && basili) { s.bekleyen = 0; s.degisim = 0; }
        s.basili = basili;
        /* bırakıştan 300 ms sonra LED durumuna bak: bir öncekinin tersi mi */
        if (s.bekleyen > 0) { s.bekleyen -= dt; if (s.bekleyen <= 0) { if (s.oncekiYanik !== null) { if (yanik !== s.oncekiYanik) g.sayac.dogru = (g.sayac.dogru ?? 0) + 1; else g.sayac.dogru = 0; } s.oncekiYanik = yanik; } }
        if ((g.sayac.dogru ?? 0) >= o.basis) g.tamam = true;
      } else if (o.t === "bip-hizlanir") {
        const p = a.devre.parcalar.find((x) => x.tur === "hcsr04"); if (!p) return false;
        const m = engelUzakligi(p.ayar), ses = !!a.buzzer && a.calisiyor;
        const kova = m <= 20 ? "yakin" : m >= 40 && m <= 80 ? "uzak" : null;
        if (g.son !== null && g.son !== ses && ses && kova) g.sayac[kova] = (g.sayac[kova] ?? 0) + 1;
        if (kova) g.sayac[`${kova}-t`] = (g.sayac[`${kova}-t`] ?? 0) + dt;
        g.son = ses;
        const hiz = (k: string) => (g.sayac[k] ?? 0) / Math.max(1, g.sayac[`${k}-t`] ?? 0);
        if ((g.sayac["yakin-t"] ?? 0) >= 2000 && (g.sayac["uzak-t"] ?? 0) >= 2000 && (g.sayac.uzak ?? 0) >= 2 && hiz("yakin") >= hiz("uzak") * 1.5) g.tamam = true;
      } else if (o.t === "servo-yavas") {
        const s = a.devre.parcalar.find((p) => p.tur === "servo"); const aci = s ? a.servolar?.get(s.id) : undefined;
        if (aci === undefined || !a.calisiyor) return false;
        const z = g.son as { bas: number; acilar: Set<number> } | null;
        if (aci < 10) g.son = { bas: g.t, acilar: new Set() };
        else if (z) { if (aci < 80) z.acilar.add(Math.round(aci / 5)); else if (z.acilar.size >= 5 && g.t - z.bas >= o.enAz) g.tamam = true; else g.son = null; }
      }
      return g.tamam;
    });
  }
}
