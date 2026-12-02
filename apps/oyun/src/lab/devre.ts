/* Fener laboratuvarının devre ve kod değerlendirmesi: arayüzden bağımsız, saf işlevler. */

/** Breadboard: 20 sütun; üstte + ve − rayları, a–e ve f–j yarıları. Her sütunun her yarısı kendi içinde bağlıdır. */
export const SUTUN = 20;
export const SATIRLAR = ["+", "-", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as const;
export type Satir = (typeof SATIRLAR)[number];
export type Delik = { sutun: number; satir: Satir };
/** Arduino Uno üzerindeki bağlanabilir pinler */
export const PINLER = ["13", "12", "11", "10", "9", "8", "7", "6", "5", "4", "3", "2", "GND", "5V"] as const;
export type Pin = (typeof PINLER)[number];
export type Uc = { tur: "delik"; delik: Delik } | { tur: "pin"; pin: Pin };

export type ParcaAd = "led" | "r220" | "r10k" | "dht11";
export type Parca = { ad: ParcaAd; sol: Delik; /** LED: 1 → anot (uzun bacak) solda */ yon: 1 | -1 };
export type Kablo = { a: Uc; b: Uc };
export type Devre = { parcalar: Parca[]; kablolar: Kablo[] };

/** ilk bacakla son bacak arasındaki sütun sayısı; DHT11 üç bacaklıdır (DATA, VCC, GND) */
export const ACIKLIK: Record<ParcaAd, number> = { led: 1, r220: 4, r10k: 4, dht11: 2 };

export function delikAg(d: Delik): string {
  if (d.satir === "+" || d.satir === "-") return `ray${d.satir}`;
  return `${"abcde".includes(d.satir) ? "ust" : "alt"}${d.sutun}`;
}
function ucAg(u: Uc): string { return u.tur === "pin" ? `pin${u.pin}` : delikAg(u.delik); }
export function bacaklar(p: Parca): Delik[] {
  if (p.ad === "dht11") return [0, 1, 2].map((i) => ({ sutun: p.sol.sutun + i, satir: p.sol.satir }));
  return [p.sol, { sutun: p.sol.sutun + ACIKLIK[p.ad], satir: p.sol.satir }];
}
export const delikAnahtar = (d: Delik) => `${d.satir}${d.sutun}`;

/** Birleşim-bul ile ağlar: kablolar iki ucu aynı ağa bağlar. */
export function aglar(d: Devre) {
  const ata = new Map<string, string>();
  const bul = (x: string): string => { let k = x; while (ata.has(k) && ata.get(k) !== k) k = ata.get(k)!; return k; };
  const birles = (a: string, b: string) => { const x = bul(a), y = bul(b); if (x !== y) ata.set(x, y); };
  for (const k of d.kablolar) birles(ucAg(k.a), ucAg(k.b));
  return { bul, ag: (u: Uc) => bul(ucAg(u)) };
}

export type DevreSonucu =
  | { durum: "yanar"; pin: Pin; direnc: "r220" | "r10k" }
  | { durum: "hata"; kod: "led-yok" | "ters" | "direncsiz" | "kisa" | "acik" | "pin-farkli"; mesaj: string; kabloPini?: Pin };

/** Kodda yakılan pin için devre LED'i yakar mı? Gerçek bir Uno'daki gibi düşünülür. */
export function devreDegerlendir(d: Devre, kodPini: Pin): DevreSonucu {
  const led = d.parcalar.find((p) => p.ad === "led");
  if (!led) return { durum: "hata", kod: "led-yok", mesaj: "Önce LED'i breadboard'a tak." };
  const { bul, ag } = aglar(d);
  const [l1, l2] = bacaklar(led).map((h) => bul(delikAg(h)));
  const anot = led.yon === 1 ? l1 : l2, katot = led.yon === 1 ? l2 : l1;
  const gnd = ag({ tur: "pin", pin: "GND" });
  const dirençler = d.parcalar.filter((p) => p.ad === "r220" || p.ad === "r10k").map((p) => ({ ad: p.ad as "r220" | "r10k", uc: bacaklar(p).map((h) => bul(delikAg(h))) as [string, string] }));
  const kisa = (PINLER.filter((p) => p !== "GND") as Pin[]).find((p) => ag({ tur: "pin", pin: p }) === gnd && d.kablolar.some((k) => (k.a.tur === "pin" && k.a.pin === p) || (k.b.tur === "pin" && k.b.pin === p)));
  if (kisa) return { durum: "hata", kod: "kisa", mesaj: `Kısa devre: ${kisa === "5V" ? "5V" : "D" + kisa} pini doğrudan GND'ye bağlı. Kartı korumak için o kabloyu çıkar.` };

  /** P'den başlayıp G'ye LED'i ileri yönde geçerek varan bir seri yol var mı? */
  const yol = (P: string, ileri: boolean): { direnc: "r220" | "r10k" | null } | null => {
    const a = ileri ? anot : katot, k = ileri ? katot : anot;
    if (a === P && k === gnd) return { direnc: null };
    for (const r of dirençler) {
      const [x, y] = r.uc;
      if (a === P && ((x === k && y === gnd) || (y === k && x === gnd))) return { direnc: r.ad };
      if (k === gnd && ((x === P && y === a) || (y === P && x === a))) return { direnc: r.ad };
    }
    return null;
  };
  const pinler = (PINLER.filter((p) => p !== "GND") as Pin[]);
  const dene = (p: Pin) => ({ ileri: yol(ag({ tur: "pin", pin: p }), true), geri: yol(ag({ tur: "pin", pin: p }), false) });

  const bu = dene(kodPini);
  if (bu.ileri) {
    if (bu.ileri.direnc === null) return { durum: "hata", kod: "direncsiz", mesaj: "LED dirençsiz bağlı: çok akım çeker ve yanar gider. Araya 220 Ω direnç koy." };
    return { durum: "yanar", pin: kodPini, direnc: bu.ileri.direnc };
  }
  if (bu.geri) return { durum: "hata", kod: "ters", mesaj: "LED ters takılı. Uzun bacak (+, anot) pine, kısa bacak (−, katot) GND tarafına bakmalı. LED'e tıklayıp çevir." };
  const baska = pinler.find((p) => p !== kodPini && (dene(p).ileri || dene(p).geri));
  if (baska) return { durum: "hata", kod: "pin-farkli", kabloPini: baska, mesaj: `Kablo ${baska === "5V" ? "5V" : "D" + baska} pinine takılı ama kod D${kodPini} pinini yakıyor. Kabloyu ya da koddaki sayıyı değiştir.` };
  const pineBagli = [anot, katot, ...dirençler.flatMap((r) => r.uc)].some((x) => x === ag({ tur: "pin", pin: kodPini }));
  const gndBagli = [anot, katot, ...dirençler.flatMap((r) => r.uc)].some((x) => x === gnd);
  const mesaj = !pineBagli && !gndBagli ? `Devre açık: D${kodPini} pininden LED'e ve LED'den GND'ye kablo çek.`
    : !pineBagli ? `Devre açık: D${kodPini} pininden devreye bir kablo eksik.`
    : !gndBagli ? "Devre açık: akım GND'ye dönemiyor. Devreden GND pinine (ya da − rayına bağlı bir GND'ye) kablo çek."
    : "Devre açık: akım pinden çıkıp direnç ve LED'den geçerek GND'ye dönebilmeli. Bacakların aynı sütunda buluştuğunu kontrol et.";
  return { durum: "hata", kod: "acik", mesaj };
}

/* ---------- kod ---------- */
export type KodSonucu =
  | { durum: "tamam"; pin: Pin; isik: "surekli" | "yanip-soner" | "sonuk" | "kapali"; sure?: number; uyari?: string }
  | { durum: "hata"; satir: number; mesaj: string };

/** Arduino koduna benzeyen metni okur: değişkenler, pinMode, digitalWrite, delay. Tam bir derleyici değildir. */
export function koduOku(metin: string): KodSonucu {
  const satirlar = metin.replace(/\r/g, "").split("\n");
  const temiz = satirlar.map((s) => s.replace(/\/\/.*$/, ""));
  const tamMetin = temiz.join("\n").replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
  const sat = tamMetin.split("\n");
  /* noktalı virgül ve parantez denetimi */
  for (let i = 0; i < sat.length; i++) {
    const s = sat[i].trim();
    if (/^(pinMode|digitalWrite|delay)\s*\(/.test(s) && !/\)\s*;\s*$/.test(s)) return { durum: "hata", satir: i + 1, mesaj: s.endsWith(")") ? `${i + 1}. satırın sonunda ; eksik.` : `${i + 1}. satırda parantez kapanmamış.` };
    const yanlis = s.match(/^(pinmode|PinMode|digitalwrite|DigitalWrite|digitalwrite|Delay)\s*\(/);
    if (yanlis) return { durum: "hata", satir: i + 1, mesaj: `${i + 1}. satır: "${yanlis[1]}" tanınmadı. Büyük-küçük harf önemli: ${yanlis[1].toLowerCase().startsWith("pin") ? "pinMode" : yanlis[1].toLowerCase().startsWith("digital") ? "digitalWrite" : "delay"} yazmalısın.` };
  }
  const ac = (tamMetin.match(/\{/g) ?? []).length, kapa = (tamMetin.match(/\}/g) ?? []).length;
  if (ac !== kapa) return { durum: "hata", satir: sat.length, mesaj: ac > kapa ? "Bir { açılmış ama } ile kapanmamış." : "Fazladan bir } var." };
  const govde = (ad: string) => { const m = tamMetin.match(new RegExp(`void\\s+${ad}\\s*\\(\\s*\\)\\s*\\{([\\s\\S]*?)\\n\\}`)); return m ? m[1] : null; };
  const setup = govde("setup"), loop = govde("loop");
  if (setup === null) return { durum: "hata", satir: 1, mesaj: "void setup() { … } bulunamadı." };
  if (loop === null) return { durum: "hata", satir: 1, mesaj: "void loop() { … } bulunamadı." };
  /* sabitler: int LED = 13;  const int led = 13;  #define LED 13 */
  const degisken = new Map<string, string>();
  for (const m of tamMetin.matchAll(/(?:const\s+)?(?:int|byte)\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/g)) degisken.set(m[1], m[2]);
  for (const m of tamMetin.matchAll(/#define\s+([A-Za-z_]\w*)\s+(\d+)/g)) degisken.set(m[1], m[2]);
  const satirNo = (parca: string) => { const i = sat.findIndex((s) => s.includes(parca)); return i < 0 ? 1 : i + 1; };
  const deger = (x: string, parca: string): string | { hata: string; satir: number } => {
    const t = x.trim();
    if (/^\d+$/.test(t)) return t;
    if (degisken.has(t)) return degisken.get(t)!;
    if (t === "" || t === "__" || /^_+$/.test(t)) return { hata: `${satirNo(parca)}. satırdaki boşluğu doldur: hangi pin?`, satir: satirNo(parca) };
    return { hata: `${satirNo(parca)}. satır: "${t}" nedir? Bir pin numarası ya da tanımlı bir değişken olmalı.`, satir: satirNo(parca) };
  };
  const modlar = [...setup.matchAll(/pinMode\s*\(([^,)]*),\s*([^)]*)\)/g)];
  if (/pinMode/.test(loop) && !modlar.length) return { durum: "hata", satir: satirNo("pinMode"), mesaj: "pinMode bir kez, setup() içinde yazılır." };
  for (const m of modlar) { const p = deger(m[1], m[0]); if (typeof p !== "string") return { durum: "hata", satir: p.satir, mesaj: p.hata }; }
  const yazmalar = [...loop.matchAll(/digitalWrite\s*\(([^,)]*),\s*([^)]*)\)\s*;|delay\s*\(([^)]*)\)\s*;/g)];
  const komutlar: ({ t: "yaz"; pin: string; deger: "HIGH" | "LOW" } | { t: "bekle"; ms: number })[] = [];
  for (const y of yazmalar) {
    if (y[3] !== undefined) {
      const ms = Number(y[3].trim());
      if (!Number.isFinite(ms) || y[3].trim() === "") return { durum: "hata", satir: satirNo(y[0]), mesaj: `${satirNo(y[0])}. satır: delay() içine milisaniye yaz, örneğin delay(500);` };
      komutlar.push({ t: "bekle", ms }); continue;
    }
    const p = deger(y[1], y[0]); if (typeof p !== "string") return { durum: "hata", satir: p.satir, mesaj: p.hata };
    const v = y[2].trim();
    if (v !== "HIGH" && v !== "LOW") return { durum: "hata", satir: satirNo(y[0]), mesaj: `${satirNo(y[0])}. satır: digitalWrite ikinci değer olarak HIGH (yak) ya da LOW (söndür) ister.` };
    komutlar.push({ t: "yaz", pin: p, deger: v });
  }
  const yazilar = komutlar.filter((k): k is { t: "yaz"; pin: string; deger: "HIGH" | "LOW" } => k.t === "yaz");
  if (!yazilar.length) return { durum: "hata", satir: satirNo("loop"), mesaj: "loop() içinde LED'i yakan bir digitalWrite(pin, HIGH); yok." };
  const pin = yazilar[0].pin;
  if (yazilar.some((k) => k.pin !== pin)) return { durum: "hata", satir: satirNo("digitalWrite"), mesaj: "digitalWrite satırları farklı pinler kullanıyor. Tek LED için hepsi aynı pin olmalı." };
  if (!(PINLER as readonly string[]).includes(pin) || pin === "GND" || pin === "5V") return { durum: "hata", satir: satirNo("digitalWrite"), mesaj: `${pin} numaralı pin bu masadaki kartta yok. 2 ile 13 arasında bir dijital pin seç.` };
  let mod: string | null = null;
  for (const m of modlar) {
    const p = deger(m[1], m[0]); if (typeof p !== "string") return { durum: "hata", satir: p.satir, mesaj: p.hata };
    if (p === pin) mod = m[2].trim();
  }
  const yuksek = yazilar.some((k) => k.deger === "HIGH"), alcak = yazilar.some((k) => k.deger === "LOW");
  const bekleme = komutlar.filter((k) => k.t === "bekle").length;
  if (mod !== null && mod !== "OUTPUT" && mod !== "INPUT" && mod !== "INPUT_PULLUP") return { durum: "hata", satir: satirNo("pinMode"), mesaj: `pinMode ikinci değer olarak OUTPUT ister (yazdığın: ${mod}).` };
  if (mod === null || mod !== "OUTPUT") {
    /* gerçek kartta OUTPUT yapılmamış pine HIGH yazmak iç direnci açar: LED çok sönük yanar */
    return { durum: "tamam", pin: pin as Pin, isik: yuksek ? "sonuk" : "kapali", uyari: mod === null ? `D${pin} için pinMode(${pin}, OUTPUT); yazılmamış. Pin çıkış olmadan LED ancak çok sönük yanar.` : `D${pin} ${mod} olarak ayarlanmış; LED'i sürmek için OUTPUT olmalı.` };
  }
  if (!yuksek) return { durum: "tamam", pin: pin as Pin, isik: "kapali", uyari: "Kod pini hiç HIGH yapmıyor; LED sönük kalır." };
  if (yuksek && alcak) {
    if (bekleme < 2) return { durum: "tamam", pin: pin as Pin, isik: "surekli", uyari: "HIGH ile LOW arasına delay() koymazsan yanıp sönme göze görünmeyecek kadar hızlı olur." };
    const sure = komutlar.filter((k): k is { t: "bekle"; ms: number } => k.t === "bekle").reduce((a, k) => a + k.ms, 0);
    return { durum: "tamam", pin: pin as Pin, isik: "yanip-soner", sure };
  }
  return { durum: "tamam", pin: pin as Pin, isik: "surekli" };
}

export const BASLANGIC_KODU = `// Fener: LED'i yak
void setup() {
  pinMode(__, OUTPUT);
}

void loop() {
  digitalWrite(__, HIGH);
}
`;

/* ---------- DHT11 sıcaklık-nem sensörü ---------- */
/** DHT11 modülünün bacak sırası (soldan sağa) */
export const DHT_BACAKLARI = ["DATA", "VCC", "GND"] as const;
export type SensorSonucu =
  | { durum: "tamam"; dataPini: Pin }
  | { durum: "hata"; kod: "sensor-yok" | "ters-besleme" | "besleme-yok" | "gnd-yok" | "data-yok" | "data-farkli" | "kisa"; mesaj: string; dataPini?: Pin };

/** Sensör doğru beslenmiş mi, DATA koddaki pine mi bağlı? */
export function sensorDegerlendir(d: Devre, kodDataPini: Pin): SensorSonucu {
  const s = d.parcalar.find((p) => p.ad === "dht11");
  if (!s) return { durum: "hata", kod: "sensor-yok", mesaj: "Önce DHT11 sensörünü breadboard'a tak." };
  const { bul, ag } = aglar(d);
  const [data, vcc, gnd] = bacaklar(s).map((b) => bul(delikAg(b)));
  const arti = ag({ tur: "pin", pin: "5V" }), eksi = ag({ tur: "pin", pin: "GND" });
  const kullanilan = (p: Pin) => d.kablolar.some((k) => (k.a.tur === "pin" && k.a.pin === p) || (k.b.tur === "pin" && k.b.pin === p));
  if (kullanilan("5V") && kullanilan("GND") && arti === eksi) return { durum: "hata", kod: "kisa", mesaj: "Kısa devre: 5V doğrudan GND'ye bağlı. O kabloyu çıkar." };
  if (vcc === eksi && gnd === arti) return { durum: "hata", kod: "ters-besleme", mesaj: "VCC ile GND ters bağlı: sensör ısınır ve okumaz. VCC 5V'a, GND GND'ye gitmeli." };
  if (vcc !== arti) return { durum: "hata", kod: "besleme-yok", mesaj: "Sensörün VCC bacağı 5V'a bağlı değil; sensör çalışmak için güç ister." };
  if (gnd !== eksi) return { durum: "hata", kod: "gnd-yok", mesaj: "Sensörün GND bacağı Arduino'nun GND'sine bağlı değil; devre tamamlanmıyor." };
  const dijital = (PINLER.filter((p) => p !== "GND" && p !== "5V") as Pin[]);
  const dataPini = dijital.find((p) => ag({ tur: "pin", pin: p }) === data && kullanilan(p));
  if (!dataPini) return { durum: "hata", kod: "data-yok", mesaj: `Sensörün DATA bacağı bir pine bağlı değil. Onu D${kodDataPini} pinine bağla.` };
  if (dataPini !== kodDataPini) return { durum: "hata", kod: "data-farkli", dataPini, mesaj: `DATA kablosu D${dataPini} pininde ama kod sensörü D${kodDataPini} pininde arıyor. Kabloyu ya da koddaki sayıyı değiştir.` };
  return { durum: "tamam", dataPini };
}

export type SensorKodu = {
  durum: "tamam"; dataPini: Pin; baud: number | null; dhtBasladi: boolean;
  /** seri ekrana ne yazılıyor */
  yazilan: "sicaklik" | "nem" | "yok" | "metin";
  ledPini: Pin | null; ledCikis: boolean;
  /** verilen sıcaklık ve nemde LED'in durumu (koşul yoksa son yazılan değer) */
  led: (sicaklik: number, nem: number) => "HIGH" | "LOW";
  bekleme: number; uyarilar: string[];
};
export type SensorKoduSonucu = SensorKodu | { durum: "hata"; satir: number; mesaj: string };

/** Sıcaklık görevinin kodunu okur: DHT nesnesi, Serial, readTemperature, if-else ve digitalWrite. */
export function sensorKoduOku(metin: string): SensorKoduSonucu {
  const sat = metin.replace(/\r/g, "").split("\n").map((s) => s.replace(/\/\/.*$/, ""));
  const tum = sat.join("\n");
  const satirNo = (re: RegExp) => { const i = sat.findIndex((s) => re.test(s)); return i < 0 ? 1 : i + 1; };
  for (let i = 0; i < sat.length; i++) {
    const s = sat[i].trim();
    if (!s) continue;
    if (/__/.test(s)) return { durum: "hata", satir: i + 1, mesaj: `${i + 1}. satırdaki boşluğu (__) doldur.` };
    if (/^(Serial\.|dht\.|pinMode|digitalWrite|delay|float |int |DHT )/.test(s) && !/[;{]\s*$/.test(s)) return { durum: "hata", satir: i + 1, mesaj: `${i + 1}. satırın sonunda ; eksik.` };
    const yanlis = s.match(/^(serial\.|SERIAL\.|DigitalWrite|digitalwrite|pinmode|Dht )/);
    if (yanlis) return { durum: "hata", satir: i + 1, mesaj: `${i + 1}. satır: "${yanlis[1].trim()}" tanınmadı. Büyük-küçük harf önemli.` };
  }
  const ac = (tum.match(/\{/g) ?? []).length, kapa = (tum.match(/\}/g) ?? []).length;
  if (ac !== kapa) return { durum: "hata", satir: sat.length, mesaj: ac > kapa ? "Bir { açılmış ama } ile kapanmamış." : "Fazladan bir } var." };
  if (!/#include\s*<DHT\.h>/.test(tum)) return { durum: "hata", satir: 1, mesaj: "#include <DHT.h> satırı yok: DHT kütüphanesi eklenmeden sensör kullanılamaz." };
  const degisken = new Map<string, string>();
  for (const m of tum.matchAll(/(?:const\s+)?(?:int|byte)\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/g)) degisken.set(m[1], m[2]);
  for (const m of tum.matchAll(/#define\s+([A-Za-z_]\w*)\s+(\d+)/g)) degisken.set(m[1], m[2]);
  const pinDegeri = (x: string) => { const t = x.trim(); return /^\d+$/.test(t) ? t : degisken.get(t) ?? null; };
  const dht = tum.match(/DHT\s+([A-Za-z_]\w*)\s*\(\s*([^,]+?)\s*,\s*(\w+)\s*\)\s*;/);
  if (!dht) return { durum: "hata", satir: satirNo(/DHT\s/), mesaj: "Sensör nesnesi tanımlanmamış. Örnek: DHT dht(2, DHT11);" };
  const [, ad, pinYazi, tip] = dht;
  if (tip !== "DHT11") return { durum: "hata", satir: satirNo(/DHT\s+\w+\s*\(/), mesaj: tip === "DHT22" ? "Masadaki sensör DHT11; kodda DHT22 yazıyor." : `"${tip}" tanınmadı. Sensör türü DHT11 olmalı.` };
  const dataPini = pinDegeri(pinYazi);
  if (!dataPini || !(PINLER as readonly string[]).includes(dataPini) || dataPini === "GND" || dataPini === "5V") return { durum: "hata", satir: satirNo(/DHT\s+\w+\s*\(/), mesaj: `"${pinYazi}" bir dijital pin değil. 2 ile 13 arasında bir sayı yaz.` };
  const govde = (f: string) => { const m = tum.match(new RegExp(`void\\s+${f}\\s*\\(\\s*\\)\\s*\\{([\\s\\S]*?)\\n\\}`)); return m ? m[1] : null; };
  const setup = govde("setup"), loop = govde("loop");
  if (setup === null) return { durum: "hata", satir: 1, mesaj: "void setup() { … } bulunamadı." };
  if (loop === null) return { durum: "hata", satir: 1, mesaj: "void loop() { … } bulunamadı." };
  const uyarilar: string[] = [];
  const baudM = setup.match(/Serial\.begin\s*\(\s*(\d+)\s*\)/);
  const baud = baudM ? Number(baudM[1]) : null;
  const dhtBasladi = new RegExp(`${ad}\\.begin\\s*\\(\\s*\\)`).test(setup);
  /* okunan değişkenler */
  const okunan = new Map<string, "sicaklik" | "nem">();
  for (const m of tum.matchAll(new RegExp(`(?:float|int|double)?\\s*([A-Za-z_]\\w*)\\s*=\\s*${ad}\\.read(Temperature|Humidity)\\s*\\(\\s*\\)`, "g"))) okunan.set(m[1], m[2] === "Temperature" ? "sicaklik" : "nem");
  if (!okunan.size && /read(Temperature|Humidity)/.test(tum)) return { durum: "hata", satir: satirNo(/read/), mesaj: `Sensörün adı "${ad}". Okumak için ${ad}.readTemperature() yaz.` };
  let yazilan: SensorKodu["yazilan"] = "yok";
  const yaz = loop.match(/Serial\.print(?:ln)?\s*\(\s*([^)]*?)\s*\)/);
  if (yaz) { const a = yaz[1]; yazilan = okunan.get(a) ?? (/^".*"$/.test(a) ? "metin" : (/readTemperature/.test(a) ? "sicaklik" : /readHumidity/.test(a) ? "nem" : "yok")); if (yazilan === "yok") return { durum: "hata", satir: satirNo(/Serial\.print/), mesaj: `Serial.println içindeki "${a}" tanımlı değil. Okuduğun değişkenin adını yaz.` }; }
  /* LED */
  const yazmalar = [...loop.matchAll(/digitalWrite\s*\(\s*([^,]+?)\s*,\s*(HIGH|LOW)\s*\)/g)];
  const ledPini = yazmalar.length ? (pinDegeri(yazmalar[0][1]) as Pin | null) : null;
  const ledCikis = !!ledPini && [...setup.matchAll(/pinMode\s*\(\s*([^,]+?)\s*,\s*OUTPUT\s*\)/g)].some((m) => pinDegeri(m[1]) === ledPini);
  const kosulM = loop.match(/if\s*\(\s*([A-Za-z_]\w*)\s*(<=|>=|<|>|==|!=)\s*(-?\d+(?:\.\d+)?)\s*\)\s*\{([\s\S]*?)\}(?:\s*else\s*\{([\s\S]*?)\})?/);
  const durumIcinde = (g: string | undefined): "HIGH" | "LOW" | null => { const m = g?.match(/digitalWrite\s*\([^,]+,\s*(HIGH|LOW)\s*\)/); return m ? (m[1] as "HIGH" | "LOW") : null; };
  let led: SensorKodu["led"] = () => (yazmalar.length ? (yazmalar[yazmalar.length - 1][2] as "HIGH" | "LOW") : "LOW");
  if (kosulM) {
    const [, d, op, sayi, ise, degilse] = kosulM;
    const tur = okunan.get(d);
    if (!tur) return { durum: "hata", satir: satirNo(/if\s*\(/), mesaj: `if içindeki "${d}" tanımlı değil. Okuduğun sıcaklık değişkenini yaz.` };
    const n = Number(sayi);
    const dogru = (x: number) => ({ "<": x < n, ">": x > n, "<=": x <= n, ">=": x >= n, "==": x === n, "!=": x !== n })[op as "<"];
    const a = durumIcinde(ise), b = durumIcinde(degilse);
    let son: "HIGH" | "LOW" = "LOW";
    led = (s, h) => { const v = tur === "sicaklik" ? s : h; const r = dogru(v) ? a : b; if (r) son = r; return son; };
  }
  const bekleme = Number(loop.match(/delay\s*\(\s*(\d+)\s*\)/)?.[1] ?? 0);
  if (!bekleme) uyarilar.push("loop() içinde delay yok: seri ekran çok hızlı akar. delay(1000) ile saniyede bir ölç.");
  if (ledPini && !ledCikis) uyarilar.push(`D${ledPini} için pinMode(${ledPini}, OUTPUT) yok: LED ancak çok sönük yanar.`);
  return { durum: "tamam", dataPini: dataPini as Pin, baud, dhtBasladi, yazilan, ledPini, ledCikis, led, bekleme: bekleme || 50, uyarilar };
}

export const SENSOR_KODU = `#include <DHT.h>

DHT dht(__, DHT11);   // DATA bacağı hangi pinde?

void setup() {
  Serial.begin(9600);
  dht.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  float sicaklik = dht.readTemperature();
  Serial.println(sicaklik);

  // Don uyarısı: hava 0 °C'nin altındaysa LED yansın
  if (sicaklik __ 0) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(1000);
}
`;
