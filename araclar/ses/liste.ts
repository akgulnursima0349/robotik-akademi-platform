/* Seslendirilecek cümleleri JSON olarak yazar: npx -y tsx@4 araclar/ses/liste.ts > cumleler.json */
import { sesListesi } from "../../apps/oyun-bahcesi/src/ses-listesi";
process.stdout.write(JSON.stringify(sesListesi(), null, 1));
