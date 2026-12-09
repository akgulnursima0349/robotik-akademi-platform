/* mBlock'a benzeyen Türkçe bloklar: Arduino ve mBot. Tanımlar Blockly'nin JSON biçimindedir.
   Kod üretimi uretici.ts'de; araç kutusu laboratuvar görevinin açtığı bloklarla kurulur. */
import * as Blockly from "blockly/core";
import "blockly/blocks";
import * as Tr from "blockly/msg/tr";

/** mBlock'taki kategori renkleri */
export const RENK = { olay: "#FFBF00", kontrol: "#FFAB19", pin: "#0FBD8C", seri: "#5CB1D6", zaman: "#4C97FF", sensor: "#2EA7E0", ses: "#CF63CF", islem: "#59C059", degisken: "#FF8C1A", hareket: "#4C97FF" };

const DIJITAL = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"].map((p) => [p, p]);
const ANALOG = ["A0", "A1", "A2", "A3", "A4", "A5"].map((p) => [p, p]);
const PWM = ["3", "5", "6", "9", "10", "11"].map((p) => [p, p]);
const sayiGirdisi = (ad: string) => ({ type: "input_value", name: ad, check: "Number" });

export const BLOK_TANIMLARI = [
  /* ---------- olaylar ---------- */
  { type: "ard_baslangic", message0: "Arduino başladığında", nextStatement: null, colour: RENK.olay, hat: "cap", tooltip: "Program buradan başlar. Altındaki bloklar bir kez çalışır (setup); 'sürekli tekrarla' içindekiler durmadan tekrarlanır (loop)." },
  { type: "mbot_baslangic", message0: "mBot başladığında", nextStatement: null, colour: RENK.olay, hat: "cap", tooltip: "mBot programı buradan başlar." },
  /* ---------- kontrol ---------- */
  { type: "kontrol_surekli", message0: "sürekli tekrarla %1 %2", args0: [{ type: "input_dummy" }, { type: "input_statement", name: "GOVDE" }], previousStatement: null, colour: RENK.kontrol, tooltip: "İçindeki bloklar durmadan tekrarlanır (Arduino'da loop)." },
  { type: "kontrol_bekle_kadar", message0: "%1 olana kadar bekle", args0: [{ type: "input_value", name: "KOSUL", check: "Boolean" }], previousStatement: null, nextStatement: null, colour: RENK.kontrol },
  /* ---------- pinler ---------- */
  { type: "ard_pin_mod", message0: "pin %1 modunu %2 yap", args0: [{ type: "field_dropdown", name: "PIN", options: [...DIJITAL, ...ANALOG] }, { type: "field_dropdown", name: "MOD", options: [["ÇIKIŞ", "OUTPUT"], ["GİRİŞ", "INPUT"], ["GİRİŞ (iç direnç)", "INPUT_PULLUP"]] }], previousStatement: null, nextStatement: null, colour: RENK.pin, tooltip: "pinMode: pinin çıkış mı giriş mi olacağını söyler." },
  { type: "ard_dijital_yaz", message0: "dijital pin %1 %2 yap", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }, { type: "field_dropdown", name: "DEGER", options: [["YÜKSEK", "HIGH"], ["DÜŞÜK", "LOW"]] }], previousStatement: null, nextStatement: null, colour: RENK.pin, tooltip: "digitalWrite: pine 5 V (YÜKSEK) ya da 0 V (DÜŞÜK) verir." },
  { type: "ard_dijital_oku", message0: "dijital pin %1 değeri", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }], output: "Number", colour: RENK.pin, tooltip: "digitalRead: pin 5 V ise 1, 0 V ise 0." },
  { type: "ard_seviye", message0: "%1", args0: [{ type: "field_dropdown", name: "DEGER", options: [["DÜŞÜK (LOW)", "LOW"], ["YÜKSEK (HIGH)", "HIGH"]] }], output: "Number", colour: RENK.pin, tooltip: "LOW 0 V (0), HIGH 5 V (1)." },
  { type: "ard_analog_oku", message0: "analog pin %1 değeri", args0: [{ type: "field_dropdown", name: "PIN", options: ANALOG }], output: "Number", colour: RENK.pin, tooltip: "analogRead: 0 V ile 5 V arasını 0–1023 sayısına çevirir." },
  { type: "ard_pwm_yaz", message0: "PWM pin %1 değerini %2 yap", args0: [{ type: "field_dropdown", name: "PIN", options: PWM }, sayiGirdisi("DEGER")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.pin, tooltip: "analogWrite: 0 (kapalı) ile 255 (tam) arası; LED'in parlaklığını ya da motorun hızını ayarlar." },
  /* ---------- zaman ---------- */
  { type: "ard_bekle", message0: "%1 milisaniye bekle", args0: [sayiGirdisi("SURE")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.zaman, tooltip: "delay: 1000 milisaniye 1 saniyedir." },
  { type: "ard_millis", message0: "çalışma süresi (ms)", output: "Number", colour: RENK.zaman, tooltip: "millis: kart açıldığından beri geçen milisaniye." },
  /* ---------- seri ---------- */
  { type: "ard_seri_baslat", message0: "seri iletişimi %1 baud ile başlat", args0: [{ type: "field_dropdown", name: "BAUD", options: [["9600", "9600"], ["115200", "115200"]] }], previousStatement: null, nextStatement: null, colour: RENK.seri },
  { type: "ard_seri_yaz", message0: "seri ekrana yaz %1 %2", args0: [{ type: "input_value", name: "DEGER" }, { type: "field_dropdown", name: "SATIR", options: [["ve alt satıra geç", "println"], ["aynı satırda kal", "print"]] }], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.seri },
  /* ---------- sensörler ---------- */
  { type: "ard_dht_oku", message0: "DHT11 (pin %1) %2", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }, { type: "field_dropdown", name: "NE", options: [["sıcaklığı (°C)", "readTemperature"], ["nemi (%)", "readHumidity"]] }], output: "Number", colour: RENK.sensor, tooltip: "DHT11 sıcaklık ve nem sensörünü okur (Adafruit DHT kitaplığı)." },
  /* ---------- ses ---------- */
  { type: "ard_servo_yaz", message0: "servo pin %1 açısını %2 derece yap", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }, sayiGirdisi("ACI")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.hareket, tooltip: "Servo kitaplığı: kolu 0 ile 180 derece arasında istenen açıya döndürür." },
  { type: "ard_mesafe", message0: "mesafe sensörü (Trig %1 Echo %2) uzaklığı (cm)", args0: [{ type: "field_dropdown", name: "TRIG", options: DIJITAL }, { type: "field_dropdown", name: "ECHO", options: DIJITAL }], output: "Number", colour: RENK.sensor, tooltip: "HC-SR04: Trig'e kısa bir darbe gönderir, Echo'nun HIGH kaldığı süreyi ölçer (pulseIn) ve santimetreye çevirir." },
  { type: "ard_lcd_yaz", message0: "LCD'de %1 satır %2 sütuna yaz %3", args0: [{ type: "field_dropdown", name: "SATIR", options: [["1.", "0"], ["2.", "1"]] }, { type: "field_number", name: "SUTUN", value: 0, min: 0, max: 15, precision: 1 }, { type: "input_value", name: "DEGER" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.seri, tooltip: "16×2 LCD (I2C, adres 0x27): imleci satır ve sütuna götürür, yazıyı ya da sayıyı yazar. Türkçe harf yazma: ekran gösteremez." },
  { type: "ard_lcd_temizle", message0: "LCD'yi temizle", previousStatement: null, nextStatement: null, colour: RENK.seri, tooltip: "lcd.clear(): ekranı boşaltır, imleci başa alır." },
  { type: "ard_kumanda_oku", message0: "kumandadan gelen tuş (alıcı pin %1)", args0: [{ type: "field_dropdown", name: "PIN", options: [["11", "11"], ["2", "2"], ["3", "3"], ["7", "7"]] }], output: "Number", colour: RENK.sensor, tooltip: "IRremote: yeni bir tuşa basıldıysa tuşun kodunu, basılmadıysa -1 verir." },
  { type: "ard_kumanda_tusu", message0: "kumanda tuşu %1", args0: [{ type: "field_dropdown", name: "TUS", options: [["1", "0x45"], ["2", "0x46"], ["3", "0x47"], ["4", "0x44"], ["5", "0x40"], ["6", "0x43"], ["7", "0x07"], ["8", "0x15"], ["9", "0x09"], ["0", "0x19"], ["*", "0x16"], ["#", "0x0D"], ["OK", "0x1C"], ["▲", "0x18"], ["▼", "0x52"], ["◀", "0x08"], ["▶", "0x5A"]] }], output: "Number", colour: RENK.sensor, tooltip: "Kumandanın bu tuşunun kodu (NEC)." },
  { type: "ard_ton", message0: "pin %1 buzzer'da %2 Hz %3 ms çal", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }, sayiGirdisi("FREKANS"), sayiGirdisi("SURE")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.ses },
  { type: "ard_ton_dur", message0: "pin %1 buzzer'ı sustur", args0: [{ type: "field_dropdown", name: "PIN", options: DIJITAL }], previousStatement: null, nextStatement: null, colour: RENK.ses },
  /* ---------- işlemler ---------- */
  { type: "ard_map", message0: "%1 değerini %2 – %3 aralığından %4 – %5 aralığına çevir", args0: [sayiGirdisi("DEGER"), sayiGirdisi("G1"), sayiGirdisi("G2"), sayiGirdisi("C1"), sayiGirdisi("C2")], inputsInline: true, output: "Number", colour: RENK.islem, tooltip: "map: bir aralıktaki sayıyı başka aralığa orantılı çevirir." },
  /* ---------- mBot ---------- */
  { type: "mbot_hareket", message0: "%1 %2 %% güçle hareket et", args0: [{ type: "field_dropdown", name: "YON", options: [["ileri", "1"], ["geri", "2"], ["sola dön", "3"], ["sağa dön", "4"]] }, sayiGirdisi("GUC")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.hareket },
  { type: "mbot_hareket_sure", message0: "%1 %2 %% güçle %3 saniye hareket et", args0: [{ type: "field_dropdown", name: "YON", options: [["ileri", "1"], ["geri", "2"], ["sola dön", "3"], ["sağa dön", "4"]] }, sayiGirdisi("GUC"), sayiGirdisi("SURE")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.hareket },
  { type: "mbot_dur", message0: "dur", previousStatement: null, nextStatement: null, colour: RENK.hareket },
  { type: "mbot_bekle", message0: "%1 saniye bekle", args0: [sayiGirdisi("SURE")], inputsInline: true, previousStatement: null, nextStatement: null, colour: RENK.zaman },
  { type: "mbot_cizgi", message0: "çizgi sensörü %1 %2", args0: [{ type: "field_dropdown", name: "PORT", options: [["PORT2", "2"], ["PORT1", "1"], ["PORT3", "3"], ["PORT4", "4"]] }, { type: "field_dropdown", name: "DURUM", options: [["⚫⚫ ikisi siyah", "0"], ["⚫⚪ sol siyah", "1"], ["⚪⚫ sağ siyah", "2"], ["⚪⚪ ikisi beyaz", "3"]] }], output: "Boolean", colour: RENK.sensor, tooltip: "Çizgi izleme sensörünün iki gözünün gördüğü." },
  { type: "mbot_cizgi_deger", message0: "çizgi sensörü (%1) değeri", args0: [{ type: "field_dropdown", name: "PORT", options: [["PORT2", "2"], ["PORT1", "1"], ["PORT3", "3"], ["PORT4", "4"]] }], output: "Number", colour: RENK.sensor, tooltip: "0: ikisi de siyah, 1: sol siyah sağ beyaz, 2: sol beyaz sağ siyah, 3: ikisi de beyaz." },
  { type: "mbot_uzaklik", message0: "ultrasonik sensör (%1) uzaklığı (cm)", args0: [{ type: "field_dropdown", name: "PORT", options: [["PORT3", "3"], ["PORT1", "1"], ["PORT2", "2"], ["PORT4", "4"]] }], output: "Number", colour: RENK.sensor }
];

let tanimlandi = false;
/** blokları Blockly'ye bir kez tanıtır */
export function bloklariTanimla() {
  if (tanimlandi) return;
  tanimlandi = true;
  Blockly.setLocale(Tr as unknown as { [key: string]: string });
  Blockly.common.defineBlocksWithJsonArray(BLOK_TANIMLARI as unknown as object[]);
}

/** araç kutusu kategorileri; görev hangi blokların görüneceğini seçer */
export const KATEGORILER: { ad: string; renk: string; bloklar: string[] }[] = [
  { ad: "Olaylar", renk: RENK.olay, bloklar: ["ard_baslangic", "mbot_baslangic"] },
  { ad: "Kontrol", renk: RENK.kontrol, bloklar: ["kontrol_surekli", "controls_repeat_ext", "controls_if", "controls_whileUntil", "kontrol_bekle_kadar"] },
  { ad: "Hareket", renk: RENK.hareket, bloklar: ["ard_servo_yaz", "mbot_hareket", "mbot_hareket_sure", "mbot_dur", "mbot_bekle"] },
  { ad: "Pinler", renk: RENK.pin, bloklar: ["ard_pin_mod", "ard_dijital_yaz", "ard_dijital_oku", "ard_seviye", "ard_analog_oku", "ard_pwm_yaz"] },
  { ad: "Zaman", renk: RENK.zaman, bloklar: ["ard_bekle", "ard_millis"] },
  { ad: "Seri ekran", renk: RENK.seri, bloklar: ["ard_seri_baslat", "ard_seri_yaz"] },
  { ad: "LCD ekran", renk: RENK.seri, bloklar: ["ard_lcd_yaz", "ard_lcd_temizle"] },
  { ad: "Sensörler", renk: RENK.sensor, bloklar: ["ard_dht_oku", "ard_mesafe", "ard_kumanda_oku", "ard_kumanda_tusu", "mbot_cizgi", "mbot_cizgi_deger", "mbot_uzaklik"] },
  { ad: "Ses", renk: RENK.ses, bloklar: ["ard_ton", "ard_ton_dur"] },
  { ad: "İşlemler", renk: RENK.islem, bloklar: ["math_number", "math_arithmetic", "logic_compare", "logic_operation", "logic_negate", "logic_boolean", "ard_map", "text"] },
  { ad: "Değişkenler", renk: RENK.degisken, bloklar: ["DEGISKENLER"] }
];

/** sayı girdisine gölge sayı bloğu (öğrenci üstüne yazar) */
const golge = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const VARSAYILAN_GIRDILER: Record<string, Record<string, unknown>> = {
  ard_pwm_yaz: { DEGER: golge(128) }, ard_servo_yaz: { ACI: golge(90) }, ard_bekle: { SURE: golge(1000) }, ard_ton: { FREKANS: golge(440), SURE: golge(500) },
  ard_seri_yaz: { DEGER: { shadow: { type: "text", fields: { TEXT: "merhaba" } } } },
  ard_lcd_yaz: { DEGER: { shadow: { type: "text", fields: { TEXT: "Merhaba" } } } },
  ard_map: { DEGER: golge(512), G1: golge(0), G2: golge(1023), C1: golge(0), C2: golge(255) },
  mbot_hareket: { GUC: golge(50) }, mbot_hareket_sure: { GUC: golge(50), SURE: golge(1) }, mbot_bekle: { SURE: golge(1) },
  controls_repeat_ext: { TIMES: golge(10) }, math_arithmetic: { A: golge(1), B: golge(1) }, logic_compare: { A: golge(0), B: golge(0) }
};

/** görevin açtığı bloklarla araç kutusu */
export function aracKutusu(acik: Set<string>): Blockly.utils.toolbox.ToolboxDefinition {
  return {
    kind: "categoryToolbox",
    contents: KATEGORILER.map((k) => {
      const bloklar = k.bloklar.filter((b) => acik.has(b));
      if (!bloklar.length) return null;
      if (bloklar[0] === "DEGISKENLER") return { kind: "category", name: k.ad, colour: k.renk, custom: "VARIABLE" };
      return { kind: "category", name: k.ad, colour: k.renk, contents: bloklar.map((type) => ({ kind: "block", type, ...(VARSAYILAN_GIRDILER[type] ? { inputs: VARSAYILAN_GIRDILER[type] } : {}) })) };
    }).filter(Boolean) as Blockly.utils.toolbox.ToolboxItemInfo[]
  };
}
