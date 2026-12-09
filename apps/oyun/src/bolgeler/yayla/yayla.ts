/* 2. bölüm: Divriği kapısının ötesindeki karlı yayla.
   Kapıdan girilir, maden istasyonuna yürünür; istasyondan madene eski maden izi uzanır. Büyük mBot bu izi öğrencinin programıyla izler. */
import * as THREE from "three";
import { AraziVerisi, konumGurultusu } from "../../dunya/arazi";
import { araziAgi, agAyari } from "../../dunya/araziAgi";
import { zeminRengi } from "../../dunya/boya";
import { desenDokusu, kanvas, tasDokusu } from "../../cekirdek/dokular";
import type { Bolge, BolgeHaritasi, Engel, Etkilesim, Giris } from "../../bolge/bolge";
import { cogalt, hamBoy, type Yer } from "../../varlik/varliklar";
import { YAYLA_PISTI, LABIRENT_PISTI, calistir, type Durum } from "../../lab/cizgi";
import { mbot, type MbotModeli } from "@sra/sahne/mbot";

/** benzetimin santimetresi yaylada kaç metre (mBot 17 cm → ~4 m) */
export const OLCEK = 0.24;
const ISTASYON = new THREE.Vector3(0, 0, 40);
/** izin başı: istasyonun önü */
const IZ_BASI = new THREE.Vector3(5, 0, 50);

/** benzetim koordinatı (cm) → yayla (m). x sağa, y ileriye; ileri +Z yönüne gelir */
export function cmDunya(x: number, y: number): THREE.Vector3 { return new THREE.Vector3(IZ_BASI.x - x * OLCEK, 0, IZ_BASI.z + y * OLCEK); }
/** benzetim açısı → mBot modelinin y dönüşü (model +X'e bakar) */
export function aciDunya(a: number): number { const dx = -Math.cos(a), dz = Math.sin(a); return Math.atan2(-dz, dx); }

/** kar labirenti: masa pistinin dünyadaki ölçekli kopyası (pistin +x'i doğuya, +y'si kuzeye) */
export const LABIRENT = { bas: [-30, 30] as [number, number], olcek: 0.12 };
export const labirentDunya = (x: number, y: number) => new THREE.Vector3(LABIRENT.bas[0] + x * LABIRENT.olcek, 0, LABIRENT.bas[1] - y * LABIRENT.olcek);
const LABIRENT_SON = labirentDunya(...(LABIRENT_PISTI.yol[LABIRENT_PISTI.yol.length - 1] as [number, number]));

const IZ: THREE.Vector3[] = YAYLA_PISTI.yol.map(([x, y]) => cmDunya(x, y));
const SON = IZ[IZ.length - 1];
const SON_YON = SON.clone().sub(IZ[IZ.length - 4]).setY(0).normalize();
export const MADEN = SON.clone().addScaledVector(SON_YON, 9);

function izeUzaklik(x: number, z: number) {
  let en = Infinity;
  for (let i = 1; i < IZ.length; i += 1) {
    const a = IZ[i - 1], b = IZ[i]; const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1e-9;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L));
    en = Math.min(en, Math.hypot(a.x + dx * t - x, a.z + dz * t - z));
  }
  return en;
}
/** yaylanın sınırları */
const S = { x0: -48, x1: 48, z0: -6, z1: MADEN.z + 6 };
function gurultu(x: number, z: number) { return Math.sin(x * 0.09 + 0.7) * Math.cos(z * 0.07) * 1.1 + Math.sin(x * 0.031 + z * 0.027) * 1.8 + Math.sin(x * 0.23 - z * 0.19) * 0.2; }
const yukseklikOnbellek = new Map<string, number>();
export function yaylaYukseklik(x: number, z: number): number {
  let h = gurultu(x, z) * 0.6;
  const kx = Math.max(0, Math.abs(x) - 42), kz = Math.max(0, -z - 4) + Math.max(0, z - (MADEN.z + 2));
  h += (kx * kx + kz * kz) * 0.06 + (kx + kz) * 0.4;
  /* iz, istasyon ve maden önü düzleşir */
  const k = `${Math.round(x * 2)},${Math.round(z * 2)}`;
  let d = yukseklikOnbellek.get(k);
  if (d === undefined) { d = izeUzaklik(x, z); yukseklikOnbellek.set(k, d); }
  const yakin = Math.min(d / 7, Math.hypot(x - ISTASYON.x, z - ISTASYON.z) / 12, Math.hypot(x - MADEN.x, z - MADEN.z) / 14, Math.hypot(x, z + 2) / 10, Math.max(0, Math.hypot(x + 21, z - 28) - 6) / 10, 1);
  return h * (0.15 + 0.85 * yakin);
}

function karGokyuzu(): THREE.Texture {
  return kanvas(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#8fa9c9"); g.addColorStop(0.55, "#c9d7e6"); g.addColorStop(1, "#eef3f7"); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }, false);
}
function tahtaDokusu(renk = "#7a5536"): THREE.CanvasTexture {
  return kanvas(256, 256, (c) => {
    c.fillStyle = renk; c.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) { c.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.1})`; c.fillRect(x, 0, 2, 256); for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(40,20,10,${Math.random() * 0.12})`; c.fillRect(x + 4 + Math.random() * 24, Math.random() * 256, 1.5, 12 + Math.random() * 30); } }
  });
}
function tabelaDokusu(yazi: string, alt = ""): THREE.CanvasTexture {
  return kanvas(512, 160, (c) => {
    c.fillStyle = "#6b4528"; c.fillRect(0, 0, 512, 160); c.strokeStyle = "#3f2615"; c.lineWidth = 10; c.strokeRect(5, 5, 502, 150);
    c.fillStyle = "#f6e7c8"; c.textAlign = "center"; c.font = "800 52px Lexend, sans-serif"; c.fillText(yazi, 256, alt ? 78 : 98);
    if (alt) { c.font = "600 30px Lexend, sans-serif"; c.fillText(alt, 256, 126); }
  }, false);
}

/** Divriği kapısının ötesindeki karlı yayla: maden istasyonu, eski maden izi, demir madeninin ağzı. */
export class Yayla implements Bolge {
  readonly ad = "yayla" as const;
  readonly baslik = "Divriği yaylası";
  readonly soguk = true;
  readonly isik = { parlama: 0.25, pozlama: 1 };
  readonly sahne = new THREE.Scene();
  readonly engeller: Engel[] = [];
  readonly etkilesimler: Etkilesim[] = [];
  gece = 0;
  readonly giris = new THREE.Vector3(0, 0, 2);
  readonly girisler: Record<string, Giris> = {
    kapi: { konum: new THREE.Vector3(0, 0, 2), bakis: 0 },
    istasyon: { konum: new THREE.Vector3(ISTASYON.x + 1, 0, ISTASYON.z - 6), bakis: 0 },
    labirent: { konum: new THREE.Vector3(LABIRENT_SON.x + 4.6, 0, LABIRENT_SON.z + 1.9), bakis: -1.9 },
    maden: { konum: MADEN.clone().addScaledVector(SON_YON, -9), bakis: Math.atan2(SON_YON.x, SON_YON.z) }
  };
  yer(ad: string): THREE.Vector3 | null {
    if (ad === "istasyon") return new THREE.Vector3(ISTASYON.x + 1, 0, ISTASYON.z - 3.4);
    if (ad === "maden") return MADEN.clone();
    if (ad === "geri") return new THREE.Vector3(0, 0, -3);
    if (ad === "labirent-masa") return new THREE.Vector3(LABIRENT_SON.x + 5.5, 0, LABIRENT_SON.z + 6.2);
    if (ad === "labirent") return new THREE.Vector3(LABIRENT_SON.x + 2.6, 0, LABIRENT_SON.z + 0.4);
    return null;
  }
  readonly harita: BolgeHaritasi = {
    sinir: { x0: Math.min(-14, ...IZ.map((q) => q.x)) - 8, x1: Math.max(14, ...IZ.map((q) => q.x)) + 8, z0: -10, z1: MADEN.z + 10 },
    zemin: "#dde7f0",
    ciz(c, X, Z, olc) {
      c.strokeStyle = "#1b1b20"; c.lineWidth = Math.max(3, olc * 0.6); c.beginPath();
      IZ.forEach((q, i) => (i ? c.lineTo(X(q.x), Z(q.z)) : c.moveTo(X(q.x), Z(q.z)))); c.stroke();
      c.strokeStyle = "#a9d4ea"; c.lineWidth = Math.max(3, olc * 3); c.beginPath();
      for (let x = -60; x <= 60; x += 4) { const z = 20 + Math.sin(x * 0.07) * 3; x === -60 ? c.moveTo(X(x), Z(z)) : c.lineTo(X(x), Z(z)); } c.stroke();
    },
    yerler: () => [
      { ad: "geri", etiket: "Divriği kapısı", konum: new THREE.Vector3(0, 0, -4), renk: "#c9a77c" },
      { ad: "istasyon", etiket: "Maden istasyonu", konum: ISTASYON, renk: "#ff8a3a" },
      { ad: "labirent", etiket: "Kar labirenti", konum: LABIRENT_SON, renk: "#6aa0d8" },
      { ad: "maden", etiket: "Demir madeni", konum: MADEN, renk: "#7b3a26" }
    ]
  };
  readonly istasyon = ISTASYON;
  readonly maden = MADEN;
  readonly iz = IZ;
  buyukMbot!: MbotModeli;
  private gunes = new THREE.DirectionalLight(0xf1f5ff, 1.7);
  private kar!: THREE.Points;
  private sobaIsigi = new THREE.PointLight(0xff9b4a, 2.5, 10, 1.6);

  yukseklik(x: number, z: number) { return yaylaYukseklik(x, z); }

  static async kur(yogunluk = 1): Promise<Yayla> { const y = new Yayla(yogunluk); await y.doldur(); return y; }

  private constructor(private readonly yogunluk = 1) {
    const s = this.sahne;
    s.background = karGokyuzu();
    s.fog = new THREE.Fog(0xe2e9f0, 30, 150);
    s.add(new THREE.HemisphereLight(0xdde9ff, 0xffffff, 1.25));
    this.gunes.position.set(-30, 50, 10); this.gunes.castShadow = true;
    this.gunes.shadow.mapSize.set(2048, 2048);
    Object.assign(this.gunes.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140 });
    this.gunes.shadow.bias = -0.0004;
    s.add(this.gunes, this.gunes.target);
    this.araziKur(); this.izKur(); this.dereKur(); this.kapiKur(); this.istasyonKur(); this.madenKur(); this.labirentKur(); this.karKur();
    this.mbotBasaKoy();
  }

  /** arazi: ortak arazi motoruyla (parçalı, uzaklığa göre ayrıntı), yükseklik bu bölgenin işlevinden */
  private araziKur() {
    const cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2, boyut = Math.max(S.x1 - S.x0, S.z1 - S.z0) + 120;
    const a = AraziVerisi.islevden(boyut, 257, (x, z) => yaylaYukseklik(x + cx, z + cz));
    const rgb: [number, number, number] = [0, 0, 0];
    const ag = araziAgi(a, (x, z, egim, cik) => {
      const y = a.yukseklik(x, z), r = konumGurultusu(x + cx, z + cz);
      /* karın altından görünen kaya */
      if (y > 7 && r > 0.55) zeminRengi({ sinif: 60, egim: 1, su: 99, yol: 99, x, z }, "kis", rgb);
      else zeminRengi({ sinif: 30, egim: Math.min(egim, 0.5), su: 99, yol: 99, x, z }, "kis", rgb);
      cik[0] = rgb[0]; cik[1] = rgb[1]; cik[2] = rgb[2];
    }, agAyari(this.yogunluk), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
    ag.position.set(cx, 0, cz);
    this.sahne.add(ag);
  }

  /** eski maden izi: kara boyalı iz, kesik yerlerinde kar kapatmış */
  private izKur() {
    const genis = YAYLA_PISTI.genislik * OLCEK;
    const parcalar: THREE.Vector3[][] = [[]];
    let top = 0;
    for (let i = 0; i < IZ.length; i++) {
      if (i) top += Math.hypot(YAYLA_PISTI.yol[i][0] - YAYLA_PISTI.yol[i - 1][0], YAYLA_PISTI.yol[i][1] - YAYLA_PISTI.yol[i - 1][1]);
      const kesik = YAYLA_PISTI.kesikler.some(([a, b]) => top > a && top < b);
      if (kesik) { if (parcalar[parcalar.length - 1].length) parcalar.push([]); continue; }
      parcalar[parcalar.length - 1].push(IZ[i]);
    }
    const mat = new THREE.MeshStandardMaterial({ color: 0x17161a, roughness: 0.75 });
    for (const yol of parcalar) {
      if (yol.length < 2) continue;
      const konum: number[] = [], indis: number[] = [];
      yol.forEach((q, i) => {
        const a = yol[Math.max(0, i - 1)], b = yol[Math.min(yol.length - 1, i + 1)];
        const ileri = b.clone().sub(a).setY(0).normalize(), yan = new THREE.Vector3(-ileri.z, 0, ileri.x).multiplyScalar(genis / 2);
        for (const s of [-1, 1]) { const x = q.x + yan.x * s, z = q.z + yan.z * s; konum.push(x, yaylaYukseklik(x, z) + 0.05, z); }
        if (i) { const k = i * 2; indis.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3)); g.setIndex(indis); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.sahne.add(m);
    }
    /* iz boyunca fener direkleri */
    const direk = new THREE.MeshStandardMaterial({ color: 0x4a3221, roughness: 0.9 }), fener = new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffa23a, emissiveIntensity: 1.6 });
    for (let i = 12; i < IZ.length - 6; i += 22) {
      const q = IZ[i], a = IZ[i + 1], ileri = a.clone().sub(q).setY(0).normalize(), yan = new THREE.Vector3(-ileri.z, 0, ileri.x).multiplyScalar(2.6 * (i % 44 ? 1 : -1));
      const x = q.x + yan.x, z = q.z + yan.z, y = yaylaYukseklik(x, z);
      const g = new THREE.Group();
      const d = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), direk); d.position.y = 1.2; g.add(d);
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), fener); f.position.y = 2.5; g.add(f);
      const sapka = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 4), direk); sapka.position.y = 2.76; sapka.rotation.y = Math.PI / 4; g.add(sapka);
      g.position.set(x, y, z); g.traverse((o) => (o.castShadow = true)); this.sahne.add(g);
      this.engeller.push({ x, z, r: 0.3 });
    }
  }

  private dereKur() {
    /* kapıyla istasyon arasında donmuş dere */
    const g = new THREE.PlaneGeometry(130, 4.2, 80, 1); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) + 20 + Math.sin(x * 0.07) * 3); p.setY(i, yaylaYukseklik(x, p.getZ(i)) + 0.06); }
    g.computeVertexNormals();
    const buz = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.92 }));
    buz.receiveShadow = true; this.sahne.add(buz);
  }

  private kapiKur() {
    const desen = new THREE.MeshStandardMaterial({ map: desenDokusu(), roughness: 0.8 }); desen.map!.repeat.set(2, 4);
    const tas = new THREE.MeshStandardMaterial({ map: tasDokusu("#c4a57e"), roughness: 0.85 });
    const kar = new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 0.9 });
    const g = new THREE.Group();
    for (const s of [-1, 1]) {
      const kule = new THREE.Mesh(new THREE.BoxGeometry(5, 14, 3), [tas, tas, tas, tas, desen, desen]); kule.position.set(s * 5.5, 7, 0); g.add(kule);
      const ust = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.4, 3.2), kar); ust.position.set(s * 5.5, 14.2, 0); g.add(ust);
      this.engeller.push({ x: s * 5.5, z: -4, r: 2.7 });
    }
    const kemer = new THREE.Mesh(new THREE.TorusGeometry(3, 0.7, 8, 24, Math.PI), tas); kemer.position.set(0, 9, 0); g.add(kemer);
    const lento = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 3), [tas, tas, tas, tas, desen, desen]); lento.position.set(0, 12.5, 0); g.add(lento);
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    g.position.set(0, yaylaYukseklik(0, -4) - 0.3, -4);
    this.sahne.add(g);
    /* kapının ardı: geri dönüş */
    this.etkilesimler.push({ ad: "geri", konum: new THREE.Vector3(0, 0, -3), yaricap: 2.2 });
  }

  private istasyonKur() {
    const P = ISTASYON, y0 = yaylaYukseklik(P.x, P.z);
    const tahta = new THREE.MeshStandardMaterial({ map: tahtaDokusu(), roughness: 0.9 });
    const koyu = new THREE.MeshStandardMaterial({ color: 0x3b2616, roughness: 0.9 });
    const kar = new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 0.9 });
    const g = new THREE.Group();
    const taban = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 6.5), koyu); taban.position.y = 0.2; g.add(taban);
    const govde = new THREE.Mesh(new THREE.BoxGeometry(7, 3.4, 4.6), tahta); govde.position.set(0, 2.1, -0.6); g.add(govde);
    for (const s of [-1, 1]) {
      const cati = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 3.3), koyu); cati.position.set(0, 4.35, -0.6 + s * 1.35); cati.rotation.x = -s * 0.5; g.add(cati);
      const karC = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.22, 3.25), kar); karC.position.set(0, 4.55, -0.6 + s * 1.33); karC.rotation.x = -s * 0.5; g.add(karC);
    }
    const kapi = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.08), koyu); kapi.position.set(-1.6, 1.5, 1.72); g.add(kapi);
    const pencere = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 0.06), new THREE.MeshStandardMaterial({ color: 0xffc070, emissive: 0xff9840, emissiveIntensity: 1.4 })); pencere.position.set(1.4, 2.4, 1.72); g.add(pencere);
    const baca = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), new THREE.MeshStandardMaterial({ map: tasDokusu("#8b8b8b"), roughness: 0.9 })); baca.position.set(2.4, 5, -1.4); g.add(baca);
    const tabela = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshStandardMaterial({ map: tabelaDokusu("MADEN İSTASYONU", "Divriği · 1938"), roughness: 0.8 })); tabela.position.set(0, 3.55, 1.72); g.add(tabela);
    /* maden vagonu */
    const vagon = new THREE.Group();
    const kasa = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.1), new THREE.MeshStandardMaterial({ color: 0x7a3e22, roughness: 0.6, metalness: 0.4 })); kasa.position.y = 0.75; vagon.add(kasa);
    const cevher = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), new THREE.MeshStandardMaterial({ color: 0x6e2f1f, roughness: 0.9, flatShading: true })); cevher.position.y = 1.15; cevher.scale.set(1.3, 0.5, 0.9); vagon.add(cevher);
    for (const [x, z] of [[-0.5, -0.55], [0.5, -0.55], [-0.5, 0.55], [0.5, 0.55]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), koyu); t.rotation.x = Math.PI / 2; t.position.set(x, 0.3, z); vagon.add(t); }
    vagon.position.set(-5.4, 0, 1.2); vagon.rotation.y = 0.3; g.add(vagon);
    g.traverse((o) => { o.castShadow = o.receiveShadow = true; });
    /* ön yüz (kapı, pencere, tabela) kapıdan gelen oyuncuya, kuzeye bakar */
    g.rotation.y = Math.PI;
    g.position.set(P.x, y0, P.z); this.sahne.add(g);
    this.sobaIsigi.position.set(P.x - 1.4, y0 + 2.4, P.z - 2.6); this.sahne.add(this.sobaIsigi);
    this.engeller.push({ x: P.x - 1.8, z: P.z + 0.6, r: 2.6 }, { x: P.x + 1.8, z: P.z + 0.6, r: 2.6 }, { x: P.x + 5.4, z: P.z - 1.2, r: 1.1 });
    this.etkilesimler.push({ ad: "istasyon", konum: new THREE.Vector3(P.x + 1, 0, P.z - 3.4), yaricap: 3.6 });
    /* büyük mBot: izin başında, ileriye bakarak */
    this.buyukMbot = mbot();
    this.buyukMbot.kok.scale.setScalar(0.001 * (17 * OLCEK / 0.17) * 1.0);
    this.buyukMbot.kok.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sahne.add(this.buyukMbot.kok);
  }
  /** büyük mBot izin başında, ileri bakarak bekler */
  private mbotEngeli = { x: 0, z: 0, r: 2.1 };
  mbotBasaKoy() { this.mbotKoy(calistir(YAYLA_PISTI, [], 0.001).iz[0]); const p = this.buyukMbot.kok.position; this.mbotEngeli.x = p.x; this.mbotEngeli.z = p.z; if (!this.engeller.includes(this.mbotEngeli)) this.engeller.push(this.mbotEngeli); }
  /** büyük mBot'u benzetim durumuna koy */
  mbotKoy(d: Pick<Durum, "x" | "y" | "a">) {
    const p = cmDunya(d.x, d.y);
    this.buyukMbot.kok.position.set(p.x, yaylaYukseklik(p.x, p.z) + 0.02, p.z);
    this.buyukMbot.kok.rotation.y = aciDunya(d.a);
  }

  private madenKur() {
    const M = MADEN, y0 = yaylaYukseklik(M.x, M.z), yon = Math.atan2(SON_YON.x, SON_YON.z);
    const g = new THREE.Group();
    const kaya = new THREE.MeshStandardMaterial({ color: 0x8a7867, roughness: 0.95, flatShading: true });
    const demir = new THREE.MeshStandardMaterial({ color: 0x7b3a26, roughness: 0.9, flatShading: true });
    const kar = new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 0.9, flatShading: true });
    let tohum = 3; const r = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 16; i++) {
      const a = -1.4 + (i / 15) * 2.8, d = 7 + r() * 3, s = 3 + r() * 3.5;
      const k = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 4 === 1 ? demir : kaya);
      k.position.set(Math.sin(a) * d, s * 0.45, 3 + Math.cos(a) * d * 0.6); k.rotation.set(r() * 3, r() * 3, r() * 3); g.add(k);
      if (s > 4.2) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(s * 0.6, 0), kar); c.position.copy(k.position).y += s * 0.55; c.scale.y = 0.35; g.add(c); }
    }
    /* tünel ağzı */
    const tahta = new THREE.MeshStandardMaterial({ map: tahtaDokusu("#5a3a22"), roughness: 0.9 });
    const karanlik = new THREE.Mesh(new THREE.BoxGeometry(5, 4.4, 6), new THREE.MeshBasicMaterial({ color: 0x050403 })); karanlik.position.set(0, 2.2, 4.6); g.add(karanlik);
    for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 0.5), tahta); d.position.set(s * 2.7, 2.5, 1.5); g.add(d); }
    const lento = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.6, 0.6), tahta); lento.position.set(0, 5.1, 1.5); g.add(lento);
    const tabela = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.3), new THREE.MeshStandardMaterial({ map: tabelaDokusu("DEMİR MADENİ", "Divriği"), roughness: 0.8 })); tabela.position.set(0, 6.2, 1.15); g.add(tabela);
    /* raylar tünele girer */
    const ray = new THREE.MeshStandardMaterial({ color: 0x5d5f63, roughness: 0.4, metalness: 0.7 });
    for (const s of [-1, 1]) { const rr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 9), ray); rr.position.set(s * 0.7, 0.12, 2.5); g.add(rr); }
    for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 0.25), tahta); t.position.set(0, 0.05, -1.5 + i); g.add(t); }
    const fener = new THREE.PointLight(0xffa24a, 3, 14, 1.6); fener.position.set(0, 4.4, 0.4); g.add(fener);
    const fenerKutu = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.4), new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffa23a, emissiveIntensity: 2 })); fenerKutu.position.set(0, 4.5, 1.2); g.add(fenerKutu);
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== karanlik) { o.castShadow = o.receiveShadow = true; } });
    g.position.set(M.x, y0 - 0.1, M.z); g.rotation.y = yon;
    this.sahne.add(g);
    /* madenin arkası ve yanları geçilmez */
    const ileri = SON_YON, yan = new THREE.Vector3(-ileri.z, 0, ileri.x);
    for (let i = -4; i <= 4; i++) { const p = M.clone().addScaledVector(yan, i * 2.2).addScaledVector(ileri, 4 + Math.abs(i) * 0.6); this.engeller.push({ x: p.x, z: p.z, r: 2 }); }
  }

  /** kar labirenti: koridorun iki yanında kar setleri, başta depo, sonda Selim Hoca'nın masası */
  readonly labirentSon = LABIRENT_SON;
  private labirentKur() {
    const P = LABIRENT_PISTI, k = LABIRENT.olcek, yari = (P.koridor! / 2) * k, kalin = 0.9;
    const kar = new THREE.MeshStandardMaterial({ color: 0xf2f6fa, roughness: 0.95, flatShading: true });
    const kenar = new THREE.MeshStandardMaterial({ color: 0xd9e4ee, roughness: 0.95, flatShading: true });
    const g = new THREE.Group();
    const noktalar = P.yol.map(([x, y]) => labirentDunya(x, y));
    const yon = (i: number) => noktalar[i].clone().sub(noktalar[i - 1]).normalize();
    /** köşedeki dönüş: dış yan (+1 sağ, -1 sol); uçlarda 0 */
    const disYan = (j: number) => { if (j <= 0 || j >= noktalar.length - 1) return 0; const d1 = yon(j), d2 = yon(j + 1); return -Math.sign(d1.x * d2.z - d1.z * d2.x); };
    for (let i = 1; i < noktalar.length; i++) {
      const a = noktalar[i - 1], b = noktalar[i], ileri = yon(i), L = a.distanceTo(b);
      const yan = new THREE.Vector3(-ileri.z, 0, ileri.x);
      for (const s of [-1, 1]) {
        /* köşenin dış yanındaki set köşeyi kapatacak kadar uzar, iç yanındaki bir sonraki koridora girmeden biter */
        const uc = (j: number) => { const d = disYan(j); return d === 0 ? 0 : d === s ? yari + kalin : -yari; };
        const e0 = uc(i - 1), e1 = uc(i), uzun = L + e0 + e1;
        const orta = a.clone().add(b).multiplyScalar(0.5).addScaledVector(ileri, (e1 - e0) / 2).addScaledVector(yan, s * (yari + kalin / 2));
        const set = new THREE.Mesh(new THREE.BoxGeometry(kalin, 1.5, uzun, 1, 1, 4), i % 2 ? kar : kenar);
        set.position.set(orta.x, yaylaYukseklik(orta.x, orta.z) + 0.6, orta.z);
        set.rotation.y = Math.atan2(ileri.x, ileri.z);
        g.add(set);
        for (let t = -uzun / 2; t <= uzun / 2; t += 0.9) { const q = orta.clone().addScaledVector(ileri, t); this.engeller.push({ x: q.x, z: q.z, r: kalin * 0.55 }); }
      }
    }
    /* koridorun içine düşen set parçalarını engelden çıkar: koridorda yürünebilsin */
    for (let i = this.engeller.length - 1; i >= 0; i--) {
      const e = this.engeller[i];
      let ic = false;
      for (let j = 1; j < noktalar.length && !ic; j++) {
        const a = noktalar[j - 1], b = noktalar[j], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
        const t = Math.max(0, Math.min(1, ((e.x - a.x) * dx + (e.z - a.z) * dz) / L2));
        if (Math.hypot(a.x + dx * t - e.x, a.z + dz * t - e.z) < yari) ic = true;
      }
      if (ic && e.r === kalin * 0.55) this.engeller.splice(i, 1);
    }
    /* başta depo kulübesi */
    const bas = noktalar[0], tahta = new THREE.MeshStandardMaterial({ map: tahtaDokusu("#6a4a30"), roughness: 0.9 });
    const depo = new THREE.Group();
    const govde = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 3), tahta); govde.position.y = 1.2; depo.add(govde);
    const cati = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 3.4), kar); cati.position.y = 2.55; depo.add(cati);
    const kapi = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.8, 1.4), new THREE.MeshStandardMaterial({ color: 0x2a1a10 })); kapi.position.set(1.52, 0.9, 0); depo.add(kapi);
    depo.position.set(bas.x - 2.4, yaylaYukseklik(bas.x - 2.4, bas.z), bas.z);
    g.add(depo);
    this.engeller.push({ x: bas.x - 2.4, z: bas.z, r: 1.9 });
    /* sonda Selim Hoca'nın masası */
    const masa = new THREE.Group();
    const ust = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.9), tahta); ust.position.y = 0.78; masa.add(ust);
    for (const [x, z] of [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), tahta); a.position.set(x, 0.39, z); masa.add(a); }
    const m = this.yer("labirent-masa")!;
    masa.position.set(m.x, yaylaYukseklik(m.x, m.z), m.z); masa.rotation.y = 0.4;
    g.add(masa);
    this.engeller.push({ x: m.x, z: m.z, r: 0.9 });
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.receiveShadow = true; } });
    this.sahne.add(g);
    this.etkilesimler.push({ ad: "labirent-masa", konum: m, yaricap: 3 }, { ad: "labirent", konum: this.yer("labirent")!, yaricap: 4 }, { ad: "maden", konum: MADEN.clone().addScaledVector(SON_YON, -6), yaricap: 5 });
  }
  private karKur() {
    const n = 2600, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 70; p[i * 3 + 1] = Math.random() * 26; p[i * 3 + 2] = (Math.random() - 0.5) * 70; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.kar = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.1, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, color: 0xffffff }));
    this.kar.frustumCulled = false; this.sahne.add(this.kar);
  }

  /** çamlar ve kayalar (asenkron) */
  async doldur() {
    let tohum = 11; const rnd = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
    const bos = (x: number, z: number) => izeUzaklik(x, z) > 5 && Math.hypot(x - ISTASYON.x, z - ISTASYON.z) > 11 && Math.hypot(x - MADEN.x, z - MADEN.z) > 15 && Math.hypot(x, z) > 9 && Math.hypot(x + 21, z - 28) > 14 && Math.abs(z - 20 - Math.sin(x * 0.07) * 3) > 3.5;
    const yerlestir = async (yollar: string[], adet: number, boy: [number, number], engelR: number, alan = { x0: S.x0 - 30, x1: S.x1 + 30, z0: S.z0 - 25, z1: S.z1 + 25 }) => {
      const gruplar = yollar.map(() => [] as Yer[]);
      adet = Math.round(adet * this.yogunluk);
      for (let i = 0, deneme = 0; i < adet && deneme < adet * 30; deneme++) {
        const x = alan.x0 + rnd() * (alan.x1 - alan.x0), z = alan.z0 + rnd() * (alan.z1 - alan.z0);
        if (!bos(x, z)) continue;
        const k = Math.floor(rnd() * yollar.length);
        gruplar[k].push({ x, y: yaylaYukseklik(x, z) - 0.05, z, aci: rnd() * Math.PI * 2, olcek: boy[0] + rnd() * (boy[1] - boy[0]) });
        if (engelR && x > S.x0 && x < S.x1) this.engeller.push({ x, z, r: engelR });
        i++;
      }
      for (const [k, yol] of yollar.entries()) {
        if (!gruplar[k].length) continue;
        const h = await hamBoy(yol); gruplar[k].forEach((y) => (y.olcek /= h));
        const grup = await cogalt(yol, gruplar[k]);
        /* karlı görünüm: malzemeler kopyalanıp beyaza çekilir (kıyıdaki ağaçlar etkilenmesin) */
        grup.traverse((o) => { const m = o as THREE.InstancedMesh; if (!m.isInstancedMesh) return; const kopya = (m.material as THREE.MeshStandardMaterial).clone(); kopya.color.lerp(new THREE.Color(0xe9f1f7), 0.5); m.material = kopya; });
        this.sahne.add(grup);
      }
    };
    await yerlestir(["nature_pack/PineTree_1", "nature_pack/PineTree_2", "nature_pack/PineTree_4", "nature_pack/PineTree_5"], 260, [7, 13], 0.7);
    await yerlestir(["nature_pack/Rock_1", "nature_pack/Rock_2", "nature_pack/Rock_Moss_2"], 70, [0.6, 1.8], 0.6);
  }

  carpisma(p: THREE.Vector3, r = 0.35) {
    p.x = Math.max(S.x0, Math.min(S.x1, p.x)); p.z = Math.max(S.z0, Math.min(S.z1, p.z));
    for (const e of this.engeller) {
      const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), m = e.r + r;
      if (d < m && d > 1e-4) { p.x = e.x + (dx / d) * m; p.z = e.z + (dz / d) * m; }
    }
    p.y = yaylaYukseklik(p.x, p.z);
  }

  guncelle(dt: number, t: number, oyuncu: THREE.Vector3) {
    /* gölge kamerası oyuncuyu izler */
    this.gunes.position.set(oyuncu.x - 30, oyuncu.y + 50, oyuncu.z + 10); this.gunes.target.position.copy(oyuncu);
    /* kar yağışı oyuncunun çevresinde döner */
    const p = this.kar.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) - dt * (1.6 + (i % 5) * 0.25), x = p.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.4, z = p.getZ(i);
      if (y < oyuncu.y - 3) y += 28;
      /* tanecikler oyuncunun çevresindeki 70 m'lik kutuda kalır */
      if (x - oyuncu.x > 35) x -= 70; else if (oyuncu.x - x > 35) x += 70;
      if (z - oyuncu.z > 35) z -= 70; else if (oyuncu.z - z > 35) z += 70;
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
    this.sobaIsigi.intensity = 2.3 + Math.sin(t * 9) * 0.25 + Math.sin(t * 23) * 0.15;
  }
}

