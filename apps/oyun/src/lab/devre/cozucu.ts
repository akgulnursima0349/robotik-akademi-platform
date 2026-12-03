/* Doğru akım çözücü: düğüm gerilimleri yöntemi. Kaynaklar seri dirençleriyle (Norton eşdeğeri) girer;
   LED'ler eşik gerilimli diyottur ve açık/kapalı durumları tutarlı olana kadar yinelenir. */
import type { Eleman } from "./parcalar";

/** bir düğümü sabit gerilime bağlayan kaynak (Arduino pini, 5V): iç direnciyle */
export interface Kaynak { dugum: string; v: number; r: number; ad: string }

export interface Cozum {
  v: Map<string, number>;
  /** elemandan geçen akım (amper): LED'lerde anottan katoda, kaynaklarda kaynaktan düğüme */
  ledAkimi: Map<string, number>;
  kaynakAkimi: Map<string, number>;
  /** bir kaynağa ya da toprağa iletken yolu olmayan düğümler */
  havada: Set<string>;
}

const TOPRAK = "pin:GND";
/** her düğümden toprağa çok küçük iletkenlik: havada kalan düğümler çözümü bozmasın */
const GMIN = 1e-9;

export function coz(dugumler: string[], elemanlar: Eleman[], kaynaklar: Kaynak[]): Cozum {
  const dizin = new Map<string, number>();
  for (const d of dugumler) if (d !== TOPRAK && !dizin.has(d)) dizin.set(d, dizin.size);
  const N = dizin.size;
  const ledler = elemanlar.filter((e): e is Eleman & { t: "LED" } => e.t === "LED");
  const acik = new Map<string, boolean>(ledler.map((l) => [l.parca, false]));
  let V = new Float64Array(N);

  for (let deneme = 0; deneme < 20; deneme++) {
    const G = Array.from({ length: N }, () => new Float64Array(N));
    const I = new Float64Array(N);
    const iletken = (a: string, b: string, g: number) => {
      const i = dizin.get(a), j = dizin.get(b);
      if (i !== undefined) G[i][i] += g;
      if (j !== undefined) G[j][j] += g;
      if (i !== undefined && j !== undefined) { G[i][j] -= g; G[j][i] -= g; }
    };
    /** a'dan b'ye v gerilimli, r dirençli seri kaynak (Norton): a'ya −v/r, b'ye +v/r akım */
    const seriKaynak = (a: string, b: string, v: number, r: number) => {
      iletken(a, b, 1 / r);
      const i = dizin.get(a), j = dizin.get(b);
      if (j !== undefined) I[j] -= v / r;
      if (i !== undefined) I[i] += v / r;
    };
    for (let i = 0; i < N; i++) G[i][i] += GMIN;
    for (const e of elemanlar) if (e.t === "R") iletken(e.a, e.b, 1 / Math.max(e.r, 1e-4));
    for (const l of ledler) {
      if (acik.get(l.parca)) seriKaynak(l.anot, l.katot, l.vf, l.rs);
      else iletken(l.anot, l.katot, 1e-9);
    }
    /* kaynak: toprağa göre v gerilim, r iç direnç */
    for (const k of kaynaklar) {
      const i = dizin.get(k.dugum);
      if (i === undefined) continue;
      G[i][i] += 1 / k.r; I[i] += k.v / k.r;
    }
    V = cozDogrusal(G, I);
    /* LED durumları tutarlı mı? */
    let degisti = false;
    for (const l of ledler) {
      const va = dg(V, dizin, l.anot), vk = dg(V, dizin, l.katot);
      const simdi = acik.get(l.parca)!;
      const akim = simdi ? (va - vk - l.vf) / l.rs : 0;
      const olmali = simdi ? akim > 0 : va - vk > l.vf;
      if (olmali !== simdi) { acik.set(l.parca, olmali); degisti = true; }
    }
    if (!degisti) break;
  }
  const v = new Map<string, number>([[TOPRAK, 0]]);
  for (const [d, i] of dizin) v.set(d, V[i]);
  const ledAkimi = new Map<string, number>();
  for (const l of ledler) ledAkimi.set(l.parca, acik.get(l.parca) ? Math.max(0, (v.get(l.anot)! - v.get(l.katot)! - l.vf) / l.rs) : 0);
  const kaynakAkimi = new Map<string, number>();
  for (const k of kaynaklar) kaynakAkimi.set(k.ad, (k.v - (v.get(k.dugum) ?? 0)) / k.r);
  return { v, ledAkimi, kaynakAkimi, havada: havadaKalanlar(dugumler, elemanlar, kaynaklar) };
}
const dg = (V: Float64Array, dizin: Map<string, number>, d: string) => { const i = dizin.get(d); return i === undefined ? 0 : V[i]; };

/** Gauss yok etmesi (kısmi pivotla) */
function cozDogrusal(G: Float64Array[], I: Float64Array): Float64Array {
  const N = I.length, A = G.map((r, i) => { const x = new Float64Array(N + 1); x.set(r); x[N] = I[i]; return x; });
  for (let c = 0; c < N; c++) {
    let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    const piv = A[c][c]; if (Math.abs(piv) < 1e-18) continue;
    for (let r = c + 1; r < N; r++) { const f = A[r][c] / piv; if (f) for (let k = c; k <= N; k++) A[r][k] -= f * A[c][k]; }
  }
  const x = new Float64Array(N);
  for (let r = N - 1; r >= 0; r--) { let s = A[r][N]; for (let k = r + 1; k < N; k++) s -= A[r][k] * x[k]; x[r] = Math.abs(A[r][r]) < 1e-18 ? 0 : s / A[r][r]; }
  return x;
}

/** iletken elemanlarla (LED'ler dahil, iki yönde) bir kaynağa ya da toprağa ulaşamayan düğümler */
function havadaKalanlar(dugumler: string[], elemanlar: Eleman[], kaynaklar: Kaynak[]): Set<string> {
  const komsu = new Map<string, string[]>();
  const ekle = (a: string, b: string) => { (komsu.get(a) ?? komsu.set(a, []).get(a)!).push(b); (komsu.get(b) ?? komsu.set(b, []).get(b)!).push(a); };
  for (const e of elemanlar) if (e.t === "R" && e.r < 1e6) ekle(e.a, e.b);
  const kok = [TOPRAK, ...kaynaklar.map((k) => k.dugum)];
  const ulasilan = new Set<string>(kok), sira = [...kok];
  while (sira.length) { const d = sira.pop()!; for (const x of komsu.get(d) ?? []) if (!ulasilan.has(x)) { ulasilan.add(x); sira.push(x); } }
  return new Set(dugumler.filter((d) => !ulasilan.has(d)));
}
