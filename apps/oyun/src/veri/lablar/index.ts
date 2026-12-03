import type { LabTanimi } from "../../lab/kabuk/tanim";
import type { LabAdi } from "../../gorev/tipler";
import { FENER } from "./fener";
import { SICAKLIK } from "./sicaklik";
import { CIZGI } from "./cizgi";

export const LABLAR: Record<LabAdi, LabTanimi> = { fener: FENER, sicaklik: SICAKLIK, cizgi: CIZGI };
