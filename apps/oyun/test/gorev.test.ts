import { describe, expect, it } from "vitest";
import { GorevMotoru, kosulSaglandi } from "../src/gorev/motor";
import { GOREVLER } from "../src/veri/gorevler";
import { KONUSMALAR } from "../src/veri/konusmalar";
import { AKSESUARLAR, KARTLAR, PARCALAR } from "../src/veri/esyalar";
import type { Eylem } from "../src/gorev/tipler";

const yeni = () => new GorevMotoru(GOREVLER, GorevMotoru.baslangic(GOREVLER));

describe("görev verisi", () => {
  const adimlar = GOREVLER.flatMap((g) => g.adimlar);
  it("adım kimlikleri tekil", () => {
    expect(new Set(adimlar.map((a) => a.id)).size).toBe(adimlar.length);
  });
  it("her konuşma, parça, aksesuar ve kart tanımlı", () => {
    const eylemler: Eylem[] = adimlar.flatMap((a) => [...(a.baslarken ?? []), ...(a.etkilesim?.eylemler ?? [])]);
    for (const e of eylemler) if (e.tur === "diyalog") expect(KONUSMALAR[e.id], e.id).toBeDefined();
    for (const o of adimlar.flatMap((a) => a.oduller ?? [])) {
      const liste: { id: string }[] = o.tur === "parca" ? PARCALAR : o.tur === "aksesuar" ? AKSESUARLAR : KARTLAR;
      expect(liste.some((x) => x.id === o.id), `${o.tur}:${o.id}`).toBe(true);
    }
  });
  it("etkileşimle biten adımın etkileşimi var", () => {
    for (const a of adimlar) if (a.bitis.tur === "etkilesim") expect(a.etkilesim?.yer, a.id).toBe(a.bitis.yer);
  });
  it("kartlarda kaynak adresi var", () => {
    for (const k of KARTLAR) expect(k.kaynak).toMatch(/^https:\/\//);
  });
});

describe("görev motoru", () => {
  it("baştan başlar", () => {
    const m = yeni();
    expect(m.adim?.id).toBe("karabas");
    expect(m.gorev.id).toBe("kizilirmak");
  });
  it("koşul sağlanmayınca ilerlemez", () => {
    const m = yeni();
    expect(m.olay({ tur: "yaklasti", hedef: "karabas", uzaklik: 9 })).toBeNull();
    expect(m.olay({ tur: "etkilesti", yer: "sandik" })).toBeNull();
    expect(m.adim?.id).toBe("karabas");
  });
  it("adım adım ilerler, ödülleri verir, bölüm bitişini bildirir", () => {
    const m = yeni();
    expect(m.olay({ tur: "yaklasti", hedef: "karabas", uzaklik: 3 })?.yeni?.id).toBe("sandik");
    const s = m.olay({ tur: "etkilesti", yer: "sandik" })!;
    expect(s.oduller).toContainEqual({ tur: "aksesuar", id: "gozluk", tak: true });
    m.olay({ tur: "lab-bitti", lab: "fener" });
    expect(m.olay({ tur: "bolgeye-girdi", bolge: "egri-kopru" })?.yeni?.id).toBe("bekci");
    const b = m.olay({ tur: "etkilesti", yer: "bekci" })!;
    expect(b.oduller).toContainEqual({ tur: "kart", id: "kizilirmak" });
    m.olay({ tur: "lab-bitti", lab: "mors" });
    expect(m.olay({ tur: "etkilesti", yer: "bekci" })).toBeNull();
    expect(m.olay({ tur: "uygulama-bitti", id: "mors" })?.yeni?.id).toBe("kopru");
    m.olay({ tur: "bolgeye-girdi", bolge: "kizilirmak" });
    const o = m.olay({ tur: "etkilesti", yer: "kulube" })!;
    expect(o.bitenGorev?.id).toBe("kizilirmak");
    expect(o.yeni?.id).toBe("kulube");
    expect(m.gorev.id).toBe("kar-yolu");
    expect(m.adimDurumu("orman")).toBe("bitti");
    expect(m.adimDurumu("kulube")).toBe("simdi");
    expect(m.adimDurumu("sivas-yol")).toBe("gelecek");
  });
  it("son adım bitince oyun biter", () => {
    const m = yeni(); m.adimaAtla("davet");
    const d = m.olay({ tur: "etkilesti", yer: "mihmandar" })!;
    expect(d.bitenGorev?.id).toBe("divrigi");
    expect(d.yeni?.id).toBe("sivas-don");
    m.adimaAtla("sumo-3");
    const s = m.olay({ tur: "uygulama-bitti", id: "sumo-3" })!;
    expect(s.bitenGorev?.id).toBe("turnuva");
    expect(s.yeni).toBeNull();
    expect(s.oduller).toContainEqual({ tur: "aksesuar", id: "madalya", tak: true });
    expect(m.durum.bitti).toBe(true);
    expect(m.adim).toBeNull();
    expect(m.olay({ tur: "uygulama-bitti", id: "sumo-3" })).toBeNull();
  });
  it("yaylanın sürüşü bitince 5. bölüm (Divriği) başlar", () => {
    const m = yeni(); m.adimaAtla("surus");
    const s = m.olay({ tur: "surus-bitti" })!;
    expect(s.bitenGorev?.id).toBe("yayla");
    expect(s.yeni?.id).toBe("maden-yol");
    expect(m.gorev.id).toBe("divrigi");
  });
  it("adıma atlayınca önceki ödüller toplanır", () => {
    const m = yeni();
    const o = m.adimaAtla("istasyon");
    expect(o.filter((x) => x.tur === "aksesuar").map((x) => x.id)).toEqual(["gozluk", "el-feneri", "bere", "atki"]);
    expect(m.durum.biten).toEqual(["karabas", "sandik", "cadir", "durak", "bekci", "mors-lab", "mors-cevap", "kopru", "orman", "kulube", "hafik-yol", "balikci", "iskele-lab", "iskele-gece",
      "sivas-yol", "makasci", "gar-lab", "gar-tren", "degirmen-yol", "degirmenci", "degirmen-lab", "degirmen-un", "medrese-yol", "cini-ustasi", "medrese-lab", "medrese-pano", "gorevli", "kongre-lab", "kongre-tur", "divrigi-tren", "labirent", "labirent-gecis"]);
    expect(o.filter((x) => x.tur === "parca").map((x) => x.id)).toEqual(expect.arrayContaining(["servo", "potansiyometre", "rgb-led", "tekerlek"]));
  });
  it("sürüş başarısızsa istasyona döner", () => {
    const m = yeni(); m.adimaAtla("istasyon");
    m.olay({ tur: "lab-bitti", lab: "cizgi" });
    expect(m.adim?.id).toBe("surus");
    m.adimaDon("istasyon");
    expect(m.adim?.id).toBe("istasyon");
    expect(m.durum.biten).not.toContain("istasyon");
    expect(m.durum.biten).toContain("divrigi-tren");
  });
  it("bilinmeyen kayıt adımı hata verir", () => {
    expect(() => new GorevMotoru(GOREVLER, { gorev: "yok", adim: "yok", biten: [], bitti: false })).toThrow();
  });
  it("koşullar", () => {
    expect(kosulSaglandi({ tur: "bolge", bolge: "yayla" }, { tur: "bolgeye-girdi", bolge: "yayla" })).toBe(true);
    expect(kosulSaglandi({ tur: "lab", lab: "fener" }, { tur: "lab-bitti", lab: "sicaklik" })).toBe(false);
  });
});
