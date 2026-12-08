/* Bölge verisini gerçek kaynaklardan hazırlar. Yalnız geliştirme sırasında çalışır; çıktı depoya girer, oyun internete bağlanmaz.
   Kullanım: node apps/oyun/araclar/arazi/hazirla.mjs kizilirmak
   Kaynaklar:
   - Yükseklik: Copernicus DEM GLO-30 (© DLR e.V., Copernicus WorldDEM-30 lisansı)
   - Arazi örtüsü: ESA WorldCover 10 m 2021 v200 (© ESA, CC BY 4.0)
   - Nehir, demiryolu, patika: OpenStreetMap (© OpenStreetMap katkıcıları, ODbL)
   Çıktı (apps/oyun/public/bolgeler/<ad>/):
   - yukseklik.png: RGB, yükseklik = (R·256 + G) / 65535 aralığı [hMin, hMax] metre; B: suya işaretli uzaklık (128 + 10·d oyun metresi)
   - ufuk.png: aynı biçimde, dört kat geniş alan (uzaktaki tepeler)
   - ortu.png: RGB, R = WorldCover sınıfı (10 ağaç, 20 çalı, 30 çayır, 40 tarla, 50 yapı, 60 çıplak, 80 su, 90 sulak alan)
   - bolge.json: ölçek, yükseklik aralığı ve oyun koordinatlarında çizgiler (x doğu, z güney, metre) */
import { fromUrl } from "geotiff";
import { PNG } from "pngjs";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BURA = dirname(fileURLToPath(import.meta.url));
const ad = process.argv[2];
const tanimlar = JSON.parse(readFileSync(resolve(BURA, "bolgeler.json"), "utf8"));
const T = tanimlar[ad];
if (!T) { console.error(`Bilinmeyen bölge: ${ad}. Seçenekler: ${Object.keys(tanimlar).join(", ")}`); process.exit(1); }
const CIKTI = resolve(BURA, "../../public/bolgeler", ad);
const ONBELLEK = resolve(BURA, "../../.arazi-onbellek");
mkdirSync(CIKTI, { recursive: true }); mkdirSync(ONBELLEK, { recursive: true });

const [lon0, lat0] = T.merkez;
const kmLat = 111.32, kmLon = 111.32 * Math.cos((lat0 * Math.PI) / 180);
const dLat = T.km / kmLat / 2, dLon = T.km / kmLon / 2;
const kutu = { bati: lon0 - dLon, dogu: lon0 + dLon, guney: lat0 - dLat, kuzey: lat0 + dLat };
/** gerçek metre başına oyun metresi */
const olcek = T.oyunBoyut / (T.km * 1000);
const yuvarla = (v) => Math.round(v * 100) / 100;
/** boylam/enlem → oyun koordinatı (merkez 0,0; +x doğu, +z güney) */
const oyunXZ = (lon, lat) => [yuvarla((lon - lon0) * kmLon * 1000 * olcek), yuvarla(-(lat - lat0) * kmLat * 1000 * olcek)];

/* ---------- yükseklik ---------- */
async function demOrnekle(alan, N) {
  /* alanın değdiği her pafta ayrı okunur; her örnek kendi paftasından alınır (alan boylam ya da enlem çizgisine taşabilir) */
  const paftalar = new Map();
  for (let la = Math.floor(alan.guney); la <= Math.floor(alan.kuzey); la++) for (let lo = Math.floor(alan.bati); lo <= Math.floor(alan.dogu); lo++) {
    const isim = `Copernicus_DSM_COG_10_N${String(la).padStart(2, "0")}_00_E${String(lo).padStart(3, "0")}_00_DEM`;
    const img = await (await fromUrl(`https://copernicus-dem-30m.s3.amazonaws.com/${isim}/${isim}.tif`)).getImage();
    const W = img.getWidth(), H = img.getHeight();
    /* pafta pikselleri: sol üst köşe (lo, la+1); piksel merkezlerine göre çift doğrusal örnekleme */
    const px = (l) => (l - lo) * W - 0.5, py = (b) => (la + 1 - b) * H - 0.5;
    const kes = (v, n) => Math.max(0, Math.min(n, v));
    const x0 = kes(Math.floor(px(Math.max(alan.bati, lo))) - 1, W - 1), x1 = kes(Math.ceil(px(Math.min(alan.dogu, lo + 1))) + 2, W);
    const y0 = kes(Math.floor(py(Math.min(alan.kuzey, la + 1))) - 1, H - 1), y1 = kes(Math.ceil(py(Math.max(alan.guney, la))) + 2, H);
    const [ham] = await img.readRasters({ window: [x0, y0, x1, y1] });
    paftalar.set(`${la},${lo}`, { isim, px, py, x0, y0, ww: x1 - x0, hh: y1 - y0, ham });
  }
  const h = new Float64Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const lon = alan.bati + (i / (N - 1)) * (alan.dogu - alan.bati), lat = alan.kuzey - (j / (N - 1)) * (alan.kuzey - alan.guney);
    const P = paftalar.get(`${Math.floor(lat)},${Math.floor(lon)}`);
    const al = (x, y) => P.ham[Math.max(0, Math.min(P.hh - 1, y)) * P.ww + Math.max(0, Math.min(P.ww - 1, x))];
    const fx = P.px(lon) - P.x0, fy = P.py(lat) - P.y0, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    h[j * N + i] = (al(ix, iy) * (1 - tx) + al(ix + 1, iy) * tx) * (1 - ty) + (al(ix, iy + 1) * (1 - tx) + al(ix + 1, iy + 1) * tx) * ty;
  }
  return { h, isim: [...paftalar.values()].map((p) => p.isim).join(" + ") };
}
/** RGB PNG: R·256 + G yükseklik; B isteğe bağlı kanal */
function yukseklikPng(h, N, hMin, hMax, mavi) {
  const png = new PNG({ width: N, height: N, colorType: 2 });
  for (let k = 0; k < N * N; k++) {
    const v = Math.round(((h[k] - hMin) / (hMax - hMin)) * 65535);
    png.data[k * 4] = v >> 8; png.data[k * 4 + 1] = v & 255; png.data[k * 4 + 2] = mavi ? mavi[k] : 0; png.data[k * 4 + 3] = 255;
  }
  return PNG.sync.write(png, { colorType: 2 });
}
async function yukseklik(suAlanlari) {
  const N = T.cozunurluk;
  const { h, isim } = await demOrnekle(kutu, N);
  let hMin = Infinity, hMax = -Infinity; for (const v of h) { if (v < hMin) hMin = v; if (v > hMax) hMax = v; }
  hMin = Math.floor(hMin); hMax = Math.ceil(hMax);
  writeFileSync(resolve(CIKTI, "yukseklik.png"), yukseklikPng(h, N, hMin, hMax, suUzakligi(suAlanlari, N)));
  return { hMin, hMax, kaynak: isim };
}
/** Su alanına işaretli uzaklık (oyun metresi; içeride eksi). Mavi kanala 128 + 10·d olarak yazılır (±12,7 m). */
function suUzakligi(alanlar, N) {
  const B = new Uint8Array(N * N).fill(255);
  if (!alanlar.length) return B;
  const S = T.oyunBoyut;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i / (N - 1) - 0.5) * S, z = (j / (N - 1) - 0.5) * S;
    let enYakin = Infinity, icinde = false;
    for (const a of alanlar) for (let k = 0, l = a.length - 1; k < a.length; l = k++) {
      const [x1, z1] = a[l], [x2, z2] = a[k];
      if ((z1 > z) !== (z2 > z) && x < ((x2 - x1) * (z - z1)) / (z2 - z1) + x1) icinde = !icinde;
      const dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1)));
      const d = (x - x1 - t * dx) ** 2 + (z - z1 - t * dz) ** 2; if (d < enYakin) enYakin = d;
    }
    const d = Math.sqrt(enYakin) * (icinde ? -1 : 1);
    B[j * N + i] = Math.max(0, Math.min(255, Math.round(128 + d * 10)));
  }
  return B;
}
/** Bölgenin çevresi: dört kat geniş alan, düşük çözünürlük (ufuktaki tepeler) */
async function ufuk() {
  const N = 257, k = 4;
  const genis = { bati: lon0 - dLon * k, dogu: lon0 + dLon * k, guney: lat0 - dLat * k, kuzey: lat0 + dLat * k };
  const { h } = await demOrnekle(genis, N);
  let hMin = Infinity, hMax = -Infinity; for (const v of h) { if (v < hMin) hMin = v; if (v > hMax) hMax = v; }
  hMin = Math.floor(hMin); hMax = Math.ceil(hMax);
  writeFileSync(resolve(CIKTI, "ufuk.png"), yukseklikPng(h, N, hMin, hMax));
  return { hMin, hMax, kat: k, cozunurluk: N };
}

/* ---------- arazi örtüsü ---------- */
async function ortu() {
  const N = T.ortuCozunurluk;
  const la = Math.floor(kutu.guney / 3) * 3, lo = Math.floor(kutu.bati / 3) * 3;
  const isim = `ESA_WorldCover_10m_2021_v200_N${String(la).padStart(2, "0")}E${String(lo).padStart(3, "0")}_Map`;
  const img = await (await fromUrl(`https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/${isim}.tif`)).getImage();
  const W = img.getWidth(), H = img.getHeight();
  const px = (l) => ((l - lo) / 3) * W, py = (b) => ((la + 3 - b) / 3) * H;
  const x0 = Math.floor(px(kutu.bati)), x1 = Math.ceil(px(kutu.dogu)), y0 = Math.floor(py(kutu.kuzey)), y1 = Math.ceil(py(kutu.guney));
  const [ham] = await img.readRasters({ window: [x0, y0, x1, y1] });
  const ww = x1 - x0, hh = y1 - y0;
  const png = new PNG({ width: N, height: N, colorType: 2 });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const lon = kutu.bati + ((i + 0.5) / N) * (kutu.dogu - kutu.bati), lat = kutu.kuzey - ((j + 0.5) / N) * (kutu.kuzey - kutu.guney);
    const x = Math.min(ww - 1, Math.max(0, Math.floor(px(lon) - x0))), y = Math.min(hh - 1, Math.max(0, Math.floor(py(lat) - y0)));
    const k = (j * N + i) * 4; png.data[k] = ham[y * ww + x]; png.data[k + 1] = 0; png.data[k + 2] = 0; png.data[k + 3] = 255;
  }
  writeFileSync(resolve(CIKTI, "ortu.png"), PNG.sync.write(png, { colorType: 2 }));
  return { kaynak: isim };
}

/* ---------- OpenStreetMap çizgileri ---------- */
async function osm() {
  const dosya = resolve(ONBELLEK, `${ad}.osm`);
  if (!existsSync(dosya)) {
    const y = await fetch(`https://api.openstreetmap.org/api/0.6/map?bbox=${kutu.bati},${kutu.guney},${kutu.dogu},${kutu.kuzey}`, { headers: { "User-Agent": "sra-oyun-arazi/1.0 (egitim oyunu)" } });
    if (!y.ok) throw new Error(`OpenStreetMap yanıt vermedi: ${y.status}`);
    writeFileSync(dosya, await y.text());
  }
  const xml = readFileSync(dosya, "utf8");
  const dugum = new Map();
  for (const m of xml.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) dugum.set(m[1], [+m[3], +m[2]]);
  const yollar = new Map();
  for (const m of xml.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) {
    const nd = [...m[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => dugum.get(x[1])).filter(Boolean);
    const etiket = Object.fromEntries([...m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    yollar.set(m[1], { nd, etiket });
  }
  const uyar = (etiket, kosullar) => kosullar.some((k) => { const [a, b] = k.split("="); return etiket[a] === b; });
  const cizgiler = {};
  for (const [tur, kosullar] of Object.entries(T.cizgiler)) {
    cizgiler[tur] = [...yollar.values()].filter((w) => uyar(w.etiket, kosullar) && w.nd.length > 1)
      .sort((a, b) => a.nd[0][0] - b.nd[0][0] || a.nd[0][1] - b.nd[0][1])
      .map((w) => ({ ad: w.etiket.name ?? null, noktalar: w.nd.map(([lo, la]) => oyunXZ(lo, la)) }));
  }
  /* su alanları: natural=water ve water=river ilişkileri; dış halkalar birleştirilir */
  const alanlar = [];
  for (const w of yollar.values()) if (w.etiket.natural === "water" && w.nd.length > 3) alanlar.push(w.nd.map(([lo, la]) => oyunXZ(lo, la)));
  for (const m of xml.matchAll(/<relation id="(\d+)"[^>]*>([\s\S]*?)<\/relation>/g)) {
    if (!/k="natural" v="water"/.test(m[2]) && !/k="water" v="river"/.test(m[2])) continue;
    /* ilişkinin bütün geometrisi ayrıca indirilir: alanın dışına taşan halka parçaları da gelsin, halkalar kapansın */
    const tam = await iliskiIndir(m[1]);
    const td = new Map(), ty = new Map();
    for (const n of tam.matchAll(/<node id="(\d+)"[^>]*?lat="([-\d.]+)" lon="([-\d.]+)"/g)) td.set(n[1], [+n[3], +n[2]]);
    for (const w of tam.matchAll(/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g)) ty.set(w[1], [...w[2].matchAll(/<nd ref="(\d+)"/g)].map((x) => td.get(x[1])).filter(Boolean));
    const govde = tam.match(new RegExp(`<relation id="${m[1]}"[^>]*>([\\s\\S]*?)<\\/relation>`))?.[1] ?? m[2];
    const dis = [...govde.matchAll(/<member type="way" ref="(\d+)" role="outer"/g)].map((x) => ty.get(x[1])).filter((x) => x && x.length);
    for (const halka of halkalariBirlestir(dis)) {
      const kapali = halka.length > 3 && halka[0][0] === halka[halka.length - 1][0] && halka[0][1] === halka[halka.length - 1][1];
      if (kapali) alanlar.push(halka.map(([lo, la]) => oyunXZ(lo, la)));
    }
  }
  return { cizgiler, suAlanlari: alanlar };
}
async function iliskiIndir(id) {
  const dosya = resolve(ONBELLEK, `iliski-${id}.osm`);
  if (!existsSync(dosya)) {
    const y = await fetch(`https://api.openstreetmap.org/api/0.6/relation/${id}/full`, { headers: { "User-Agent": "sra-oyun-arazi/1.0 (egitim oyunu)" } });
    if (!y.ok) throw new Error(`OpenStreetMap ilişkisi indirilemedi: ${id} (${y.status})`);
    writeFileSync(dosya, await y.text());
  }
  return readFileSync(dosya, "utf8");
}
/** uç uca eklenen yol parçalarından kapalı halkalar */
function halkalariBirlestir(parcalar) {
  const kalan = parcalar.map((p) => p.slice()), sonuc = [];
  const ayni = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (kalan.length) {
    let h = kalan.shift();
    for (let degisti = true; degisti && !ayni(h[0], h[h.length - 1]);) {
      degisti = false;
      for (let i = 0; i < kalan.length; i++) {
        const p = kalan[i];
        if (ayni(h[h.length - 1], p[0])) h = h.concat(p.slice(1));
        else if (ayni(h[h.length - 1], p[p.length - 1])) h = h.concat(p.slice(0, -1).reverse());
        else continue;
        kalan.splice(i, 1); degisti = true; break;
      }
    }
    sonuc.push(h);
  }
  return sonuc;
}

const c = await osm();
/* haritada alanı çizilmemiş dar çaylar: çizgisi verilen genişlikte bir su alanına dönüştürülür (oyun metresi) */
if (T.akarsuGenislik) for (const n of c.cizgiler.nehir ?? []) {
  const p = n.noktalar, w = T.akarsuGenislik / 2, sol = [], sag = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    const nx = -dz / L, nz = dx / L;
    sol.push([yuvarla(p[i][0] + nx * w), yuvarla(p[i][1] + nz * w)]); sag.push([yuvarla(p[i][0] - nx * w), yuvarla(p[i][1] - nz * w)]);
  }
  const halka = [...sol, ...sag.reverse()]; halka.push(halka[0]);
  c.suAlanlari.push(halka);
}
const y = await yukseklik(c.suAlanlari);
const u = await ufuk();
const o = await ortu();
const bilgi = {
  ad: T.ad, merkez: T.merkez, km: T.km, oyunBoyut: T.oyunBoyut, olcek, dikeyAbartma: T.dikeyAbartma,
  cozunurluk: T.cozunurluk, ortuCozunurluk: T.ortuCozunurluk, hMin: y.hMin, hMax: y.hMax, ufuk: u,
  kaynaklar: { yukseklik: y.kaynak, ortu: o.kaynak, osm: "api.openstreetmap.org" },
  ...c
};
writeFileSync(resolve(CIKTI, "bolge.json"), JSON.stringify(bilgi));
console.log(`${ad}: ${T.cozunurluk}² yükseklik (${y.hMin}–${y.hMax} m), ${Object.entries(c.cizgiler).map(([k, v]) => `${v.length} ${k}`).join(", ")}, ${c.suAlanlari.length} su alanı → ${CIKTI}`);
