/* Bölge verisini tarayıcıda yükler: bolge.json ve PNG'ler (public/bolgeler/<ad>/). */
import { AraziVerisi, type BolgeDosyasi, type Pikseller } from "./arazi";
import type { BolgeKaynagi } from "./veriBolgesi";

async function pikseller(adres: URL): Promise<Pikseller> {
  const y = await fetch(adres);
  if (!y.ok) throw new Error(`Bölge verisi indirilemedi: ${adres.pathname} (${y.status})`);
  /* renk dönüşümü yapılmasın: yükseklik baytları olduğu gibi okunmalı */
  const bmp = await createImageBitmap(await y.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const cv = document.createElement("canvas"); cv.width = bmp.width; cv.height = bmp.height;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(bmp, 0, 0);
  return { genislik: bmp.width, yukseklik: bmp.height, veri: c.getImageData(0, 0, bmp.width, bmp.height).data };
}

export async function bolgeVerisiYukle(klasor: string): Promise<BolgeKaynagi> {
  const kok = new URL(`./bolgeler/${klasor}/`, document.baseURI);
  const y = await fetch(new URL("bolge.json", kok));
  if (!y.ok) throw new Error(`Bölge verisi indirilemedi: ${klasor} (${y.status})`);
  const dosya: BolgeDosyasi = await y.json();
  const [yuk, ort, ufk] = await Promise.all([pikseller(new URL("yukseklik.png", kok)), pikseller(new URL("ortu.png", kok)), dosya.ufuk ? pikseller(new URL("ufuk.png", kok)) : Promise.resolve(null)]);
  const arazi = AraziVerisi.coz(dosya, yuk, ort);
  return { dosya, arazi, ufuk: ufk && dosya.ufuk ? ufukCoz(dosya, ufk) : undefined };
}

/** ufuk yüksekliklerini bölgenin ölçeğine çevirir (en alçak nokta bölgeninkiyle aynı tabanda) */
export function ufukCoz(d: BolgeDosyasi, p: Pikseller): { N: number; boyut: number; h: Float32Array } {
  const u = d.ufuk!, N = u.cozunurluk, h = new Float32Array(N * N), c = d.olcek * d.dikeyAbartma;
  for (let k = 0; k < N * N; k++) {
    const m = u.hMin + ((p.veri[k * 4] * 256 + p.veri[k * 4 + 1]) / 65535) * (u.hMax - u.hMin);
    h[k] = (m - d.hMin) * c;
  }
  return { N, boyut: d.oyunBoyut * u.kat, h };
}
