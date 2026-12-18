/* Düzey I (5-6. sınıf) dersleri, sırayla. */
import { D1_1_1 } from "./unite1/d1-1-1";
import { D1_1_2 } from "./unite1/d1-1-2";
import { D1_1_3 } from "./unite1/d1-1-3";
import { D1_1_4 } from "./unite1/d1-1-4";
import { D1_2_1 } from "./unite2/d1-2-1";
import { D1_2_2 } from "./unite2/d1-2-2";
import { D1_2_3 } from "./unite2/d1-2-3";
import { D1_2_4 } from "./unite2/d1-2-4";
import { D1_2_5 } from "./unite2/d1-2-5";
import { D1_2_6 } from "./unite2/d1-2-6";
import { D1_2_7 } from "./unite2/d1-2-7";
import { D1_2_8 } from "./unite2/d1-2-8";
import type { DuzeyBirDersi } from "./tipler";

export * from "./tipler";
export * from "./gorseller";
export * from "./eksik-gorseller";

export const DUZEY1_DERSLERI: readonly DuzeyBirDersi[] = [D1_1_1, D1_1_2, D1_1_3, D1_1_4, D1_2_1, D1_2_2, D1_2_3, D1_2_4, D1_2_5, D1_2_6, D1_2_7, D1_2_8];
