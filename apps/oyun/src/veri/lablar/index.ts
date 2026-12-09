import type { LabTanimi } from "../../lab/kabuk/tanim";
import type { LabAdi } from "../../gorev/tipler";
import { FENER } from "./fener";
import { SICAKLIK } from "./sicaklik";
import { CIZGI } from "./cizgi";
import { MORS } from "./mors";
import { ISKELE } from "./iskele";
import { GAR } from "./gar";
import { DEGIRMEN } from "./degirmen";
import { MEDRESE } from "./medrese";
import { KONGRE } from "./kongre";
import { LABIRENT } from "./labirent";
import { PARK } from "./park";
import { TUNEL } from "./tunel";
import { PANO } from "./pano";

export const LABLAR: Record<LabAdi, LabTanimi> = { fener: FENER, sicaklik: SICAKLIK, cizgi: CIZGI, mors: MORS, iskele: ISKELE, gar: GAR, degirmen: DEGIRMEN, medrese: MEDRESE, kongre: KONGRE, labirent: LABIRENT, park: PARK, tunel: TUNEL, pano: PANO };
