/* Hemzemin geçit: GND'yi − rayından çoğaltan düzen de görevi bitirir. */
import { describe, expect, it } from "vitest";
import { derle, Yorumlayici } from "../src/lab/arduino/yorumlayici";
import { SanalKart } from "../src/lab/devre/kart";
import { Gozlemci, type Anlik } from "../src/lab/kabuk/gozlem";
import type { Devre } from "../src/lab/devre/devre";
import { LABLAR } from "../src/veri/lablar";

const d = (satir: string, sutun: number) => ({ tur: "delik", delik: { satir, sutun } });
const p = (pin: string) => ({ tur: "pin", pin });
/** ekranda görünen sütun numaraları: sutun = görünen − 1 */
const RAYLI = {
  parcalar: [
    { id: "led1", tur: "led-kirmizi", konum: { satir: "c", sutun: 4 }, yon: 1 }, { id: "r1", tur: "r220", konum: { satir: "d", sutun: 5 }, yon: 1 },
    { id: "led2", tur: "led-kirmizi", konum: { satir: "c", sutun: 11 }, yon: 1 }, { id: "r2", tur: "r220", konum: { satir: "d", sutun: 12 }, yon: 1 },
    { id: "buton", tur: "buton", konum: { satir: "e", sutun: 17 }, yon: 1 },
    { id: "servo", tur: "servo", konum: { satir: "g", sutun: 0 }, yon: 1 }
  ],
  kablolar: [
    { id: "g", a: p("GND"), b: d("-", 0) },
    { id: "k1", a: p("7"), b: d("a", 4) }, { id: "k2", a: d("a", 9), b: d("-", 9) },
    { id: "k3", a: p("8"), b: d("a", 11) }, { id: "k4", a: d("a", 16), b: d("-", 16) },
    { id: "k5", a: p("2"), b: d("a", 17) }, { id: "k6", a: d("a", 19), b: d("-", 19) },
    { id: "k7", a: p("9"), b: d("j", 0) }, { id: "k8", a: p("5V"), b: d("j", 1) }, { id: "k9", a: d("j", 2), b: d("-", 2) }
  ]
} as unknown as Devre;

describe("hemzemin geçit, GND rayı ile", () => {
  it("kısa devre yok, bütün adımlar ve görev biter", () => {
    const t = LABLAR.gar, devre = structuredClone(RAYLI);
    const kart = new SanalKart(devre, { sicaklik: 20, nem: 40, isik: 100 });
    const y = new Yorumlayici(derle(t.cozum).program, kart);
    kart.zaman = () => y.zaman;
    const g = new Gozlemci([...t.adimlar.flatMap((a) => a.olcutler), ...t.basari]);
    let bitti = false;
    for (let ms = 0; ms < 10000 && !bitti; ms += 20) {
      const b = devre.parcalar.find((x) => x.tur === "buton")!, bas = (ms >= 1500 && ms < 4500) || (ms >= 6000 && ms < 9000);
      if (!!b.basili !== bas) { b.basili = bas; kart.bozul(); }
      y.calistir((ms + 20) * 1000);
      const a: Anlik = { devre, durum: kart.durum, calisiyor: y.durum === "calisiyor", ortam: null, sicaklik: 20, seri: kart.seri, pistBitti: false, pistIlerleme: 0, servolar: kart.servolar() };
      bitti = g.guncelle(a, 20).every(Boolean);
    }
    expect(kart.uyarilar.map((u) => u.mesaj).join(" ")).not.toContain("Kısa devre");
    expect(bitti).toBe(true);
  });
});
