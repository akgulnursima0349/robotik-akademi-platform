import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

/** Maden istasyonu: mBot'a çizgi izlemeyi öğret */
export const CIZGI: LabTanimi = {
  id: "cizgi",
  baslik: "Çizgi izleyen robot",
  dosya: "cizgi_izleme.ino",
  gorev: "Yol karla kapalı, yalnız eski maden izi görünüyor. mBot'a çizgi izlemeyi öğret: önce masadaki pistte dene.",
  tur: "mbot",
  bloklar: ["mbot_baslangic", "kontrol_surekli", "controls_if", "mbot_cizgi", "mbot_hareket", "mbot_dur", "mbot_bekle", "mbot_hareket_sure", "mbot_cizgi_deger", "logic_compare", "math_number"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("mbot_baslangic", [surekli([
      { type: "controls_if", inputs: { IF0: { block: { type: "mbot_cizgi", fields: { PORT: "2", DURUM: "0" } } }, DO0: { block: { type: "mbot_hareket", fields: { YON: "1" }, inputs: { GUC: sayi(50) } } } } }
    ])])
  },
  adimlar: [
    { ad: "Düz çizgi: iki göz siyahsa ileri git", ipucu: "Robot çizginin tam üstündeyken iki gözü de siyahı görür. Bu durumda ileri gitmeli. Hazır blok bunu yapıyor: yükle ve dene.", olcutler: [{ t: "pist-ilerleme", enAz: 0.15 }] },
    { ad: "Virajda çizgiyi izle", ipucu: "Çizgi soldaki gözün altında kaldıysa (solu siyah, sağı beyaz) robot sola dönmeli; sağdakinin altındaysa sağa. Her durum için bir \"eğer\" bloğu ekle.", olcutler: [{ t: "pist-ilerleme", enAz: 0.45 }] },
    { ad: "Kesikten geç", ipucu: "Pistte çizginin kesildiği bir yer var. İki göz de beyazı görünce ne yapsın? Biraz ileri giderse çizgiyi yeniden bulur.", olcutler: [{ t: "pist-ilerleme", enAz: 0.7 }] },
    { ad: "Pistin sonuna var", ipucu: "Robot virajda çıkıyorsa gücü düşür (%40–50).", olcutler: [{ t: "pist" }] }
  ],
  basari: [{ t: "pist" }],
  sonuc: { baslik: "mBot çizgiyi izledi!", metin: "Robot pistin sonuna vardı. Aynı program şimdi madendeki büyük mBot'u yayladaki izden götürecek.", dugme: "Programı büyük mBot'a yükle" },
  cozum: [
    "#include <MeMCore.h>", "", "MeLineFollower cizgi(PORT_2);", "MeDCMotor solMotor(M1);", "MeDCMotor sagMotor(M2);", "",
    "void git(int sol, int sag) {", "  solMotor.run(-sol);", "  sagMotor.run(sag);", "}", "",
    "void setup() {", "}", "",
    "void loop() {", "  int durum = cizgi.readSensors();",
    "  if (durum == S1_IN_S2_IN) git(127, 127);", "  else if (durum == S1_IN_S2_OUT) git(-127, 127);", "  else if (durum == S1_OUT_S2_IN) git(127, -127);", "  else git(127, 127);", "}", ""
  ].join("\n")
};
