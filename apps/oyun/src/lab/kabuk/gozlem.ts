/* Gözlem dili: görevin adımları ve başarısı koda değil, benzetimde olan bitene bakar.
   "LED 2 saniye yandı", "dışarısı donarken LED yanıyor, içerisi sıcakken sönük", "mBot pistin sonuna vardı". */
import type { Devre, DevreSonucu } from "../devre/devre";
import { baglantilar } from "../devre/devre";
import { engelUzakligi, isikliMi, type ParcaTuru } from "../devre/parcalar";
import type { PinAdi } from "../devre/tahta";
import type { MotorDurumu } from "../devre/motor";
import type { SanalKart } from "../devre/kart";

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
  | { t: "pist-ilerleme"; enAz: number }
  /** buton bu durumdayken servonun kolu bu açı aralığında (derece) kesintisiz bu kadar kaldı */
  | { t: "servo-butonla"; buton: "basili" | "birakik"; aci: [number, number]; sure: number }
  /** buton bu durumdayken en az iki LED sırayla yanıp sönüyor (ikisi birden yanmıyor) */
  | { t: "sirali-kirpma"; buton?: "basili"; sure: number }
  /** servonun kolu potansiyometreyi izliyor: düğme kısıkken, ortadayken ve sonuna kadar açıkken kol karşılık gelen açıda (map) */
  | { t: "pot-servo"; sure: number }
  /** RGB LED bu rengi (0–1 oranları) gösteriyor */
  | { t: "renk"; hedef: [number, number, number]; sure: number; ad?: string }
  /** LCD'nin ışığı açık ve (verilen satırında ya da herhangi bir satırında) bu yazı görünüyor (büyük küçük harf ayrılmaz) */
  | { t: "lcd"; metin: string; satir?: number; sure: number }
  /** koşul sağlanırken (ortam, engel uzaklığı, buton) LCD bu yazıyı gösteriyor */
  | { t: "lcd-kosullu"; kosul: { ortam?: string; mesafe?: [number, number]; buton?: "basili" | "birakik" }; metin: string; sure: number }
  /** park sensörü: engel uzakken buzzer susar, ortada kesik kesik öter, çok yakında sürekli öter */
  | { t: "park"; sure: number }
  /** ziyaretçi sayacı: engel (ziyaretçi) her yaklaşışında LCD'deki sayı bir artar */
  | { t: "sayac" }
  /** mBot görevin bütün pistlerini (tünellerini) bitirdi */
  | { t: "pist-hepsi" }
  /** su seviyesi lambası: su yüksekken yalnız yeşil, ortadayken yalnız sarı, azken yalnız kırmızı yanar */
  | { t: "seviye"; sure: number }
  /** seri ekranda "Ortalama: x" satırı, hemen önündeki on ölçümün ortalamasına uyuyor */
  | { t: "ortalama" }
  /** kumandanın bu tuşlarına basılınca buzzer karşılık gelen notayı çaldı (1: do … 7: si) */
  | { t: "tus-nota"; tuslar: string[] }
  /** sumo: bu rakibe karşı ringden hiç düşmedi (kal), en az bir raunt kazandı (yen) ya da maçı kazandı (mac) */
  | { t: "sumo"; olcut: "kal" | "yen" | "mac"; rakip: string };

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
  /** servoların kol açısı (derece) */
  servolar?: Map<string, number>;
  /** LCD'nin gösterdiği (LCD yoksa ya da program çalışmıyorsa null) */
  lcd?: { satirlar: string[]; isik: boolean } | null;
  /** buzzer şu an ötüyor mu */
  buzzer?: boolean;
  /** görevin kaç pisti var, kaçı bitti */
  pistSayisi?: number;
  pistTamam?: number;
  /** sumo sonuçları: "mac:arayan" gibi anahtarlar */
  sumo?: Set<string>;
  /** buzzer'ın çaldığı frekans (Hz) */
  buzzerFrekans?: number | null;
  /** kumandada son basılan tuş ve sıra numarası */
  sonTus?: { tus: string; n: number } | null;
  /** DC motorun durumu (sürücü ve motor yoksa null) */
  motor?: MotorDurumu | null;
  /** kartın pin sürüşleri (L ışığı için) */
  kart?: SanalKart;
}
/** kumandanın 1–7 tuşlarının notaları (Hz) */
export const TUS_NOTALARI: Record<string, number> = { "1": 262, "2": 294, "3": 330, "4": 349, "5": 392, "6": 440, "7": 494 };
/** seri ekrandaki son "Ortalama" satırı ve önündeki ölçümler */
export function ortalamaBul(seri: string): { yazilan: number; olcumler: number[] } | null {
  const satirlar = seri.split("\n").map((x) => x.trim()).filter(Boolean);
  for (let i = satirlar.length - 1; i >= 0; i--) {
    const m = satirlar[i].match(/ortalama\D*(-?\d+(?:\.\d+)?)/i); if (!m) continue;
    const olcumler: number[] = [];
    for (let j = i - 1; j >= 0 && olcumler.length < 10; j--) { if (/ortalama/i.test(satirlar[j])) break; if (/^-?\d+(\.\d+)?$/.test(satirlar[j])) olcumler.unshift(Number(satirlar[j])); }
    return { yazilan: Number(m[1]), olcumler };
  }
  return null;
}
/** masadaki mesafe sensörünün önündeki engelin uzaklığı (cm); sensör yoksa null */
export function engelMesafesi(a: Anlik): number | null { const p = a.devre.parcalar.find((x) => x.tur === "hcsr04"); return p ? engelUzakligi(p.ayar) : null; }
const lcdGosteriyor = (a: Anlik, metin: string, satir?: number) => !!a.lcd?.isik && a.lcd.satirlar.some((x, i) => (satir === undefined || i === satir) && x.toLocaleLowerCase("tr").includes(metin.toLocaleLowerCase("tr")));

/** RGB LED'in kanallarının oranları (en parlak kanal 1) ve parlaklığı; RGB LED yoksa null */
export function rgbRengi(a: Anlik): { oran: [number, number, number]; parlaklik: number } | null {
  const p = a.devre.parcalar.find((x) => x.tur === "rgb");
  if (!p || !a.durum) return null;
  const k = ["r", "g", "b"].map((c) => { const l = a.durum!.ledler.get(`${p.id}#${c}`); return l && !l.yandi ? Math.min(1, l.parlaklik) : 0; }) as [number, number, number];
  const en = Math.max(...k);
  return { oran: k.map((x) => (en > 0 ? x / en : 0)) as [number, number, number], parlaklik: en };
}
/** iki rengin oranlarına göre benzer olup olmadığı */
export const renkBenzer = (a: [number, number, number], b: [number, number, number], tolerans = 0.28) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= tolerans;

/** süreye bağlı ölçütler bir kez sağlanınca devre ya da program değişene kadar sağlanmış sayılır */
export class Gozlemci {
  private sure = new Map<number, number>();
  private tutuldu = new Set<number>();
  /** geçmişe bakan ölçütlerin durumu (yanıp sönme sayımı, potansiyometre konumları) */
  private gecmis = new Map<number, { t: number; son: Map<string, boolean>; degisim: Map<string, number[]>; ikisi: number; kovalar: Map<string, number>; sayilar: number[]; yaklasma: number; uzakta: boolean }>();
  constructor(readonly olcutler: Olcut[]) {}
  sifirla() { this.sure.clear(); this.tutuldu.clear(); this.gecmis.clear(); }
  /** dt: milisaniye; dönüş: her ölçütün sağlanıp sağlanmadığı */
  guncelle(a: Anlik, dt: number): boolean[] {
    return this.olcutler.map((o, i) => {
      if (this.tutuldu.has(i)) return true;
      const anlik = o.t === "sirali-kirpma" || o.t === "pot-servo" || o.t === "park" || o.t === "sayac" || o.t === "seviye" || o.t === "tus-nota" ? this.gecmiseBak(i, o, a, dt) : anlikBak(o, a);
      if (anlik === "anlik-evet") return true;
      if (anlik === "anlik-hayir") return false;
      if (!anlik && !("sure" in o)) return false;
      const sure = anlik ? (this.sure.get(i) ?? 0) + dt : 0;
      this.sure.set(i, sure);
      const gereken = "sure" in o ? o.sure : 0;
      if (sure >= gereken) { this.tutuldu.add(i); return true; }
      return false;
    });
  }

  /** yanıp sönme ve potansiyometre izleme: son birkaç saniyeye bakar */
  private gecmiseBak(i: number, o: Olcut, a: Anlik, dt: number): boolean | "anlik-evet" {
    let g = this.gecmis.get(i);
    if (!g) { g = { t: 0, son: new Map(), degisim: new Map(), ikisi: 0, kovalar: new Map(), sayilar: [], yaklasma: 0, uzakta: true }; this.gecmis.set(i, g); }
    g.t += dt;
    if (!a.calisiyor || !a.durum) { g.degisim.clear(); g.kovalar.clear(); return false; }
    if (o.t === "sirali-kirpma") {
      if (o.buton && !a.devre.parcalar.some((p) => p.tur === "buton" && p.basili)) { g.degisim.clear(); g.ikisi = 0; return false; }
      const yaniklar: string[] = [];
      for (const [id, l] of a.durum.ledler) {
        const yanik = !l.yandi && l.parlaklik >= 0.4;
        if (yanik) yaniklar.push(id);
        if (g.son.has(id) && g.son.get(id) !== yanik) g.degisim.set(id, [...(g.degisim.get(id) ?? []), g.t]);
        g.son.set(id, yanik);
      }
      for (const [id, l] of g.degisim) g.degisim.set(id, l.filter((x) => x >= g!.t - 2500));
      g.ikisi = yaniklar.length >= 2 ? g.ikisi + dt : Math.max(0, g.ikisi - dt);
      const kirpan = [...g.degisim.values()].filter((l) => l.length >= 2).length;
      return kirpan >= 2 && g.ikisi < 250;
    }
    if (o.t === "park") {
      const m = engelMesafesi(a);
      if (m === null) return false;
      const ses = !!a.buzzer;
      if (g.son.has("ses") && g.son.get("ses") !== ses) g.degisim.set("ses", [...(g.degisim.get("ses") ?? []), g.t]);
      g.son.set("ses", ses);
      g.degisim.set("ses", (g.degisim.get("ses") ?? []).filter((x) => x >= g!.t - 2500));
      const ekle = (k: string, olur: boolean) => g!.kovalar.set(k, olur ? (g!.kovalar.get(k) ?? 0) + dt : 0);
      /* her kova kendi koşulu bozulunca sıfırlanır; bir kez dolunca "tamam" olarak işaretlenir */
      const tamam = (k: string) => { if ((g!.kovalar.get(k) ?? 0) >= o.sure) g!.kovalar.set(`${k}-tamam`, 1); };
      if (m >= 60) { ekle("uzak", !ses); tamam("uzak"); }
      else if (m <= 10) { ekle("yakin", ses); tamam("yakin"); }
      else if (m >= 15 && m <= 45) { ekle("orta", (g.degisim.get("ses")?.length ?? 0) >= 3); tamam("orta"); }
      return ["uzak", "yakin", "orta"].every((k) => g!.kovalar.has(`${k}-tamam`)) ? "anlik-evet" : false;
    }
    if (o.t === "seviye") {
      const su = a.devre.parcalar.find((p) => p.tur === "su"); if (!su) return false;
      const yanik = (tur: ParcaTuru) => a.devre.parcalar.some((p) => p.tur === tur && (a.durum!.ledler.get(p.id)?.parlaklik ?? 0) >= 0.5 && !a.durum!.ledler.get(p.id)?.yandi);
      const s = su.ayar ?? 0.3, [y, sa, k] = [yanik("led-yesil"), yanik("led-sari"), yanik("led-kirmizi")];
      const kova = s > 0.8 ? "dolu" : s > 0.42 && s < 0.58 ? "orta" : s < 0.25 ? "az" : null;
      const dogru = kova === "dolu" ? y && !sa && !k : kova === "orta" ? sa && !y && !k : kova === "az" ? k && !y && !sa : false;
      if (kova) { g.kovalar.set(kova, dogru ? (g.kovalar.get(kova) ?? 0) + dt : 0); if ((g.kovalar.get(kova) ?? 0) >= o.sure) g.kovalar.set(`${kova}-tamam`, 1); }
      return ["dolu", "orta", "az"].every((x) => g!.kovalar.has(`${x}-tamam`)) ? "anlik-evet" : false;
    }
    if (o.t === "tus-nota") {
      /* basılan tuşun ardından 0,6 sn içinde doğru nota çaldıysa tuş tamam */
      const t = a.sonTus;
      if (t && g.yaklasma !== t.n) { g.yaklasma = t.n; g.kovalar.set("bekleyen", Number(t.tus) || 0); g.kovalar.set("bas", g.t); }
      const bekleyen = g.kovalar.get("bekleyen") ?? 0;
      if (bekleyen && g.t - (g.kovalar.get("bas") ?? 0) <= 600) {
        const f = a.buzzerFrekans, hedef = TUS_NOTALARI[String(bekleyen)];
        if (f && hedef && Math.abs(f - hedef) <= hedef * 0.03) { g.son.set(String(bekleyen), true); g.kovalar.set("bekleyen", 0); }
      }
      return o.tuslar.every((x) => g!.son.get(x)) ? "anlik-evet" : false;
    }
    if (o.t === "sayac") {
      const m = engelMesafesi(a);
      if (m === null) return false;
      if (m >= 80) g.uzakta = true;
      else if (m <= 50 && g.uzakta) { g.uzakta = false; g.yaklasma++; }
      /* yalnız "Ziyaretci: 3" gibi satırlardaki sayı */
      const sayi = a.lcd?.isik ? a.lcd.satirlar.filter((x) => /ziyaret/i.test(x)).join(" ").match(/\d+/g)?.map(Number) : undefined;
      if (sayi?.length) { const son = sayi[sayi.length - 1]; if (g.sayilar[g.sayilar.length - 1] !== son) g.sayilar.push(son); }
      if (g.yaklasma < 2 || g.sayilar.length < 3) return false;
      const ilk = g.sayilar[0], enSon = g.sayilar[g.sayilar.length - 1];
      /* sayı her yaklaşışta bir artmalı: döngüde durmadan artan sayaç tutmaz */
      return enSon - ilk >= 2 && enSon - ilk <= g.yaklasma + 1 ? "anlik-evet" : false;
    }
    if (o.t === "pot-servo") {
      const pot = a.devre.parcalar.find((p) => p.tur === "pot"), servo = a.devre.parcalar.find((p) => p.tur === "servo");
      const aci = servo ? a.servolar?.get(servo.id) : undefined;
      if (!pot || aci === undefined) return false;
      const ayar = pot.ayar ?? 0.5, kova = ayar < 0.2 ? "kisik" : ayar > 0.8 ? "acik" : ayar > 0.35 && ayar < 0.65 ? "orta" : null;
      /* kol, düğmenin konumuna karşılık gelen açıda mı (iki yön de kabul: map(..., 0, 180) ya da map(..., 180, 0)) */
      const uyar = Math.abs(aci - ayar * 180) <= 18 || Math.abs(aci - (1 - ayar) * 180) <= 18;
      if (kova && uyar) g.kovalar.set(kova, (g.kovalar.get(kova) ?? 0) + dt);
      return ["kisik", "orta", "acik"].every((k) => (g!.kovalar.get(k) ?? 0) >= o.sure) ? "anlik-evet" : false;
    }
    return false;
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
      const ledDugumleri = new Set(a.devre.parcalar.filter((p) => isikliMi(p.tur)).flatMap((p) => b.bacaklar.get(p.id) ?? []).filter(Boolean));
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
    case "servo-butonla": {
      const servo = a.devre.parcalar.find((p) => p.tur === "servo"), butonlar = a.devre.parcalar.filter((p) => p.tur === "buton");
      const aci = servo ? a.servolar?.get(servo.id) : undefined;
      if (!a.calisiyor || aci === undefined || !butonlar.length) return false;
      if (butonlar.some((p) => !!p.basili) !== (o.buton === "basili")) return false;
      return aci >= o.aci[0] && aci <= o.aci[1];
    }
    case "renk": {
      const r = a.calisiyor ? rgbRengi(a) : null;
      return !!r && r.parlaklik >= 0.35 && renkBenzer(r.oran, o.hedef);
    }
    case "lcd": return a.calisiyor && lcdGosteriyor(a, o.metin, o.satir);
    case "lcd-kosullu": {
      if (!a.calisiyor) return false;
      const k = o.kosul;
      if (k.ortam && a.ortam !== k.ortam) return false;
      if (k.mesafe) { const m = engelMesafesi(a); if (m === null || m < k.mesafe[0] || m > k.mesafe[1]) return false; }
      if (k.buton) { const b = a.devre.parcalar.filter((p) => p.tur === "buton"); if (!b.length || b.some((p) => !!p.basili) !== (k.buton === "basili")) return false; }
      return lcdGosteriyor(a, o.metin);
    }
    case "pist-hepsi": return evet(!!a.pistSayisi && (a.pistTamam ?? 0) >= a.pistSayisi);
    case "sumo": return evet(!!a.sumo?.has(`${o.olcut}:${o.rakip}`));
    case "ortalama": {
      const o_ = ortalamaBul(a.seri); if (!o_ || o_.olcumler.length < 10) return evet(false);
      const ort = o_.olcumler.reduce((x, y) => x + y, 0) / o_.olcumler.length;
      return evet(Math.abs(ort - o_.yazilan) <= 0.1 && new Set(o_.olcumler).size >= 2);
    }
    case "sirali-kirpma": case "pot-servo": case "park": case "sayac": case "seviye": case "tus-nota": return false;
  }
}
