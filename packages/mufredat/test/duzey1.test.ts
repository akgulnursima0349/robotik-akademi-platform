import { describe, expect, it } from "vitest";
import { d1Calistir } from "@sra/robot-motoru";
import {
  akisSorunlari, blokSahnesiYildizi, DUZEY1_DERSLERI, duzeyBirDersiDogrula, kodMetni, sahneDunyasi,
  type BlokSahnesi, type DuzeyBirDersi, type KodSahnesi
} from "../src/duzey1";
import { DUZEY1_GORSELLERI } from "../src/duzey1/gorseller";
import { EKSIK_GORSELLER } from "../src/duzey1/eksik-gorseller";
import type { AkisVerisi } from "../src/etkinlik";
import { BEKLENEN } from "./duzey1-beklenen";

const blokSahneleri = (d: DuzeyBirDersi) => d.sahneler.filter((s): s is BlokSahnesi => s.tur === "blok");

describe("Düzey I ders verisi", () => {
  it("12 ders, sırayla: Ünite 1'de 4, Ünite 2'de 8", () => {
    expect(DUZEY1_DERSLERI.map((d) => d.no)).toEqual(["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8"]);
    for (const d of DUZEY1_DERSLERI) expect(d.sahneler.length).toBe(d.no.startsWith("1.") ? 6 : 12);
  });
  for (const d of DUZEY1_DERSLERI) {
    it(`${d.no} ${d.ad}: doğrulayıcı sorun bulmaz`, () => expect(duzeyBirDersiDogrula(d)).toEqual([]));
  }
  for (const d of DUZEY1_DERSLERI.filter((x) => x.no.startsWith("2."))) {
    it(`${d.no}: her blok sahnesinde başvuru çözümü geçer ve 3 yıldız alır`, () => {
      for (const s of blokSahneleri(d)) {
        const r = d1Calistir(sahneDunyasi(d, s), s.cozum);
        expect(r.basarili, `sahne ${s.no}`).toBe(true);
        expect(blokSahnesiYildizi(r.blok, s.enAz)).toBe(3);
      }
    });
    it(`${d.no}: başlangıç programları spec'teki sebeple durur`, () => {
      const b = BEKLENEN[d.kimlik].baslangic ?? {};
      const sahneler = blokSahneleri(d).filter((s) => s.baslangic !== undefined);
      expect(sahneler.map((s) => s.no)).toEqual(Object.keys(b).map(Number));
      for (const s of sahneler) {
        const r = d1Calistir(sahneDunyasi(d, s), s.baslangic!);
        expect(r.basarili).toBe(false);
        expect(r.haritalar.map((h) => h.sebep), `sahne ${s.no}`).toEqual(b[s.no]);
      }
    });
    it(`${d.no}: kod sahnesinin C++ metni spec'tekiyle birebir aynı`, () => {
      const k = d.sahneler.find((s): s is KodSahnesi => s.tur === "kod")!;
      expect(kodMetni(d, k)).toBe(BEKLENEN[d.kimlik].cpp);
    });
  }
  it("rehberli sahnelerin hepsinde hazır program var", () => {
    for (const d of DUZEY1_DERSLERI) for (const s of blokSahneleri(d)) if (s.rol === "rehberli" || s.rol === "hata") expect(s.baslangic, `${d.no} s${s.no}`).toBeDefined();
  });
  it("her görsel katalogda ve eksik listesinde; adlar tireli küçük harf", () => {
    const adlar = new Set(DUZEY1_GORSELLERI.map((g) => g.ad));
    for (const d of DUZEY1_DERSLERI) for (const g of d.gorseller) expect(adlar.has(g)).toBe(true);
    for (const a of adlar) expect(a).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const e of EKSIK_GORSELLER) expect(adlar.has(e)).toBe(true);
  });
  it("Ünite 1 kart sahnelerinde simgeler görsel adıdır, emoji değil", () => {
    for (const d of DUZEY1_DERSLERI.filter((x) => x.no.startsWith("1."))) for (const s of d.sahneler) {
      if (s.tur !== "kart" || s.veri.tur !== "ayir") continue;
      for (const k of [...s.veri.kartlar, ...s.veri.kutular]) expect(k.simge).toMatch(/^[a-z0-9-]+$/);
    }
  });
});

describe("Düzey I doğrulayıcı hataları yakalar", () => {
  const kopya = (d: DuzeyBirDersi): DuzeyBirDersi => JSON.parse(JSON.stringify(d));
  const ders = (no: string) => kopya(DUZEY1_DERSLERI.find((d) => d.no === no)!);
  it("geçmeyen çözüm, yanlış enAz, palette olmayan blok, geçen başlangıç", () => {
    const d = ders("2.1");
    const s = d.sahneler[5] as BlokSahnesi;
    s.cozum = "I5";
    expect(duzeyBirDersiDogrula(d).join()).toMatch(/başvuru çözümü geçmiyor/);
    s.cozum = "I6"; s.enAz = 2;
    expect(duzeyBirDersiDogrula(d).join()).toMatch(/enAz 2, çözüm 1 blok/);
    s.enAz = 6; s.cozum = "iiiiii"; s.palet = ["ileriN"];
    expect(duzeyBirDersiDogrula(d).join()).toMatch(/palette yok: ileri/);
    const r = d.sahneler[1] as BlokSahnesi;
    r.baslangic = r.cozum;
    expect(duzeyBirDersiDogrula(d).join()).toMatch(/başlangıç programı zaten geçiyor/);
  });
  it("uzun yönerge ve katalogda olmayan görsel", () => {
    const d = ders("1.1");
    d.sahneler[0].yonerge = "Bir. İki. Üç.";
    d.gorseller.push("yok-boyle-gorsel");
    const r = duzeyBirDersiDogrula(d).join();
    expect(r).toMatch(/iki cümleden uzun/);
    expect(r).toMatch(/katalogda yok/);
  });
  it("kart sahnelerinde olmayan kutu, yerleşik kart, aralık dışı doğru", () => {
    const d = ders("1.1");
    const s = d.sahneler[1];
    if (s.tur !== "kart" || s.veri.tur !== "ayir") throw new Error("ayır bekleniyordu");
    s.veri.kartlar[0].kutu = "uzay";
    s.veri.yerlesik = [{ kart: "Uçan halı", kutu: "robot" }];
    const r = duzeyBirDersiDogrula(d).join();
    expect(r).toMatch(/kutusu yok: uzay/);
    expect(r).toMatch(/yerleşik kart listede yok/);
  });
  it("akış şemasında düğümsüz ok, etiketsiz karar, yürünemeyen senaryo", () => {
    const v: AkisVerisi = {
      tur: "akis", kip: "calistir",
      dugumler: [{ kimlik: "b", tur: "uc", yazi: "Başla" }, { kimlik: "k", tur: "karar", yazi: "Kaygan mı?" }, { kimlik: "s", tur: "uc", yazi: "Bitir" }],
      oklar: [["b", "k"], ["k", "s", "evet"], ["k", "z"], ["k", "b"]],
      senaryolar: [{ ad: "kuru", cevaplar: ["hayır"], yol: ["b", "k", "s"] }]
    };
    const r = akisSorunlari(v).join();
    expect(r).toMatch(/ok düğümsüz: k→z/);
    expect(r).toMatch(/karar oku etiketsiz: k→b/);
    expect(r).toMatch(/senaryo kuru: k→s cevapla uyuşmuyor/);
  });
});
