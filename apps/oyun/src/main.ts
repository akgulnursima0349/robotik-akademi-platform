/* Sivas Robotik · Kızılırmak Macerası: giriş noktası */
import "./arayuz/yazitipi/yazitipleri.css";
import "./arayuz/stil.css";
import { Oyun } from "./oyun";

const oyun = new Oyun(document.getElementById("oyun")!);
const pencere = window as unknown as { __oyun: Oyun; __kare?: (n?: number) => void };
pencere.__oyun = oyun;

/* ?sabit: testler kareleri kendisi ilerletir (görüntü karşılaştırması için) */
if (new URLSearchParams(location.search).has("sabit")) pencere.__kare = (n = 1) => { for (let i = 0; i < n; i++) oyun.kare(1 / 30); };
else {
  let son = performance.now();
  const dongu = (simdi: number) => { const dt = Math.min(0.05, (simdi - son) / 1000); son = simdi; oyun.kare(dt); requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
}
void oyun.baslat();
