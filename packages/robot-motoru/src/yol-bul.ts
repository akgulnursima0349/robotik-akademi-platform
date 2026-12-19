/* Okul öncesi "Robi ile Yol Bul" motoru. Oklar mutlak yöndür (sağ, sol, yukarı, aşağı); göreli dönüş yoktur.
   Harita satırları: ' ' yol, '#' engel, 'R' başlangıç, 'H' toplanacak nesne, 'F' varış, '~' su (taş konmadan girilmez). */

export type Yon = "R" | "L" | "U" | "D";
export type Blok = Yon | { tekrar: 2 | 3 | 4; ic: Yon[] };
export type Program = Blok[];
export type Sebep = "kenar" | "engel" | "su" | "eksik" | "varis-yok";
export type Kare = [number, number];
export interface Sonuc { basari: boolean; sebep: Sebep | null; iz: Kare[]; topladi: Kare[]; durduguAdim: number | null }

export const YONLER: readonly Yon[] = ["R", "L", "U", "D"];
const DX: Record<Yon, Kare> = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
const yonMu = (c: string): c is Yon => c === "R" || c === "L" || c === "U" || c === "D";

/** Kısa yazımı programa çevirir: "2(R)D" → [{ tekrar: 2, ic: ["R"] }, "D"]. */
export function coz(kisa: string): Program {
  const p: Program = [];
  let i = 0;
  while (i < kisa.length) {
    const c = kisa[i];
    if (yonMu(c)) { p.push(c); i++; continue; }
    const n = Number(c);
    if (n >= 2 && n <= 4 && kisa[i + 1] === "(") {
      const son = kisa.indexOf(")", i + 2);
      const ic = kisa.slice(i + 2, son);
      if (son < 0 || ic.length < 1 || ic.length > 3 || ![...ic].every(yonMu)) throw new Error(`Geçersiz tekrar: ${kisa}`);
      p.push({ tekrar: n as 2 | 3 | 4, ic: [...ic] as Yon[] });
      i = son + 1;
      continue;
    }
    throw new Error(`Geçersiz program: ${kisa}`);
  }
  return p;
}

/** Programı kısa yazıma çevirir (coz'un tersi). */
export function yaz(p: Program): string {
  return p.map((b) => (typeof b === "string" ? b : `${b.tekrar}(${b.ic.join("")})`)).join("");
}

const programa = (p: Program | string): Program => (typeof p === "string" ? coz(p) : p);

/** Tekrarları açar. */
export function ac(p: Program | string): Yon[] {
  const r: Yon[] = [];
  for (const b of programa(p)) {
    if (typeof b === "string") r.push(b);
    else for (let k = 0; k < b.tekrar; k++) r.push(...b.ic);
  }
  return r;
}

/** Programdaki bloklar düz liste olarak (tekrarın içi dahil); tepsi sayımı için. */
export function bloklar(p: Program | string): (Yon | "tekrar")[] {
  const r: (Yon | "tekrar")[] = [];
  for (const b of programa(p)) {
    if (typeof b === "string") r.push(b);
    else r.push("tekrar", ...b.ic);
  }
  return r;
}

export class YolHaritasi {
  readonly g: number;
  readonly y: number;
  readonly bas: Kare = [0, 0];
  readonly hedefler: Kare[] = [];
  readonly varis: Kare | null = null;
  readonly sular: Kare[] = [];
  constructor(readonly satirlar: readonly string[]) {
    this.y = satirlar.length;
    this.g = satirlar[0]?.length ?? 0;
    let bas: Kare | null = null, varis: Kare | null = null;
    satirlar.forEach((s, y) => {
      if (s.length !== this.g) throw new Error("Harita satırları eşit uzunlukta değil");
      [...s].forEach((c, x) => {
        if (c === "R") bas = [x, y];
        else if (c === "H") this.hedefler.push([x, y]);
        else if (c === "F") varis = [x, y];
        else if (c === "~") this.sular.push([x, y]);
        else if (c !== "#" && c !== " ") throw new Error(`Bilinmeyen harita karakteri: ${c}`);
      });
    });
    if (!bas) throw new Error("Haritada R yok");
    this.bas = bas;
    this.varis = varis;
  }
  /** Kareye girilemiyorsa sebebi, girilebiliyorsa null. */
  engel(x: number, y: number, taslar: ReadonlySet<string>): Sebep | null {
    if (x < 0 || y < 0 || x >= this.g || y >= this.y) return "kenar";
    const c = this.satirlar[y][x];
    if (c === "#") return "engel";
    if (c === "~" && !taslar.has(`${x},${y}`)) return "su";
    return null;
  }
  hedefNo(x: number, y: number): number {
    return this.hedefler.findIndex(([a, b]) => a === x && b === y);
  }
}

const harita = (h: readonly string[] | YolHaritasi) => (h instanceof YolHaritasi ? h : new YolHaritasi(h));
const tasKumesi = (t: readonly Kare[]) => new Set(t.map(([x, y]) => `${x},${y}`));

/** Programı çalıştırır. Çarpılan adımda durur; Robi o kareye girmez. */
export function calistir(h: readonly string[] | YolHaritasi, p: Program | string, taslar: readonly Kare[] = []): Sonuc {
  const m = harita(h), ts = tasKumesi(taslar);
  let [x, y] = m.bas;
  const iz: Kare[] = [[x, y]], topladi: Kare[] = [];
  const adimlar = ac(p);
  for (let i = 0; i < adimlar.length; i++) {
    const [dx, dy] = DX[adimlar[i]];
    const e = m.engel(x + dx, y + dy, ts);
    if (e) return { basari: false, sebep: e, iz, topladi, durduguAdim: i + 1 };
    x += dx; y += dy;
    iz.push([x, y]);
    if (m.hedefNo(x, y) >= 0 && !topladi.some(([a, b]) => a === x && b === y)) topladi.push([x, y]);
  }
  const hepsi = topladi.length === m.hedefler.length;
  if (!hepsi) return { basari: false, sebep: "eksik", iz, topladi, durduguAdim: null };
  if (m.varis && (m.varis[0] !== x || m.varis[1] !== y)) return { basari: false, sebep: "varis-yok", iz, topladi, durduguAdim: null };
  return { basari: true, sebep: null, iz, topladi, durduguAdim: null };
}

/** (x, y, toplanan hedef maskesi) durumundan bitişe kalan en kısa hamle sayısı. */
function kalan(m: YolHaritasi, bas: Kare, maske: number, ts: ReadonlySet<string>): number | null {
  const tum = (1 << m.hedefler.length) - 1;
  const bitti = (x: number, y: number, mm: number) => mm === tum && (!m.varis || (m.varis[0] === x && m.varis[1] === y));
  if (bitti(bas[0], bas[1], maske)) return 0;
  const gor = new Set([`${bas[0]},${bas[1]},${maske}`]);
  let sira: [number, number, number][] = [[bas[0], bas[1], maske]];
  for (let d = 1; sira.length; d++) {
    const yeni: [number, number, number][] = [];
    for (const [x, y, mm] of sira) {
      for (const yon of YONLER) {
        const nx = x + DX[yon][0], ny = y + DX[yon][1];
        if (m.engel(nx, ny, ts)) continue;
        const k = m.hedefNo(nx, ny);
        const nm = k >= 0 ? mm | (1 << k) : mm;
        if (bitti(nx, ny, nm)) return d;
        const a = `${nx},${ny},${nm}`;
        if (!gor.has(a)) { gor.add(a); yeni.push([nx, ny, nm]); }
      }
    }
    sira = yeni;
  }
  return null;
}

/** Bütün nesneleri toplayıp (varsa) varışta biten en kısa hamle sayısı; yol yoksa null. */
export function enKisa(h: readonly string[] | YolHaritasi, taslar: readonly Kare[] = []): number | null {
  const m = harita(h);
  return kalan(m, m.bas, 0, tasKumesi(taslar));
}

/** 1'den sayılan ilk yanlış adım: çarpan ya da bitişe kalan en kısa mesafeyi 1 azaltmayan adım. Hepsi doğruysa null. */
export function ilkYanlisAdim(h: readonly string[] | YolHaritasi, p: Program | string, taslar: readonly Kare[] = []): number | null {
  const m = harita(h), ts = tasKumesi(taslar);
  let [x, y] = m.bas, maske = 0;
  let d = kalan(m, [x, y], maske, ts);
  const adimlar = ac(p);
  for (let i = 0; i < adimlar.length; i++) {
    const nx = x + DX[adimlar[i]][0], ny = y + DX[adimlar[i]][1];
    if (m.engel(nx, ny, ts)) return i + 1;
    const k = m.hedefNo(nx, ny);
    const nm = k >= 0 ? maske | (1 << k) : maske;
    const nd = kalan(m, [nx, ny], nm, ts);
    if (nd === null || d === null || nd !== d - 1) return i + 1;
    x = nx; y = ny; maske = nm; d = nd;
  }
  return null;
}

function jetonlar(p: Program): string[] {
  const r: string[] = [];
  for (const b of p) {
    if (typeof b === "string") r.push(b);
    else r.push(`tekrar${b.tekrar}`, ...b.ic, ")");
  }
  return r;
}

/** İki program arasındaki en az değişiklik (ekle, sil, değiştir); nokta sayısı değişimi de 1. */
export function duzenleme(a: Program | string, b: Program | string): number {
  const A = jetonlar(programa(a)), B = jetonlar(programa(b));
  let onceki = B.map((_, j) => j + 1);
  onceki.unshift(0);
  for (let i = 1; i <= A.length; i++) {
    const satir = [i];
    for (let j = 1; j <= B.length; j++) {
      satir.push(Math.min(onceki[j] + 1, satir[j - 1] + 1, onceki[j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)));
    }
    onceki = satir;
  }
  return onceki[B.length];
}

/** Yardımın 3. basamağı: çocuğun programındaki ilk farklı yeri doğru blokla değiştirir (fazla bloğu siler, eksik bloğu ekler). */
export function birBlokDuzelt(cocuk: Program, dogru: Program): Program {
  const n = Math.min(cocuk.length, dogru.length);
  for (let i = 0; i < n; i++) {
    if (yaz([cocuk[i]]) !== yaz([dogru[i]])) {
      const r = [...cocuk];
      /* fazladan konmuş blok: onu silmek kalan kısmı hizalıyorsa sil */
      if (cocuk.length > dogru.length && yaz(cocuk.slice(i + 1)) === yaz(dogru.slice(i, cocuk.length - 1))) r.splice(i, 1);
      else if (cocuk.length < dogru.length && yaz(cocuk.slice(i)) === yaz(dogru.slice(i + 1, cocuk.length + 1))) r.splice(i, 0, kopya(dogru[i]));
      else r[i] = kopya(dogru[i]);
      return r;
    }
  }
  if (cocuk.length > dogru.length) return cocuk.slice(0, dogru.length);
  if (cocuk.length < dogru.length) return [...cocuk, kopya(dogru[cocuk.length])];
  return [...cocuk];
}

const kopya = (b: Blok): Blok => (typeof b === "string" ? b : { tekrar: b.tekrar, ic: [...b.ic] });
