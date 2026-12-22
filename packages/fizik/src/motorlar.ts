/* Platformun simülasyonlarını gerçek fiziğe bağlar.
   robot-motoru'daki rauntOyna (sumo) ve turKos (çizgi izleyen) kendi düzlem motorlarıyla gelir; bu modül Rapier'i başlatıp
   ikisinin yerine fizik motorlarını koyar. Öğrencinin kodu, görevler ve ölçütler aynı kalır; sonuçları fizik belirler.
   Uygulamalar açılışta bir kez çağırır. WebAssembly açılamazsa düzlem motorları çalışmaya devam eder. */
import { cizgiMotoruKur, sumoMotoruKur } from "@sra/robot-motoru";
import { fizikHazirla } from "./fizik";
import { fizikliRauntSenkron } from "./sumo/raunt";
import { fizikliTurKos } from "./cizgi/tur";

let kurulum: Promise<boolean> | null = null;
/** Fizik motorlarını kurar; kurulduysa true. İkinci çağrı aynı sözü döndürür. */
export function fizikMotorlariniKur(): Promise<boolean> {
  kurulum ??= fizikHazirla().then((R) => {
    sumoMotoruKur((b, d, t, s, o, k) => fizikliRauntSenkron(R, b, d, t, s, o, k));
    cizgiMotoruKur((p, b, s, t, bk) => fizikliTurKos(R, p, b, s, t, bk));
    return true;
  }).catch(() => false);
  return kurulum;
}
/** Testler için: düzlem motorlarına dön */
export function fizikMotorlariniKaldir() { sumoMotoruKur(null); cizgiMotoruKur(null); kurulum = null; }
