import type { LabTanimi } from "../../lab/kabuk/tanim";
import { TUNEL_PISTLERI } from "../../lab/cizgi";
import { program, sayi } from "./yardimci";

/** Divriği madeninin eski galerisi: mBot ultrasonik sensörüyle göçüğe çarpmadan durur; üç farklı tünelde de */
export const TUNEL: LabTanimi = {
  id: "tunel",
  baslik: "Tünel kâşifi",
  dosya: "tunel_kasifi.ino",
  gorev: "Eski galerilerden birinde göçük var ama hangisinde, ne kadar içeride, kimse bilmiyor. mBot tünele girip göçüğe çarpmadan önünde dursun; madenciler de yerini bilsin. Üç tünelin uzunlukları farklı: aynı program üçünde de çalışmalı.",
  tur: "mbot",
  pistler: TUNEL_PISTLERI,
  bloklar: ["mbot_baslangic", "kontrol_surekli", "controls_if", "logic_compare", "mbot_uzaklik", "mbot_hareket", "mbot_dur", "mbot_hareket_sure", "mbot_bekle", "math_number"],
  baslangic: { kip: "blok", kod: "", bloklar: program("mbot_baslangic", [{ type: "mbot_hareket_sure", fields: { YON: "1" }, inputs: { GUC: sayi(50), SURE: sayi(3) } }]) },
  adimlar: [
    { ad: "Süreyle dene: ilk tünelde ne oluyor?", ipucu: "Hazır program mBot'u 3 saniye ileri götürüyor. Yükle ve bak: göçüğe çarpıyor mu, önünde mi kalıyor? Sonra yeniden yükleyip öbür tünelde dene.", olcutler: [{ t: "calisiyor" }] },
    { ad: "Sensörle karar ver: uzaksa ileri, yakınsa dur", ipucu: "\"sürekli tekrarla\" içine bir \"eğer\" koy: ultrasonik sensörün uzaklığı 15'ten büyükse ileri git, değilse dur. Sensör mBot'un önünde, PORT3'te.", olcutler: [{ t: "pist-ilerleme", enAz: 0.5 }] },
    { ad: "Üç tünelde de göçüğün önünde dur", ipucu: "Bir tünel bitince program aynı kalır, sıradaki tünel gelir: yalnız \"Yükle\"ye bas. Robot çarpıyorsa gücü düşür ya da durma uzaklığını büyüt.", olcutler: [{ t: "pist-hepsi" }] }
  ],
  basari: [{ t: "pist-hepsi" }],
  sonuc: { baslik: "Üç tünelde de durdu!", metin: "Süreyle yazılan program yalnız bir tünele uyar. Sensörle karar veren program ise tünel ne kadar uzun olursa olsun göçüğün önünde durur: robot yolu bilmez, ölçer.", dugme: "Programı büyük mBot'a yükle" },
  cozum: [
    "#include <MeMCore.h>", "", "MeUltrasonicSensor ultrasonik(PORT_3);", "MeDCMotor solMotor(M1);", "MeDCMotor sagMotor(M2);", "",
    "void git(int sol, int sag) {", "  solMotor.run(-sol);", "  sagMotor.run(sag);", "}", "",
    "void setup() {", "}", "",
    "void loop() {", "  if (ultrasonik.distanceCm() > 15) {", "    git(127, 127);", "  } else {", "    git(0, 0);", "  }", "}", ""
  ].join("\n")
};
