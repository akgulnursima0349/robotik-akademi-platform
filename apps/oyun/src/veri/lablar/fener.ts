import type { LabTanimi } from "../../lab/kabuk/tanim";
import { program, surekli } from "./yardimci";

/** Çadırdaki çalışma masası: LED'li el feneri */
export const FENER: LabTanimi = {
  id: "fener",
  baslik: "Fener devresi",
  dosya: "fener.ino",
  gorev: "Halil Dayı'nın fenerinin ampulü yandı. LED'li bir fener devresi kur, bloklarla ya da kodla programını yaz.",
  tur: "devre",
  tepsi: [{ tur: "led-kirmizi", adet: 2 }, { tur: "r220", adet: 1 }, { tur: "r10k", adet: 1 }],
  not: ["Breadboard'da a–e arası her sütun", "kendi içinde bağlıdır (f–j de öyle).", "LED'in uzun bacağı +, kısa bacağı −.", "Direnç akımı sınırlar: 220 Ω kırmızı-", "kırmızı-kahverengi bantlıdır.", "LED'e tıkla: yönü döner."],
  bloklar: ["ard_baslangic", "kontrol_surekli", "ard_pin_mod", "ard_dijital_yaz", "ard_bekle", "controls_repeat_ext", "math_number"],
  baslangic: { kip: "blok", bloklar: program("ard_baslangic", [surekli([])]), kod: "" },
  adimlar: [
    { ad: "LED'i breadboard'a tak", ipucu: "Tepsideki kırmızı LED'i sürükleyip breadboard'un ortasındaki deliklere bırak. LED'in uzun bacağı artı (+), kısa bacağı eksi (−) uçtur.", olcutler: [{ t: "parca", tur: "led-kirmizi" }] },
    { ad: "Direnci LED'le seri bağla", ipucu: "Direncin bir bacağı LED'in kısa bacağıyla aynı sütunda olsun. Aynı sütundaki beş delik (a–e) içeriden birbirine bağlıdır.", olcutler: [{ t: "seri", parca: ["r220", "r10k"] }] },
    { ad: "Bir pinden ve GND'den kablo çek", ipucu: "Arduino'nun bir dijital pininden (örneğin 13) LED'in uzun bacağının sütununa, direncin boştaki ucundan da GND'ye kablo çek. Kablo için bir pinden sürükleyip bir deliğe bırak.", olcutler: [{ t: "kablo", pin: "dijital" }, { t: "kablo", pin: "GND" }] },
    { ad: "Programı yaz ve karta yükle", ipucu: "Bloklar: \"pin 13 modunu ÇIKIŞ yap\" bir kez (Arduino başladığında), \"dijital pin 13 YÜKSEK yap\" sürekli tekrarla içinde. Sonra Karta yükle'ye bas.", olcutler: [{ t: "calisiyor" }] },
    { ad: "Feneri yak", ipucu: "LED parlak yanmalı. Sönükse direnç büyük olabilir (10 kΩ); hiç yanmıyorsa LED ters takılmış olabilir: üstüne tıklayıp çevir. Kodundaki pin, kablonun takılı olduğu pin olmalı.", olcutler: [{ t: "led", sure: 1500 }] }
  ],
  basari: [{ t: "led", sure: 1500 }],
  sonuc: { baslik: "Fener hazır!", metin: "Akım pinden çıktı, LED'den ve dirençten geçip GND'ye döndü. Direnç akımı sınırladığı için LED güvenle yanıyor.", dugme: "Feneri Halil Dayı'ya götür" },
  cozum: "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}\n",
  ornekDevre: {
    parcalar: [{ id: "led", tur: "led-kirmizi", konum: { satir: "c", sutun: 5 }, yon: 1 }, { id: "r", tur: "r220", konum: { satir: "d", sutun: 6 }, yon: 1 }],
    kablolar: [{ id: "k1", a: { tur: "pin", pin: "13" }, b: { tur: "delik", delik: { satir: "a", sutun: 5 } } }, { id: "k2", a: { tur: "delik", delik: { satir: "a", sutun: 10 } }, b: { tur: "pin", pin: "GND" } }]
  }
};
