import { describe, expect, it } from "vitest";
import { acilisSeviyesi, kursSeviyesi, SEVIYE_ATOLYELERI, seviyeOku, seviyeYaz, VARSAYILAN_SEVIYE, type Seviye } from "../src/atolyeler";

const acik = (s: keyof typeof SEVIYE_ATOLYELERI) => SEVIYE_ATOLYELERI[s].filter((a) => a.hedef).map((a) => `${a.kimlik}:${a.hedef!.kurs}`);
const yakinda = (s: keyof typeof SEVIYE_ATOLYELERI) => SEVIYE_ATOLYELERI[s].filter((a) => !a.hedef).map((a) => a.kimlik).sort();
const depo = (ilk?: string) => { const m = new Map<string, string>(ilk === undefined ? [] : [["sra-seviye", ilk]]); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe("seviye → atölye eşlemesi", () => {
  it("okul öncesi: Robi ile Yol Bul, Fareyi Öğreniyorum ve İlk Robotum açık", () => {
    expect(acik("okul-oncesi")).toEqual(["blok:lab", "fare:lab", "robotik:lab"]);
    expect(SEVIYE_ATOLYELERI["okul-oncesi"].find((a) => a.kimlik === "blok")?.hedef?.yol).toBe("oyun-bahcesi/");
    expect(SEVIYE_ATOLYELERI["okul-oncesi"].find((a) => a.kimlik === "fare")?.hedef?.yol).toBe("fare/");
    expect(yakinda("okul-oncesi")).toEqual([]);
    expect(SEVIYE_ATOLYELERI["okul-oncesi"].find((a) => a.kimlik === "robotik")?.hedef?.yol).toBe("#atolye/ilk-robot");
  });
  it("ilkokul: Klavye Kaptanı, Kodla Oyna, Python (Junior), Robotik (Lab) ve Bilgisayarla Tanışma açık", () => {
    expect(acik("ilkokul")).toEqual(["fare:lab", "blok:ilkokul", "python:junior", "robotik:lab", "bilgisayar:lab"]);
    expect(SEVIYE_ATOLYELERI.ilkokul.find((a) => a.kimlik === "fare")?.hedef?.yol).toBe("klavye/");
    expect(yakinda("ilkokul")).toEqual([]);
    expect(SEVIYE_ATOLYELERI.ilkokul.find((a) => a.kimlik === "bilgisayar")?.hedef?.yol).toBe("#atolye/bilgisayar");
  });
  it("ortaokul: Robotik Düzey I, Python (Python Atölyesi), Robotik, Arduino ve C++ açık", () => {
    expect(acik("ortaokul")).toEqual(["duzey1:lab", "python:ortaokul", "robotik:lab", "arduino:lab", "cpp:lab"]);
    expect(SEVIYE_ATOLYELERI.ortaokul.find((a) => a.kimlik === "duzey1")?.hedef?.yol).toBe("oyun/duzey1.html");
    expect(yakinda("ortaokul")).toEqual([]);
    expect(SEVIYE_ATOLYELERI.ortaokul.find((a) => a.kimlik === "cpp")?.hedef?.yol).toBe("#atolye/cpp");
  });
  it("lise: Python, Robotik, Arduino ve C++ açık", () => {
    expect(acik("lise")).toEqual(["python:ortaokul", "robotik:lab", "arduino:lab", "cpp:lab"]);
    expect(yakinda("lise")).toEqual([]);
  });
  it("her seviyede açık atölyeler kilitlilerden önce", () => {
    for (const l of Object.values(SEVIYE_ATOLYELERI)) {
      const ilkKilitli = l.findIndex((a) => !a.hedef);
      if (ilkKilitli < 0) continue; // hepsi açık
      expect(l.slice(ilkKilitli).every((a) => !a.hedef)).toBe(true);
    }
  });
});

describe("seviye seçimi", () => {
  it("öğrencinin seviyesi sınıfının kursundan gelir, hatırlanan seçimi ezer", () => {
    expect(kursSeviyesi("ilkokul")).toBe("ilkokul");
    expect(kursSeviyesi("junior")).toBe("ilkokul");
    expect(kursSeviyesi("ortaokul")).toBe("ortaokul");
    expect(acilisSeviyesi(depo("lise"), "ortaokul")).toBe("ortaokul");
    expect(acilisSeviyesi(depo("lise"))).toBe("lise");
  });
  it("hatırlanan seviye okunur; yoksa, bozuksa ya da depo hata verirse varsayılan", () => {
    const d = depo();
    expect(seviyeOku(d)).toBe(VARSAYILAN_SEVIYE);
    seviyeYaz(d, "okul-oncesi");
    expect(seviyeOku(d)).toBe("okul-oncesi");
    expect(seviyeOku(depo("universite"))).toBe(VARSAYILAN_SEVIYE);
    expect(seviyeOku({ getItem: () => { throw new Error("kapalı"); } })).toBe(VARSAYILAN_SEVIYE);
    expect(seviyeOku(null)).toBe(VARSAYILAN_SEVIYE);
    expect(() => seviyeYaz({ setItem: () => { throw new Error("dolu"); } }, "lise")).not.toThrow();
  });
});

describe("kartların ders ve görev sayıları müfredatla aynı", () => {
  it("her açık kartın meta bilgisi seviyenin önerilen modüllerinden sayılır", async () => {
    const m = await import("@sra/mufredat");
    const atolye: Record<string, import("@sra/mufredat").Atolye> = { "#atolye/kodla-oyna": m.KODLA_OYNA, "#atolye/bilgisayar": m.BILGISAYAR, "#atolye/ilk-robot": m.ILK_ROBOT, "#atolye/robotik": m.ROBOTIK, "#atolye/arduino": m.ARDUINO, "#atolye/cpp": m.CPP };
    const birim: Record<string, string> = { "#atolye/kodla-oyna": "bölüm", "#atolye/bilgisayar": "oyun", "#atolye/ilk-robot": "oyun" };
    for (const [sev, liste] of Object.entries(SEVIYE_ATOLYELERI)) for (const a of liste) {
      expect(a.meta, `${sev} ${a.ad}`).toBeTruthy();
      const at = a.hedef && atolye[a.hedef.yol];
      if (!at) continue;
      const ms = m.seviyeSirasi(at, sev as Seviye).onerilen;
      const say = (t: string) => ms.flatMap((x) => x.dersler).filter((d) => d.tur === t).length;
      const b = birim[a.hedef!.yol];
      const beklenen = b ? `${say("gorev")} ${b}` : [say("ders") ? `${say("ders")} ders` : "", `${say("gorev")} görev`].filter(Boolean).join(" · ");
      expect(a.meta!.startsWith(beklenen), `${sev} ${a.ad}: ${a.meta} / ${beklenen}`).toBe(true);
    }
  });
});
