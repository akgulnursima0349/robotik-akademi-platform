/* Testlerde kullanılan blok programları (Blockly JSON). */
type B = { type: string; fields?: Record<string, unknown>; inputs?: Record<string, unknown>; next?: unknown; x?: number; y?: number; extraState?: unknown };
/** blokları alt alta bağlar */
export function zincir(bloklar: B[]): B | undefined {
  let ilk: B | undefined;
  for (let i = bloklar.length - 1; i >= 0; i--) { const b = { ...bloklar[i] }; if (ilk) b.next = { block: ilk }; ilk = b; }
  return ilk;
}
const sayi = (n: number) => ({ shadow: { type: "math_number", fields: { NUM: n } } });
const surekli = (govde: B[]): B => ({ type: "kontrol_surekli", inputs: { GOVDE: { block: zincir(govde) } } });
const program = (bas: "ard_baslangic" | "mbot_baslangic", bloklar: B[], degiskenler: { name: string; id: string }[] = []) => ({
  blocks: { languageVersion: 0, blocks: [{ type: bas, x: 20, y: 20, next: { block: zincir(bloklar) } }] },
  ...(degiskenler.length ? { variables: degiskenler } : {})
});
const esitse = (durum: string, govde: B[]) => ({ IF: { block: { type: "mbot_cizgi", fields: { PORT: "2", DURUM: durum } } }, DO: { block: zincir(govde) } });
const hareket = (yon: string, guc: number): B => ({ type: "mbot_hareket", fields: { YON: yon }, inputs: { GUC: sayi(guc) } });
/** dört durumlu çizgi izleme: çizgi soldaki gözün altındaysa sola, sağdakinin altındaysa sağa dön */
function cizgiIzle(kesikIcin: boolean) {
  const durumlar: [string, string][] = [["0", "1"], ["1", "3"], ["2", "4"], ...(kesikIcin ? [["3", "1"] as [string, string]] : [])];
  const ifler: B[] = durumlar.map(([d, y]) => ({ type: "controls_if", inputs: { IF0: esitse(d, []).IF, DO0: { block: hareket(y, 50) } } }));
  if (!kesikIcin) ifler.push({ type: "controls_if", inputs: { IF0: esitse("3", []).IF, DO0: { block: { type: "mbot_dur" } } } });
  return program("mbot_baslangic", [surekli(ifler)]);
}

export const BLOK_COZUMLERI = {
  iskele: program("ard_baslangic", [
    { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
    { type: "ard_pin_mod", fields: { PIN: "13", MOD: "OUTPUT" } },
    surekli([
      { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_analog_oku", fields: { PIN: "A0" } } } } },
      {
        type: "controls_if", extraState: { hasElse: true } as never,
        inputs: {
          IF0: { block: { type: "logic_compare", fields: { OP: "LT" }, inputs: { A: { block: { type: "ard_analog_oku", fields: { PIN: "A0" } } }, B: sayi(300) } } },
          DO0: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "HIGH" } } },
          ELSE: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "LOW" } } }
        }
      },
      { type: "ard_bekle", inputs: { SURE: sayi(200) } }
    ])
  ]),
  mors: program("ard_baslangic", [
    { type: "ard_pin_mod", fields: { PIN: "2", MOD: "INPUT_PULLUP" } },
    { type: "ard_pin_mod", fields: { PIN: "13", MOD: "OUTPUT" } },
    surekli([{
      type: "controls_if", extraState: { hasElse: true } as never,
      inputs: {
        IF0: { block: { type: "logic_compare", fields: { OP: "EQ" }, inputs: { A: { block: { type: "ard_dijital_oku", fields: { PIN: "2" } } }, B: { block: { type: "ard_seviye", fields: { DEGER: "LOW" } } } } } },
        DO0: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "HIGH" } } },
        ELSE: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "LOW" } } }
      }
    }])
  ]),
  fener: program("ard_baslangic", [
    { type: "ard_pin_mod", fields: { PIN: "13", MOD: "OUTPUT" } },
    surekli([{ type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "HIGH" } }])
  ]),
  sicaklik: program("ard_baslangic", [
    { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
    { type: "ard_pin_mod", fields: { PIN: "13", MOD: "OUTPUT" } },
    surekli([
      { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "ard_dht_oku", fields: { PIN: "2", NE: "readTemperature" } } } } },
      {
        type: "controls_if", extraState: { hasElse: true } as never,
        inputs: {
          IF0: { block: { type: "logic_compare", fields: { OP: "LT" }, inputs: { A: { block: { type: "ard_dht_oku", fields: { PIN: "2", NE: "readTemperature" } } }, B: sayi(0) } } },
          DO0: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "HIGH" } } },
          ELSE: { block: { type: "ard_dijital_yaz", fields: { PIN: "13", DEGER: "LOW" } } }
        }
      } as B,
      { type: "ard_bekle", inputs: { SURE: sayi(1000) } }
    ])
  ]),
  degisken: program("ard_baslangic", [
    { type: "ard_seri_baslat", fields: { BAUD: "9600" } },
    surekli([
      { type: "math_change", fields: { VAR: { id: "v1" } }, inputs: { DELTA: sayi(1) } },
      { type: "ard_seri_yaz", fields: { SATIR: "println" }, inputs: { DEGER: { block: { type: "variables_get", fields: { VAR: { id: "v1" } } } } } },
      { type: "ard_bekle", inputs: { SURE: sayi(500) } }
    ])
  ], [{ name: "sayaç", id: "v1" }]),
  cizgi: cizgiIzle(true),
  cizgiKesiksiz: cizgiIzle(false),
  sure: program("mbot_baslangic", [{ type: "mbot_hareket_sure", fields: { YON: "1" }, inputs: { GUC: sayi(50), SURE: sayi(1) } }]),
  /* tünel: uzaklık 15'ten büyükse ileri, değilse dur */
  tunel: program("mbot_baslangic", [surekli([{
    type: "controls_if", extraState: { hasElse: true },
    inputs: { IF0: { block: karsilastir("GT", { type: "mbot_uzaklik", fields: { PORT: "3" } }, sayiB(15)) }, DO0: { block: hareket("1", 50) }, ELSE: { block: { type: "mbot_dur" } } }
  }])]),
  /* park sensörü: uzaklık değişkeni; 10'dan küçükse sürekli, 50'den küçükse bip bip, değilse sus */
  park: program("ard_baslangic", [
    { type: "ard_pin_mod", fields: { PIN: "7", MOD: "OUTPUT" } },
    surekli([
      { type: "variables_set", fields: { VAR: { id: "u" } }, inputs: { VALUE: { block: { type: "ard_mesafe", fields: { TRIG: "9", ECHO: "10" } } } } },
      {
        type: "controls_if", extraState: { elseIfCount: 1, hasElse: true },
        inputs: {
          IF0: { block: karsilastir("LTE", degisken("u"), sayiB(10)) },
          DO0: { block: zincir([{ type: "ard_ton", fields: { PIN: "8" }, inputs: { FREKANS: sayi(1000), SURE: sayi(150) } }, { type: "ard_dijital_yaz", fields: { PIN: "7", DEGER: "HIGH" } }, { type: "ard_bekle", inputs: { SURE: sayi(100) } }]) },
          IF1: { block: karsilastir("LT", degisken("u"), sayiB(50)) },
          DO1: { block: zincir([{ type: "ard_ton", fields: { PIN: "8" }, inputs: { FREKANS: sayi(1000), SURE: sayi(100) } }, { type: "ard_dijital_yaz", fields: { PIN: "7", DEGER: "HIGH" } }, { type: "ard_bekle", inputs: { SURE: { block: { type: "math_arithmetic", fields: { OP: "MULTIPLY" }, inputs: { A: { block: degisken("u") }, B: { block: sayiB(10) } } } } } }, { type: "ard_dijital_yaz", fields: { PIN: "7", DEGER: "LOW" } }, { type: "ard_bekle", inputs: { SURE: { block: { type: "math_arithmetic", fields: { OP: "MULTIPLY" }, inputs: { A: { block: degisken("u") }, B: { block: sayiB(10) } } } } } }]) },
          ELSE: { block: zincir([{ type: "ard_ton_dur", fields: { PIN: "8" } }, { type: "ard_dijital_yaz", fields: { PIN: "7", DEGER: "LOW" } }, { type: "ard_bekle", inputs: { SURE: sayi(100) } }]) }
        }
      }
    ])
  ], [{ name: "uzaklik", id: "u" }]),
  /* kapı panosu: ziyaretçi sayacı, güneş ve buton */
  pano: program("ard_baslangic", [
    { type: "ard_pin_mod", fields: { PIN: "2", MOD: "INPUT_PULLUP" } },
    surekli([
      { type: "variables_set", fields: { VAR: { id: "u" } }, inputs: { VALUE: { block: { type: "ard_mesafe", fields: { TRIG: "9", ECHO: "10" } } } } },
      { type: "controls_if", inputs: { IF0: { block: { type: "logic_operation", fields: { OP: "AND" }, inputs: { A: { block: karsilastir("LT", degisken("u"), sayiB(50)) }, B: { block: karsilastir("EQ", degisken("y"), sayiB(0)) } } } }, DO0: { block: zincir([{ type: "variables_set", fields: { VAR: { id: "y" } }, inputs: { VALUE: { block: sayiB(1) } } }, { type: "math_change", fields: { VAR: { id: "z" } }, inputs: { DELTA: { block: sayiB(1) } } }]) } } },
      { type: "controls_if", inputs: { IF0: { block: karsilastir("GT", degisken("u"), sayiB(80)) }, DO0: { block: { type: "variables_set", fields: { VAR: { id: "y" } }, inputs: { VALUE: { block: sayiB(0) } } } } } },
      { type: "ard_lcd_temizle" },
      {
        type: "controls_if", extraState: { elseIfCount: 1, hasElse: true },
        inputs: {
          IF0: { block: karsilastir("EQ", { type: "ard_dijital_oku", fields: { PIN: "2" } }, { type: "ard_seviye", fields: { DEGER: "LOW" } }) },
          DO0: { block: lcdYaz("0", 0, { type: "text", fields: { TEXT: "Ulu Cami 1228" } }) },
          IF1: { block: karsilastir("GT", { type: "ard_analog_oku", fields: { PIN: "A0" } }, sayiB(800)) },
          DO1: { block: lcdYaz("0", 0, { type: "text", fields: { TEXT: "Golge vakti!" } }) },
          ELSE: { block: zincir([lcdYaz("0", 0, { type: "text", fields: { TEXT: "Hos geldiniz" } }), lcdYaz("1", 0, { type: "text", fields: { TEXT: "Ziyaretci:" } }), lcdYaz("1", 11, degisken("z"))]) }
        }
      },
      { type: "ard_bekle", inputs: { SURE: sayi(200) } }
    ])
  ], [{ name: "uzaklik", id: "u" }, { name: "yakinda", id: "y" }, { name: "ziyaretci", id: "z" }])
};
function sayiB(n: number): B { return { type: "math_number", fields: { NUM: n } }; }
function degisken(id: string): B { return { type: "variables_get", fields: { VAR: { id } } }; }
function karsilastir(op: string, a: B, b: B): B { return { type: "logic_compare", fields: { OP: op }, inputs: { A: { block: a }, B: { block: b } } }; }
function lcdYaz(satir: string, sutun: number, deger: B): B { return { type: "ard_lcd_yaz", fields: { SATIR: satir, SUTUN: sutun }, inputs: { DEGER: { block: deger } } }; }
