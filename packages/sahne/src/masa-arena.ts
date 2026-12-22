/* Arena: gerçek fizik (Rapier) dünyası ile 3D robotlar arasındaki bağ.
   - Canlı: fizik gerçek zamanda ilerler, her kare kaydedilir (ağır çekim tekrar için).
   - Tekrar: kaydedilmiş kareler istenen hızda oynatılır (ağır çekim ya da görev raundu).
   Robot özellikleri (ağırlık, lastik tutuşu, bıçak) fizik modeline uygulanır. */
import * as THREE from "three";
import { Dunya } from "@sra/fizik";
import { SumoRingi } from "@sra/fizik/sumo";
import { KENSHIN_FIZIK as P } from "@sra/fizik/kenshin-parametreleri";
import { kenshinOzellikUygula, type KenshinFizik } from "@sra/fizik/kenshin";
import type { RauntSonucu } from "@sra/robot-motoru";
import { kenshin, type KenshinModeli } from "./kenshin-ayrintili";
import { murekkeple, Ok, Toz, type Sahne } from "./masa";

export interface Ozellik { kutle: number; tutus: number; bicak: boolean }
export const STANDART: Ozellik = { kutle: 0.47, tutus: 1.0, bicak: true };
export interface Yerlesim { x: number; z: number; yon: number }
export interface RobotKaresi { p: [number, number, number]; q: [number, number, number, number]; ta: [number, number]; yuk?: [number, number]; kalkti: boolean; dustu: boolean }
export interface Kare { t: number; temas: boolean; robotlar: RobotKaresi[] }
export type Surucu = (t: number, i: number) => [number, number];

const AGIRLIK = (k: number) => k * 9.81;
export const RENKLER = [0x7b5cff, 0xd7262e] as const;

export class Arena {
  dunya?: Dunya;
  ring?: SumoRingi;
  fizik: KenshinFizik[] = [];
  readonly modeller: KenshinModeli[];
  readonly yukOklari: Ok[][] = [];
  readonly toz = new Toz();
  ozellikler: Ozellik[] = [STANDART, STANDART];
  kayit: Kare[] = [];
  mod: "dur" | "canli" | "tekrar" = "dur";
  surucu: Surucu = () => [0, 0];
  /** canlı koşu ne zaman biter (sn); bitince çağrılır */
  sure = 6;
  bitince: ((k: Kare[]) => void) | null = null;
  /** her karede (canlı ya da tekrar) çağrılır */
  karede: ((k: Kare) => void) | null = null;
  okGoster = true;
  /** fizik motoru (WebAssembly) açılamazsa çağrılır */
  fizikYok: ((e: unknown) => void) | null = null;
  private tekrarKareleri: Kare[] = []; private tekrarT = 0; private tekrarHiz = 1; private tekrarBitis = 0; private tekrarBitti: (() => void) | null = null;
  private oncekiTemas = false;
  private kurNo = 0;

  /** bayraklar görünür ve maç başında (ilk 0,3 sn) açılır; ders sahnesinde kapalı ve gizli */
  readonly bayrakAcilisi: boolean;

  constructor(readonly sahne: Sahne, secenek: { renkler?: readonly number[]; bayrak?: boolean } = {}) {
    this.bayrakAcilisi = !!secenek.bayrak;
    this.modeller = (secenek.renkler ?? RENKLER).map((r) => { const m = kenshin(r); m.bayraklar(1); m.bayrakGorunur(this.bayrakAcilisi); murekkeple(m.kok, 35, 0.42); sahne.sahne.add(m.kok); return m; });
    for (let i = 0; i < 2; i++) {
      const oklar = [new Ok(0x18a058, 0.0018), new Ok(0x18a058, 0.0018)];
      oklar.forEach((o) => sahne.sahne.add(o.kok)); this.yukOklari.push(oklar);
    }
    sahne.sahne.add(this.toz.kok);
  }

  /** dünyayı kurar; robotlar verilen yerlerde, verilen özelliklerle */
  async kur(yerler: Yerlesim[], ozellikler: Ozellik[] = [STANDART, STANDART]) {
    const no = ++this.kurNo;
    this.mod = "dur";
    let d: Dunya;
    try { d = await Dunya.kur({ adim: 1 / 250 }); }
    catch (e) { this.fizikYok?.(e); throw e; }
    if (no !== this.kurNo) { d.yokEt(); return; }
    this.dunya?.yokEt();
    this.dunya = d;
    this.ring = new SumoRingi(d);
    this.ozellikler = ozellikler;
    this.fizik = yerler.map((y, i) => {
      const k = this.ring!.ekle({ x: y.x, z: y.z }, y.yon);
      ozellikUygula(d, k, ozellikler[i] ?? STANDART);
      return k;
    });
    this.modeller.forEach((m, i) => { m.kok.visible = i < yerler.length; m.parcalar.bicak.visible = (ozellikler[i] ?? STANDART).bicak; });
    d.zamanIlerle(0.3, undefined, 200);
    this.kayit = [];
    this.oncekiTemas = false;
    this.kareAl(true);
  }

  /** canlı koşuyu başlat */
  baslat(surucu: Surucu, sure = 6, bitince: ((k: Kare[]) => void) | null = null) {
    if (!this.dunya) return;
    this.surucu = surucu; this.sure = sure; this.bitince = bitince;
    this.kayit = [];
    this.dusmeAnlari.clear();
    this.baslangicZamani = this.dunya.zaman;
    this.mod = "canli";
  }
  private baslangicZamani = 0;
  get gecen() { return this.dunya ? this.dunya.zaman - this.baslangicZamani : 0; }
  durdur() { this.mod = "dur"; this.fizik.forEach((k) => k.surus(0, 0)); }

  /** kaydedilmiş kareleri oynat: hiz 1 gerçek zaman, 0,2 ağır çekim */
  tekrarOynat(kareler: Kare[], hiz = 1, bas = 0, bit = Infinity, bitince: (() => void) | null = null) {
    if (!kareler.length) return;
    this.tekrarKareleri = kareler; this.tekrarHiz = hiz;
    this.tekrarT = Math.max(kareler[0].t, bas); this.tekrarBitis = Math.min(kareler[kareler.length - 1].t, bit);
    this.tekrarBitti = bitince; this.mod = "tekrar"; this.oncekiTemas = false;
    this.modeller.forEach((m, i) => { m.kok.visible = i < kareler[0].robotlar.length; });
  }
  tekrarHizi(h: number) { this.tekrarHiz = h; }

  /** yalnız sınama için: fizik zamanını hızlandırır (?hiz=4) */
  zamanCarpani = Number(new URLSearchParams(location.search).get("hiz")) || 1;
  ilerle(dt: number) {
    dt *= this.zamanCarpani;
    this.toz.guncelle(dt);
    if (this.mod === "canli" && this.dunya) {
      const d = this.dunya;
      /* biri düşünce maç biter: motorlar durur, düşüş fizikle sürer */
      const bitti = this.dusmeAnlari.size > 0;
      d.zamanIlerle(dt, () => { this.fizik.forEach((k, i) => { const [a, b] = bitti ? [0, 0] : this.surucu(this.gecen, i); k.surus(a, b); }); return undefined; }, 30 * this.zamanCarpani);
      const k = this.kareAl();
      const dusus = [...this.dusmeAnlari.values()].some((t0) => this.gecen - t0 > 0.9);
      if (this.gecen >= this.sure || (k.robotlar.some((r) => r.dustu) && dusus)) {
        this.durdur();
        const b = this.bitince; this.bitince = null; b?.(this.kayit);
      }
    } else if (this.mod === "tekrar") {
      this.tekrarT += dt * this.tekrarHiz;
      const k = karedeki(this.tekrarKareleri, Math.min(this.tekrarT, this.tekrarBitis));
      this.goster(k);
      /* tekrarda çarpışma: temasın başladığı karede toz ve sarsıntı (hız, son iki kareden) */
      if (k.temas && !this.oncekiTemas && k.robotlar.length > 1) {
        const once = karedeki(this.tekrarKareleri, Math.max(this.tekrarKareleri[0].t, k.t - 0.04));
        const dt = Math.max(1e-3, k.t - once.t), [a, b] = k.robotlar, [a0, b0] = once.robotlar;
        const hiz = Math.hypot((a.p[0] - a0.p[0] - b.p[0] + b0.p[0]) / dt, (a.p[2] - a0.p[2] - b.p[2] + b0.p[2]) / dt);
        if (hiz > 0.25) { this.toz.patlat(new THREE.Vector3((a.p[0] + b.p[0]) / 2, 0.03, (a.p[2] + b.p[2]) / 2), Math.round(8 + hiz * 10)); this.sahne.sars(Math.min(1, hiz / 2.5)); }
      }
      this.oncekiTemas = k.temas;
      if (this.tekrarT >= this.tekrarBitis) { this.mod = "dur"; const b = this.tekrarBitti; this.tekrarBitti = null; b?.(); }
    }
  }
  private dusmeAnlari = new Map<number, number>();

  /** fizikten kare al, kaydet ve göster */
  private kareAl(sadeceGoster = false): Kare {
    const ring = this.ring!;
    const temas = this.fizik.length > 1 && ring.temasta(this.fizik[0], this.fizik[1]);
    const k: Kare = {
      t: this.gecen, temas,
      robotlar: this.fizik.map((f, i) => {
        const p = f.konum, q = f.donme, yuk = f.tekerYuku(), dustu = ring.dustu(f);
        if (dustu && !this.dusmeAnlari.has(i)) this.dusmeAnlari.set(i, this.gecen);
        const kutle = (this.ozellikler[i] ?? STANDART).kutle;
        return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w], ta: [f.tekerAcisi[0] * P.tekerYaricap * 1000, f.tekerAcisi[1] * P.tekerYaricap * 1000], yuk, kalkti: yuk[0] + yuk[1] < 0.5 * AGIRLIK(kutle), dustu };
      })
    };
    if (!sadeceGoster) {
      this.kayit.push(k);
      if (temas && !this.oncekiTemas && this.fizik.length > 1) this.carpisma(this.fizik[0], this.fizik[1]);
      this.oncekiTemas = temas;
    } else this.dusmeAnlari.clear();
    this.goster(k);
    return k;
  }
  private carpisma(a: KenshinFizik, b: KenshinFizik) {
    const va = a.govde.linvel(), vb = b.govde.linvel();
    const hiz = Math.hypot(va.x - vb.x, va.z - vb.z);
    if (hiz < 0.25) return;
    const pa = a.konum, pb = b.konum;
    this.toz.patlat(new THREE.Vector3((pa.x + pb.x) / 2, 0.03, (pa.z + pb.z) / 2), Math.round(8 + hiz * 10));
    this.sahne.sars(Math.min(1, hiz / 2.5));
  }

  /** bir kareyi robot modellerine uygula */
  goster(k: Kare) {
    const q = new THREE.Quaternion(), v = new THREE.Vector3();
    k.robotlar.forEach((r, i) => {
      const m = this.modeller[i]; if (!m) return;
      m.kok.position.set(...r.p); m.kok.quaternion.copy(q.set(...r.q));
      m.tekerleriDondur(r.ta[0], r.ta[1]);
      if (this.bayrakAcilisi) m.bayraklar(k.t / 0.3);
      /* teker yükü okları: tekerin yere değdiği noktadan aşağı, boy kuvvetle orantılı (1 N ≈ 1,6 cm) */
      const oklar = this.yukOklari[i];
      oklar.forEach((o, j) => {
        if (!this.okGoster || !r.yuk || !m.kok.visible) { o.kok.visible = false; return; }
        const s = j ? 1 : -1;
        v.set(P.tekerX, 0, s * P.tekerZ).applyQuaternion(q).add(m.kok.position);
        const boy = r.yuk[j] * 0.016;
        o.ayarla(new THREE.Vector3(v.x, v.y + boy + 0.002, v.z), new THREE.Vector3(0, -1, 0), boy);
      });
    });
    this.karede?.(k);
  }
}

/** t anındaki kare: iki kayıt arasında konum ve teker doğrusal, dönme küresel ara değerle (lig kareleri 20 ms aralıklı) */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
export function karedeki(k: Kare[], t: number): Kare {
  let lo = 0, hi = k.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (k[m].t <= t) lo = m; else hi = m - 1; }
  const a = k[lo], b = k[lo + 1];
  if (!b || t <= a.t || b.t <= a.t) return a;
  const f = Math.min(1, (t - a.t) / (b.t - a.t)), ara = (x: number, y: number) => x + (y - x) * f;
  return {
    t, temas: a.temas,
    robotlar: a.robotlar.map((r, i) => {
      const s = b.robotlar[i]; if (!s) return r;
      qa.set(...r.q).slerp(qb.set(...s.q), f);
      return { ...r, p: [ara(r.p[0], s.p[0]), ara(r.p[1], s.p[1]), ara(r.p[2], s.p[2])], q: [qa.x, qa.y, qa.z, qa.w], ta: [ara(r.ta[0], s.ta[0]), ara(r.ta[1], s.ta[1])] };
    })
  };
}

/** robota ağırlık, lastik tutuşu ve bıçak uygula */
export function ozellikUygula(d: Dunya, k: KenshinFizik, o: Ozellik) { kenshinOzellikUygula(d, k, { kutle: o.kutle, tutus: o.tutus, bicak: o.bicak }); }

/** Ligdeki/fizikli raunt sonucunu (mm, lig ekseni) arenanın kare biçimine çevirir */
export function rauntKareleri(s: RauntSonucu): Kare[] {
  return s.kareler.map((k) => ({
    t: k.t, temas: k.temas,
    robotlar: k.robotlar.map((r) => ({
      p: [r.x / 1000, r.poz?.y ?? 0.025, -r.y / 1000] as [number, number, number],
      q: (r.poz?.q ?? [0, Math.sin(r.yon / 2), 0, Math.cos(r.yon / 2)]) as [number, number, number, number],
      ta: [r.solYol, r.sagYol] as [number, number],
      kalkti: !!r.kaldirildi, dustu: !!r.dustu
    }))
  }));
}
