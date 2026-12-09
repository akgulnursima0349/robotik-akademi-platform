/* Bloklardan Arduino C kodu (mBlock'un Arduino kipi gibi). Üretilen kod okunaklıdır ve gerçek Arduino IDE'de derlenir.
   "Başladığında" bloğunun altındaki bloklar setup(), "sürekli tekrarla" içindekiler loop() olur. */
import * as Blockly from "blockly/core";

/** C işleç öncelikleri (küçük sayı daha sıkı bağlar) */
export const O = { ATOM: 0, SONEK: 1, TEKLI: 2, CARPMA: 3, TOPLAMA: 4, ILISKI: 6, ESITLIK: 7, VE: 11, VEYA: 12, KOSUL: 13, ATAMA: 14, YOK: 99 } as const;

const TURKCE: Record<string, string> = { ç: "c", Ç: "C", ğ: "g", Ğ: "G", ı: "i", İ: "I", ö: "o", Ö: "O", ş: "s", Ş: "S", ü: "u", Ü: "U" };
const AYRILMIS = new Set(["int", "float", "long", "char", "byte", "bool", "void", "if", "else", "for", "while", "do", "return", "break", "continue", "switch", "case", "default", "const", "static", "setup", "loop", "delay", "millis", "map", "min", "max", "abs", "HIGH", "LOW", "INPUT", "OUTPUT", "true", "false", "String", "Serial", "hareket"]);
/** blok değişken adını C'de geçerli bir ada çevirir: Türkçe harfler sadeleşir, boşluk alt çizgi olur */
export function cAdi(ad: string): string {
  let s = [...ad.trim()].map((c) => TURKCE[c] ?? c).join("").replace(/[^A-Za-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "degisken";
  if (/^\d/.test(s)) s = "d_" + s;
  if (AYRILMIS.has(s)) s = s + "_";
  return s;
}

export class ArduinoUretici extends Blockly.CodeGenerator {
  /** üretim sırasında toplanan parçalar */
  ekler = new Set<string>();
  tanimlar = new Map<string, string>();
  kurulum = new Map<string, string>();
  yardimcilar = new Map<string, string>();
  constructor() {
    super("Arduino");
    this.INDENT = "  ";
    for (const [tur, f] of Object.entries(KURALLAR)) this.forBlock[tur] = f as never;
  }
  /** sıradaki blokları da ekler */
  override scrub_(block: Blockly.Block, code: string, thisOnly?: boolean): string {
    const sonraki = block.nextConnection?.targetBlock();
    return code + (thisOnly || !sonraki ? "" : this.blockToCode(sonraki));
  }
  sayi(block: Blockly.Block, ad: string, oncelik: number = O.YOK, varsayilan = "0"): string { return this.valueToCode(block, ad, oncelik) || varsayilan; }

  /** çalışma alanından tam program */
  program(ws: Blockly.Workspace): { kod: string; bas: "arduino" | "mbot" | null } {
    this.ekler.clear(); this.tanimlar.clear(); this.kurulum.clear(); this.yardimcilar.clear();
    this.init(ws);
    const baslar = ws.getTopBlocks(true).filter((b) => b.type === "ard_baslangic" || b.type === "mbot_baslangic");
    const bas = baslar[0] ?? null;
    let setup = "", loop = "";
    if (bas) {
      if (bas.type === "mbot_baslangic") this.ekler.add("MeMCore.h");
      for (let b = bas.getNextBlock(); b; b = b.getNextBlock()) {
        if (b.type === "kontrol_surekli") { loop = this.statementToCode(b, "GOVDE"); break; }
        setup += this.blockToCode(b, true);
      }
      setup = setup ? this.prefixLines(setup, this.INDENT) : "";
    }
    /* değişkenler: mBlock gibi hepsi float */
    const degiskenler = ws.getVariableMap().getAllVariables().map((v) => `float ${cAdi(v.getName())} = 0;`);
    const satirlar: string[] = ["// Bloklardan üretildi"];
    for (const e of this.ekler) satirlar.push(`#include <${e}>`);
    if (this.ekler.size) satirlar.push("");
    const genel = [...this.tanimlar.values(), ...degiskenler];
    if (genel.length) satirlar.push(...genel, "");
    for (const y of this.yardimcilar.values()) satirlar.push(y, "");
    const kur = [...this.kurulum.values()].map((x) => this.INDENT + x + "\n").join("");
    satirlar.push(`void setup() {\n${kur}${setup}}`, "", `void loop() {\n${loop}}`);
    return { kod: satirlar.join("\n") + "\n", bas: bas ? (bas.type === "mbot_baslangic" ? "mbot" : "arduino") : null };
  }
}

type Kural = (b: Blockly.Block, g: ArduinoUretici) => string | [string, number];
const alan = (b: Blockly.Block, ad: string) => String(b.getFieldValue(ad));
const mbotMotorlari = (g: ArduinoUretici) => {
  g.ekler.add("MeMCore.h");
  g.tanimlar.set("motor_9", "MeDCMotor motor_9(9);");
  g.tanimlar.set("motor_10", "MeDCMotor motor_10(10);");
  g.yardimcilar.set("hareket", [
    "// yon: 1 ileri, 2 geri, 3 sola, 4 sağa; hiz: 0–255",
    "void hareket(int yon, int hiz) {",
    "  int sol = 0;",
    "  int sag = 0;",
    "  if (yon == 1) { sol = hiz; sag = hiz; }",
    "  else if (yon == 2) { sol = -hiz; sag = -hiz; }",
    "  else if (yon == 3) { sol = -hiz; sag = hiz; }",
    "  else if (yon == 4) { sol = hiz; sag = -hiz; }",
    "  motor_9.run(-sol);  // sol motor ters yönde takılı",
    "  motor_10.run(sag);",
    "}"
  ].join("\n"));
};
const lcdKur = (g: ArduinoUretici) => {
  g.ekler.add("Wire.h"); g.ekler.add("LiquidCrystal_I2C.h");
  g.tanimlar.set("lcd", "LiquidCrystal_I2C lcd(0x27, 16, 2);");
  g.kurulum.set("lcd", "lcd.init();");
  g.kurulum.set("lcd_isik", "lcd.backlight();");
};
const guc = (b: Blockly.Block, g: ArduinoUretici) => `${g.sayi(b, "GUC", O.CARPMA, "50")} / 100.0 * 255`;

const KURALLAR: Record<string, Kural> = {
  ard_baslangic: () => "",
  mbot_baslangic: () => "",
  kontrol_surekli: (b, g) => `while (true) {\n${g.statementToCode(b, "GOVDE")}}\n`,
  kontrol_bekle_kadar: (b, g) => `while (!(${g.valueToCode(b, "KOSUL", O.TEKLI) || "false"})) {\n${g.INDENT}delay(1);\n}\n`,
  ard_pin_mod: (b) => `pinMode(${alan(b, "PIN")}, ${alan(b, "MOD")});\n`,
  ard_dijital_yaz: (b) => `digitalWrite(${alan(b, "PIN")}, ${alan(b, "DEGER")});\n`,
  ard_dijital_oku: (b) => [`digitalRead(${alan(b, "PIN")})`, O.SONEK],
  ard_seviye: (b) => [alan(b, "DEGER") === "HIGH" ? "HIGH" : "LOW", O.ATOM],
  ard_analog_oku: (b) => [`analogRead(${alan(b, "PIN")})`, O.SONEK],
  ard_pwm_yaz: (b, g) => `analogWrite(${alan(b, "PIN")}, ${g.sayi(b, "DEGER", O.YOK)});\n`,
  ard_bekle: (b, g) => `delay(${g.sayi(b, "SURE", O.YOK, "1000")});\n`,
  ard_millis: () => ["millis()", O.SONEK],
  ard_seri_baslat: (b) => `Serial.begin(${alan(b, "BAUD")});\n`,
  ard_seri_yaz: (b, g) => `Serial.${alan(b, "SATIR")}(${g.valueToCode(b, "DEGER", O.YOK) || '""'});\n`,
  ard_dht_oku: (b, g) => {
    const pin = alan(b, "PIN"), ad = `dht_${pin}`;
    g.ekler.add("DHT.h");
    g.tanimlar.set(ad, `DHT ${ad}(${pin}, DHT11);`);
    g.kurulum.set(ad, `${ad}.begin();`);
    return [`${ad}.${alan(b, "NE")}()`, O.SONEK];
  },
  ard_ton: (b, g) => `tone(${alan(b, "PIN")}, ${g.sayi(b, "FREKANS", O.YOK, "440")}, ${g.sayi(b, "SURE", O.YOK, "500")});\n`,
  ard_ton_dur: (b) => `noTone(${alan(b, "PIN")});\n`,
  /* mBlock'taki gibi: "servo pin 9 açısını 90 yap" — kitaplık, nesne ve attach kendiliğinden eklenir */
  ard_servo_yaz: (b, g) => {
    const pin = alan(b, "PIN"), ad = `servo_${pin}`;
    g.ekler.add("Servo.h");
    g.tanimlar.set(ad, `Servo ${ad};`);
    g.kurulum.set(ad, `${ad}.attach(${pin});`);
    return `${ad}.write(${g.sayi(b, "ACI", O.YOK, "90")});\n`;
  },
  ard_mesafe: (b, g) => {
    const trig = alan(b, "TRIG"), echo = alan(b, "ECHO");
    g.kurulum.set(`trig_${trig}`, `pinMode(${trig}, OUTPUT);`);
    g.kurulum.set(`echo_${echo}`, `pinMode(${echo}, INPUT);`);
    g.yardimcilar.set("mesafeOlc", [
      "// HC-SR04: Trig'e 10 mikrosaniyelik darbe, Echo'nun HIGH kaldığı süre (ses gidip geldi)",
      "long mesafeOlc(int trig, int echo) {",
      "  digitalWrite(trig, LOW);",
      "  delayMicroseconds(2);",
      "  digitalWrite(trig, HIGH);",
      "  delayMicroseconds(10);",
      "  digitalWrite(trig, LOW);",
      "  long sure = pulseIn(echo, HIGH, 30000);",
      "  return sure * 0.034 / 2;  // ses 0,034 cm/mikrosaniye; yol gidiş dönüş",
      "}"
    ].join("\n"));
    return [`mesafeOlc(${trig}, ${echo})`, O.SONEK];
  },
  ard_kumanda_oku: (b, g) => {
    g.ekler.add("IRremote.hpp");
    g.kurulum.set("ir", `IrReceiver.begin(${alan(b, "PIN")});`);
    g.yardimcilar.set("tusOku", [
      "// kızılötesi kumanda: yeni bir tuşa basıldıysa kodu, basılmadıysa -1",
      "int tusOku() {",
      "  if (IrReceiver.decode()) {",
      "    int komut = IrReceiver.decodedIRData.command;",
      "    IrReceiver.resume();",
      "    return komut;",
      "  }",
      "  return -1;",
      "}"
    ].join("\n"));
    return ["tusOku()", O.SONEK];
  },
  ard_kumanda_tusu: (b) => [alan(b, "TUS"), O.ATOM],
  ard_lcd_yaz: (b, g) => {
    lcdKur(g);
    /* bloklardaki değişkenler ondalıklı (float): LCD'de "3.00" yerine "3" görünsün diye sayılar tam sayıya çevrilir */
    const girdi = b.getInputTargetBlock("DEGER");
    const metin = !girdi || girdi.type === "text";
    const deger = metin ? g.valueToCode(b, "DEGER", O.YOK) || '""' : `(long)(${g.valueToCode(b, "DEGER", O.YOK) || "0"})`;
    return `lcd.setCursor(${Math.max(0, Math.min(15, Math.trunc(Number(b.getFieldValue("SUTUN")) || 0)))}, ${alan(b, "SATIR")});\nlcd.print(${deger});\n`;
  },
  ard_lcd_temizle: (_b, g) => { lcdKur(g); return "lcd.clear();\n"; },
  ard_map: (b, g) => [`map(${["DEGER", "G1", "G2", "C1", "C2"].map((x) => g.sayi(b, x, O.YOK)).join(", ")})`, O.SONEK],
  mbot_hareket: (b, g) => { mbotMotorlari(g); return `hareket(${alan(b, "YON")}, ${guc(b, g)});\n`; },
  mbot_hareket_sure: (b, g) => { mbotMotorlari(g); return `hareket(${alan(b, "YON")}, ${guc(b, g)});\ndelay(${g.sayi(b, "SURE", O.CARPMA, "1")} * 1000);\nhareket(1, 0);\n`; },
  mbot_dur: (_b, g) => { mbotMotorlari(g); return "hareket(1, 0);\n"; },
  mbot_bekle: (b, g) => `delay(${g.sayi(b, "SURE", O.CARPMA, "1")} * 1000);\n`,
  mbot_cizgi: (b, g) => { const p = alan(b, "PORT"); g.ekler.add("MeMCore.h"); g.tanimlar.set(`cizgi_${p}`, `MeLineFollower cizgi_${p}(${p});`); return [`cizgi_${p}.readSensors() == ${alan(b, "DURUM")}`, O.ESITLIK]; },
  mbot_cizgi_deger: (b, g) => { const p = alan(b, "PORT"); g.ekler.add("MeMCore.h"); g.tanimlar.set(`cizgi_${p}`, `MeLineFollower cizgi_${p}(${p});`); return [`cizgi_${p}.readSensors()`, O.SONEK]; },
  mbot_uzaklik: (b, g) => { const p = alan(b, "PORT"); g.ekler.add("MeMCore.h"); g.tanimlar.set(`ultrasonik_${p}`, `MeUltrasonicSensor ultrasonik_${p}(${p});`); return [`ultrasonik_${p}.distanceCm()`, O.SONEK]; },

  /* ---------- Blockly'nin hazır blokları ---------- */
  controls_if: (b, g) => {
    let kod = "", n = 0;
    do {
      const kosul = g.valueToCode(b, "IF" + n, O.YOK) || "false";
      kod += `${n ? " else " : ""}if (${kosul}) {\n${g.statementToCode(b, "DO" + n)}}`;
      n++;
    } while (b.getInput("IF" + n));
    if (b.getInput("ELSE")) kod += ` else {\n${g.statementToCode(b, "ELSE")}}`;
    return kod + "\n";
  },
  controls_repeat_ext: (b, g) => {
    const kez = g.valueToCode(b, "TIMES", O.YOK) || "0";
    return `for (int i = 0; i < ${kez}; i++) {\n${g.statementToCode(b, "DO")}}\n`;
  },
  controls_whileUntil: (b, g) => {
    const until = alan(b, "MODE") === "UNTIL";
    let kosul = g.valueToCode(b, "BOOL", until ? O.TEKLI : O.YOK) || "false";
    if (until) kosul = `!${kosul}`;
    return `while (${kosul}) {\n${g.statementToCode(b, "DO")}}\n`;
  },
  logic_compare: (b, g) => {
    const op = ({ EQ: "==", NEQ: "!=", LT: "<", LTE: "<=", GT: ">", GTE: ">=" } as Record<string, string>)[alan(b, "OP")];
    const o = op === "==" || op === "!=" ? O.ESITLIK : O.ILISKI;
    return [`${g.valueToCode(b, "A", o) || "0"} ${op} ${g.valueToCode(b, "B", o) || "0"}`, o];
  },
  logic_operation: (b, g) => {
    const ve = alan(b, "OP") === "AND", o = ve ? O.VE : O.VEYA;
    return [`${g.valueToCode(b, "A", o) || "false"} ${ve ? "&&" : "||"} ${g.valueToCode(b, "B", o) || "false"}`, o];
  },
  logic_negate: (b, g) => [`!${g.valueToCode(b, "BOOL", O.TEKLI) || "true"}`, O.TEKLI],
  logic_boolean: (b) => [alan(b, "BOOL") === "TRUE" ? "true" : "false", O.ATOM],
  math_number: (b) => { const n = Number(b.getFieldValue("NUM")); return [String(n), n < 0 ? O.TEKLI : O.ATOM]; },
  math_arithmetic: (b, g) => {
    const [op, o] = ({ ADD: ["+", O.TOPLAMA], MINUS: ["-", O.TOPLAMA], MULTIPLY: ["*", O.CARPMA], DIVIDE: ["/", O.CARPMA], POWER: ["pow", O.SONEK] } as Record<string, [string, number]>)[alan(b, "OP")];
    const a = g.valueToCode(b, "A", o) || "0", c = g.valueToCode(b, "B", o + (op === "-" || op === "/" ? -0.5 : 0)) || "0";
    return op === "pow" ? [`pow(${a}, ${c})`, O.SONEK] : [`${a} ${op} ${c}`, o];
  },
  text: (b) => [JSON.stringify(String(b.getFieldValue("TEXT"))), O.ATOM],
  variables_get: (b) => [cAdi(b.getField("VAR")!.getText()), O.ATOM],
  variables_set: (b, g) => `${cAdi(b.getField("VAR")!.getText())} = ${g.valueToCode(b, "VALUE", O.ATAMA) || "0"};\n`,
  math_change: (b, g) => `${cAdi(b.getField("VAR")!.getText())} += ${g.valueToCode(b, "DELTA", O.ATAMA) || "1"};\n`
};

/** Bloklar JSON'undan kod (testler ve kayıtlı programlar için; görünmez çalışma alanında) */
export function jsondanKod(json: object): string {
  const ws = new Blockly.Workspace();
  try {
    Blockly.serialization.workspaces.load(json, ws);
    return new ArduinoUretici().program(ws).kod;
  } finally { ws.dispose(); }
}
