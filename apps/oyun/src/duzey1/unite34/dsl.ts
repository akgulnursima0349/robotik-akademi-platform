/* Ünite 3-4 ders verisinde blok programları ve devreler için kısa yazım.
   Bloklar Blockly JSON'a çevrilir (laboratuvarın blok tanımlarıyla); C++ ve bloğun yazısı kod.ts'te. */
import type { Devre } from "../../lab/devre/devre";
import type { ParcaTuru } from "../../lab/devre/parcalar";
import type { PinAdi, Satir, Uc } from "../../lab/devre/tahta";

export type B = { type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; next?: unknown; extraState?: unknown };
export type D = number | B;
const sayi = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const deger = (x: D) => (typeof x === "number" ? sayi(x) : { block: x });
const p = (x: number | string) => String(x);

export function zincir(bloklar: B[]): B | undefined {
  let ilk: B | undefined;
  for (let i = bloklar.length - 1; i >= 0; i--) { const b: B = { ...bloklar[i] }; if (ilk) b.next = { block: ilk }; ilk = b; }
  return ilk;
}
const govde = (g: B[]) => (g.length ? { block: zincir(g) } : undefined);
const temiz = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/* ---------- bloklar ---------- */
export const pinMod = (pin: number | string, mod: "OUTPUT" | "INPUT" | "INPUT_PULLUP"): B => ({ type: "ard_pin_mod", fields: { PIN: p(pin), MOD: mod } });
export const yaz = (pin: number, d: "HIGH" | "LOW"): B => ({ type: "ard_dijital_yaz", fields: { PIN: p(pin), DEGER: d } });
export const oku = (pin: number): B => ({ type: "ard_dijital_oku", fields: { PIN: p(pin) } });
export const seviye = (d: "HIGH" | "LOW"): B => ({ type: "ard_seviye", fields: { DEGER: d } });
export const aoku = (pin: string): B => ({ type: "ard_analog_oku", fields: { PIN: pin } });
export const pwm = (pin: number, v: D): B => ({ type: "ard_pwm_yaz", fields: { PIN: p(pin) }, inputs: { DEGER: deger(v) } });
export const bekle = (ms: D): B => ({ type: "ard_bekle", inputs: { SURE: deger(ms) } });
export const millis = (): B => ({ type: "ard_millis" });
export const seriBaslat = (): B => ({ type: "ard_seri_baslat", fields: { BAUD: "9600" } });
export const seriYaz = (v: D | string): B => ({ type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: typeof v === "string" ? { block: metin(v) } : deger(v) } });
export const servo = (pin: number, aci: D): B => ({ type: "ard_servo_yaz", fields: { PIN: p(pin) }, inputs: { ACI: deger(aci) } });
export const mesafe = (trig: number, echo: number): B => ({ type: "ard_mesafe", fields: { TRIG: p(trig), ECHO: p(echo) } });
export const ton = (pin: number, f: D, ms: D): B => ({ type: "ard_ton", fields: { PIN: p(pin) }, inputs: { FREKANS: deger(f), SURE: deger(ms) } });
export const tonDur = (pin: number): B => ({ type: "ard_ton_dur", fields: { PIN: p(pin) } });
export const esle = (v: D, g1: D, g2: D, c1: D, c2: D): B => ({ type: "ard_map", inputs: { DEGER: deger(v), G1: deger(g1), G2: deger(g2), C1: deger(c1), C2: deger(c2) } });
export const surekli = (g: B[]): B => ({ type: "kontrol_surekli", inputs: temiz({ GOVDE: govde(g) }) });
export const tekrar = (n: D, g: B[]): B => ({ type: "controls_repeat_ext", inputs: temiz({ TIMES: deger(n), DO: govde(g) }) });
export const iken = (k: B, g: B[]): B => ({ type: "controls_whileUntil", fields: { MODE: "WHILE" }, inputs: temiz({ BOOL: { block: k }, DO: govde(g) }) });
export const kadarBekle = (k: B): B => ({ type: "kontrol_bekle_kadar", inputs: { KOSUL: { block: k } } });
/** eğer k1 ise g1, değilse eğer k2 ise g2 …, değilse d */
export function eger(dallar: [B, B[]][] | [B, B[]], degilse?: B[]): B {
  const liste = (Array.isArray(dallar[0]) ? dallar : [dallar]) as [B, B[]][];
  const inputs: Record<string, unknown> = {};
  liste.forEach(([k, g], i) => { inputs[`IF${i}`] = { block: k }; const x = govde(g); if (x) inputs[`DO${i}`] = x; });
  if (degilse) { const x = govde(degilse); if (x) inputs.ELSE = x; }
  const extra: Record<string, unknown> = {};
  if (liste.length > 1) extra.elseIfCount = liste.length - 1;
  if (degilse) extra.hasElse = true;
  return { type: "controls_if", inputs, ...(Object.keys(extra).length ? { extraState: extra } : {}) };
}
const OP = { "==": "EQ", "!=": "NEQ", "<": "LT", "<=": "LTE", ">": "GT", ">=": "GTE" } as const;
export const kars = (a: D, op: keyof typeof OP, b: D): B => ({ type: "logic_compare", fields: { OP: OP[op] }, inputs: { A: deger(a), B: deger(b) } });
export const ve = (a: B, b: B): B => ({ type: "logic_operation", fields: { OP: "AND" }, inputs: { A: { block: a }, B: { block: b } } });
export const veya = (a: B, b: B): B => ({ type: "logic_operation", fields: { OP: "OR" }, inputs: { A: { block: a }, B: { block: b } } });
export const degil = (a: B): B => ({ type: "logic_negate", inputs: { BOOL: { block: a } } });
const AR = { "+": "ADD", "-": "MINUS", "*": "MULTIPLY", "/": "DIVIDE" } as const;
export const islem = (a: D, op: keyof typeof AR, b: D): B => ({ type: "math_arithmetic", fields: { OP: AR[op] }, inputs: { A: deger(a), B: deger(b) } });
export const metin = (s: string): B => ({ type: "text", fields: { TEXT: s } });
const vid = (ad: string) => `v_${ad}`;
export const ata = (ad: string, v: D): B => ({ type: "variables_set", fields: { VAR: { id: vid(ad) } }, inputs: { VALUE: deger(v) } });
export const artir = (ad: string, n: D): B => ({ type: "math_change", fields: { VAR: { id: vid(ad) } }, inputs: { DELTA: deger(n) } });
export const dg = (ad: string): B => ({ type: "variables_get", fields: { VAR: { id: vid(ad) } } });
/* mBot */
const YON = { ileri: "1", geri: "2", sol: "3", sag: "4" } as const;
export const hareket = (yon: keyof typeof YON, guc: D): B => ({ type: "mbot_hareket", fields: { YON: YON[yon] }, inputs: { GUC: deger(guc) } });
export const hareketSure = (yon: keyof typeof YON, guc: D, sn: D): B => ({ type: "mbot_hareket_sure", fields: { YON: YON[yon] }, inputs: { GUC: deger(guc), SURE: deger(sn) } });
export const dur = (): B => ({ type: "mbot_dur" });
export const mbekle = (sn: D): B => ({ type: "mbot_bekle", inputs: { SURE: deger(sn) } });
const CIZGI = { "ikisi-siyah": "0", "sol-siyah": "1", "sag-siyah": "2", "ikisi-beyaz": "3" } as const;
export const cizgi = (d: keyof typeof CIZGI): B => ({ type: "mbot_cizgi", fields: { PORT: "2", DURUM: CIZGI[d] } });
export const uzaklik = (): B => ({ type: "mbot_uzaklik", fields: { PORT: "3" } });

export interface Prog { bas: "ard_baslangic" | "mbot_baslangic"; kurulum: B[]; dongu?: B[] }
/** Arduino başladığında: kurulum blokları, sonra (verilirse) sürekli tekrarla içinde döngü */
export const ard = (kurulum: B[], dongu?: B[]): Prog => ({ bas: "ard_baslangic", kurulum, dongu });
export const mbot = (kurulum: B[], dongu?: B[]): Prog => ({ bas: "mbot_baslangic", kurulum, dongu });

function degiskenler(x: unknown, s = new Set<string>()): Set<string> {
  if (Array.isArray(x)) x.forEach((y) => degiskenler(y, s));
  else if (x && typeof x === "object") {
    const o = x as Record<string, unknown>;
    if (o.VAR && typeof o.VAR === "object" && "id" in (o.VAR as object)) s.add(String((o.VAR as { id: string }).id).slice(2));
    for (const v of Object.values(o)) degiskenler(v, s);
  }
  return s;
}
export function blocklyJson(pr: Prog) {
  const hepsi = [...pr.kurulum, ...(pr.dongu ? [surekli(pr.dongu)] : [])];
  const ad = [...degiskenler(hepsi)];
  return { blocks: { languageVersion: 0, blocks: [{ type: pr.bas, x: 20, y: 20, ...(hepsi.length ? { next: { block: zincir(hepsi) } } : {}) }] }, ...(ad.length ? { variables: ad.map((a) => ({ name: a, id: vid(a) })) } : {}) };
}
/** programdaki blok sayısı (başlangıç bloğu ve gölge sayılar hariç; değer blokları dahil) */
export function blokSay(pr: Prog): number {
  let n = 0;
  const say = (b: B | undefined) => { if (!b) return; n++; for (const v of Object.values(b.inputs ?? {})) { const x = v as { block?: B }; if (x.block) { let y: B | undefined = x.block; while (y) { say(y); y = (y.next as { block?: B } | undefined)?.block; } } } };
  for (const b of [...pr.kurulum, ...(pr.dongu ? [surekli(pr.dongu)] : [])]) say(b);
  return n;
}
/** programda geçen blok türleri */
export function blokTurleri(pr: Prog): Set<string> {
  const s = new Set<string>([pr.bas]);
  const gez = (x: unknown) => { if (Array.isArray(x)) x.forEach(gez); else if (x && typeof x === "object") { const o = x as Record<string, unknown>; if (typeof o.type === "string" && !("shadow" in o)) s.add(o.type); for (const [k, v] of Object.entries(o)) if (k !== "shadow") gez(v); } };
  gez([...pr.kurulum, ...(pr.dongu ? [surekli(pr.dongu)] : [])]);
  s.delete("math_number");
  return s;
}

/* ---------- devreler ---------- */
/** "13", "A0", "5V", "GND" kart pini; "a5", "f12", "+3", "-3" breadboard deliği */
export function uc(s: string): Uc {
  const m = s.match(/^([a-j+-])(\d+)$/);
  if (m) return { tur: "delik", delik: { satir: m[1] as Satir, sutun: Number(m[2]) } };
  return { tur: "pin", pin: s as PinAdi };
}
export class Kur {
  parcalar: Devre["parcalar"] = [];
  kablolar: Devre["kablolar"] = [];
  private n = 0;
  constructor(private onek = "p") {}
  parca(tur: ParcaTuru | string, yer: string, yon: 1 | -1 = 1, ek: { ayar?: number; id?: string } = {}): string {
    const d = (uc(yer) as { delik: { satir: Satir; sutun: number } }).delik;
    const id = ek.id ?? `${this.onek}${this.n++}`;
    this.parcalar.push({ id, tur: tur as ParcaTuru, konum: d, yon, ...(ek.ayar !== undefined ? { ayar: ek.ayar } : {}) });
    return id;
  }
  kablo(a: string, b: string) { this.kablolar.push({ id: `k${this.kablolar.length}`, a: uc(a), b: uc(b) }); return this; }
  devre(): Devre { return JSON.parse(JSON.stringify({ parcalar: this.parcalar, kablolar: this.kablolar })); }

  /* hazır alt devreler; s: ilk sütun, ust: üst yarı (a–e), alt yarıda f–j */
  /** pin → LED (anot s, katot s+1) → 220 Ω (s+1 … s+5) → GND; 6 sütun */
  led(pin: string, s: number, renk: "kirmizi" | "sari" | "yesil" = "kirmizi", yari: "ust" | "alt" = "ust", opt: { ters?: boolean; direnc?: string | null; id?: string } = {}) {
    const [r1, r2, r3] = yari === "ust" ? ["a", "c", "d"] : ["j", "h", "g"];
    this.parca(`led-${renk}`, `${r2}${s}`, opt.ters ? -1 : 1, { id: opt.id });
    if (opt.direnc === null) { this.kablo(pin, `${r1}${s}`).kablo(`${r1}${s + 1}`, "GND"); return this; }
    this.parca(opt.direnc ?? "r220", `${r3}${s + 1}`);
    this.kablo(pin, `${r1}${s}`).kablo(`${r1}${s + 5}`, "GND");
    return this;
  }
  /** buton: bacaklar e s, e s+2, f s, f s+2; pin → s, s+2 → GND (INPUT_PULLUP ile) */
  buton(pin: string, s: number, id?: string) { this.parca("buton", `e${s}`, 1, { id }); this.kablo(pin, `a${s}`).kablo(`a${s + 2}`, "GND"); return this; }
  /** 5V → LDR (s, s+2) → analog pin (s+2) → 10 kΩ (s+2 … s+6) → GND; 7 sütun */
  ldr(pin: string, s: number) { this.parca("ldr", `c${s}`); this.parca("r10k", `d${s + 2}`); this.kablo("5V", `a${s}`).kablo(pin, `a${s + 2}`).kablo(`a${s + 6}`, "GND"); return this; }
  buzzer(pin: string, s: number, yari: "ust" | "alt" = "ust") { const [r1, r2] = yari === "ust" ? ["a", "c"] : ["j", "h"]; this.parca("buzzer", `${r2}${s}`); this.kablo(pin, `${r1}${s}`).kablo(`${r1}${s + 2}`, "GND"); return this; }
  /** HC-SR04: VCC s, Trig s+1, Echo s+2, GND s+3 */
  hcsr04(trig: string, echo: string, s: number, cm = 100, opt: { ters?: boolean } = {}) {
    this.parca("hcsr04", `c${s}`, 1, { ayar: (cm - 2) / 198, id: "sensor" });
    this.kablo("5V", `a${s}`).kablo(opt.ters ? echo : trig, `a${s + 1}`).kablo(opt.ters ? trig : echo, `a${s + 2}`).kablo(`a${s + 3}`, "GND");
    return this;
  }
  /** servo: sinyal s, +5V s+1, GND s+2 */
  servo(pin: string, s: number, yari: "ust" | "alt" = "ust") { const [r1, r2] = yari === "ust" ? ["a", "c"] : ["j", "h"]; this.parca("servo", `${r2}${s}`, 1, { id: "servo" }); this.kablo(pin, `${r1}${s}`).kablo("5V", `${r1}${s + 1}`).kablo(`${r1}${s + 2}`, "GND"); return this; }
  /** su seviyesi: S s, + s+1, − s+2 */
  su(pin: string, s: number, seviye = 0.3) { this.parca("su", `c${s}`, 1, { ayar: seviye, id: "su" }); this.kablo(pin, `a${s}`).kablo("5V", `a${s + 1}`).kablo(`a${s + 2}`, "GND"); return this; }
  pot(pin: string, s: number, ayar = 0.5, yari: "ust" | "alt" = "ust") { const [r1, r2] = yari === "ust" ? ["a", "c"] : ["j", "h"]; this.parca("pot", `${r2}${s}`, 1, { ayar, id: "pot" }); this.kablo("5V", `${r1}${s}`).kablo(pin, `${r1}${s + 1}`).kablo(`${r1}${s + 2}`, "GND"); return this; }
  /** L298N sürücü (ENA s, IN1 s+1, IN2 s+2, VS s+3, GND s+4, OUT1 s+5, OUT2 s+6) üst yarıda; motor ve pil alt yarıda.
      ena: "5V" ya da PWM pini; guc: "pil" (doğru), "5V" (kartın 5V'u), ortakToprak: sürücü GND'si kartın GND'sine bağlı mı */
  motor(en: string, in1: string, in2: string, s: number, opt: { guc?: "pil" | "5V"; ortakToprak?: boolean } = {}) {
    const guc = opt.guc ?? "pil", ortak = opt.ortakToprak ?? true;
    this.parca("l298n", `c${s}`, 1, { id: "surucu" });
    this.parca("dc-motor", `h${s + 5}`, 1, { id: "motor" });
    this.kablo(en, `a${s}`).kablo(in1, `a${s + 1}`).kablo(in2, `a${s + 2}`);
    this.kablo(`a${s + 5}`, `f${s + 5}`).kablo(`a${s + 6}`, `f${s + 7}`);
    if (guc === "pil") { this.parca("pil", `h${s + 1}`, 1, { id: "pil" }); this.kablo(`j${s + 1}`, `a${s + 3}`).kablo(`j${s + 2}`, `b${s + 4}`); }
    else this.kablo("5V", `a${s + 3}`);
    if (ortak) this.kablo(`a${s + 4}`, "GND");
    return this;
  }
}
