import type { Gorev } from "../../gorev/tipler";
import { KIZILIRMAK } from "./kizilirmak";
import { KAR_YOLU, YAYLA } from "./kar-yolu";
import { SIVAS } from "./sivas";
import { DIVRIGI } from "./divrigi";
import { TURNUVA } from "./turnuva";

/** hikâyedeki görevler, oynanış sırasıyla */
export const GOREVLER: Gorev[] = [KIZILIRMAK, KAR_YOLU, SIVAS, YAYLA, DIVRIGI, TURNUVA];
