import type { LabTanimi } from "../../lab/kabuk/tanim";
import { MUZE_PISTI } from "../../lab/cizgi";
import { program, sayi } from "./yardimci";

const sure = (yon: string, sn: number) => ({ type: "mbot_hareket_sure", fields: { YON: yon }, inputs: { GUC: sayi(50), SURE: sayi(sn) } });

/** Kongre Binası'ndaki müze: rehber robotu (mBot) süreli hareketlerle girişten kongre salonuna götür */
export const KONGRE: LabTanimi = {
  id: "kongre",
  baslik: "Rehber robot",
  dosya: "rehber_robot.ino",
  gorev: "Müzenin rehber robotu ziyaretçileri girişten kongre salonunun kapısına götürecek. Yerde çizgi yok: robot süreyle gider. \"2 saniye ileri git, sola dön…\" gibi adımlarla rotayı yaz; duvara değmesin.",
  tur: "mbot",
  pist: MUZE_PISTI,
  bloklar: ["mbot_baslangic", "mbot_hareket_sure", "mbot_hareket", "mbot_dur", "mbot_bekle", "controls_repeat_ext", "math_number"],
  baslangic: { kip: "blok", kod: "", bloklar: program("mbot_baslangic", [sure("1", 1)]) },
  adimlar: [
    { ad: "İlk koridor: dönemeçe kadar ileri git", ipucu: "Hazır blok robotu 1 saniye ileri götürüyor ama dönemeç daha uzakta. Robot %50 güçle saniyede yaklaşık 25 cm gider; ilk koridor 60 cm. Süreyi artırıp dene.", olcutler: [{ t: "pist-ilerleme", enAz: 0.3 }] },
    { ad: "Sola dön ve ikinci koridoru geç", ipucu: "\"sola dön\" bloğuyla yerinde dön. %50 güçte çeyrek tur yaklaşık 0,35 saniye sürer. Sonra yine ileri git.", olcutler: [{ t: "pist-ilerleme", enAz: 0.62 }] },
    { ad: "Sağa dönüp kongre salonunun kapısına var", ipucu: "Son dönemeç sağa. Robot duvara değiyorsa dönme süresini biraz değiştir; kapıyı geçiyorsa son ileri süresini kısalt.", olcutler: [{ t: "pist" }] }
  ],
  basari: [{ t: "pist" }],
  sonuc: { baslik: "Rehber robot salona vardı!", metin: "Yerde çizgi olmadan da robot, ne kadar süre hangi yöne gideceğini bilirse yolu bulur. Derste yaptığın gibi: dene, bak, süreyi düzelt.", dugme: "Rotayı rehber robota yükle" },
  cozum: [
    "#include <MeMCore.h>", "", "MeDCMotor solMotor(M1);", "MeDCMotor sagMotor(M2);", "",
    "void git(int sol, int sag) {", "  solMotor.run(-sol);", "  sagMotor.run(sag);", "}", "",
    "void setup() {", "  git(127, 127);", "  delay(2400);", "  git(-127, 127);", "  delay(350);", "  git(127, 127);", "  delay(1900);", "  git(127, -127);", "  delay(350);", "  git(127, 127);", "  delay(2400);", "  git(0, 0);", "}", "",
    "void loop() {", "}", ""
  ].join("\n")
};
