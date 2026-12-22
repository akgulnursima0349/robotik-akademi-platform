/* Sumo robotu olarak mBot: oyuncunun mBot programı platformun mini sumo motorunda (@sra/robot-motoru) yarışır.
   Ultrasonik sensör (PORT3) önündeki rakibi görür, çizgi sensörü (PORT2) ringin beyaz kenarını görür; motor değerleri
   tekerlekleri doğrudan sürer. Program her raunt yeniden başlar (mBot'un düğmesine basılmış gibi). */
import { derle, Yorumlayici } from "../arduino/yorumlayici";
import { MbotKart } from "./mbot";
import { HAZIR_RAKIPLER, kartBeyni, rauntOyna, DIZILISLER, type Dizilis, type HazirRakip, type RauntSonucu, type SumoBeyni, type SumoGirdi } from "@sra/robot-motoru";

/** ultrasonik sensörün sumo motorundaki karşılığı: orta sensör rakibi görüyorsa yakında, ön çaprazlar görüyorsa biraz uzakta */
export function sumoUzaklik(g: SumoGirdi): number {
  const [, so, o, sgo] = g.rakip;
  return o ? 25 : so || sgo ? 45 : 400;
}

/** Programdan raunt başına yeni bir beyin kuran işlev; derleme hatasında fırlatır */
export function mbotSumoBeyni(kaynak: string): () => SumoBeyni & { hata: () => string | null } {
  const program = derle(kaynak).program;
  return () => {
    const kart = new MbotKart();
    const y = new Yorumlayici(program, kart);
    kart.zaman = () => y.zaman;
    const beyin = ((g: SumoGirdi): [number, number] => {
      kart.uzaklik = sumoUzaklik(g);
      /* zemin sensörleri: sol ve sağ göz; beyaz kenar = "beyaz" (S1_OUT), siyah ring = "siyah" (S1_IN) */
      kart.gozler = [g.kenar[0] ? "beyaz" : "siyah", g.kenar[1] ? "beyaz" : "siyah"];
      y.calistir(g.zaman * 1000 + 20000, 60000);
      if (y.durum === "hata" && y.hata) throw new Error(`${y.hata.satir}. satır: ${y.hata.message}`);
      return [-(kart.motor.get(9) ?? 0), kart.motor.get(10) ?? 0];
    }) as SumoBeyni & { hata: () => string | null };
    beyin.hata = () => (y.durum === "hata" && y.hata ? `${y.hata.satir}. satır: ${y.hata.message}` : null);
    return beyin;
  };
}

export const RAKIP_ADLARI: Record<HazirRakip, string> = { bekleyen: "Bekleyen kutu", arayan: "Dönerek arayan", saldiran: "Saldıran", kacan: "Kaçan" };
/** Oyunun hazır rakipleri yerinde dönerken 170 güç kullanır (platformdaki kartlar gerçek fizik için daha yavaş döner) */
export const rakipBeyni = (r: HazirRakip): SumoBeyni => kartBeyni(HAZIR_RAKIPLER[r].kartlar, 170);

export interface MacSonucu { kazanan: 0 | 1 | null; raunt: [number, number]; rauntlar: (RauntSonucu & { dizilis: Dizilis })[] }
/** oyuncu (0) ile hazır rakip (1) arasında en çok üç raunt; ikiyi alan kazanır */
export function sumoMaciOyna(oyuncu: () => SumoBeyni, rakip: () => SumoBeyni, tohum = 3): MacSonucu {
  const raunt: [number, number] = [0, 0], rauntlar: MacSonucu["rauntlar"] = [];
  for (let i = 0; i < 3 && raunt[0] < 2 && raunt[1] < 2; i++) {
    const d = DIZILISLER[i], r = rauntOyna([oyuncu(), rakip()], d, tohum * 7 + i);
    rauntlar.push({ ...r, dizilis: d });
    if (r.kazanan !== null) raunt[r.kazanan]++;
  }
  return { raunt, kazanan: raunt[0] > raunt[1] ? 0 : raunt[1] > raunt[0] ? 1 : null, rauntlar };
}
