import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

const hareket = (yon: string, guc: number) => ({ type: "mbot_hareket", fields: { YON: yon }, inputs: { GUC: sayi(guc) } });
const yakin = (esik: number) => ({ type: "logic_compare", fields: { OP: "LT" }, inputs: { A: { block: { type: "mbot_uzaklik", fields: { PORT: "3" } } }, B: { block: { type: "math_number", fields: { NUM: esik } } } } });

/** Turnuva salonu: mBot sumo robotu olur. Ultrasonik rakibi, çizgi sensörü ringin beyaz kenarını görür. */
export const SUMO: LabTanimi = {
  id: "sumo",
  baslik: "Sumo robotu",
  dosya: "sumo_robotu.ino",
  gorev: "77 cm'lik siyah ringin kenarı beyaz. Robotun rakibi ringden itmeli ama kendisi düşmemeli. Ultrasonik sensör (PORT3) önündeki rakibi görür, çizgi sensörü (PORT2) altındaki beyaz kenarı görür. Programını yaz, hazır rakiplere karşı dene.",
  tur: "sumo",
  sumoRakipleri: ["bekleyen", "arayan", "arayan"],
  bloklar: ["mbot_baslangic", "kontrol_surekli", "controls_if", "logic_compare", "logic_operation", "logic_negate", "mbot_uzaklik", "mbot_cizgi", "mbot_cizgi_deger", "mbot_hareket", "mbot_hareket_sure", "mbot_dur", "mbot_bekle", "math_number"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: program("mbot_baslangic", [surekli([{
      type: "controls_if", extraState: { hasElse: true },
      inputs: { IF0: { block: yakin(50) }, DO0: { block: hareket("1", 100) }, ELSE: { block: hareket("4", 60) } }
    }])])
  },
  adimlar: [
    { ad: "Bekleyen kutuyu ringden it", ipucu: "Hazır program rakibi görünce (uzaklık 50 cm'den az) tam güçle ileri gidiyor, görmeyince yerinde dönerek arıyor. Yükle ve bekleyen kutuya karşı dene.", olcutler: [{ t: "sumo", olcut: "mac", rakip: "bekleyen" }] },
    { ad: "Kenarı gör: dönerek arayana karşı hiç düşme", ipucu: "Dönerek arayan robot karşılık veriyor; senin robotun kenarı görmeden ileri gidince ringden düşüyor. Çizgi sensörü \"ikisi siyah\" değilse kenardasın: önce biraz geri git, sonra dön. Bu kuralı en üste koy.", olcutler: [{ t: "sumo", olcut: "kal", rakip: "arayan" }] },
    { ad: "Dönerek arayan robota karşı maç kazan", ipucu: "Önce kenar, sonra rakip, en son arama: kuralların sırası önemli. Robot kenardan geri dönerken rakibi kaçırıyorsa geri gitme süresini kısalt.", olcutler: [{ t: "sumo", olcut: "mac", rakip: "arayan" }] }
  ],
  basari: [{ t: "sumo", olcut: "kal", rakip: "arayan" }, { t: "sumo", olcut: "mac", rakip: "arayan" }],
  sonuc: { baslik: "Robotun maçı kazandı!", metin: "Kenarı gören, rakibi arayan ve görünce saldıran bir sumo robotu yazdın. Turnuvada daha zor rakipler var: \"Rakip\" seçeneğinden Kaçan'ı ve Saldıran'ı da dene.", dugme: "Robotu turnuvaya hazırla" },
  cozum: [
    "#include <MeMCore.h>", "", "MeUltrasonicSensor ultrasonik(PORT_3);", "MeLineFollower cizgi(PORT_2);", "MeDCMotor solMotor(M1);", "MeDCMotor sagMotor(M2);", "",
    "void git(int sol, int sag) {", "  solMotor.run(-sol);", "  sagMotor.run(sag);", "}", "",
    "void setup() {", "}", "",
    "void loop() {",
    "  if (cizgi.readSensors() != S1_IN_S2_IN) {", "    // beyaz kenar: geri çekil, dön", "    git(-200, -200);", "    delay(250);", "    git(170, -170);", "    delay(250);",
    "  } else if (ultrasonik.distanceCm() < 50) {", "    git(255, 255);",
    "  } else {", "    git(170, -170);", "  }", "}", ""
  ].join("\n")
};

/** Dostluk maçı: arkadaşın aynı masada kendi robotunu programlar */
export const SUMO_ARKADAS: LabTanimi = {
  ...SUMO,
  id: "sumo-arkadas",
  baslik: "Arkadaşının sumo robotu",
  dosya: "arkadas_robotu.ino",
  gorev: "Dostluk maçı için arkadaşın kendi robotunu programlıyor. Hazır rakiplere karşı denesin; hazır olunca ringde senin robotunla karşılaşsın.",
  adimlar: [{ ad: "Robotunu hazır rakiplerden birine karşı dene", ipucu: "Kenarda geri çekil, rakibi görünce saldır, görmeyince dönerek ara.", olcutler: [{ t: "sumo", olcut: "kal", rakip: "bekleyen" }] }],
  basari: [{ t: "sumo", olcut: "kal", rakip: "bekleyen" }],
  sonuc: { baslik: "Arkadaşının robotu hazır!", metin: "Şimdi ringde senin robotunla karşılaşabilir.", dugme: "Robotu ringe götür" }
};
void sayi;
