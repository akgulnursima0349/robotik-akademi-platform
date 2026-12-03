import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, surekli } from "./yardimci";

/** Eğri Köprü'de bekçinin masası: butonla yanan Mors feneri */
export const MORS: LabTanimi = {
  id: "mors",
  baslik: "Mors feneri",
  dosya: "mors_feneri.ino",
  gorev: "Karşı yakadaki ustayla ışıkla konuşmak için bir Mors feneri kur: butona basılıyken LED yansın, bıraktığında sönsün.",
  tur: "devre",
  tepsi: [{ tur: "buton", adet: 1 }, { tur: "led-kirmizi", adet: 2 }, { tur: "r220", adet: 1 }, { tur: "r10k", adet: 1 }],
  not: ["Buton ortadaki boşluğun üstüne", "oturur. Basınca sol ve sağ", "bacakları birleşir.", "INPUT_PULLUP: pin içeriden 5V'a", "bağlanır; butona basınca LOW okunur.", "Butona tıkla ya da basılı tut."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_dijital_oku", "ard_seviye", "controls_if", "logic_compare", "math_number", "ard_bekle"],
  baslangic: { kip: "blok", bloklar: program("ard_baslangic", [surekli([])]), kod: "" },
  adimlar: [
    {
      ad: "Butonu ve LED'i Arduino'ya bağla",
      ipucu: "Butonun bir bacağı pine, öbürü GND'ye. Pini INPUT_PULLUP yaparsan basılınca LOW okursun.",
      olcutler: [{ t: "parca", tur: "buton" }, { t: "seri", parca: ["r220", "r10k"] }, { t: "kablo", pin: "dijital" }, { t: "kablo", pin: "GND" }]
    },
    {
      ad: "Butona basılıyken LED'i yak (digitalRead, if)",
      ipucu: "if (digitalRead(2) == LOW) ise LED'i yak, değilse söndür.",
      olcutler: [{ t: "calisiyor" }, { t: "butonla", buton: "basili", led: "yanik", sure: 250 }, { t: "butonla", buton: "birakik", led: "sonuk", sure: 250 }]
    },
    {
      ad: "Butona bir kez basınca kısa, uzun basınca uzun ışık çıktığını LED'de gör",
      ipucu: "Butona kısa bas, sonra basılı tut: LED, sen bastığın sürece yanık kalmalı.",
      olcutler: [{ t: "butonla", buton: "basili", led: "yanik", sure: 900 }]
    }
  ],
  basari: [{ t: "butonla", buton: "basili", led: "yanik", sure: 900 }, { t: "butonla", buton: "birakik", led: "sonuk", sure: 250 }],
  sonuc: { baslik: "Mors feneri hazır!", metin: "Butona bastıkça LED yanıyor. Artık ışıkla konuşabilirsin.", dugme: "Feneri al, köprüye dön" },
  ornekDevre: {
    parcalar: [{ id: "led", tur: "led-kirmizi", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 }, { id: "b", tur: "buton", konum: { satir: "e", sutun: 14 }, yon: 1 }],
    kablolar: [
      { id: "k1", a: { tur: "pin", pin: "13" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } }, { id: "k2", a: { tur: "delik", delik: { satir: "a", sutun: 10 } }, b: { tur: "pin", pin: "GND" } },
      { id: "k3", a: { tur: "pin", pin: "2" }, b: { tur: "delik", delik: { satir: "a", sutun: 14 } } }, { id: "k4", a: { tur: "delik", delik: { satir: "a", sutun: 16 } }, b: { tur: "pin", pin: "GND" } }
    ]
  },
  cozum: "void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n}\n"
};
