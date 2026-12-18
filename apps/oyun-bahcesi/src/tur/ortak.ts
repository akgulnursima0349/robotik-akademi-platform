import type { OoBolge, OoBolum } from "@sra/mufredat/okul-oncesi";
import type { RobiHali } from "../cizim";

/** Bölüm ekranının çerçevesi bir türe bunları verir */
export interface TurBaglam<B extends OoBolum = OoBolum> {
  bolum: B;
  bolge: OoBolge;
  alan: HTMLElement;
  /** bölüm (ya da finalde bir görev) bitti */
  dogru(): void;
  /** yanlış deneme: çerçeve yumuşak cümleyi söyler ve yardım merdivenini yürütür */
  yanlis(): void;
  soyle(kimlik: string, metin: string): Promise<void>;
  robi(hal: RobiHali): void;
}

/** Yardım merdiveninin 2. ve 3. basamağı türe özeldir */
export interface TurEkrani {
  hayalet(): void;
  robiKoyar(): void;
  /** ekrandan çıkarken zamanlayıcıları durdurur */
  kapat?(): void;
}

export const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, azHareket() ? Math.min(ms, 60) : ms));
export const azHareket = () => matchMedia("(prefers-reduced-motion: reduce)").matches || !!window.__oyunBahcesiHizli;
export function salla(e: Element) { e.classList.remove("ob-salla"); void (e as HTMLElement).offsetWidth; e.classList.add("ob-salla"); }
export function parla(e: Element, ms = 2000) { e.classList.add("ob-parla"); setTimeout(() => e.classList.remove("ob-parla"), ms); }

