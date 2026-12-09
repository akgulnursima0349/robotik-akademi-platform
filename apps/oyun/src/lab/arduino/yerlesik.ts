/* Arduino'nun yerleşik sabitleri ve fonksiyonları: ad ve argüman sayısı. */
import type { Deger } from "./deger";

export const SABITLER: Record<string, Deger> = {
  HIGH: { t: "int", v: 1 }, LOW: { t: "int", v: 0 }, INPUT: { t: "int", v: 0 }, OUTPUT: { t: "int", v: 1 }, INPUT_PULLUP: { t: "int", v: 2 },
  LED_BUILTIN: { t: "int", v: 13 }, A0: { t: "int", v: 14 }, A1: { t: "int", v: 15 }, A2: { t: "int", v: 16 }, A3: { t: "int", v: 17 }, A4: { t: "int", v: 18 }, A5: { t: "int", v: 19 },
  PI: { t: "float", v: Math.PI }, HALF_PI: { t: "float", v: Math.PI / 2 }, TWO_PI: { t: "float", v: Math.PI * 2 },
  DEC: { t: "int", v: 10 }, HEX: { t: "int", v: 16 }, BIN: { t: "int", v: 2 }, OCT: { t: "int", v: 8 }, NULL: { t: "int", v: 0 }
};
/** yerleşik fonksiyonlar: [en az, en çok] argüman */
export const YERLESIKLER: Record<string, [number, number]> = {
  pinMode: [2, 2], digitalWrite: [2, 2], digitalRead: [1, 1], analogWrite: [2, 2], analogRead: [1, 1],
  millis: [0, 0], micros: [0, 0], delay: [1, 1], delayMicroseconds: [1, 1], pulseIn: [2, 3],
  map: [5, 5], constrain: [3, 3], random: [1, 2], randomSeed: [1, 1], abs: [1, 1], min: [2, 2], max: [2, 2], pow: [2, 2], sqrt: [1, 1], sq: [1, 1],
  sin: [1, 1], cos: [1, 1], tan: [1, 1], floor: [1, 1], ceil: [1, 1], round: [1, 1],
  tone: [2, 3], noTone: [1, 1], String: [0, 2], isDigit: [1, 1]
};
export const SERIAL_METOTLARI: Record<string, [number, number]> = { begin: [1, 2], print: [1, 2], println: [0, 2], available: [0, 0], read: [0, 0], write: [1, 1], flush: [0, 0], end: [0, 0] };
export const STRING_METOTLARI: Record<string, [number, number]> = { length: [0, 0], toInt: [0, 0], toFloat: [0, 0], charAt: [1, 1], substring: [1, 2], indexOf: [1, 2], equals: [1, 1], trim: [0, 0], toUpperCase: [0, 0], toLowerCase: [0, 0], concat: [1, 1], startsWith: [1, 1], endsWith: [1, 1] };
