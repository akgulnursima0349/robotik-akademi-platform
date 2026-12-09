import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, sayi, surekli } from "./yardimci";

const tusNota = (tus: string, frekans: number) => ({
  type: "controls_if",
  inputs: { IF0: { block: { type: "logic_compare", fields: { OP: "EQ" }, inputs: { A: { block: { type: "variables_get", fields: { VAR: { id: "t" } } } }, B: { block: { type: "ard_kumanda_tusu", fields: { TUS: tus } } } } } }, DO0: { block: { type: "ard_ton", fields: { PIN: "8" }, inputs: { FREKANS: sayi(frekans), SURE: sayi(300) } } } }
});

/** Şarkışla, Sivrialan: Âşık Veysel'in müze evinin avlusunda kumandalı ezgi kutusu (kızılötesi alıcı, buzzer, nota dizisi) */
export const EZGI: LabTanimi = {
  id: "ezgi",
  baslik: "Kumandalı ezgi kutusu",
  dosya: "ezgi_kutusu.ino",
  gorev: "Müzenin avlusuna gelen çocuklar için bir ezgi kutusu yapıyoruz: kumandanın 1'den 7'ye tuşları do, re, mi, fa, sol, la, si notalarını çalsın. Sonra avluda kumandayla kısa bir ezgi çalacaksın.",
  tur: "devre",
  tepsi: [{ tur: "ir", adet: 1 }, { tur: "buzzer", adet: 1 }],
  not: ["Alıcı: OUT → 11, GND → GND, VCC → 5V.", "IrReceiver.begin(11);  // setup'ta", "decode() yeni tuş geldiyse true döner.", "decodedIRData.command: tuşun kodu.", "Do 262 · Re 294 · Mi 330 · Fa 349", "Sol 392 · La 440 · Si 494 (Hz)"],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_kumanda_oku", "ard_kumanda_tusu", "ard_ton", "ard_ton_dur", "ard_bekle", "controls_if", "logic_compare", "math_number", "DEGISKENLER"],
  baslangic: {
    kip: "blok", kod: "",
    bloklar: { ...(program("ard_baslangic", [surekli([
      { type: "variables_set", fields: { VAR: { id: "t" } }, inputs: { VALUE: { block: { type: "ard_kumanda_oku" } } } },
      tusNota("0x45", 262)
    ])]) as object), variables: [{ name: "tus", id: "t" }] }
  },
  adimlar: [
    { ad: "Alıcıyı ve buzzer'ı bağla", ipucu: "Alıcının OUT bacağı 11'e, GND'si GND'ye, VCC'si 5V'a. Buzzer'ın + bacağı 8'e, öbürü GND'ye.", olcutler: [{ t: "bagli", a: { parca: "ir", bacak: 0 }, b: { pin: "11" } }, { t: "parca", tur: "buzzer" }] },
    { ad: "1 tuşu do çalsın", ipucu: "Hazır program kumandadan gelen tuşu okuyor; 1'e basılınca 262 Hz çalıyor. Yükle, masanın altındaki kumandada 1'e bas.", olcutler: [{ t: "tus-nota", tuslar: ["1"] }] },
    { ad: "1'den 7'ye bütün notalar", ipucu: "Her tuş için bir \"eğer\" ekle: 2 → 294 (re), 3 → 330 (mi), 4 → 349 (fa), 5 → 392 (sol), 6 → 440 (la), 7 → 494 (si). Metin kodunda iki diziyle de yapabilirsin: tuşlar ve notalar.", olcutler: [{ t: "tus-nota", tuslar: ["1", "2", "3", "4", "5", "6", "7"] }] }
  ],
  basari: [{ t: "tus-nota", tuslar: ["1", "2", "3", "4", "5", "6", "7"] }],
  sonuc: { baslik: "Ezgi kutusu çalıyor!", metin: "Kumandanın gönderdiği görünmez ışığı çözüp her tuşa bir nota bağladın. Bir sayı dizisi bir ezgiye dönüştü.", dugme: "Kutuyu avluya koy" },
  cozum: [
    "#include <IRremote.hpp>", "", "const int BUZZER = 8;", "int tuslar[7] = {0x45, 0x46, 0x47, 0x44, 0x40, 0x43, 0x07};", "int notalar[7] = {262, 294, 330, 349, 392, 440, 494};", "",
    "void setup() {", "  IrReceiver.begin(11);", "}", "",
    "void loop() {", "  if (IrReceiver.decode()) {", "    int komut = IrReceiver.decodedIRData.command;",
    "    for (int i = 0; i < 7; i++) {", "      if (komut == tuslar[i]) {", "        tone(BUZZER, notalar[i], 300);", "      }", "    }", "    IrReceiver.resume();", "  }", "}", ""
  ].join("\n"),
  ornekDevre: {
    parcalar: [{ id: "alici", tur: "ir", konum: { satir: "c", sutun: 0 }, yon: 1 }, { id: "buzzer", tur: "buzzer", konum: { satir: "c", sutun: 6 }, yon: 1 }],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "11" }, b: { tur: "delik", delik: { satir: "a", sutun: 0 } } }, { id: "k2", a: { tur: "delik", delik: { satir: "a", sutun: 1 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k3", a: { tur: "pin", pin: "5V" }, b: { tur: "delik", delik: { satir: "a", sutun: 2 } } },
      { id: "k4", a: { tur: "pin", pin: "8" }, b: { tur: "delik", delik: { satir: "a", sutun: 6 } } }, { id: "k5", a: { tur: "delik", delik: { satir: "a", sutun: 8 } }, b: { tur: "pin", pin: "GND" } }
    ]
  }
};
