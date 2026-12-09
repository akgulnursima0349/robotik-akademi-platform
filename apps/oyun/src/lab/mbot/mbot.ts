/* mBot (mCore) kartı: MeMCore kitaplığının oyunda gereken kısmı. Motorlar robotun tekerlerini sürer,
   çizgi sensörü pistteki gözlerden okur, ultrasonik sensör önündeki engele uzaklığı verir.
   mBlock'un ürettiği Arduino kodu bu kartta, aynı yorumlayıcıda çalışır. */
import { derle, Yorumlayici, type Kart } from "../arduino/yorumlayici";
import type { Deger, KitaplikNesnesi } from "../arduino/deger";
import { MBOT, type Goz, type Kontrolcu } from "../cizgi";

/** mBot'un portları: çizgi sensörü genellikle PORT_2, ultrasonik PORT_3 */
export class MbotKart implements Kart {
  zaman: () => number = () => 0;
  /** motor değerleri (−255…255): 9 sol (M1), 10 sağ (M2) */
  readonly motor = new Map<number, number>([[9, 0], [10, 0]]);
  gozler: [Goz, Goz] = ["siyah", "siyah"];
  /** ultrasonik sensörün gördüğü uzaklık (cm) */
  uzaklik = 400;
  seri = "";
  programBaud = 0;
  readonly uyarilar: { mesaj: string; satir: number }[] = [];

  pinMode() {}
  digitalWrite() {}
  digitalRead() { return 0; }
  analogWrite() {}
  analogRead() { return 0; }
  tone() {}
  noTone() {}
  seriBaslat(b: number) { this.programBaud = b; }
  seriYaz(m: string) { if (this.programBaud) { this.seri += m; if (this.seri.length > 10000) this.seri = this.seri.slice(-8000); } }
  uyari(mesaj: string, satir: number) { this.uyarilar.push({ mesaj, satir }); }
  nesne(sinif: string, argumanlar: number[], satir: number): KitaplikNesnesi {
    const port = argumanlar[0];
    if (sinif === "MeDCMotor") {
      if (port !== 9 && port !== 10) throw new Error(`mBot'un motorları M1 (9) ve M2 (10) portlarında; ${port} yok.`);
      return { sinif, metot: (ad, a): Deger | void => {
        if (ad === "run") this.motor.set(port, Math.max(-255, Math.min(255, Number(a[0].v))));
        if (ad === "stop") this.motor.set(port, 0);
      } };
    }
    if (sinif === "MeLineFollower") {
      return { sinif, metot: (ad): Deger | void => {
        const sol = this.gozler[0] === "beyaz" ? 1 : 0, sag = this.gozler[1] === "beyaz" ? 1 : 0;
        /* S1 sol göz; değer: 0 ikisi de siyahta, 1 sol siyah sağ beyaz, 2 sol beyaz sağ siyah, 3 ikisi de beyaz */
        if (ad === "readSensors") return { t: "int", v: sol * 2 + sag };
        if (ad === "readSensor1") return { t: "int", v: sol };
        if (ad === "readSensor2") return { t: "int", v: sag };
      } };
    }
    if (sinif === "MeUltrasonicSensor") return { sinif, metot: (ad): Deger | void => { if (ad === "distanceCm") return { t: "float", v: Math.min(400, this.uzaklik) }; } };
    throw new Error(`${sinif} mBot'ta kullanılamaz.`);
    void satir;
  }
  /** tekerlerin hedef hızı (cm/sn): sol motor M1 ters yönde takılıdır */
  tekerler(): [number, number] {
    const k = MBOT.enHiz / 255;
    return [-(this.motor.get(9) ?? 0) * k, (this.motor.get(10) ?? 0) * k];
  }
}

/** mBot kodunu çizgi benzetiminin kontrolcüsüne çevirir. Derleme hatası varsa fırlatır. */
export function kodKontrolcusu(kaynak: string): Kontrolcu & { kart: MbotKart; yorumlayici: Yorumlayici } {
  const kart = new MbotKart();
  const y = new Yorumlayici(derle(kaynak).program, kart);
  kart.zaman = () => y.zaman;
  return {
    kart, yorumlayici: y,
    adim(t, gozler, uzaklik) {
      kart.gozler = gozler;
      kart.uzaklik = uzaklik ?? 400;
      y.calistir(t * 1e6, 50000);
      return kart.tekerler();
    },
    hata: () => (y.durum === "hata" && y.hata ? `${y.hata.satir}. satır: ${y.hata.message}` : null)
  };
}
