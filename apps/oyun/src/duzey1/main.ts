/* Düzey I sayfası (oyun/duzey1.html): 5-6. sınıf dersleri. Oynatıcı ./oynatici.ts'te. */
import "../arayuz/yazitipi/yazitipleri.css";
import "../arayuz/stil.css";
import "../atolye/atolye.css";
import "../etkinlik/etkinlik.css";
import "./duzey1.css";
import { DuzeyBirOynatici, kayitOku } from "./oynatici";
import { d1Ayar } from "./sahneler";

const oynatici = new DuzeyBirOynatici(document.getElementById("duzey1")!);
addEventListener("hashchange", () => { oynatici.goster(); scrollTo(0, 0); });
oynatici.goster();
/* uçtan uca testler için */
(window as unknown as { __duzey1: unknown }).__duzey1 = { kayitOku, d1Ayar };
