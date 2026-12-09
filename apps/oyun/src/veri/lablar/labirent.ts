import type { LabTanimi } from "../../lab/kabuk/tanim";
import { LABIRENT_PISTI } from "../../lab/cizgi";
import { program, sayi } from "./yardimci";

const sure = (yon: string, sn: number) => ({ type: "mbot_hareket_sure", fields: { YON: yon }, inputs: { GUC: sayi(50), SURE: sayi(sn) } });

/** Yıldız Dağı yaylası: kar duvarlarının arasından küçük mBot süreyle istasyona gider */
export const LABIRENT: LabTanimi = {
  id: "labirent",
  baslik: "Kar labirenti",
  dosya: "kar_labirenti.ino",
  gorev: "Tipi istasyonun yolunu kar duvarlarıyla kapattı; aralarında dar, dolambaçlı bir geçit kaldı. Küçük mBot'u kapıdan istasyona süreli hareketlerle götür: \"ileri git, sola dön, ileri git…\". Duvara değmesin.",
  tur: "mbot",
  pist: LABIRENT_PISTI,
  bloklar: ["mbot_baslangic", "mbot_hareket_sure", "mbot_hareket", "mbot_dur", "mbot_bekle", "controls_repeat_ext", "math_number"],
  baslangic: { kip: "blok", kod: "", bloklar: program("mbot_baslangic", [sure("1", 1.5)]) },
  adimlar: [
    { ad: "İlk dönemece kadar git ve sola dön", ipucu: "Robot %50 güçle saniyede yaklaşık 25 cm gider. İlk geçit 45 cm: kaç saniye eder? Sonra \"sola dön\" ile çeyrek tur (%50 güçte yaklaşık 0,35 saniye).", olcutler: [{ t: "pist-ilerleme", enAz: 0.25 }] },
    { ad: "Ortadaki iki dönemeç: sağa, sonra yine sağa", ipucu: "İkinci geçit 35 cm, sonra sağa dön; üçüncü geçit 50 cm, sonra yine sağa. Dönüş süresi her seferinde aynı.", olcutler: [{ t: "pist-ilerleme", enAz: 0.65 }] },
    { ad: "Son dönemeç sola: istasyona var", ipucu: "Dördüncü geçit 35 cm, sonra sola dön ve son 40 cm. Robot duvara sürtünüyorsa dönme süresini biraz değiştir.", olcutler: [{ t: "pist" }] }
  ],
  basari: [{ t: "pist" }],
  sonuc: { baslik: "mBot istasyona vardı!", metin: "Süreyle hareket, yolu önceden bildiğinde işe yarar. Ama kar her gün başka yere yığılır: yol değişince program da değişmeli. Madende bunun çaresini göreceksin.", dugme: "Programı küçük mBot'a yükle" },
  cozum: [
    "#include <MeMCore.h>", "", "MeDCMotor solMotor(M1);", "MeDCMotor sagMotor(M2);", "",
    "void git(int sol, int sag, int ms) {", "  solMotor.run(-sol);", "  sagMotor.run(sag);", "  delay(ms);", "}", "",
    "void setup() {",
    "  git(127, 127, 1950);", "  git(-127, 127, 360);",
    "  git(127, 127, 1400);", "  git(127, -127, 360);",
    "  git(127, 127, 2000);", "  git(127, -127, 360);",
    "  git(127, 127, 1400);", "  git(-127, 127, 360);",
    "  git(127, 127, 1750);", "  git(0, 0, 0);", "}", "",
    "void loop() {", "}", ""
  ].join("\n")
};
