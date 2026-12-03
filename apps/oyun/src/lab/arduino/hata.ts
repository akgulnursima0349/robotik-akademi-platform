/* Derleme ve çalışma hataları: satır numaralı, Türkçe ve öğretici. */
export class DerlemeHatasi extends Error {
  constructor(mesaj: string, readonly satir: number) { super(mesaj); this.name = "DerlemeHatasi"; }
}
export class CalismaHatasi extends Error {
  constructor(mesaj: string, readonly satir: number) { super(mesaj); this.name = "CalismaHatasi"; }
}

/** İki ad arasındaki düzenleme uzaklığı (öneri için) */
export function uzaklik(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
  return d[a.length][b.length];
}
/** adaylardan en yakın adı önerir (yeterince yakınsa) */
export function oner(ad: string, adaylar: Iterable<string>): string | null {
  let en: string | null = null, enD = Infinity;
  for (const a of adaylar) { const x = uzaklik(ad, a); if (x < enD) { enD = x; en = a; } }
  return en !== null && enD <= Math.max(1, Math.floor(ad.length / 3)) ? en : null;
}
