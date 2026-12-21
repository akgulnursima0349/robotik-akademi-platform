/* Düzey I teknik çizimleri: devre parçaları, şemalar, yerleşimler ve durum kartları kodla (SVG) çizilir.
   Görsel üretici yazı ve kesin şema çizemediği için etiketli çizimler buradadır. Renkler Pamuk paletinden.
   Her çizim 320 × 240 birimlik bir tuvale çizilir; sayfada genişliğe göre ölçeklenir. */

const M = "#17144a";          // mürekkep: çizgi ve yazı
const SOLUK = "#5d5a80";
const LAV = "#5563c1", LAV_A = "#c3caf4", LAV_Z = "#eef0fb";
const SEF = "#f2a08f", SEF_A = "#f8cfc4";
const NANE = "#7cc6a8", NANE_A = "#a9dcc6";
const SARI = "#f5d581";
const KIRMIZI = "#e0574f", YESIL = "#3fae6a", MAVI = "#5f8fb8";
const KART_RENGI = "#2f8f83";   // Arduino kartı
const BEYAZ = "#fff";

const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function tuval(baslik: string, icerik: string, en = 320, boy = 240) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${en} ${boy}" role="img" aria-label="${kac(baslik)}" font-family="inherit" font-weight="600">`
    + `<title>${kac(baslik)}</title>${icerik}</svg>`;
}
function yazi(x: number, y: number, metin: string, o: { boyut?: number; hiza?: "start" | "middle" | "end"; renk?: string; kalin?: boolean } = {}) {
  return `<text x="${x}" y="${y}" font-size="${o.boyut ?? 12}" text-anchor="${o.hiza ?? "middle"}" fill="${o.renk ?? M}"${o.kalin ? ' font-weight="800"' : ""}>${kac(metin)}</text>`;
}
const cizgi = (x1: number, y1: number, x2: number, y2: number, renk = M, kalin = 2, ek = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round"${ek}/>`;
const kutu = (x: number, y: number, en: number, boy: number, dolgu: string, r = 8, cerceve = M, kalin = 2) =>
  `<rect x="${x}" y="${y}" width="${en}" height="${boy}" rx="${r}" fill="${dolgu}" stroke="${cerceve}" stroke-width="${kalin}"/>`;
const daire = (x: number, y: number, r: number, dolgu: string, cerceve = M, kalin = 2) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${dolgu}" stroke="${cerceve}" stroke-width="${kalin}"/>`;
const yol = (d: string, renk = M, kalin = 2, dolgu = "none") =>
  `<path d="${d}" fill="${dolgu}" stroke="${renk}" stroke-width="${kalin}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** ucunda üçgen olan ok */
function ok(x1: number, y1: number, x2: number, y2: number, renk = M, kalin = 2.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), u = 7 + kalin;
  const p = (d: number) => `${x2 - u * Math.cos(a + d)},${y2 - u * Math.sin(a + d)}`;
  return cizgi(x1, y1, x2 - Math.cos(a) * u * 0.6, y2 - Math.sin(a) * u * 0.6, renk, kalin) + `<polygon points="${x2},${y2} ${p(0.45)} ${p(-0.45)}" fill="${renk}"/>`;
}
/** etiket: kutulu yazı ve ucu parçaya giden çizgi */
function etiket(x: number, y: number, metin: string, hx?: number, hy?: number, renk = LAV_Z) {
  const en = metin.length * 6.6 + 12;
  return (hx !== undefined && hy !== undefined ? cizgi(x, y, hx, hy, SOLUK, 1.5) + daire(hx, hy, 2.5, SOLUK, SOLUK, 0) : "")
    + kutu(x - en / 2, y - 10, en, 20, renk, 6, LAV, 1.5) + yazi(x, y + 4, metin, { boyut: 11 });
}
/** ses ya da ışık dalgası yayları */
function dalga(x: number, y: number, yon: 1 | -1, adet = 3, renk = LAV, aci = 0.6) {
  let s = "";
  for (let i = 1; i <= adet; i++) {
    const r = 10 + i * 10;
    const x1 = x + yon * r * Math.cos(aci), y1 = y - r * Math.sin(aci), y2 = y + r * Math.sin(aci);
    s += yol(`M${x1} ${y1} A${r} ${r} 0 0 ${yon > 0 ? 1 : 0} ${x1} ${y2}`, renk, 2.5);
  }
  return s;
}
const bacak = (x: number, y1: number, y2: number) => cizgi(x, y1, x, y2, "#9aa0ad", 3);

/* ---------- ortak parçalar ---------- */
function led(x: number, y: number, renk: string, uzun = 46, kisa = 34) {
  return bacak(x - 7, y + 14, y + 14 + uzun) + bacak(x + 7, y + 14, y + 14 + kisa)
    + yol(`M${x - 14} ${y + 16} L${x - 14} ${y - 6} A14 14 0 0 1 ${x + 14} ${y - 6} L${x + 14} ${y + 16} Z`, M, 2, renk)
    + kutu(x - 17, y + 12, 34, 6, renk, 2) + yol(`M${x - 7} ${y - 8} Q${x - 4} ${y - 14} ${x} ${y - 10}`, BEYAZ, 2.5);
}
function direnc(x: number, y: number, en = 70, renkler = ["#c0392b", "#c0392b", "#8b5a2b"]) {
  const g = en / 2;
  let s = cizgi(x - g - 30, y, x - g, y, "#9aa0ad", 3) + cizgi(x + g, y, x + g + 30, y, "#9aa0ad", 3)
    + `<rect x="${x - g}" y="${y - 11}" width="${en}" height="22" rx="10" fill="#e8d3a8" stroke="${M}" stroke-width="2"/>`;
  renkler.forEach((r, i) => { s += `<rect x="${x - g + 14 + i * 12}" y="${y - 11}" width="7" height="22" fill="${r}"/>`; });
  return s + `<rect x="${x + g - 18}" y="${y - 11}" width="6" height="22" fill="#c9a227"/>`;
}
/** yukarıdan robot: ön (sensörler) yukarı bakar */
function robotUst(x: number, y: number, sol: "siyah" | "beyaz" | null = null, sag: "siyah" | "beyaz" | null = null, renk = LAV_A, aci = 0) {
  const sensor = (sx: number, d: "siyah" | "beyaz" | null) => d ? daire(sx, y - 26, 6, d === "siyah" ? M : BEYAZ, d === "siyah" ? BEYAZ : M, 2) : "";
  return `<g transform="rotate(${aci} ${x} ${y})">`
    + kutu(x - 34, y - 6, 10, 26, "#4a4a5a", 3) + kutu(x + 24, y - 6, 10, 26, "#4a4a5a", 3)
    + kutu(x - 26, y - 34, 52, 64, renk, 12) + kutu(x - 14, y - 38, 28, 10, "#dde0f0", 4)
    + sensor(x - 8, sol) + sensor(x + 8, sag) + `</g>`;
}
function unoKart(x: number, y: number, en = 200, boy = 140) {
  let s = kutu(x, y, en, boy, KART_RENGI, 10);
  s += kutu(x - 14, y + 18, 40, 30, "#c7ccd6", 3) + kutu(x - 10, y + boy - 46, 30, 30, "#3c3c46", 4);
  for (let i = 0; i < 14; i++) s += `<rect x="${x + 50 + i * 10}" y="${y + 6}" width="7" height="7" fill="#20232b"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${x + 130 + i * 10}" y="${y + boy - 13}" width="7" height="7" fill="#20232b"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${x + 60 + i * 10}" y="${y + boy - 13}" width="7" height="7" fill="#20232b"/>`;
  s += kutu(x + 80, y + 50, 70, 26, "#20232b", 3) + daire(x + 52, y + 32, 5, SARI, M, 1.5);
  return s;
}

/* ---------- çizimler ---------- */
const C: Record<string, () => string> = {
  "uno-foto": () => tuval("Arduino Uno kartı ve bölümleri",
    unoKart(70, 60) + etiket(48, 40, "USB girişi", 70, 82) + etiket(48, 214, "Güç girişi", 75, 178)
    + etiket(190, 34, "Dijital pinler", 190, 66) + etiket(250, 222, "Analog pinler", 250, 196)
    + etiket(130, 222, "Güç pinleri", 160, 196) + etiket(286, 120, "L ışığı", 122, 92)),

  "breadboard-ici": () => {
    let s = kutu(20, 30, 280, 180, "#f4f4f6", 10);
    const satirY = [62, 76, 90, 104, 118, 146, 160, 174, 188, 202];
    for (let c = 0; c < 15; c++) for (const y of satirY) s += `<rect x="${40 + c * 17}" y="${y - 3}" width="6" height="6" fill="#9aa0ad"/>`;
    s += `<rect x="${170}" y="55" width="12" height="70" rx="5" fill="${NANE}" opacity=".55"/>` + `<rect x="${170}" y="139" width="12" height="70" rx="5" fill="${LAV_A}" opacity=".8"/>`;
    s += cizgi(30, 40, 290, 40, KIRMIZI, 2) + cizgi(30, 48, 290, 48, MAVI, 2) + cizgi(20, 132, 300, 132, "#d8d8de", 6);
    return tuval("Breadboard'un içi: aynı sütundaki beş delik birbirine bağlı, kenardaki raylar boydan boya bağlı",
      s + yazi(160, 22, "Kenar rayları boydan boya bağlıdır (+ ve −)", { boyut: 11 }) + yazi(176, 232, "Bir sütundaki 5 delik birbirine bağlı", { boyut: 11 })
      + yazi(36, 36, "+", { boyut: 12, renk: KIRMIZI }) + yazi(36, 58, "−", { boyut: 12, renk: MAVI }));
  },

  "led-foto": () => tuval("Kırmızı, sarı ve yeşil LED; uzun bacak artı, kısa bacak eksi",
    led(80, 60, "#f0786f", 64, 42) + led(160, 60, SARI, 64, 42) + led(240, 60, "#8fd6a8", 64, 42)
    + etiket(66, 214, "uzun bacak: +", 73, 138) + etiket(254, 214, "kısa bacak: −", 247, 116)),

  "led-sembol": () => tuval("LED devre sembolü: üçgenin yönü akımın yönü, çizgi tarafı katot",
    cizgi(40, 120, 130, 120) + yol("M130 90 L130 150 L180 120 Z", M, 2.5, LAV_A) + cizgi(180, 88, 180, 152, M, 3) + cizgi(180, 120, 280, 120)
    + ok(170, 80, 196, 54, SEF) + ok(186, 86, 212, 60, SEF) + ok(70, 108, 110, 108, LAV)
    + yazi(110, 176, "anot (+)") + yazi(196, 176, "katot (−)") + yazi(160, 210, "Akım üçgenin gösterdiği yöne akar", { boyut: 11, renk: SOLUK })),

  "direnc-foto": () => tuval("220 ohm direnç: kırmızı, kırmızı, kahverengi halkalar",
    direnc(160, 100, 96) + yazi(160, 160, "220 Ω", { boyut: 22, kalin: true })
    + etiket(110, 52, "kırmızı: 2", 133, 90) + etiket(210, 52, "kırmızı: 2", 145, 90) + etiket(240, 200, "kahverengi: ×10", 157, 112)),

  "buton-foto": () => tuval("Dört bacaklı buton ve içi: karşılıklı bacaklar içeride bağlı, basınca iki şerit birleşir",
    kutu(40, 70, 90, 90, "#30323d", 10) + daire(85, 115, 26, "#5b5e6e") + bacak(52, 160, 190) + bacak(118, 160, 190) + bacak(52, 40, 70) + bacak(118, 40, 70)
    + kutu(190, 60, 100, 110, BEYAZ, 10, LAV) + cizgi(210, 80, 210, 150, LAV, 6) + cizgi(270, 80, 270, 150, SEF, 6)
    + yol("M222 115 L258 115", M, 3) + yazi(240, 106, "basınca", { boyut: 10, renk: SOLUK })
    + yazi(85, 214, "Buton") + yazi(240, 194, "İçi: iki şerit", { boyut: 11 }) + yazi(240, 210, "basınca birbirine değer", { boyut: 11 })),

  "pullup-cizim": () => {
    const durum = (x: number, basili: boolean) =>
      yazi(x, 32, basili ? "Basılı" : "Bırakık", { kalin: true }) + yazi(x - 40, 60, "5V", { boyut: 11, renk: KIRMIZI })
      + cizgi(x - 40, 66, x - 40, 80) + kutu(x - 48, 80, 16, 34, SARI, 4) + cizgi(x - 40, 114, x - 40, 130)
      + cizgi(x - 40, 130, x + 20, 130) + daire(x + 26, 130, 6, basili ? SEF : LAV_A) + yazi(x + 44, 134, "pin", { boyut: 11, hiza: "start" })
      + cizgi(x - 40, 130, x - 40, 150) + (basili ? cizgi(x - 40, 150, x - 40, 172) : cizgi(x - 40, 150, x - 24, 164))
      + cizgi(x - 40, 172, x - 40, 186) + cizgi(x - 52, 186, x - 28, 186, M, 3) + yazi(x - 40, 204, "GND", { boyut: 11, renk: MAVI })
      + yazi(x + 30, 172, basili ? "LOW" : "HIGH", { boyut: 18, kalin: true, renk: basili ? KIRMIZI : YESIL });
    return tuval("İç direnç: buton bırakıkken pin HIGH, basılıyken LOW okur", durum(90, false) + cizgi(160, 40, 160, 210, "#e1e3ee", 2) + durum(240, true)
      + yazi(64, 92, "iç direnç", { boyut: 9, hiza: "start", renk: SOLUK }));
  },

  "buzzer-foto": () => tuval("Pasif buzzer: üstünde artı işareti, titreşince ses çıkar",
    daire(130, 110, 52, "#30323d") + daire(130, 110, 10, "#5b5e6e") + yazi(108, 78, "+", { boyut: 22, renk: BEYAZ, kalin: true })
    + bacak(118, 160, 205) + bacak(142, 160, 195) + dalga(190, 110, 1, 3, LAV)
    + etiket(80, 218, "+ bacak (uzun)", 118, 200) + etiket(220, 218, "− bacak", 142, 192)),

  "nota-merdiveni": () => {
    const notalar: [string, number][] = [["do", 262], ["re", 294], ["mi", 330], ["sol", 392], ["la", 440]];
    const renk = [LAV_A, NANE_A, SARI, SEF_A, "#d9c9f2"];
    let s = "";
    notalar.forEach(([ad, hz], i) => {
      const x = 30 + i * 54, y = 190 - i * 30;
      s += kutu(x, y, 54, 210 - y, renk[i], 4) + yazi(x + 27, y + 20, ad, { boyut: 15, kalin: true }) + yazi(x + 27, y + 38, `${hz} Hz`, { boyut: 10 });
    });
    return tuval("Nota merdiveni: do 262, re 294, mi 330, sol 392, la 440 hertz", s + ok(40, 40, 120, 40, LAV) + yazi(44, 30, "Frekans büyüdükçe ses incelir", { boyut: 11, hiza: "start" }));
  },

  "ldr-foto": () => tuval("LDR ışık sensörü: dalgalı yüzeyli küçük disk",
    daire(150, 100, 44, "#f1e3c4") + yol("M118 92 C126 76 134 108 142 92 C150 76 158 108 166 92 C174 76 182 108 182 100", "#b0562e", 3)
    + yol("M118 110 C126 94 134 126 142 110 C150 94 158 126 166 110 C174 94 182 126 182 112", "#b0562e", 3)
    + bacak(136, 144, 210) + bacak(164, 144, 210) + ok(250, 40, 196, 76, SARI, 3) + ok(270, 70, 210, 96, SARI, 3)
    + yazi(260, 30, "ışık", { boyut: 12 }) + yazi(150, 232, "Işık artınca direnci azalır", { boyut: 11, renk: SOLUK })),

  "ldr-yerlesim": () => tuval("LDR ve 10 kilo-ohm direnç: 5V, LDR, A0, direnç, GND",
    yazi(60, 32, "5V", { kalin: true, renk: KIRMIZI }) + cizgi(60, 40, 60, 60)
    + kutu(44, 60, 32, 46, "#f1e3c4", 6) + yol("M50 74 C56 66 62 82 70 74", "#b0562e", 2) + yazi(96, 88, "LDR", { hiza: "start" })
    + cizgi(60, 106, 60, 132) + daire(60, 132, 5, SEF) + cizgi(60, 132, 170, 132) + kutu(170, 120, 60, 24, LAV_Z, 6, LAV) + yazi(200, 136, "A0", { kalin: true })
    + cizgi(60, 132, 60, 150) + kutu(48, 150, 24, 46, "#e8d3a8", 6) + yazi(96, 178, "10 kΩ", { hiza: "start" }) + cizgi(60, 196, 60, 214)
    + cizgi(46, 214, 74, 214, M, 3) + yazi(60, 232, "GND", { kalin: true, renk: MAVI })
    + yazi(250, 72, "Çok ışık: değer büyür", { boyut: 11, hiza: "middle", renk: YESIL }) + yazi(250, 190, "Az ışık: değer küçülür", { boyut: 11, renk: SOLUK })),

  "hcsr04-foto": () => {
    let s = kutu(50, 50, 220, 90, MAVI, 8) + daire(110, 95, 32, "#c7ccd6") + daire(110, 95, 20, "#30323d") + daire(210, 95, 32, "#c7ccd6") + daire(210, 95, 20, "#30323d");
    const adlar = ["VCC", "Trig", "Echo", "GND"];
    adlar.forEach((a, i) => { const x = 130 + i * 20; s += bacak(x, 140, 170) + yazi(x, 190 + (i % 2) * 16, a, { boyut: 11, kalin: true }); });
    return tuval("HC-SR04 mesafe sensörü: VCC, Trig, Echo ve GND bacakları", s + yazi(110, 40, "gönderici", { boyut: 11 }) + yazi(210, 40, "alıcı", { boyut: 11 }));
  },

  "hcsr04-yanki": () => tuval("Ses dalgası engele çarpıp geri gelir; engel yakınsa yankı çabuk döner",
    kutu(20, 80, 60, 70, MAVI, 6) + daire(50, 98, 10, "#c7ccd6") + daire(50, 132, 10, "#c7ccd6")
    + dalga(62, 98, 1, 3, LAV) + ok(100, 98, 250, 98, LAV) + kutu(260, 40, 30, 160, "#d9b48f", 4)
    + ok(250, 132, 100, 132, SEF) + dalga(250, 132, -1, 2, SEF)
    + yazi(175, 88, "Trig: ses gider", { boyut: 11 }) + yazi(175, 152, "Echo: yankı döner", { boyut: 11 }) + yazi(275, 222, "engel", { boyut: 11 })),

  "servo-foto": () => tuval("SG90 servo: turuncu sinyal, kırmızı artı, kahverengi eksi kablo",
    kutu(70, 70, 120, 70, MAVI, 6) + kutu(50, 92, 160, 14, MAVI, 4) + daire(100, 70, 16, BEYAZ) + yol("M100 70 L100 34 L112 34 L112 70", M, 2, BEYAZ)
    + yol("M190 120 C230 120 236 150 270 150", "#f08a24", 4) + yol("M190 126 C226 126 232 166 270 166", "#d93b3b", 4) + yol("M190 132 C222 132 228 182 270 182", "#7a4a2a", 4)
    + yazi(276, 154, "sinyal", { boyut: 11, hiza: "start" }) + yazi(276, 170, "+ 5V", { boyut: 11, hiza: "start" }) + yazi(276, 186, "− GND", { boyut: 11, hiza: "start" })
    + yazi(100, 24, "kol", { boyut: 11 })),

  "servo-aci": () => {
    let s = yol("M60 190 A100 100 0 0 1 260 190 Z", LAV, 2, LAV_Z);
    for (let d = 0; d <= 180; d += 30) { const a = Math.PI - (d * Math.PI) / 180; s += cizgi(160 + 88 * Math.cos(a), 190 - 88 * Math.sin(a), 160 + 100 * Math.cos(a), 190 - 100 * Math.sin(a), LAV, 2); }
    const kol = (d: number, renk: string) => { const a = Math.PI - (d * Math.PI) / 180; return cizgi(160, 190, 160 + 80 * Math.cos(a), 190 - 80 * Math.sin(a), renk, 7); };
    return tuval("Servo kolu 0, 90 ve 180 derecede", s + kol(0, SEF) + kol(90, NANE) + kol(180, LAV) + daire(160, 190, 8, BEYAZ)
      + yazi(280, 196, "0°", { kalin: true }) + yazi(160, 78, "90°", { kalin: true }) + yazi(40, 196, "180°", { kalin: true }) + yazi(160, 226, "SG90 en çok 180 derece döner", { boyut: 11, renk: SOLUK }));
  },

  "l298n-foto": () => {
    let s = kutu(70, 40, 180, 160, "#c8413a", 10) + kutu(120, 60, 80, 60, "#30323d", 4);
    for (let i = 0; i < 6; i++) s += cizgi(126 + i * 13, 60, 126 + i * 13, 120, "#5b5e6e", 3);
    const ust = ["OUT1", "OUT2"], alt = ["VS", "GND", "ENA", "IN1", "IN2"];
    ust.forEach((a, i) => { s += kutu(30, 70 + i * 40, 34, 26, "#3d7fc4", 4) + yazi(47, 64 + i * 40, a, { boyut: 10, kalin: true }); });
    alt.forEach((a, i) => { s += kutu(84 + i * 32, 170, 22, 22, i < 2 ? "#3d7fc4" : "#20232b", 3) + yazi(95 + i * 32, 214, a, { boyut: 10, kalin: true }); });
    return tuval("L298N motor sürücü: OUT1, OUT2, VS, GND, ENA, IN1 ve IN2 uçları", s
      + yazi(270, 60, "ENA: hız", { boyut: 11, hiza: "start" }) + yazi(270, 80, "IN1, IN2:", { boyut: 11, hiza: "start" }) + yazi(270, 96, "yön", { boyut: 11, hiza: "start" }));
  },

  "motor-yerlesim": () => tuval("Motor devresi: pil sürücüye, sürücü motora güç verir; kart sürücüye yalnız sinyal gönderir; GND ortak",
    kutu(16, 30, 80, 50, SARI, 8) + yazi(56, 60, "Pil (4×AA)", { boyut: 11, kalin: true })
    + kutu(120, 90, 80, 60, "#c8413a", 8) + yazi(160, 124, "Sürücü", { boyut: 12, kalin: true, renk: BEYAZ })
    + kutu(230, 90, 76, 60, NANE_A, 30) + yazi(268, 124, "Motor", { boyut: 12, kalin: true })
    + kutu(16, 160, 80, 50, KART_RENGI, 8) + yazi(56, 190, "Arduino", { boyut: 12, kalin: true, renk: BEYAZ })
    + ok(96, 56, 136, 90, KIRMIZI, 6) + ok(200, 120, 230, 120, KIRMIZI, 6) + ok(96, 176, 124, 146, LAV, 2.5) + ok(96, 190, 130, 150, LAV, 2.5)
    + yol("M56 210 L56 228 L160 228 L160 150", MAVI, 3) + yol("M30 80 L30 100 L10 100 L10 228 L56 228", MAVI, 3)
    + yazi(160, 222, "ortak GND", { boyut: 11, renk: MAVI }) + yazi(215, 110, "güç", { boyut: 10, renk: KIRMIZI }) + yazi(118, 178, "sinyal", { boyut: 10, renk: LAV, hiza: "start" })),

  "girdi-islem-cikis": () => tuval("Girdi, işlem, çıkış: sensör ölçer, Arduino karar verir, motor hareket eder",
    kutu(16, 80, 86, 70, NANE_A, 10) + yazi(59, 112, "Sensör", { kalin: true }) + yazi(59, 130, "girdi", { boyut: 11, renk: SOLUK })
    + kutu(118, 80, 86, 70, LAV_A, 10) + yazi(161, 112, "Arduino", { kalin: true }) + yazi(161, 130, "işlem", { boyut: 11, renk: SOLUK })
    + kutu(220, 80, 86, 70, SEF_A, 10) + yazi(263, 112, "Motor", { kalin: true }) + yazi(263, 130, "çıkış", { boyut: 11, renk: SOLUK })
    + ok(102, 115, 118, 115) + ok(204, 115, 220, 115)),

  "dedektif-sirasi": () => {
    const adim = ["Belirti", "Devre", "Program", "Tek değişiklik", "Dene"];
    const renk = [SARI, NANE_A, LAV_A, SEF_A, "#d9c9f2"];
    let s = yazi(160, 30, "Dedektif sırası", { boyut: 16, kalin: true });
    adim.forEach((a, i) => {
      const y = 46 + i * 38;
      s += kutu(70, y, 180, 30, renk[i], 15) + yazi(90, y + 20, String(i + 1), { kalin: true }) + yazi(170, y + 20, a, { kalin: true });
      if (i < adim.length - 1) s += ok(160, y + 30, 160, y + 38, M, 2);
    });
    return tuval("Dedektif sırası: belirti, devre, program, tek değişiklik, dene", s);
  },

  "isik-zaman-cizelgesi": () => {
    const bar = (x: number, en: number, renk: string, ad: string, sure: string) => kutu(x, 96, en, 44, renk, 6) + yazi(x + en / 2, 124, ad, { boyut: 12, kalin: true, renk: renk === SARI ? M : BEYAZ }) + yazi(x + en / 2, 160, sure, { boyut: 11 });
    return tuval("Zaman çizelgesi: kırmızı 2 saniye, yeşil 2 saniye, sarı 0,6 saniye, sonra yeniden kırmızı",
      bar(24, 120, KIRMIZI, "kırmızı", "2 sn") + bar(144, 120, YESIL, "yeşil", "2 sn") + bar(264, 36, SARI, "sarı", "0,6 sn")
      + ok(24, 194, 300, 194, SOLUK, 2) + yazi(160, 214, "zaman", { boyut: 11, renk: SOLUK }) + yazi(160, 70, "sonra yeniden kırmızı", { boyut: 11, renk: SOLUK }));
  },

  "mesafe-bolgeleri": () => tuval("Mesafe bölgeleri: 40 cm ve üstü yeşil, 20 ile 40 arası sarı, 20 cm altı kırmızı",
    kutu(20, 60, 18, 120, "#b9b2a6", 3) + `<rect x="40" y="70" width="70" height="100" fill="${KIRMIZI}" opacity=".35"/><rect x="110" y="70" width="80" height="100" fill="${SARI}" opacity=".6"/><rect x="190" y="70" width="110" height="100" fill="${YESIL}" opacity=".3"/>`
    + yazi(75, 126, "20 cm altı", { boyut: 11, kalin: true }) + yazi(150, 126, "20–40", { boyut: 11, kalin: true }) + yazi(245, 126, "40 cm ve üstü", { boyut: 11, kalin: true })
    + yazi(29, 52, "duvar", { boyut: 11 }) + yazi(40, 196, "0", { boyut: 11 }) + yazi(110, 196, "20", { boyut: 11 }) + yazi(190, 196, "40", { boyut: 11 })
    + ok(290, 214, 40, 214, SOLUK, 2) + yazi(165, 234, "traktör geri geri yaklaşıyor", { boyut: 11, renk: SOLUK })),

  "cizgi-sensoru-foto": () => tuval("mBot'un altı: çizgi sensörü ve iki ışık noktası",
    kutu(80, 40, 160, 150, MAVI, 18) + kutu(70, 70, 14, 60, "#4a4a5a", 4) + kutu(236, 70, 14, 60, "#4a4a5a", 4)
    + kutu(130, 46, 60, 30, "#20232b", 5) + daire(146, 61, 6, "#ff6b6b", BEYAZ, 2) + daire(174, 61, 6, "#ff6b6b", BEYAZ, 2)
    + etiket(160, 220, "çizgi sensörü: sol ve sağ göz", 160, 76)),

  "cizgi-sensoru-sembol": () => {
    const kart = (x: number, sol: boolean, sag: boolean, ad: string) => kutu(x, 60, 68, 100, BEYAZ, 10, LAV)
      + daire(x + 20, 98, 12, sol ? M : BEYAZ) + daire(x + 48, 98, 12, sag ? M : BEYAZ) + yazi(x + 34, 140, ad, { boyut: 10 });
    return tuval("Dört durum: iki siyah, sol siyah, sağ siyah, iki beyaz",
      kart(12, true, true, "ikisi siyah") + kart(88, true, false, "sol siyah") + kart(164, false, true, "sağ siyah") + kart(240, false, false, "ikisi beyaz")
      + yazi(160, 196, "Siyah daire: sensör çizgiyi görüyor", { boyut: 11, renk: SOLUK }));
  },

  "durum-ikisi-siyah": () => tuval("Robot çizginin tam üstünde: iki sensör de siyah",
    `<rect x="140" y="0" width="40" height="240" fill="${M}"/>` + robotUst(160, 130, "siyah", "siyah")),
  "durum-sol-siyah": () => tuval("Çizgi solda kaldı: yalnız sol sensör siyah",
    `<rect x="112" y="0" width="40" height="240" fill="${M}"/>` + robotUst(160, 130, "siyah", "beyaz")),
  "durum-sag-siyah": () => tuval("Çizgi sağda kaldı: yalnız sağ sensör siyah",
    `<rect x="168" y="0" width="40" height="240" fill="${M}"/>` + robotUst(160, 130, "beyaz", "siyah")),
  "durum-ikisi-beyaz": () => tuval("Robot çizginin dışında: iki sensör de beyaz",
    `<rect x="250" y="0" width="40" height="240" fill="${M}"/>` + robotUst(140, 130, "beyaz", "beyaz")),
  "kavis-sol": () => tuval("Yol sola kıvrılıyor; sol sensör çizgiye değiyor",
    yol("M190 240 C190 150 160 90 40 60", M, 30) + robotUst(170, 150, "siyah", "beyaz", LAV_A, -12)),
  "keskin-viraj": () => tuval("Keskin viraj: robot düz gidince iki sensör de beyazda kalır",
    yol("M120 240 L120 90 L300 90", M, 26) + robotUst(120, 64, "beyaz", "beyaz") + yazi(220, 200, "iki göz de beyaz", { boyut: 11, renk: SOLUK })),

  "hafiza-baloncugu": () => tuval("Robot son yönünü hatırlar: en son sola döndüm",
    robotUst(90, 160, "beyaz", "beyaz") + daire(140, 108, 5, BEYAZ, LAV) + daire(156, 92, 8, BEYAZ, LAV)
    + `<ellipse cx="230" cy="60" rx="80" ry="40" fill="${BEYAZ}" stroke="${LAV}" stroke-width="2"/>`
    + yazi(230, 56, "En son", { boyut: 13, kalin: true }) + yazi(230, 74, "sola döndüm", { boyut: 13, kalin: true })),

  "mesafe-sensoru-mbot": () => tuval("mBot'un önündeki mesafe sensörü ses gönderir; ses duvara çarpıp geri döner",
    robotUst(70, 160, null, null, MAVI, 90) + daire(108, 152, 6, "#c7ccd6") + daire(108, 168, 6, "#c7ccd6")
    + ok(118, 152, 270, 152, LAV) + ok(270, 168, 118, 168, SEF) + kutu(276, 40, 26, 180, "#d9b48f", 4) + yazi(289, 234, "duvar", { boyut: 11 })),

  "duvar-onde": () => tuval("Önde duvar, sağ açık", koridor({ on: true, sag: false, sol: true })),
  "duvar-onde-sag-kapali": () => tuval("Önde ve sağda duvar, sol açık", koridor({ on: true, sag: true, sol: false })),
  "yol-acik": () => tuval("Önü açık uzun koridor", koridor({ on: false, sag: true, sol: true })),
  "cikmaz-sokak": () => tuval("Çıkmaz sokak: önde, sağda ve solda duvar", koridor({ on: true, sag: true, sol: true })),

  "sumo-kenar": () => tuval("Robotun çizgi sensörü ringin beyaz kenarının üstünde", ring() + robotUst(160, 52, "beyaz", "beyaz", SEF_A)),
  "sumo-rakip-onde": () => tuval("Rakip robot mesafe sensörünün önünde", ring() + robotUst(160, 160, null, null, LAV_A) + robotUst(160, 70, null, null, SEF_A, 180) + ok(160, 120, 160, 102, SOLUK, 2)),
  "sumo-bos": () => tuval("Ring önde boş görünüyor; rakip yanda", ring() + robotUst(150, 140, null, null, LAV_A) + robotUst(236, 140, null, null, SEF_A, -90)),

  "parca-parca": () => {
    const pano = (x: number, n: number, ad: string) => kutu(x, 30, 92, 150, BEYAZ, 10, LAV) + yazi(x + 46, 200, ad, { boyut: 11, kalin: true }) + yazi(x + 12, 50, String(n), { kalin: true })
      + led(x + 30, 80, "#f0786f", 30, 24)
      + (n >= 2 ? kutu(x + 50, 70, 34, 20, MAVI, 4) + daire(x + 59, 80, 6, "#c7ccd6") + daire(x + 75, 80, 6, "#c7ccd6") : "")
      + (n >= 3 ? kutu(x + 48, 120, 36, 24, MAVI, 4) + cizgi(x + 60, 120, x + 60, 104, M, 4) : "");
    return tuval("Üç adım: önce LED, sonra sensör, en son servo eklenir", pano(14, 1, "önce LED") + pano(114, 2, "+ sensör") + pano(214, 3, "+ servo") + ok(106, 104, 114, 104) + ok(206, 104, 214, 104));
  }
};

/** labirent durum kartı: robot alttan yukarı bakar; kapalı yan tam duvar, açık yanda kapı boşluğu */
function koridor(d: { on: boolean; sag: boolean; sol: boolean }) {
  const duvar = (x: number, y: number, en: number, boy: number) => `<rect x="${x}" y="${y}" width="${en}" height="${boy}" fill="${SOLUK}" rx="3"/>`;
  const yan = (x: number, kapali: boolean, dis: number) => kapali ? duvar(x, 20, 14, 220)
    : duvar(x, 120, 14, 120) + duvar(Math.min(x, dis), 106, Math.abs(dis - x) + 14, 14) + duvar(Math.min(x, dis), 20, Math.abs(dis - x) + 14, 14);
  return `<rect x="0" y="0" width="320" height="240" fill="${LAV_Z}"/>`
    + yan(96, d.sol, 0) + yan(210, d.sag, 306) + (d.on ? duvar(96, 20, 128, 14) : "")
    + robotUst(160, 180, null, null, LAV_A) + (d.on ? ok(160, 140, 160, 44, SOLUK, 2) : ok(160, 140, 160, 8, SOLUK, 2));
}
function ring() {
  return daire(160, 120, 110, BEYAZ, M, 2) + daire(160, 120, 98, "#26263a", M, 0);
}


/* ---------- ayırma kartı simgeleri ve şablonlar ---------- */
function pinSimgesi(ad: string, baslik: string) {
  let s = kutu(40, 50, 240, 60, "#20232b", 6);
  for (let i = 0; i < 8; i++) s += `<rect x="${58 + i * 28}" y="66" width="16" height="28" fill="#c9a227"/>`;
  return tuval(baslik, s + `<rect x="${58 + 3 * 28}" y="62" width="16" height="36" fill="${SEF}" stroke="${M}" stroke-width="2"/>`
    + yazi(160, 190, ad, { boyut: 56, kalin: true }));
}
function delikSimgesi(ad: string) {
  let s = kutu(40, 30, 240, 120, "#f4f4f6", 10);
  for (let x = 0; x < 9; x++) for (let y = 0; y < 4; y++) s += `<rect x="${62 + x * 24}" y="${48 + y * 24}" width="9" height="9" fill="#9aa0ad"/>`;
  s += daire(66 + 4 * 24, 52 + 24, 10, SEF, M, 2.5);
  return tuval(`Breadboard deliği ${ad}`, s + yazi(160, 212, ad, { boyut: 52, kalin: true }));
}
const carpi = (x: number, y: number, r = 34) => cizgi(x - r, y - r, x + r, y + r, KIRMIZI, 10) + cizgi(x + r, y - r, x - r, y + r, KIRMIZI, 10);

Object.assign(C, {
  "pin-13": () => pinSimgesi("13", "Arduino'nun 13. pini"),
  "pin-2": () => pinSimgesi("2", "Arduino'nun 2. pini"),
  "pin-a0": () => pinSimgesi("A0", "Arduino'nun A0 pini"),
  "pin-a3": () => pinSimgesi("A3", "Arduino'nun A3 pini"),
  "pin-5v": () => pinSimgesi("5V", "Arduino'nun 5V pini"),
  "pin-gnd": () => pinSimgesi("GND", "Arduino'nun GND pini"),
  "delik-c8": () => delikSimgesi("c8"), "delik-e8": () => delikSimgesi("e8"), "delik-f8": () => delikSimgesi("f8"),
  "delik-a9": () => delikSimgesi("a9"), "delik-j8": () => delikSimgesi("j8"),
  "led-ters": () => tuval("LED ters takılmış: uzun bacak eksiye, kısa bacak artıya gitmiş", led(160, 50, "#f0786f", 70, 46) + yazi(126, 158, "−", { boyut: 44, kalin: true, renk: KIRMIZI }) + yazi(196, 136, "+", { boyut: 44, kalin: true, renk: KIRMIZI }) + yol("M120 200 C150 228 180 228 210 200", KIRMIZI, 4) + ok(196, 214, 212, 198, KIRMIZI, 4) + yazi(160, 236, "bacaklar yer değiştirmiş", { boyut: 13, renk: SOLUK })),
  "direnc-yok": () => tuval("Direnç unutulmuş", direnc(160, 120, 96) + carpi(160, 120, 48)),
  "kablo-yanlis": () => tuval("Kablo yanlış pine takılmış", kutu(60, 40, 200, 50, "#20232b", 6) + [0, 1, 2, 3, 4].map((i) => `<rect x="${80 + i * 36}" y="54" width="16" height="22" fill="#c9a227"/>`).join("")
    + yol("M60 210 C100 210 120 150 160 80", "#f08a24", 8) + carpi(160, 120, 30) + yazi(232, 214, "yanlış pin", { boyut: 18, renk: KIRMIZI })),
  "kablo-gevsek": () => tuval("Kablo deliğe tam oturmamış", kutu(40, 120, 240, 90, "#f4f4f6", 10) + `<rect x="150" y="150" width="20" height="20" fill="#9aa0ad"/>`
    + yol("M160 20 L160 116", "#2f80ed", 10) + kutu(150, 96, 20, 30, "#c9a227", 3) + ok(200, 130, 176, 112, KIRMIZI, 4) + yazi(240, 100, "boşluk", { boyut: 18, renk: KIRMIZI })),
  "bekle-yok": () => tuval("Bekleme bloğu eksik", yol("M120 40 L200 40 L160 120 L200 200 L120 200 L160 120 Z", M, 4, SARI) + carpi(160, 120, 56)),
  "esik-ters": () => tuval("Büyüktür yerine küçüktür seçilmiş", yazi(110, 160, "<", { boyut: 110, kalin: true, renk: KIRMIZI }) + ok(150, 120, 190, 120, SOLUK, 4) + yazi(230, 160, ">", { boyut: 110, kalin: true, renk: YESIL })),
  "hedef": () => tuval("Amaç: hedef tahtası", daire(160, 120, 90, BEYAZ) + daire(160, 120, 64, SEF_A) + daire(160, 120, 38, BEYAZ) + daire(160, 120, 14, KIRMIZI) + ok(290, 20, 170, 112, M, 5)),
  "servo": () => tuval("Servo motor", kutu(90, 90, 140, 80, MAVI, 8) + kutu(66, 114, 188, 16, MAVI, 4) + daire(130, 90, 20, BEYAZ) + yol("M130 90 L130 40 L146 40 L146 90", M, 2.5, BEYAZ)),
  "ldr": () => tuval("Işık sensörü LDR", daire(160, 110, 66, "#f1e3c4") + yol("M112 100 C124 76 136 124 148 100 C160 76 172 124 184 100 C196 76 208 124 208 110", "#b0562e", 5) + bacak(140, 176, 230) + bacak(180, 176, 230) + ok(290, 20, 226, 64, SARI, 5)),
  "el": () => tuval("El: elle yapılan deneme", yol("M120 220 L120 120 C120 104 140 104 140 120 L140 60 C140 44 160 44 160 60 L160 50 C160 34 180 34 180 50 L180 66 C180 50 200 50 200 66 L200 92 C200 78 222 78 222 92 L222 160 C222 200 196 220 170 220 Z", M, 3.5, SEF_A)),
  "kisiler": () => tuval("İki öğrenci: iş bölümü", daire(110, 80, 32, SEF_A) + yol("M54 210 C54 150 166 150 166 210 Z", M, 3, LAV_A) + daire(214, 80, 32, NANE_A) + yol("M158 210 C158 150 270 150 270 210 Z", M, 3, SARI)),
  "hcsr04": () => tuval("HC-SR04 mesafe sensörü", kutu(30, 60, 260, 110, MAVI, 10) + daire(100, 115, 40, "#c7ccd6") + daire(100, 115, 24, "#30323d") + daire(220, 115, 40, "#c7ccd6") + daire(220, 115, 24, "#30323d")),
  "buzzer": () => tuval("Buzzer", daire(130, 120, 70, "#30323d") + daire(130, 120, 14, "#5b5e6e") + yazi(100, 84, "+", { boyut: 36, renk: BEYAZ, kalin: true }) + dalga(210, 120, 1, 3, LAV, 0.7)),
  "breadboard": () => { let s = kutu(30, 40, 260, 160, "#f4f4f6", 12); for (let x = 0; x < 11; x++) for (let y = 0; y < 5; y++) s += `<rect x="${52 + x * 22}" y="${64 + y * 24}" width="9" height="9" fill="#9aa0ad"/>`; return tuval("Breadboard", s + cizgi(40, 52, 280, 52, KIRMIZI, 3) + cizgi(40, 190, 280, 190, MAVI, 3)); },
  "kablo": () => tuval("Kablo", yol("M40 180 C100 40 220 200 280 60", "#f08a24", 12) + kutu(26, 170, 28, 40, "#c9a227", 4) + kutu(266, 30, 28, 40, "#c9a227", 4)),
  "blok": () => tuval("Kod blokları", kutu(60, 50, 200, 50, LAV_A, 12) + kutu(60, 106, 200, 50, NANE_A, 12) + kutu(60, 162, 200, 50, SARI, 12) + kutu(80, 94, 30, 14, LAV_A, 4, LAV_A, 0) + kutu(80, 150, 30, 14, NANE_A, 4, NANE_A, 0)),
  "tablo": () => { let s = kutu(40, 40, 240, 160, BEYAZ, 8); for (let i = 1; i < 4; i++) s += cizgi(40, 40 + i * 40, 280, 40 + i * 40, LAV, 2); s += cizgi(140, 40, 140, 200, LAV, 2) + cizgi(210, 40, 210, 200, LAV, 2) + `<rect x="42" y="42" width="236" height="37" fill="${LAV_Z}"/>`; return tuval("Test tablosu", s + yol("M222 130 L236 144 L262 112", YESIL, 6)); },
  "defter": () => tuval("Hata günlüğü defteri", kutu(80, 30, 170, 190, SARI, 10) + kutu(80, 30, 22, 190, "#e0b84f", 6) + [70, 100, 130, 160, 190].map((y) => cizgi(120, y, 230, y, "#c9a227", 3)).join("")),
  "mikrofon": () => tuval("Mikrofon: projeyi anlat", kutu(130, 30, 60, 110, "#5b5e6e", 30) + yol("M110 110 C110 170 210 170 210 110", M, 5) + cizgi(160, 158, 160, 200, M, 5) + cizgi(126, 204, 194, 204, M, 6) + dalga(214, 80, 1, 3, LAV, 0.5)),
  "hata-gunlugu": () => { let s = kutu(30, 30, 260, 180, BEYAZ, 10) + `<rect x="32" y="32" width="256" height="34" fill="${SARI}"/>`; s += cizgi(116, 30, 116, 210, SOLUK, 2) + cizgi(203, 30, 203, 210, SOLUK, 2); for (let y = 96; y < 210; y += 30) s += cizgi(30, y, 290, y, "#e1e3ee", 2);
    return tuval("Hata günlüğü: sorun, denediğim, çözüm sütunları", s + yazi(73, 55, "Sorun", { boyut: 13, kalin: true }) + yazi(160, 55, "Denediğim", { boyut: 13, kalin: true }) + yazi(246, 55, "Çözüm", { boyut: 13, kalin: true })); },
  "sunum-karti": () => tuval("Sunum kartı: sorun, çözüm, nasıl çalışıyor, test sonucu",
    kutu(20, 20, 280, 200, BEYAZ, 12) + kutu(32, 32, 124, 84, SEF_A, 8) + kutu(164, 32, 124, 84, NANE_A, 8) + kutu(32, 124, 124, 84, LAV_A, 8) + kutu(164, 124, 124, 84, SARI, 8)
    + yazi(94, 78, "Sorun", { boyut: 14, kalin: true }) + yazi(226, 78, "Çözüm", { boyut: 14, kalin: true }) + yazi(94, 162, "Nasıl", { boyut: 14, kalin: true }) + yazi(94, 180, "çalışıyor", { boyut: 14, kalin: true }) + yazi(226, 170, "Test sonucu", { boyut: 14, kalin: true })),
  "proje-plani-sablonu": () => { const k = ["Amaç", "Malzeme", "Akış şeması", "Test planı", "İş bölümü"], r = [SEF_A, NANE_A, LAV_A, SARI, "#d9c9f2"];
    return tuval("Proje planı şablonu: amaç, malzeme, akış şeması, test planı, iş bölümü", kutu(40, 14, 240, 212, BEYAZ, 12) + k.map((a, i) => kutu(54, 26 + i * 40, 212, 32, r[i], 8) + yazi(160, 47 + i * 40, a, { boyut: 14, kalin: true })).join("")); },
  "rubrik-karti": () => { const o = ["Sorunu çözüyor", "Test tablosu", "Akış şeması", "Sunum"]; let s = kutu(16, 20, 288, 200, BEYAZ, 12);
    o.forEach((a, i) => { const y = 66 + i * 38; s += cizgi(16, y - 22, 304, y - 22, "#e1e3ee", 2) + yazi(28, y, a, { boyut: 13, hiza: "start", kalin: true }); for (let j = 0; j < 3; j++) s += yazi(196 + j * 36, y + 2, "★", { boyut: 22, renk: j <= i % 3 ? "#d8a93a" : "#d5d2cb" }); });
    return tuval("Rubrik kartı: dört ölçüt, üç düzey", s); },
  "kontrol-listesi": () => { const o = ["Amaç cümlesi", "Malzeme listesi", "Akış şeması", "Test tablosu", "Hata günlüğü"]; let s = kutu(40, 14, 240, 212, BEYAZ, 12);
    o.forEach((a, i) => { const y = 50 + i * 38; s += kutu(60, y - 16, 24, 24, BEYAZ, 5) + yol(`M64 ${y - 4} L71 ${y + 3} L82 ${y - 12}`, YESIL, 4) + yazi(98, y + 2, a, { boyut: 14, hiza: "start", kalin: true }); });
    return tuval("Kontrol listesi: işaretlenmiş beş kutu", s); },
  "sumo-ringi": () => tuval("Sumo ringi: siyah daire, kenarında beyaz şerit", ring() + yazi(160, 126, "ring", { boyut: 16, renk: BEYAZ, kalin: true }) + etiket(266, 214, "beyaz kenar", 228, 186))
});

export const CIZIM_ADLARI = Object.keys(C);
const onbellek = new Map<string, string>();
/** çizim varsa SVG metni, yoksa null */
export function cizim(ad: string): string | null {
  const f = C[ad];
  if (!f) return null;
  if (!onbellek.has(ad)) onbellek.set(ad, f());
  return onbellek.get(ad)!;
}
