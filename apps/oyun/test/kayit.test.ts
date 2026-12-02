import { describe, expect, it } from "vitest";
import { KayitDefteri, eskiKaydiCevir, kayitGecerli, KAYIT_SURUMU, type Depo, type Kayit } from "../src/kayit/kayit";
import { Envanter, bosEnvanter } from "../src/envanter/envanter";
import { AKSESUARLAR } from "../src/veri/esyalar";
import { GorevMotoru } from "../src/gorev/motor";
import { GOREVLER } from "../src/veri/gorevler";

function bellek(baslangic: Record<string, string> = {}): Depo & { veri: Record<string, string> } {
  const veri = { ...baslangic };
  return { veri, oku: (k) => veri[k] ?? null, yaz: (k, d) => { veri[k] = d; }, sil: (k) => { delete veri[k]; } };
}
const ornek = (zaman = 1): Kayit => ({
  surum: KAYIT_SURUMU, kahraman: "kiz", gorev: { gorev: "kizilirmak", adim: "sandik", biten: ["karabas"], bitti: false },
  bolge: "kizilirmak", konum: [1, 2], bakis: 0, envanter: bosEnvanter(), programlar: {}, sure: 10, zaman
});

describe("kayıt defteri", () => {
  it("üç yere yazar, okur, siler", () => {
    const d = new KayitDefteri(bellek());
    expect(d.hepsi()).toEqual([null, null, null]);
    d.yaz(1, ornek());
    expect(d.oku(1)?.gorev.adim).toBe("sandik");
    expect(d.bosYer()).toBe(0);
    expect(d.sonYer()).toBe(1);
    d.sil(1);
    expect(d.oku(1)).toBeNull();
    expect(d.sonYer()).toBeNull();
  });
  it("son kayıt bilgisi yoksa en yeni kaydı seçer", () => {
    const depo = bellek(); const d = new KayitDefteri(depo);
    d.yaz(0, ornek(5)); d.yaz(2, ornek(9)); delete depo.veri["sra-oyun-son-kayit"];
    expect(d.sonYer()).toBe(2);
  });
  it("bozuk ya da başka sürüm kaydı yok sayar", () => {
    const d = new KayitDefteri(bellek({ "sra-oyun-kayit-0": "{bozuk", "sra-oyun-kayit-1": JSON.stringify({ ...ornek(), surum: 99 }) }));
    expect(d.oku(0)).toBeNull(); expect(d.oku(1)).toBeNull();
    expect(kayitGecerli(ornek())).toBe(true);
  });
  it("depo dolarsa çökmez", () => {
    const d = new KayitDefteri({ oku: () => null, yaz: () => { throw new Error("dolu"); }, sil: () => {} });
    expect(d.yaz(0, ornek())).toBe(false);
    expect(d.engellendi).toBe(true);
  });
  it("deneme sürümünün kaydını 1. yere çevirir ve eskisini siler", () => {
    const depo = bellek({ "sra-oyun-1": JSON.stringify({ cinsiyet: "erkek", asama: "maden", gozluk: true, gozlukTakili: true, fener: true, bere: true, atki: true, bereTakili: true, atkiTakili: true, program: [{ sol: "siyah" }] }) });
    const d = new KayitDefteri(depo);
    const k = d.oku(0)!;
    expect(k.kahraman).toBe("erkek");
    expect(k.bolge).toBe("yayla");
    expect(k.gorev.adim).toBe("istasyon");
    expect(k.envanter.takili.sort()).toEqual(["atki", "bere", "el-feneri", "gozluk"]);
    expect(k.programlar.cizgi).toBeDefined();
    expect(depo.veri["sra-oyun-1"]).toBeUndefined();
    /* çevrilen kayıt motorla açılabilmeli */
    expect(new GorevMotoru(GOREVLER, k.gorev).adim?.id).toBe("istasyon");
  });
  it("tanınmayan eski aşamayı çevirmez", () => {
    expect(eskiKaydiCevir({ asama: "bahce" })).toBeNull();
  });
});

describe("envanter", () => {
  it("parça sayar, ilk bulunduğu yeri tutar", () => {
    const e = new Envanter(bosEnvanter(), AKSESUARLAR);
    expect(e.ekle({ tur: "parca", id: "jumper", adet: 3 }, "cadir")).toBe(true);
    expect(e.ekle({ tur: "parca", id: "jumper" }, "kulube")).toBe(false);
    expect(e.durum.parcalar.jumper).toBe(4);
    expect(e.durum.bulunduguYer.jumper).toBe("cadir");
  });
  it("aynı yere iki aksesuar takılmaz", () => {
    const e = new Envanter(bosEnvanter(), [...AKSESUARLAR, { id: "sapka", ad: "Şapka", yer: "bas", aciklama: "" }]);
    e.ekle({ tur: "aksesuar", id: "bere", tak: true });
    e.ekle({ tur: "aksesuar", id: "gozluk", tak: true });
    e.ekle({ tur: "aksesuar", id: "sapka", tak: true });
    expect(e.takili("sapka")).toBe(true);
    expect(e.takili("bere")).toBe(false);
    expect(e.takili("gozluk")).toBe(true);
    e.degistir("gozluk"); expect(e.takili("gozluk")).toBe(false);
  });
  it("olmayan aksesuar takılmaz, kart bir kez eklenir", () => {
    const e = new Envanter(bosEnvanter(), AKSESUARLAR);
    e.tak("atki"); expect(e.takili("atki")).toBe(false);
    expect(e.ekle({ tur: "kart", id: "kangal" })).toBe(true);
    expect(e.ekle({ tur: "kart", id: "kangal" })).toBe(false);
  });
});
