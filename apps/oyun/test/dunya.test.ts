/* Bölge altyapısı: gerçek arazi verisi okuma ve örnekleme, nehir yatağı, tohumlu bitki dağıtımı, veriden bölge kurma. */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import { AraziVerisi, ORTU, yolUzunluklari, yolaUzaklik, type BolgeDosyasi } from "../src/dunya/arazi";
import { bitkiDagit, type BitkiKurali } from "../src/dunya/bitki";
import { suSeviyesi } from "../src/dunya/su";
import { VeriBolgesi } from "../src/dunya/veriBolgesi";
import { KIZILIRMAK } from "../src/veri/bolgeler/kizilirmak";
import type { Yerlesim } from "../src/dunya/yerlesim";
import * as THREE from "three";

const KLASOR = resolve(__dirname, "../public/bolgeler/kizilirmak");
const png = (ad: string) => { const p = PNG.sync.read(readFileSync(resolve(KLASOR, ad))); return { genislik: p.width, yukseklik: p.height, veri: p.data }; };
const dosya: BolgeDosyasi = JSON.parse(readFileSync(resolve(KLASOR, "bolge.json"), "utf8"));
const yeniArazi = () => AraziVerisi.coz(dosya, png("yukseklik.png"), png("ortu.png"));

describe("gerçek arazi verisi", () => {
  const a = yeniArazi();
  it("yükseklik haritası doğru ölçekle okunur", () => {
    expect(a.N).toBe(513);
    expect(a.boyut).toBe(480);
    let en = Infinity, cok = -Infinity; for (const v of a.h) { en = Math.min(en, v); cok = Math.max(cok, v); }
    /* gerçek yükseklik farkı (hMax − hMin) × ölçek × düşey abartma */
    expect(en).toBeCloseTo(0, 3);
    expect(cok).toBeCloseTo((dosya.hMax - dosya.hMin) * dosya.olcek * dosya.dikeyAbartma, 0);
  });
  it("ızgara noktalarında örnekleme ham değeri verir, aralarda çift doğrusal", () => {
    const k = 200 * a.N + 300, x = -240 + 300 * a.adim, z = -240 + 200 * a.adim;
    expect(a.yukseklik(x, z)).toBeCloseTo(a.h[k], 4);
    const orta = a.yukseklik(x + a.adim / 2, z);
    expect(orta).toBeCloseTo((a.h[k] + a.h[k + 1]) / 2, 4);
    /* sınırın dışında kenar değeri */
    expect(a.yukseklik(9999, 0)).toBeCloseTo(a.yukseklik(240, 0), 4);
  });
  it("nehir su alanının içinde, kuzey yamaçları yüksek", () => {
    /* köprünün altındaki nehir */
    expect(a.suUzakligi(-82.5, 1.5)).toBeLessThan(0);
    expect(a.suUzakligi(-100, 40)).toBeGreaterThan(5);
    expect(a.yukseklik(-108, -112)).toBeGreaterThan(a.yukseklik(-100, 40) + 10);
  });
  it("arazi örtüsü sınıfları WorldCover kodları", () => {
    const siniflar = new Set(a.ortu);
    for (const s of siniflar) expect(Object.values(ORTU)).toContain(s);
    expect(siniflar.has(ORTU.agac)).toBe(true);
  });
});

describe("arazi düzenlemeleri", () => {
  it("düzleştirme merkezde hedef yüksekliği verir, uzakta dokunmaz", () => {
    const a = yeniArazi(), uzak = a.yukseklik(0, -200);
    a.duzlestir(-100, 40, 8, 4, 3);
    expect(a.yukseklik(-100, 40)).toBeCloseTo(3, 3);
    expect(a.yukseklik(-104, 43)).toBeCloseTo(3, 3);
    expect(a.yukseklik(0, -200)).toBe(uzak);
  });
  it("nehir yatağı su seviyesinin altına iner, kıyı yumuşar", () => {
    const a = yeniArazi(), s = suSeviyesi(a, dosya.cizgiler.nehir.map((c) => c.noktalar));
    a.yatakOy((x, z) => s.seviye(x, z));
    expect(a.yukseklik(-82.5, 1.5)).toBeLessThan(s.seviye(-82.5, 1.5) - 0.2);
    expect(s.noktalar.length).toBeGreaterThan(50);
    /* su seviyesi yumuşak değişir: komşu örnekler arasında büyük sıçrama yok */
    for (let i = 1; i < s.seviyeler.length; i++) if (Math.hypot(s.noktalar[i][0] - s.noktalar[i - 1][0], s.noktalar[i][1] - s.noktalar[i - 1][1]) < 6) expect(Math.abs(s.seviyeler[i] - s.seviyeler[i - 1])).toBeLessThan(0.4);
  });
  it("yol düzleştirme enine eğimi kaldırır", () => {
    const a = AraziVerisi.islevden(100, 101, (x) => x * 0.3);
    a.yolDuzlestir([[0, -40], [0, 40]], 1.5);
    expect(Math.abs(a.yukseklik(1, 0) - a.yukseklik(-1, 0))).toBeLessThan(0.05);
    expect(a.yukseklik(30, 0)).toBeCloseTo(9, 1);
  });
  it("yola uzaklık ve yolda ilerleme", () => {
    const y: [number, number][] = [[0, 0], [10, 0], [10, 10]], u = yolUzunluklari(y);
    expect(yolaUzaklik(y, u, 5, 3)).toEqual({ d: 3, s: 5 });
    expect(yolaUzaklik(y, u, 12, 5)).toEqual({ d: 2, s: 15 });
  });
});

describe("tohumlu bitki dağıtımı", () => {
  const kural: BitkiKurali = { ad: "deneme-kavak", modeller: ["kavak", "sogut"], siniflar: [ORTU.agac], siklik: 3, boy: [10, 15], su: [1, Infinity] };
  const alan = { x0: -240, x1: 240, z0: -240, z1: 240 };
  it("aynı tohum aynı ormanı üretir", () => {
    const a = yeniArazi();
    const b1 = bitkiDagit(a, kural, 1, [], () => 99, alan), b2 = bitkiDagit(a, kural, 1, [], () => 99, alan);
    expect(b1.length).toBeGreaterThan(100);
    expect(b2).toEqual(b1);
  });
  it("ağaçlar yalnız örtü verisinde ağaç olan yerlerde, suda ve yolda değil", () => {
    const a = yeniArazi();
    const yerler = bitkiDagit(a, kural, 1, [{ x: -95, z: -62, r: 10 }], (x) => Math.abs(x + 90), alan);
    for (const y of yerler) {
      expect(a.ortuSinifi(y.x, y.z)).toBe(ORTU.agac);
      expect(a.suUzakligi(y.x, y.z)).toBeGreaterThanOrEqual(1);
      expect(Math.abs(y.x + 90)).toBeGreaterThanOrEqual(1.6);
      expect(Math.hypot(y.x + 95, y.z + 62)).toBeGreaterThanOrEqual(10);
    }
  });
  it("düşük grafik yoğunluğu daha az bitki", () => {
    const a = yeniArazi();
    expect(bitkiDagit(a, kural, 0.45, [], () => 99, alan).length).toBeLessThan(bitkiDagit(a, kural, 1, [], () => 99, alan).length * 0.6);
  });
});

describe("veriden bölge", () => {
  it("Kızılırmak: görev yerleri dolaşılabilir alanda ve kuru zeminde", () => {
    const b = new VeriBolgesi(KIZILIRMAK, { dosya, arazi: yeniArazi() }, 0.45);
    const S = KIZILIRMAK.sinir;
    for (const [ad, [x, z]] of Object.entries(KIZILIRMAK.yerler)) {
      expect(x >= S.x0 && x <= S.x1 && z >= S.z0 && z <= S.z1, ad).toBe(true);
      if (ad !== "kopru") expect(b.arazi.suUzakligi(x, z), ad).toBeGreaterThan(2);
    }
    for (const [ad, g] of Object.entries(KIZILIRMAK.girisler)) expect(b.arazi.suUzakligi(g.konum[0], g.konum[1]), ad).toBeGreaterThan(2);
  });
  it("nehre girilmez, köprüden geçilir; köprü suyun üstünde", () => {
    const b = new VeriBolgesi(KIZILIRMAK, { dosya, arazi: yeniArazi() }, 0.45);
    const p = new THREE.Vector3(-82.5, 0, 1.5);
    /* köprünün yanında suya giren oyuncu kıyıya itilir */
    const yan = new THREE.Vector3(-92, 0, 1); b.carpisma(yan);
    expect(b.arazi.suUzakligi(yan.x, yan.z)).toBeGreaterThan(0.5);
    /* köprünün ortası suyun en az 3 m üstünde ve yürünür */
    b.carpisma(p);
    expect(p.y).toBeGreaterThan(b.su!.seviye(-82.5, 1.5) + 3);
    /* ışıksız köprünün başında durulur */
    const k = new THREE.Vector3(-83.5, 0, 4);
    expect(b.karanliktaDur(k)).toBe(true);
    expect(k.z).toBeGreaterThan(12);
  });
  it("kod değişmeden yalnız veri ve yerleşimle yeni bölge kurulur", () => {
    /* örnek ikinci bölge: kodla tanımlı küçük bir tepe, iki yer, bir yol, kavak sırası */
    const arazi = AraziVerisi.islevden(200, 129, (x, z) => Math.max(0, 12 - Math.hypot(x - 30, z + 20) * 0.25), (x) => (x < 0 ? ORTU.agac : ORTU.cayir));
    const ornek: Yerlesim = {
      ad: "yayla", baslik: "Örnek bölge", veri: "ornek", mevsim: "kis", soguk: true, isik: { parlama: 0.3, pozlama: 1 },
      sinir: { x0: -80, x1: 80, z0: -80, z1: 80 }, acilis: { merkez: [0, 0], bak: [30, -20], yukseklik: 5, yaricap: 10 },
      girisler: { giris: { konum: [0, 60], bakis: Math.PI } }, yerler: { tepe: [30, -20], ev: [-20, 40] },
      etkilesimler: [{ ad: "tepe", yer: "tepe", yaricap: 4 }], haritaYerleri: [{ yer: "tepe", etiket: "Tepe", renk: "#fff" }],
      duzlukler: [{ konum: [-20, 40], r: 6 }], yollar: [{ ad: "patika", yari: 1, noktalar: [[0, 60], [10, 20], [30, -20]] }],
      nesneler: [], isiklar: [], bosYerler: { ev: 8 },
      bitkiler: [{ ad: "ornek-kavak", modeller: ["kavak"], yol: { ad: "patika", uzaklik: [3, 8] }, siklik: 4, boy: [10, 14], engel: 0.4, su: [0, Infinity] }]
    };
    const b = new VeriBolgesi(ornek, { dosya: { ...dosya, suAlanlari: [], cizgiler: {} }, arazi }, 1);
    expect(b.yer("tepe")?.x).toBe(30);
    expect(b.yukseklik(30, -20)).toBeGreaterThan(9);
    expect(b.yukseklik(-20, 40)).toBeCloseTo(0, 3);
    expect(b.etkilesimler[0].ad).toBe("tepe");
    expect(b.harita.yerler()[0].etiket).toBe("Tepe");
    expect(b.yolda("patika", 10, 20)?.d).toBeCloseTo(0, 3);
    return b.doldur(async () => new THREE.Group(), async () => new THREE.Group()).then(() => {
      const kavak = b.sahne.children.find((o) => o.name === "kavak") as THREE.InstancedMesh;
      expect(kavak.count).toBeGreaterThan(10);
      expect(b.engeller.length).toBe(kavak.count);
    });
  });
});
