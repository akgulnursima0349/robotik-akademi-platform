import { describe, expect, it } from "vitest";
import { bostaUclar, kisaDevreKablolari, type Kablo } from "../src/lab/devre/devre";
import type { Ortam, ParcaOrnegi, ParcaTuru } from "../src/lab/devre/parcalar";
import type { PinAdi, Satir, Uc } from "../src/lab/devre/tahta";
import { SanalKart } from "../src/lab/devre/kart";

const ORTAM: Ortam = { sicaklik: 20, nem: 50, isik: 100 };
const d = (satir: Satir, sutun: number): Uc => ({ tur: "delik", delik: { satir, sutun } });
const pin = (p: PinAdi): Uc => ({ tur: "pin", pin: p });
const kablo = (id: string, a: Uc, b: Uc): Kablo => ({ id, a, b });
const parca = (id: string, tur: ParcaTuru, satir: Satir, sutun: number, ek: Partial<ParcaOrnegi> = {}): ParcaOrnegi => ({ id, tur, konum: { satir, sutun }, yon: 1, ...ek });

describe("kısa devreyi yapan kablo", () => {
  it("buton basılıyken 5V–GND: butona giden iki kablo da işaretlenir, LED'in kablosu işaretlenmez", () => {
    const devre = {
      parcalar: [parca("b", "buton", "e", 3, { basili: true }), parca("led", "led-kirmizi", "c", 12), parca("r", "r220", "d", 13)],
      kablolar: [kablo("arti", pin("5V"), d("a", 3)), kablo("eksi", d("j", 5), pin("GND")), kablo("led", pin("13"), d("a", 12)), kablo("ledgnd", d("e", 17), pin("GND"))]
    };
    const k = kisaDevreKablolari(devre, new Map(), ORTAM, new Set(), "5V");
    expect(k.sort()).toEqual(["arti", "eksi"]);
  });
  it("kart kısa devrede kabloları sonuca yazar ve iletide kırmızı kabloyu söyler", () => {
    const devre = { parcalar: [], kablolar: [kablo("x", pin("8"), d("-", 2)), kablo("y", d("-", 6), pin("GND"))] };
    const kart = new SanalKart(devre, ORTAM);
    kart.pinMode(8, 1); kart.digitalWrite(8, 1);
    expect(kart.durum.kisaDevre).toContain("8");
    expect(kart.durum.kisaKablolar?.sort()).toEqual(["x", "y"]);
    expect(kart.uyarilar.at(-1)?.mesaj).toContain("kırmızı yanıp sönen");
  });
  it("hiçbir yere bağlı olmayan çıkış pini HIGH iken kısa devre sayılmaz", () => {
    const kart = new SanalKart({ parcalar: [], kablolar: [] }, ORTAM);
    kart.pinMode(13, 1); kart.digitalWrite(13, 1);
    expect(kart.durum.kisaDevre).toEqual([]);
    expect(kart.uyarilar).toEqual([]);
  });
  it("kısa devre yokken işaret yok", () => {
    const kart = new SanalKart({ parcalar: [], kablolar: [kablo("x", pin("8"), d("a", 2))] }, ORTAM);
    kart.pinMode(8, 1); kart.digitalWrite(8, 1);
    expect(kart.durum.kisaKablolar ?? []).toEqual([]);
  });
});

describe("boşta kalan uçlar", () => {
  it("kablonun ucu bir sütun yanda kalınca o uç ve direncin bacağı boşta sayılır", () => {
    const devre = { parcalar: [parca("r", "r220", "d", 9), parca("led", "led-kirmizi", "c", 13)], kablolar: [kablo("k", pin("11"), d("a", 8))] };
    const b = bostaUclar(devre);
    expect(b).toContainEqual({ tur: "kablo", kablo: "k", uc: "b", delik: { satir: "a", sutun: 8 } });
    expect(b).toContainEqual({ tur: "bacak", parca: "r", bacak: 0, delik: { satir: "d", sutun: 9 } });
    /* LED'in uzun bacağı direncin sağ bacağıyla aynı sütunda: bağlı */
    expect(b.some((x) => x.tur === "bacak" && x.parca === "led" && x.bacak === 0)).toBe(false);
  });
  it("tam kurulmuş fener devresinde boşta uç yok", () => {
    const devre = {
      parcalar: [parca("led", "led-kirmizi", "c", 5), parca("r", "r220", "d", 6)],
      kablolar: [kablo("p", pin("13"), d("a", 5)), kablo("g", d("e", 10), pin("GND"))]
    };
    expect(bostaUclar(devre)).toEqual([]);
  });
  it("sensör modüllerinin kullanılmayan bacağı sayılmaz; raya tek giden kablo sayılır", () => {
    const devre = { parcalar: [parca("dht", "dht11", "c", 3)], kablolar: [kablo("r", pin("5V"), d("+", 4))] };
    const b = bostaUclar(devre);
    expect(b).toEqual([{ tur: "kablo", kablo: "r", uc: "b", delik: { satir: "+", sutun: 4 } }]);
  });
});
