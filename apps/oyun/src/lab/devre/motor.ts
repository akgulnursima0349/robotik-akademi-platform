/* Pervaneli DC motor, L298N sürücü ve pil yuvasıyla: motor kartın pinlerinden değil sürücüden döner.
   Kurallar sırayla bakılır; ilk sağlanmayan kural motoru durdurur ve (varsa) öğrenciye ne yapacağını söyler. */
import { baglantilar, type Devre } from "./devre";
import type { SanalKart } from "./kart";
import type { PinAdi } from "./tahta";

export interface MotorDurumu { yon: "ileri" | "geri" | "dur"; hiz: number; uyari: string | null }

export const MOTOR_UYARILARI = {
  cikis: "Motorun iki kablosu sürücünün OUT1 ve OUT2 uçlarına bağlı olmalı.",
  kart5v: "Kartın 5V pini motoru döndürecek akımı veremez: motor kıpırdamıyor, kart yeniden başlayabilir. Sürücünün VS ucunu pilin + ucuna bağla.",
  guc: "Sürücünün gücü yok: pilin + ucu VS'ye, − ucu sürücünün GND'sine bağlı olmalı.",
  toprak: "Kart ile sürücünün GND'si ayrı: kartın verdiği sinyali sürücü anlayamıyor. Sürücünün GND'sini kartın GND'sine de bağla (ortak toprak)."
} as const;

const PINLER: PinAdi[] = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "A0", "A1", "A2", "A3", "A4", "A5"];

/** sürücünün bir girişine bağlı kart pininin durumu: 0–1 (PWM oranı); çıkış pinine, 5V'a ya da GND'ye bağlı değilse null */
function girisDegeri(b: ReturnType<typeof baglantilar>, kart: SanalKart, dugum: string | null): number | null {
  if (!dugum) return null;
  if (dugum === b.dugum("pin:5V")) return 1;
  if (dugum === "pin:GND") return 0;
  for (const p of PINLER) if (b.dugum(`pin:${p}`) === dugum) { const s = kart.surus.get(p); if (s?.mod !== "cikis") return null; return s.pwm ?? (s.v > 2.5 ? 1 : 0); }
  return null;
}

/** devrede sürücü ve motor yoksa null */
export function motorDurumu(devre: Devre, kart: SanalKart): MotorDurumu | null {
  const s = devre.parcalar.find((p) => p.tur === "l298n"), m = devre.parcalar.find((p) => p.tur === "dc-motor");
  if (!s || !m) return null;
  const b = baglantilar(devre), n = b.bacaklar.get(s.id)!, mb = b.bacaklar.get(m.id)!;
  const pil = devre.parcalar.find((p) => p.tur === "pil"), pb = pil ? b.bacaklar.get(pil.id)! : null;
  const dur = (uyari: string | null): MotorDurumu => ({ yon: "dur", hiz: 0, uyari });
  if (!mb[0] || !mb[1] || !((mb[0] === n[5] && mb[1] === n[6]) || (mb[0] === n[6] && mb[1] === n[5]))) return dur(MOTOR_UYARILARI.cikis);
  if (n[3] && n[3] === b.dugum("pin:5V")) return dur(MOTOR_UYARILARI.kart5v);
  if (!pb || !n[3] || pb[0] !== n[3] || pb[1] !== n[4]) return dur(MOTOR_UYARILARI.guc);
  if (n[4] !== "pin:GND") return dur(MOTOR_UYARILARI.toprak);
  const en = girisDegeri(b, kart, n[0]), i1 = girisDegeri(b, kart, n[1]), i2 = girisDegeri(b, kart, n[2]);
  if (en === null || i1 === null || i2 === null) return dur(null);
  const ters = mb[0] === n[6];
  const a = i1 >= 0.5, c = i2 >= 0.5;
  /* 0,15'in altındaki görev oranında motor dönmeye başlayamaz */
  if (a === c || en <= 0.15) return dur(null);
  let yon: "ileri" | "geri" = a ? "ileri" : "geri";
  if (ters) yon = yon === "ileri" ? "geri" : "ileri";
  return { yon, hiz: en, uyari: null };
}
