/* Veriden kurulan bölge: gerçek arazi + yerleşim dosyası. Bütün yeni bölgeler bu sınıfla kurulur; bölgeye özel kod yazılmaz. */
import * as THREE from "three";
import type { Bolge, BolgeHaritasi, Engel, Etkilesim, Giris, HaritaYeri } from "../bolge/bolge";
import { AraziVerisi, yolUzunluklari, yolaUzaklik, yolNoktasi, rastgele, type BolgeDosyasi } from "./arazi";
import { araziAgi, agAyari, ufukAgi } from "./araziAgi";
import { zeminRengi } from "./boya";
import { detayDokusu, zeminDokusu, zeminMalzemesi, type Zemin } from "./zeminDokusu";
import { Cimen, cimenAyari } from "./cimen";
import { kiyiDokusu, suMalzemesi, suSeviyesi, suYuzu, type SuSeviyesi } from "./su";
import { bitkiDagit, type BitkiYeri, type BosAlan } from "./bitki";
import { KODLA_AGACLAR, agacCogalt, type KodlaAgac } from "./agaclar";
import { Gok } from "./gok";
import { kopruKur, egriKopruKur, kapiKur, demiryoluKur, type Kopru } from "./yapilar";
import type { Yerlesim, XZ } from "./yerlesim";
import { kanvas } from "../cekirdek/dokular";

export interface BolgeKaynagi {
  dosya: BolgeDosyasi;
  arazi: AraziVerisi;
  /** geniş alanın kaba yüksekliği (oyun metresi, bölgenin en alçak noktasına göre) */
  ufuk?: { N: number; boyut: number; h: Float32Array };
}
/** model yükleyici: oyunda glb dosyaları, testte boş */
export type ModelYukleyici = (yol: string, boy: number) => Promise<THREE.Object3D>;
export type Cogaltici = (yol: string, yerler: BitkiYeri[], golge: boolean) => Promise<THREE.Object3D>;
/** canlı: her karede güncellenen kişi ya da sürü */
export interface Canli { kok: THREE.Object3D; guncelle(dt: number, t: number, yukseklik: (x: number, z: number) => number): void }
export interface CanliYukleyici {
  kisi(model: string, ad: string): Promise<Canli>;
  suru(model: string, merkez: [number, number], yaricap: number, adet: number): Promise<Canli>;
  /** sürüyü bekleyen yetişkin Kangallar */
  kopek(boy: number): Promise<Canli>;
}

export class VeriBolgesi implements Bolge {
  readonly ad: Bolge["ad"];
  readonly baslik: string;
  readonly soguk: boolean;
  readonly isik: { parlama: number; pozlama: number };
  readonly sahne = new THREE.Scene();
  readonly engeller: Engel[] = [];
  readonly etkilesimler: Etkilesim[] = [];
  readonly girisler: Record<string, Giris> = {};
  readonly arazi: AraziVerisi;
  readonly gok: Gok;
  readonly su: SuSeviyesi | null = null;
  /** su yüzünün yüksekliği (göl ya da nehir); su yoksa arazi */
  suYuksekligi(x: number, z: number): number { return this.su ? this.su.seviye(x, z) : this.yukseklik(x, z); }
  readonly kopru: Kopru | null = null;
  private eksen: [number, number][] | null = null;
  /** adı olan nesneler (oyun durumu gösterir/gizler) */
  readonly nesneler = new Map<string, THREE.Object3D>();
  private isiklar: { tur: "gece" | "ates"; guc: number; isik: THREE.PointLight }[] = [];
  private yollar = new Map<string, { noktalar: XZ[]; uzun: number[]; yari: number }>();
  private zemin: Zemin | null = null;
  private cimen: Cimen | null = null;
  private suM: ReturnType<typeof suMalzemesi> | null = null;
  private suDoku: THREE.Texture | null = null;
  private atesBocekleri: THREE.Points | null = null;
  private canlilar: Canli[] = [];
  /** adlı kişiler (oyun konuşmada yüzlerine bakar) */
  readonly kisiler = new Map<string, Canli>();
  gece = 0.3;
  /** OpenStreetMap bina izleri (şehir dokusu için) */
  private yapiIzleri: { noktalar: [number, number][] }[] = [];

  constructor(readonly yerlesim: Yerlesim, kaynak: BolgeKaynagi, private readonly yogunluk = 1) {
    const Y = yerlesim;
    this.ad = Y.ad; this.baslik = Y.baslik; this.soguk = Y.soguk; this.isik = Y.isik;
    this.arazi = kaynak.arazi;
    this.harita = this.haritaKur();
    this.gok = new Gok(this.sahne, undefined, undefined, yogunluk < 0.6 ? 3 : 5);
    for (const [ad, g] of Object.entries(Y.girisler)) this.girisler[ad] = { konum: new THREE.Vector3(g.konum[0], 0, g.konum[1]), bakis: g.bakis };
    for (const y of Y.yollar) this.yollar.set(y.ad, { noktalar: y.noktalar, uzun: yolUzunluklari(y.noktalar), yari: y.yari });

    /* 1. arazi düzenlemeleri: nehir yatağı, yollar, düzlükler (sıra önemli) */
    const a = this.arazi;
    this.yapiIzleri = kaynak.dosya.cizgiler.yapi ?? [];
    const orta = kaynak.dosya.cizgiler.nehir?.map((c) => c.noktalar) ?? [];
    if (kaynak.dosya.suAlanlari.length && orta.length) {
      this.su = suSeviyesi(a, orta);
      a.yatakOy((x, z) => this.su!.seviye(x, z));
    }
    for (const y of Y.yollar) a.yolDuzlestir(y.noktalar, y.yari + 0.6);
    for (const d of Y.duzlukler) a.duzlestir(d.konum[0], d.konum[1], d.r, d.gecis);

    /* 2. köprü: güvertesi yürünebilir */
    if (Y.kopru && "osm" in Y.kopru) {
      /* gerçek köprü: ekseni OpenStreetMap'teki çizgisinden */
      const c = kaynak.dosya.cizgiler.kopru?.find((k) => k.ad === (Y.kopru as { osm: string }).osm);
      if (c) {
        const orta = c.noktalar[Math.floor(c.noktalar.length / 2)];
        const su = this.su ? this.su.seviye(orta[0], orta[1]) : a.yukseklik(orta[0], orta[1]);
        this.eksen = c.noktalar;
        this.kopru = egriKopruKur(c.noktalar, (x, z) => a.yukseklik(x, z), su, Y.kopru.kemer, Y.kopru.genislik);
        this.sahne.add(this.kopru.nesne);
      }
    } else if (Y.kopru) {
      const { bas, son } = Y.kopru;
      const su = this.su ? this.su.seviye((bas[0] + son[0]) / 2, (bas[1] + son[1]) / 2) : a.yukseklik(bas[0], bas[1]);
      this.kopru = kopruKur(bas, son, a.yukseklik(bas[0], bas[1]), a.yukseklik(son[0], son[1]), su, Y.kopru.genislik);
      this.sahne.add(this.kopru.nesne);
    }

    /* 3. arazi ağı ve ufuk: zemin bölgenin tamamına boyanmış dokudan (yollar düzgün kenarlı), yakında ayrıntı dokusu */
    const zemin = zeminDokusu(a, Y.mevsim, [...this.yollar.values()].map((y) => ({ noktalar: y.noktalar, yari: y.yari })), yogunluk < 0.6 ? 512 : 1024);
    this.zemin = zemin;
    const malzeme = zeminMalzemesi(zemin.doku, detayDokusu(), a.boyut);
    this.sahne.add(araziAgi(a, null, agAyari(yogunluk), malzeme));
    if (kaynak.ufuk) this.sahne.add(ufukAgi(kaynak.ufuk, a.boyut, (y, egim, cik) => zeminRengi({ sinif: 30, egim, su: 99, yol: 99, x: y * 7.1, z: egim * 13 }, Y.mevsim, cik), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })));

    /* 4. su yüzü */
    if (this.su) {
      this.suDoku = suNormali(); this.suDoku.repeat.set(1, 1);
      this.suM = suMalzemesi(Y.suRengi ?? 0x4a8a94, this.suDoku, kiyiDokusu(a.boyut, (x, z) => a.suUzakligi(x, z), yogunluk < 0.6 ? 256 : 512));
      this.sahne.add(suYuzu(kaynak.dosya.suAlanlari, (x, z) => this.su!.seviye(x, z), a.boyut / 2 + 30, this.suM.malzeme));
    }
    if (Y.raylar) this.sahne.add(demiryoluKur(Y.raylar, (x, z) => a.yukseklik(x, z), () => true));
    if (Y.demiryolu) this.sahne.add(demiryoluKur((kaynak.dosya.cizgiler.demiryolu ?? []).map((c) => c.noktalar), (x, z) => a.yukseklik(x, z), (x, z) => a.icinde(x, z, 2) && a.suUzakligi(x, z) > 1));

    /* 5. etkileşimler ve ışıklar */
    for (const e of Y.etkilesimler) { const p = Y.yerler[e.yer]; this.etkilesimler.push({ ad: e.ad, konum: new THREE.Vector3(p[0], 0, p[1]), yaricap: e.yaricap }); }
    for (const l of Y.isiklar) {
      const isik = new THREE.PointLight(l.renk, 0, l.mesafe, 1.7); isik.castShadow = false;
      isik.position.set(l.konum[0], this.yukseklik(l.konum[0], l.konum[1]) + l.yukseklik, l.konum[1]);
      this.sahne.add(isik); this.isiklar.push({ tur: l.tur, guc: l.guc, isik });
    }
    if (Y.atesBocekleri) this.atesBocekleri = this.atesBocekleriKur(Y.atesBocekleri);
  }

  /** modeller ve bitki örtüsü (asenkron) */
  async doldur(model: ModelYukleyici, cogalt: Cogaltici, canli?: CanliYukleyici) {
    const Y = this.yerlesim, a = this.arazi;
    if (canli) {
      for (const k of Y.kisiler ?? []) {
        const c = await canli.kisi(k.model, k.ad);
        c.kok.position.set(k.konum[0], this.yukseklik(k.konum[0], k.konum[1]), k.konum[1]); c.kok.rotation.y = k.aci;
        this.engeller.push({ x: k.konum[0], z: k.konum[1], r: 0.45 });
        this.sahne.add(c.kok); this.canlilar.push(c); this.kisiler.set(k.ad, c);
      }
      for (const s of Y.surular ?? []) { const c = await canli.suru(s.model, s.merkez, s.yaricap, s.adet); this.sahne.add(c.kok); this.canlilar.push(c); }
      for (const k of Y.kopekler ?? []) {
        const c = await canli.kopek(k.boy);
        c.kok.position.set(k.konum[0], this.yukseklik(k.konum[0], k.konum[1]), k.konum[1]); c.kok.rotation.y = k.aci;
        this.engeller.push({ x: k.konum[0], z: k.konum[1], r: 0.6 });
        this.sahne.add(c.kok); this.canlilar.push(c);
      }
    }
    for (const n of Y.nesneler) {
      const o = n.model === "kapi" ? kapiKur() : await model(n.model, n.boy);
      o.position.set(n.konum[0], this.yukseklik(n.konum[0], n.konum[1]) + (n.yukari ?? 0), n.konum[1]);
      o.rotation.y = n.aci ?? 0;
      o.visible = !n.gizli;
      if (n.engel) this.engeller.push({ x: n.konum[0], z: n.konum[1], r: n.engel, nesne: o });
      if (n.ad) this.nesneler.set(n.ad, o);
      this.sahne.add(o);
    }
    for (const e of Y.engeller ?? []) this.engeller.push({ x: e.konum[0], z: e.konum[1], r: e.r });
    if (Y.binalar) this.sehirKur(Y.binalar, this.yapiIzleri);
    const bos: BosAlan[] = Object.entries(Y.bosYerler).map(([ad, r]) => { const p = Y.yerler[ad]; return { x: p[0], z: p[1], r }; });
    for (const k of Y.kisiler ?? []) bos.push({ x: k.konum[0], z: k.konum[1], r: 3 });
    for (const s of Y.surular ?? []) bos.push({ x: s.merkez[0], z: s.merkez[1], r: s.yaricap * 0.8 });
    for (const n of Y.nesneler) bos.push({ x: n.konum[0], z: n.konum[1], r: (n.engel ?? 0) + 2 });
    if (this.kopru) for (const u of [-this.kopru.uzunluk / 2, this.kopru.uzunluk / 2]) { const p = this.kopruUcu(u); bos.push({ x: p[0], z: p[1], r: 5 }); }
    /* oyuncunun çevresinde çimen: boş alanlarda ve engellerin (yapı, ağaç) dibinde bitmez */
    if (this.zemin && Y.mevsim !== "kis") {
      const engeller = this.engeller;
      this.cimen = new Cimen(a, this.zemin, cimenAyari(this.yogunluk), (x, z) => bos.some((b) => (x - b.x) ** 2 + (z - b.z) ** 2 < b.r * b.r) || engeller.some((e) => (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + 0.3) ** 2));
      this.sahne.add(this.cimen.nesne);
    }
    const s = a.boyut / 2, alan = { x0: -s, x1: s, z0: -s, z1: s };
    const S = Y.sinir;
    for (const k of Y.bitkiler) {
      const yakin = k.yakin !== undefined ? { x0: Math.max(-s, S.x0 - k.yakin), x1: Math.min(s, S.x1 + k.yakin), z0: Math.max(-s, S.z0 - k.yakin), z1: Math.min(s, S.z1 + k.yakin) } : alan;
      const yerler = bitkiDagit(a, k, this.yogunluk, bos, (x, z) => this.yolaUzaklik(x, z), yakin, (ad, x, z) => this.yolda(ad, x, z)?.d ?? Infinity);
      const gruplar = new Map<string, BitkiYeri[]>();
      for (const y of yerler) { const g = gruplar.get(y.model) ?? []; g.push(y); gruplar.set(y.model, g); }
      for (const [m, liste] of gruplar) {
        this.sahne.add((KODLA_AGACLAR as readonly string[]).includes(m) ? agacCogalt(m as KodlaAgac, liste, Y.mevsim, k.golge !== false) : await cogalt(m, liste, k.golge !== false));
      }
      /* çarpışma yalnız dolaşılan alanın çevresindeki ağaçlar için */
      if (k.engel) for (const y of yerler) if (y.x > S.x0 - 6 && y.x < S.x1 + 6 && y.z > S.z0 - 6 && y.z < S.z1 + 6) this.engeller.push({ x: y.x, z: y.z, r: k.engel * (y.boy / k.boy[1]) + 0.15 });
    }
  }

  /** OSM bina izlerinden şehir: her iz tabanında bir kutu, düz dam ve korkuluk; hepsi tek ağda (az çizim çağrısı) */
  private sehirKur(B: NonNullable<Yerlesim["binalar"]>, izler: { noktalar: [number, number][] }[]) {
    const a = this.arazi, S = this.yerlesim.sinir, kenar = 60;
    const konumlar: number[] = [], renkler: number[] = [], indis: number[] = [];
    const renk = new THREE.Color();
    let tohum = 11;
    const rastgele = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
    for (const iz of izler) {
      const p = iz.noktalar.slice(0, iz.noktalar[0][0] === iz.noktalar[iz.noktalar.length - 1][0] && iz.noktalar[0][1] === iz.noktalar[iz.noktalar.length - 1][1] ? -1 : undefined);
      if (p.length < 3 || p.length > 40) continue;
      const cx = p.reduce((t, q) => t + q[0], 0) / p.length, cz = p.reduce((t, q) => t + q[1], 0) / p.length;
      if (cx < S.x0 - kenar || cx > S.x1 + kenar || cz < S.z0 - kenar || cz > S.z1 + kenar) continue;
      if (B.bosluk.some((b) => Math.hypot(cx - b.konum[0], cz - b.konum[1]) < b.r)) continue;
      if (this.yolaUzaklik(cx, cz) < 2 || a.suUzakligi(cx, cz) < 3) continue;
      let alan = 0; for (let i = 0; i < p.length; i++) { const [x1, z1] = p[i], [x2, z2] = p[(i + 1) % p.length]; alan += x1 * z2 - x2 * z1; }
      if (Math.abs(alan) / 2 < 6) continue;
      const kat = B.kat[0] + Math.floor(rastgele() * (B.kat[1] - B.kat[0] + 1)), h = kat * B.katYuksekligi;
      const taban = Math.min(...p.map(([x, z]) => a.yukseklik(x, z))) - 0.5, tavan = Math.max(...p.map(([x, z]) => a.yukseklik(x, z))) + h;
      renk.set(B.renkler[Math.floor(rastgele() * B.renkler.length)]).convertSRGBToLinear();
      const r = renk.r, g = renk.g, b = renk.b;
      const ekle = (x: number, y: number, z: number, k: number) => { konumlar.push(x, y, z); renkler.push(r * k, g * k, b * k); return konumlar.length / 3 - 1; };
      /* duvarlar: kenar başına bir dörtgen; pencere sıraları için koyu bant */
      const ccw = alan > 0;
      for (let i = 0; i < p.length; i++) {
        const [x1, z1] = p[i], [x2, z2] = p[(i + 1) % p.length];
        const golge = 0.78 + 0.22 * Math.abs(Math.cos(Math.atan2(z2 - z1, x2 - x1) + 0.6));
        const i0 = ekle(x1, taban, z1, golge), i1 = ekle(x2, taban, z2, golge), i2 = ekle(x2, tavan, z2, golge), i3 = ekle(x1, tavan, z1, golge);
        if (ccw) indis.push(i0, i2, i1, i0, i3, i2); else indis.push(i0, i1, i2, i0, i2, i3);
        /* pencereler: her katta duvar boyunca aralıklı koyu dikdörtgenler */
        const L = Math.hypot(x2 - x1, z2 - z1), adet = Math.floor(L / 2.6);
        if (adet > 0) {
          const ux = (x2 - x1) / L, uz = (z2 - z1) / L, nx = uz * (ccw ? 0.04 : -0.04), nz = -ux * (ccw ? 0.04 : -0.04);
          for (let k = 0; k < kat; k++) {
            const y0 = tavan - h + k * B.katYuksekligi + B.katYuksekligi * 0.35, y1 = y0 + B.katYuksekligi * 0.42;
            for (let w = 0; w < adet; w++) {
              const m0 = (L / adet) * (w + 0.5) - 0.45, m1 = m0 + 0.9;
              const ax = x1 + ux * m0 + nx, az = z1 + uz * m0 + nz, bx = x1 + ux * m1 + nx, bz = z1 + uz * m1 + nz;
              const j0 = ekle(ax, y0, az, 0.42), j1 = ekle(bx, y0, bz, 0.42), j2 = ekle(bx, y1, bz, 0.42), j3 = ekle(ax, y1, az, 0.42);
              if (ccw) indis.push(j0, j2, j1, j0, j3, j2); else indis.push(j0, j1, j2, j0, j2, j3);
            }
          }
        }
      }
      /* dam: yelpaze üçgenleme (izler çoğunlukla dışbükey) */
      /* dam: düz beton ya da kiremit rengi */
      const dr = r, dg = g, db = b;
      const damRengi = rastgele() < 0.45 ? [0.36, 0.17, 0.11] : [0.42, 0.4, 0.37];
      const damEkle = (x: number, y: number, z: number) => { konumlar.push(x, y, z); renkler.push(damRengi[0], damRengi[1], damRengi[2]); return konumlar.length / 3 - 1; };
      void dr; void dg; void db;
      const merkez = damEkle(cx, tavan, cz);
      const ilk = konumlar.length / 3;
      for (const [x, z] of p) damEkle(x, tavan, z);
      for (let i = 0; i < p.length; i++) { const u = ilk + i, v = ilk + ((i + 1) % p.length); if (ccw) indis.push(merkez, v, u); else indis.push(merkez, u, v); }
      this.engeller.push({ x: cx, z: cz, r: Math.sqrt(Math.abs(alan) / 2 / Math.PI) * 0.9 });
    }
    if (!indis.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(konumlar, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(renkler, 3));
    geo.setIndex(indis); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, flatShading: true }));
    m.castShadow = false; m.receiveShadow = true;
    this.sahne.add(m);
  }

  /* ---------------- Bolge arayüzü ---------------- */
  yukseklik(x: number, z: number): number {
    const k = this.kopru?.yukseklik(x, z);
    return k ?? this.arazi.yukseklik(x, z);
  }
  yer(ad: string): THREE.Vector3 | null {
    const p = this.yerlesim.yerler[ad];
    return p ? new THREE.Vector3(p[0], 0, p[1]) : null;
  }
  /** en yakın yola uzaklık */
  yolaUzaklik(x: number, z: number): number {
    let en = Infinity;
    for (const y of this.yollar.values()) { const d = yolaUzaklik(y.noktalar, y.uzun, x, z).d - y.yari + 1.4; if (d < en) en = d; }
    return en;
  }
  /** adlı yolda konum: yola uzaklık ve baştan kat edilen yol */
  yolda(ad: string, x: number, z: number): { d: number; s: number } | null {
    const y = this.yollar.get(ad);
    return y ? yolaUzaklik(y.noktalar, y.uzun, x, z) : null;
  }
  /** adlı yolun baştan `oran` kadar ilerisindeki nokta (0–1) */
  yolNoktasi(ad: string, oran: number): { x: number; z: number } | null {
    const y = this.yollar.get(ad); if (!y) return null;
    const [x, z] = yolNoktasi(y.noktalar, y.uzun, oran * y.uzun[y.uzun.length - 1]);
    return { x, z };
  }
  carpisma(p: THREE.Vector3, r = 0.35) {
    const S = this.yerlesim.sinir;
    p.x = Math.max(S.x0, Math.min(S.x1, p.x)); p.z = Math.max(S.z0, Math.min(S.z1, p.z));
    for (const e of this.engeller) {
      if (e.nesne && !e.nesne.visible) continue;
      const dx = p.x - e.x, dz = p.z - e.z, m = e.r + r;
      if (Math.abs(dx) > m || Math.abs(dz) > m) continue;
      const d = Math.hypot(dx, dz);
      if (d < m && d > 1e-4) { p.x = e.x + (dx / d) * m; p.z = e.z + (dz / d) * m; }
    }
    const k = this.kopru, ky = k?.yerel(p.x, p.z);
    if (k && ky && Math.abs(ky.u) <= k.uzunluk / 2 + 0.3 && Math.abs(ky.v) <= k.genislik / 2 + 0.8) {
      /* köprüde: korkuluğun içinde kal */
      const sinir = k.genislik / 2 - r - 0.2;
      if (Math.abs(ky.v) > sinir) {
        const fazla = ky.v - Math.sign(ky.v) * sinir, [ux, uz] = k.yon(ky.u);
        /* enine yön (−uz, ux) */
        p.x -= -uz * fazla; p.z -= ux * fazla;
      }
    } else if (this.su) {
      /* derin suya girilmez: su alanından kıyıya doğru it */
      for (let i = 0; i < 2; i++) {
        const d = this.arazi.suUzakligi(p.x, p.z), pay = 0.6 + r;
        if (!(d < pay)) break;
        const e = 0.5, gx = this.arazi.suUzakligi(p.x + e, p.z) - this.arazi.suUzakligi(p.x - e, p.z), gz = this.arazi.suUzakligi(p.x, p.z + e) - this.arazi.suUzakligi(p.x, p.z - e);
        const l = Math.hypot(gx, gz) || 1;
        p.x += (gx / l) * (pay - d); p.z += (gz / l) * (pay - d);
      }
    }
    p.y = this.yukseklik(p.x, p.z);
  }
  /** köprünün boyuna birim yönü (baştan sona) */
  private kopruYonu(): [number, number] { return this.kopru!.yon(0); }
  /** köprü ekseninde u noktası (−L/2…L/2) */
  kopruUcu(u: number): [number, number] {
    const Y = this.yerlesim.kopru!;
    if (!("osm" in Y)) { const L = this.kopru!.uzunluk, t = u / L + 0.5; return [Y.bas[0] + (Y.son[0] - Y.bas[0]) * t, Y.bas[1] + (Y.son[1] - Y.bas[1]) * t]; }
    const c = this.eksen!, s = u + this.kopru!.uzunluk / 2;
    let kalan = s;
    for (let i = 1; i < c.length; i++) { const l = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); if (kalan <= l || i === c.length - 1) { const t = Math.min(1, kalan / l); return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t]; } kalan -= l; }
    return c[c.length - 1];
  }
  /** karanlık geçit: ışığı olmayan oyuncu köprünün başında durur. Durdurulduysa true. */
  karanliktaDur(p: THREE.Vector3): boolean {
    const k = this.kopru; if (!k || !this.yerlesim.karanlikGecit) return false;
    const { u, v } = k.yerel(p.x, p.z);
    if (Math.abs(v) > k.genislik / 2 + 1 || u < -k.uzunluk / 2 + 0.5 || u > k.uzunluk / 2 + 6) return false;
    const [ux, uz] = this.kopruYonu(), fark = -k.uzunluk / 2 + 0.2 - u;
    p.x += ux * fark; p.z += uz * fark;
    p.y = this.yukseklik(p.x, p.z);
    return true;
  }

  /** Grafik kalitesi değişti (oyun yavaşlayınca kendiliğinden de): çimen ve bulutlar ona göre */
  kaliteUygula(yogunluk: number) {
    this.cimen?.ayarla(cimenAyari(yogunluk));
    this.gok.bulutKati(yogunluk < 0.6 ? 3 : 5);
  }

  guncelle(_dt: number, t: number, oyuncu: THREE.Vector3) {
    const g = this.gece;
    this.gok.guncelle(g, oyuncu);
    for (const c of this.canlilar) c.guncelle(_dt, t, (x, z) => this.yukseklik(x, z));
    if (this.suDoku) this.suDoku.offset.set(t * 0.012, t * 0.004);
    if (this.suM) { this.suM.zaman.value = t; this.suM.gokRengi.copy(this.gok.ufukRengi); }
    this.cimen?.guncelle(oyuncu, t);
    for (const l of this.isiklar) l.isik.intensity = l.tur === "gece" ? (g > 0.7 ? l.guc : 0) : l.guc * 0.75 + Math.sin(t * 11) * 0.4 + Math.sin(t * 17) * 0.3 + g * l.guc * 0.6;
    if (this.atesBocekleri) { const m = this.atesBocekleri.material as THREE.PointsMaterial; m.opacity = Math.max(0, (g - 0.6) * 2.5) * (0.75 + 0.25 * Math.sin(t * 3)); }
  }

  readonly harita: BolgeHaritasi;
  private haritaKur(): BolgeHaritasi {
    const Y = this.yerlesim, S = Y.sinir, pay = 12;
    let resim: HTMLCanvasElement | null = null;
    return {
      sinir: { x0: S.x0 - pay, x1: S.x1 + pay, z0: S.z0 - pay, z1: S.z1 + pay },
      zemin: Y.mevsim === "kis" ? "#e8eef2" : "#cbbf8a",
      kaynak: "Arazi: Copernicus DEM (© DLR e.V.), ESA WorldCover · Harita: © OpenStreetMap katkıcıları",
      ciz: (c, X, Z, olc) => {
        resim ??= this.haritaResmi();
        const s = this.arazi.boyut / 2;
        if (resim) c.drawImage(resim, X(-s), Z(-s), 2 * s * olc, 2 * s * olc);
        c.strokeStyle = "#c79a5c"; c.lineWidth = Math.max(2.5, olc * 1.8); c.setLineDash([4, 3]);
        for (const y of Y.yollar) { c.beginPath(); y.noktalar.forEach(([x, z], i) => (i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z)))); c.stroke(); }
        c.setLineDash([]);
        if (this.kopru) { const k = this.kopru; c.strokeStyle = "#8a6a48"; c.lineWidth = Math.max(4, olc * 3.4); c.beginPath(); for (let i = 0; i <= 8; i++) { const p = this.kopruUcu(-k.uzunluk / 2 + (i / 8) * k.uzunluk); i ? c.lineTo(X(p[0]), Z(p[1])) : c.moveTo(X(p[0]), Z(p[1])); } c.stroke(); }
      },
      yerler: (): HaritaYeri[] => Y.haritaYerleri.map((h) => ({ ad: h.yer, etiket: h.etiket, renk: h.renk, konum: this.yer(h.yer)! }))
    };
  }

  /** haritanın zemini: arazi renkleri, gölgelendirme, su; OpenStreetMap kaynak notu harita ekranında */
  private haritaResmi(): HTMLCanvasElement | null {
    if (typeof document === "undefined") return null;
    const n = 256, a = this.arazi, s = a.boyut / 2, cv = document.createElement("canvas"); cv.width = cv.height = n;
    const c = cv.getContext("2d"); if (!c) return null;
    const im = c.createImageData(n, n), rgb: [number, number, number] = [0, 0, 0];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = -s + ((i + 0.5) / n) * a.boyut, z = -s + ((j + 0.5) / n) * a.boyut, su = a.suUzakligi(x, z);
      const k = (j * n + i) * 4;
      if (su < 0) { im.data.set([86, 156, 196, 255], k); continue; }
      zeminRengi({ sinif: a.ortuSinifi(x, z), egim: a.egim(x, z), su, yol: 99, x, z }, this.yerlesim.mevsim, rgb);
      /* kuzeybatıdan ışık: tepeler okunur */
      const g = (a.yukseklik(x - 2, z - 2) - a.yukseklik(x + 2, z + 2)) * 0.06, l = Math.max(0.65, Math.min(1.3, 1 + g));
      im.data.set([rgb[0] * 255 * l, rgb[1] * 255 * l, rgb[2] * 255 * l, 255], k);
    }
    c.putImageData(im, 0, 0);
    return cv;
  }

  private atesBocekleriKur(t: { yol: string; genislik: number; adet: number }): THREE.Points | null {
    const y = this.yollar.get(t.yol); if (!y) return null;
    const r = rastgele(99), p = new Float32Array(t.adet * 3), L = y.uzun[y.uzun.length - 1];
    for (let i = 0; i < t.adet; i++) {
      const [x0, z0] = yolNoktasi(y.noktalar, y.uzun, r() * L), x = x0 + (r() - 0.5) * t.genislik, z = z0 + (r() - 0.5) * t.genislik;
      p.set([x, this.yukseklik(x, z) + 0.5 + r() * 2.5, z], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const doku = kanvas(64, 64, (x) => {
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    }, false);
    const m = new THREE.PointsMaterial({ color: 0xd8ff7a, size: 0.32, map: doku, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pts = new THREE.Points(g, m); this.sahne.add(pts);
    return pts;
  }
}

function suNormali(): THREE.Texture {
  return kanvas(256, 256, (c) => {
    const im = c.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const a = Math.sin((x / 256) * Math.PI * 8 + Math.sin((y / 256) * Math.PI * 4) * 1.5), b = Math.cos((y / 256) * Math.PI * 6 + Math.sin((x / 256) * Math.PI * 6));
      const i = (y * 256 + x) * 4; im.data[i] = 128 + a * 40; im.data[i + 1] = 128 + b * 40; im.data[i + 2] = 255; im.data[i + 3] = 255;
    }
    c.putImageData(im, 0, 0);
  });
}
