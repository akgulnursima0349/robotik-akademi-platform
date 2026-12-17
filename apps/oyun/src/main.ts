/* Sivas Robotik · Kızılırmak Macerası: giriş noktası */
import "./arayuz/yazitipi/yazitipleri.css";
import "./arayuz/stil.css";
import { Oyun } from "./oyun";
import { webglVarMi, webglYokEkrani } from "./arayuz/webgl-yok";

const kok = document.getElementById("oyun")!;
let oyun: Oyun;
try {
  if (!webglVarMi()) throw new Error("webgl_yok");
  oyun = new Oyun(kok);
} catch (hata) {
  webglYokEkrani(kok);
  throw hata;
}
const pencere = window as unknown as { __oyun: Oyun; __kare?: (n?: number) => void };
pencere.__oyun = oyun;

/* ?sabit: testler kareleri kendisi ilerletir (görüntü karşılaştırması için) */
if (new URLSearchParams(location.search).has("sabit")) pencere.__kare = (n = 1) => { for (let i = 0; i < n; i++) oyun.kare(1 / 30); };
else {
  let son = performance.now();
  const dongu = (simdi: number) => { const gercek = (simdi - son) / 1000; son = simdi; oyun.kare(Math.min(0.05, gercek)); oyun.akicilik(gercek); requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
}
void oyun.baslat();
