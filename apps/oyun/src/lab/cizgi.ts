/* Çizgi izleyen mBot benzetimi: arayüzden bağımsız, saf işlevler.
   Birimler santimetre ve saniye. Büyük mBot da aynı benzetimi kullanır; yalnız çizilirken büyütülür. */

export type Goz = "siyah" | "beyaz";
export type Hareket = "ileri" | "geri" | "sola" | "saga" | "dur";
export type Kural = { sol: Goz; sag: Goz; hareket: Hareket; hiz: number };
export type Nokta = [number, number];
export type Pist = {
  yol: Nokta[]; genislik: number; /** çizgisiz aralıklar: başlangıçtan uzaklık (cm) */ kesikler: [number, number][]; baslangicAci: number;
  /** koridor genişliği (cm): verilirse yerde çizgi yok, robot duvarlar arasında süreyle gider (müze kat planı) */
  koridor?: number;
  /** koridorun görünüşü ve uçlarındaki yazılar (masada) */
  tema?: "muze" | "kar" | "tunel";
  etiketler?: { bas: string; son: string };
  /** koridorun sonu kapalı (göçük): robot ultrasonikle sona yaklaşıp bu aralıkta (cm, ön tamponla göçük arası) durmalı */
  hedefDur?: [number, number];
};

/** mBot ölçüleri (cm) */
/** ivme: tekerin hız değiştirebildiği en büyük ivme (cm/sn²); fren mesafesi hızın karesiyle uzadığı için hızlı virajda robot çizgiyi kaçırır */
export const MBOT = { tekerAraligi: 11.5, gozOnde: 6.5, gozAraligi: 1.6, enHiz: 50, ivme: 350 };

/* ---------- pist çizimi ---------- */
export function pistCiz(baslangic: Nokta, aci: number, parcalar: ({ duz: number } | { donus: number; yaricap: number } | { kesik: number })[], genislik = 2.2): Pist {
  const yol: Nokta[] = [[...baslangic]]; const kesikler: [number, number][] = [];
  let [x, y] = baslangic, a = aci, uzunluk = 0;
  for (const p of parcalar) {
    if ("duz" in p || "kesik" in p) {
      const d = "duz" in p ? p.duz : p.kesik; const n = Math.max(1, Math.ceil(d / 2));
      if ("kesik" in p) kesikler.push([uzunluk, uzunluk + d]);
      for (let i = 1; i <= n; i++) { x += (Math.cos(a) * d) / n; y += (Math.sin(a) * d) / n; yol.push([x, y]); }
      uzunluk += d;
    } else {
      /* donus > 0: sola (saat yönünün tersi), derece */
      const t = (p.donus * Math.PI) / 180, uz = Math.abs(t) * p.yaricap, n = Math.max(2, Math.ceil(uz / 1.5));
      for (let i = 1; i <= n; i++) { a += t / n; x += Math.cos(a) * (uz / n); y += Math.sin(a) * (uz / n); yol.push([x, y]); }
      uzunluk += uz;
    }
  }
  return { yol, genislik, kesikler, baslangicAci: aci };
}
export function pistUzunlugu(p: Pist) { let u = 0; for (let i = 1; i < p.yol.length; i++) u += Math.hypot(p.yol[i][0] - p.yol[i - 1][0], p.yol[i][1] - p.yol[i - 1][1]); return u; }

/** noktanın pistin çizgisine uzaklığı ve pist boyunca konumu */
export function enYakin(p: Pist, q: Nokta): { uzaklik: number; boyunca: number } {
  let en = Infinity, boy = 0, top = 0;
  for (let i = 1; i < p.yol.length; i++) {
    const [ax, ay] = p.yol[i - 1], [bx, by] = p.yol[i]; const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
    const t = Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - ay) * dy) / (L * L)));
    const d = Math.hypot(ax + dx * t - q[0], ay + dy * t - q[1]);
    if (d < en) { en = d; boy = top + t * L; }
    top += L;
  }
  return { uzaklik: en, boyunca: boy };
}
export function gozGorur(p: Pist, q: Nokta): Goz {
  const { uzaklik, boyunca } = enYakin(p, q);
  if (uzaklik > p.genislik / 2) return "beyaz";
  return p.kesikler.some(([a, b]) => boyunca > a && boyunca < b) ? "beyaz" : "siyah";
}

/* ---------- koridor: duvarlar ve ultrasonik ölçüm ---------- */
/** nokta koridorun içinde mi: çizgiye uzaklık yarı genişlikten az; koridorun başı ve sonu kapalı */
export function koridordaMi(p: Pist, q: Nokta, pay = 0): boolean {
  const yari = (p.koridor ?? 0) / 2 - pay, n = p.yol.length;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = p.yol[i - 1], [bx, by] = p.yol[i]; const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1e-9;
    let t = ((q[0] - ax) * dx + (q[1] - ay) * dy) / L2;
    if (i === n - 1 && t > 1) continue;
    /* girişin arkası açık: robot başlangıç çizgisinin gerisinde de koridorda sayılır */
    if (i === 1 && t < 0) { if (t * Math.sqrt(L2) < -30) continue; }
    else t = Math.max(0, Math.min(1, t));
    if (Math.hypot(ax + dx * t - q[0], ay + dy * t - q[1]) <= yari) return true;
  }
  return false;
}
/** ultrasonik sensör (robotun önünde): baktığı yönde duvara ya da göçüğe uzaklık (cm, en çok 400) */
export function ultrasonikOlc(p: Pist, x: number, y: number, a: number): number {
  if (!p.koridor) return 400;
  const ox = x + Math.cos(a) * MBOT.gozOnde, oy = y + Math.sin(a) * MBOT.gozOnde, c = Math.cos(a), s_ = Math.sin(a);
  let d = 0;
  for (const adim of [4, 1]) { while (d < 400 && koridordaMi(p, [ox + c * (d + adim), oy + s_ * (d + adim)])) d += adim; }
  return Math.max(2, d);
}

/* ---------- benzetim ---------- */
export type Durum = { x: number; y: number; a: number; vSol: number; vSag: number; vx: number; vy: number; gozler: [Goz, Goz]; kural: number; /** ultrasonik sensörün ölçtüğü uzaklık (cm) */ uzaklik?: number };
export type Sonuc = {
  sonuc: "tamam" | "cikti" | "kural-yok" | "durdu" | "zaman" | "hata" | "carpti";
  /** program hata verdiyse açıklaması */
  hata?: string;
  sure: number; ilerleme: number; iz: Durum[];
  /** son çalışan kuralın sırası (-1: hiçbiri) */
  sonKural: number; gozler: [Goz, Goz];
};
const TEKERLER: Record<Hareket, [number, number]> = { ileri: [1, 1], geri: [-1, -1], sola: [-1, 1], saga: [1, -1], dur: [0, 0] };

/** Robotu süren program: her adımda gözleri görür, tekerlerin hedef hızını (cm/sn) verir.
    Kural tablosu da, yorumlayıcıda çalışan mBot kodu da bu biçime çevrilir. */
export interface Kontrolcu {
  /** t: saniye; uzaklik: ultrasonik sensörün önündeki engele uzaklığı (cm); dönüş: [sol, sağ] hedef hız ya da null (bu adımda uygulanacak kural yok) */
  adim(t: number, gozler: [Goz, Goz], uzaklik?: number): [number, number] | null;
  /** programın kendisi durduysa (hata) açıklaması */
  hata?(): string | null;
  /** son uygulanan kuralın sırası (yalnız kural tablosunda) */
  kural?: number;
  /** program 50 Hz'te mi karar verir (kural tablosu); yoksa her adımda (kod) */
  periyot?: number;
}
/** Kural tablosundan kontrolcü: ilk eşleşen kural kazanır, eşleşme yoksa durur */
export function kuralKontrolcusu(program: Kural[]): Kontrolcu {
  const k: Kontrolcu = {
    kural: -1, periyot: 0.02,
    adim(_t, gozler) {
      const i = program.findIndex((r) => r.sol === gozler[0] && r.sag === gozler[1]);
      k.kural = i;
      if (i < 0) return null;
      const r = program[i], [a, b] = TEKERLER[r.hareket], v = (Math.max(0, Math.min(100, r.hiz)) / 100) * MBOT.enHiz;
      return [a * v, b * v];
    }
  };
  return k;
}

export function calistir(pist: Pist, programYaDaKontrolcu: Kural[] | Kontrolcu, enCok = 90, adim = 0.01, kayitAraligi = 0.04): Sonuc {
  const kontrol = Array.isArray(programYaDaKontrolcu) ? kuralKontrolcusu(programYaDaKontrolcu) : programYaDaKontrolcu;
  const kuralli = Array.isArray(programYaDaKontrolcu);
  const uz = pistUzunlugu(pist);
  /* robot çizginin başında, çizgiye bakarak durur; gözler çizginin üstünde */
  const [sx, sy] = pist.yol[0];
  const d: Durum = { x: sx - Math.cos(pist.baslangicAci) * MBOT.gozOnde, y: sy - Math.sin(pist.baslangicAci) * MBOT.gozOnde, a: pist.baslangicAci, vSol: 0, vSag: 0, vx: 0, vy: 0, gozler: ["siyah", "siyah"], kural: -1 };
  const iz: Durum[] = [];
  let t = 0, sonKayit = -1, hedefSol = 0, hedefSag = 0, kuralYok = 0, durgun = 0, sonKural = -1, enIleri = 0;
  /** yan: +1 sol göz (robotun solu), -1 sağ göz */
  const gozYeri = (yan: -1 | 1): Nokta => {
    const ox = d.x + Math.cos(d.a) * MBOT.gozOnde, oy = d.y + Math.sin(d.a) * MBOT.gozOnde, b = d.a + (yan * Math.PI) / 2;
    return [ox + (Math.cos(b) * MBOT.gozAraligi) / 2, oy + (Math.sin(b) * MBOT.gozAraligi) / 2];
  };
  let dongu = 0, hataMesaji: string | undefined;
  const bitir = (sonuc: Sonuc["sonuc"]): Sonuc => { iz.push({ ...d }); return { sonuc, sure: t, ilerleme: Math.min(1, enIleri / uz), iz, sonKural, gozler: d.gozler, hata: hataMesaji }; };
  while (t < enCok) {
    /* program döngüsü: 50 Hz */
    if (dongu <= 1e-9) {
      dongu = kontrol.periyot ?? adim;
      d.gozler = [gozGorur(pist, gozYeri(1)), gozGorur(pist, gozYeri(-1))];
      if (pist.koridor) d.uzaklik = ultrasonikOlc(pist, d.x, d.y, d.a);
      const h = kontrol.adim(t, d.gozler, d.uzaklik);
      const hata = kontrol.hata?.();
      if (hata) { hataMesaji = hata; return bitir("hata"); }
      d.kural = kuralli ? kontrol.kural ?? -1 : 0;
      if (h) { if (kuralli) sonKural = d.kural; kuralYok = 0; [hedefSol, hedefSag] = h; }
      else { hedefSol = 0; hedefSag = 0; }
    }
    dongu -= adim;
    /* motorlar hedef hıza gecikmeyle ulaşır: hızlıyken virajda savrulma buradan gelir */
    const dv = MBOT.ivme * adim, yaklas = (v: number, h: number) => (Math.abs(h - v) <= dv ? h : v + Math.sign(h - v) * dv);
    d.vSol = yaklas(d.vSol, hedefSol); d.vSag = yaklas(d.vSag, hedefSag);
    const v = (d.vSol + d.vSag) / 2, w = (d.vSag - d.vSol) / MBOT.tekerAraligi;
    d.a += w * adim;
    d.vx = Math.cos(d.a) * v; d.vy = Math.sin(d.a) * v;
    d.x += d.vx * adim; d.y += d.vy * adim;
    t += adim;
    if (t - sonKayit >= kayitAraligi) { iz.push({ ...d }); sonKayit = t; }
    const ön: Nokta = [d.x + Math.cos(d.a) * MBOT.gozOnde, d.y + Math.sin(d.a) * MBOT.gozOnde];
    const yakin = enYakin(pist, ön);
    if (yakin.uzaklik < 4) enIleri = Math.max(enIleri, yakin.boyunca);
    const yari = pist.koridor ? pist.koridor / 2 : 0;
    if (pist.koridor && pist.hedefDur) {
      /* tünel: gövde duvara değerse çarptı; sonuna yaklaşıp göçüğün önünde durursa tamam */
      if (yakin.uzaklik < yari) enIleri = Math.max(enIleri, yakin.boyunca);
      const kenar = [[MBOT.gozOnde + 1, 0], [-7, 6], [-7, -6], [MBOT.gozOnde, 5.5], [MBOT.gozOnde, -5.5]].some(([fx, fy]) => !koridordaMi(pist, [d.x + Math.cos(d.a) * fx - Math.sin(d.a) * fy, d.y + Math.sin(d.a) * fx + Math.cos(d.a) * fy]));
      if (kenar) return bitir("carpti");
      const duruyor = Math.hypot(d.vx, d.vy) < 0.3 && Math.abs(w) < 0.05;
      if (duruyor && enIleri > uz - yari - 40) { const onu = ultrasonikOlc(pist, d.x, d.y, d.a); if (onu < pist.hedefDur[0] || onu > pist.hedefDur[1]) { durgun += adim; if (durgun > 3) return bitir("durdu"); continue; } }
      if (duruyor && enIleri > uz - yari - 40) { durgun += adim; if (durgun > 1) return bitir("tamam"); continue; }
    } else if (pist.koridor) {
      /* koridorda: duvara değmeden varış odasına girmek yeter */
      if (yakin.uzaklik < yari) enIleri = Math.max(enIleri, yakin.boyunca);
      if (enIleri > uz - 5 && yakin.uzaklik < yari) return bitir("tamam");
      if (yakin.uzaklik > yari + 1) return bitir("cikti");
    } else {
      if (enIleri > uz - 1.5 && yakin.uzaklik < 3) return bitir("tamam");
      if (yakin.uzaklik > 9) return bitir("cikti");
    }
    if (d.kural < 0) { kuralYok += adim; if (kuralYok > 0.6) return bitir("kural-yok"); }
    if (Math.hypot(d.vx, d.vy) < 0.3 && Math.abs(w) < 0.05 && d.kural >= 0) { durgun += adim; if (durgun > (pist.koridor ? 3 : 1)) return bitir("durdu"); } else durgun = 0;
  }
  return bitir("zaman");
}

/* ---------- pistler ---------- */
/** Maden istasyonundaki masa pisti (120 × 80 cm): düz, sağa viraj, S, kesik, varış */
export const MASA_PISTI = pistCiz([12, 66], 0, [
  { duz: 26 }, { donus: 90, yaricap: 13 }, { duz: 10 }, { donus: -90, yaricap: 10 }, { donus: -90, yaricap: 10 },
  { duz: 8 }, { kesik: 4 }, { duz: 18 }, { donus: 90, yaricap: 12 }, { duz: 12 }
]);
/** Yayladaki eski maden izi: masa pistinden daha yumuşak virajlar, aynı uzunlukta kesikler */
export const YAYLA_PISTI = pistCiz([0, 0], Math.PI / 2, [
  { duz: 40 }, { donus: -60, yaricap: 30 }, { duz: 40 }, { donus: 75, yaricap: 26 }, { duz: 30 }, { kesik: 4 }, { duz: 30 },
  { donus: 60, yaricap: 24 }, { donus: -75, yaricap: 22 }, { duz: 40 }, { kesik: 3.5 }, { duz: 30 }, { donus: -40, yaricap: 30 }, { duz: 50 }
]);

/** Koridor pisti: düz parçalar ve yerinde 90°'lik dönemeçler; yol yalnız köşelerden oluşur (ultrasonik ölçüm hızlı olsun) */
export function koridorCiz(bas: Nokta, aci: number, parcalar: number[], genislik: number, ek: Partial<Pist> = {}): Pist {
  /* parcalar: sırayla düz uzunluk (cm), dönüş (+1 sola, -1 sağa), düz, dönüş, … */
  const yol: Nokta[] = [[...bas]]; let [x, y] = bas, a = aci;
  for (let i = 0; i < parcalar.length; i++) {
    if (i % 2 === 0) { x += Math.cos(a) * parcalar[i]; y += Math.sin(a) * parcalar[i]; yol.push([x, y]); }
    else a += (parcalar[i] * Math.PI) / 2;
  }
  return { yol, genislik: 2.2, kesikler: [], baslangicAci: aci, koridor: genislik, ...ek };
}

/** Kongre Binası'nın müze katı (rehber robot): giriş → sola dön → koridor → sağa dön → kongre salonunun kapısı. Yerde çizgi yok. */
export const MUZE_PISTI: Pist = { ...pistCiz([0, 0], 0, [{ duz: 60 }, { donus: 90, yaricap: 1 }, { duz: 45 }, { donus: -90, yaricap: 1 }, { duz: 55 }], 2.2), koridor: 26, tema: "muze", etiketler: { bas: "Giriş", son: "Kongre Salonu" } };
/** Yayladaki kar labirenti (masa ölçeğinde): dört dönemeç, süreyle geçilir */
export const LABIRENT_PISTI: Pist = koridorCiz([0, 0], 0, [45, 1, 35, -1, 50, -1, 35, 1, 40], 24, { tema: "kar", etiketler: { bas: "Kapı", son: "İstasyon" } });
/** Maden tünelleri: aynı program üçünde de çalışmalı. Uzunluklar farklı, sonda göçük var: süreyle yazılan program birinde durur, ötekinde göçüğe çarpar. */
export const TUNEL_PISTLERI: Pist[] = [90, 140, 60].map((L) => koridorCiz([0, 0], 0, [L], 30, { tema: "tunel", hedefDur: [4, 25], etiketler: { bas: "Giriş", son: "Göçük" } }));

export const ORNEK_COZUM: Kural[] = [
  { sol: "siyah", sag: "siyah", hareket: "ileri", hiz: 50 },
  { sol: "beyaz", sag: "siyah", hareket: "saga", hiz: 50 },
  { sol: "siyah", sag: "beyaz", hareket: "sola", hiz: 50 },
  { sol: "beyaz", sag: "beyaz", hareket: "ileri", hiz: 50 }
];

/** Düzey I Ünite 4'ün mBot pistleri (ders verisi pistleri bu adlarla anar) */
export type PistAdi = "duz" | "kavis" | "masa" | "keskin" | "duraklar" | "labirent";
export const DERS_PISTLERI: Record<PistAdi, Pist> = {
  /** 80 cm düz çizgi */
  duz: pistCiz([10, 40], 0, [{ duz: 80 }]),
  /** iki yumuşak kavis */
  kavis: pistCiz([10, 60], 0, [{ duz: 25 }, { donus: 60, yaricap: 30 }, { duz: 20 }, { donus: -60, yaricap: 30 }, { duz: 25 }]),
  masa: MASA_PISTI,
  /** üç keskin (90°) köşe */
  keskin: pistCiz([10, 60], 0, [{ duz: 30 }, { donus: 90, yaricap: 1 }, { duz: 25 }, { donus: -90, yaricap: 1 }, { duz: 25 }, { donus: -90, yaricap: 1 }, { duz: 30 }]),
  /** düz çizgide üç 3 cm'lik boşluk (durak) */
  duraklar: pistCiz([10, 40], 0, [{ duz: 22 }, { kesik: 3 }, { duz: 22 }, { kesik: 3 }, { duz: 22 }, { kesik: 3 }, { duz: 30 }]),
  labirent: LABIRENT_PISTI
};
