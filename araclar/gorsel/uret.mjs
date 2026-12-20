/* Gemini ile görsel üretimi. Anahtar yalnızca GEMINI_API_KEY ortam değişkeninden okunur; hiçbir yere yazılmaz, yazdırılmaz.
   Kullanım:
     node araclar/gorsel/uret.mjs --modeller                         görsel üretebilen modelleri listeler (ücretsiz)
     node araclar/gorsel/uret.mjs --kimlik atolye-robotik,giris-oyun  istemler.json'daki görselleri üretir
     node araclar/gorsel/uret.mjs --grup atolye --aday 2             bir gruptaki bütün görseller, her birinden 2 aday
   Seçenekler: --model <ad> (varsayılan istemler.json'daki), --cikti <klasör> (varsayılan araclar/gorsel/cikti)
   Çıktı: <cikti>/ham/<kimlik>-<n>.png (modelin verdiği), <cikti>/son/<kimlik>-<n>.webp (arka planı ayıklanmış, boyutlandırılmış),
          <cikti>/gunluk.json (kimlik, model, deneme, sonuç). cikti/ klasörü depoya girmez (.gitignore). */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const BURASI = dirname(new URL(import.meta.url).pathname);
const KOK = resolve(BURASI, "../..");
const API = "https://generativelanguage.googleapis.com/v1beta";

const arg = process.argv.slice(2);
const deger = (ad, v) => { const i = arg.indexOf(ad); return i >= 0 ? arg[i + 1] : v; };
const var_ = (ad) => arg.includes(ad);

const anahtar = process.env.GEMINI_API_KEY;
if (!anahtar) { console.error("✗ GEMINI_API_KEY ortam değişkeni yok. Anahtarı ortam değişkeni ya da GitHub secret olarak ver; dosyaya yazma."); process.exit(2); }
/* anahtar yanlışlıkla bir hata metnine karışırsa gizle */
const gizle = (s) => String(s).split(anahtar).join("***");

async function istek(yol, govde) {
  for (let deneme = 1; ; deneme++) {
    const r = await fetch(`${API}/${yol}`, {
      method: govde ? "POST" : "GET",
      headers: { "x-goog-api-key": anahtar, ...(govde ? { "content-type": "application/json" } : {}) },
      body: govde ? JSON.stringify(govde) : undefined
    });
    const metin = await r.text();
    if (r.ok) return JSON.parse(metin);
    let mesaj = metin;
    try { const j = JSON.parse(metin); mesaj = `${j.error?.status ?? ""} ${j.error?.message ?? metin}`; } catch { /* düz metin */ }
    if ((r.status === 429 || r.status >= 500) && deneme < 4) { const s = 15 * deneme; console.log(`  ! ${r.status}, ${s} sn sonra tekrar`); await new Promise((t) => setTimeout(t, s * 1000)); continue; }
    throw new Error(gizle(`HTTP ${r.status}: ${mesaj}`));
  }
}

if (var_("--modeller")) {
  const r = await istek("models?pageSize=1000");
  const modeller = (r.models ?? []).filter((m) => /image|imagen/i.test(m.name));
  console.log(`Görselle ilgili ${modeller.length} model:`);
  for (const m of modeller) console.log(`  ${m.name.replace("models/", "")}  ·  ${(m.supportedGenerationMethods ?? []).join(", ")}  ·  ${m.displayName ?? ""}`);
  process.exit(0);
}

const katalog = JSON.parse(readFileSync(join(BURASI, "istemler.json"), "utf8"));
const model = deger("--model", katalog.model);
const adaySayisi = Math.max(1, Math.min(4, Number(deger("--aday", "1"))));
const cikti = resolve(deger("--cikti", join(BURASI, "cikti")));
mkdirSync(join(cikti, "ham"), { recursive: true });
mkdirSync(join(cikti, "son"), { recursive: true });

const istenen = new Set((deger("--kimlik", "") || "").split(",").filter(Boolean));
const grup = deger("--grup", "");
const secilen = katalog.gorseller.filter((g) => istenen.has(g.kimlik) || (grup && (grup === "hepsi" || g.grup === grup)));
const bilinmeyen = [...istenen].filter((k) => !katalog.gorseller.some((g) => g.kimlik === k));
if (bilinmeyen.length) { console.error(`✗ istemler.json'da yok: ${bilinmeyen.join(", ")}`); process.exit(1); }
if (!secilen.length) { console.error("✗ Üretilecek görsel seçilmedi (--kimlik ya da --grup)."); process.exit(1); }

let sharp = null;
try { sharp = process.env.SHARP_DIZIN ? createRequire(join(process.env.SHARP_DIZIN, "x.js"))("sharp") : (await import("sharp")).default; } catch { console.log("  (sharp kurulu değil: yalnızca ham PNG yazılır)"); }

const gunlukYolu = join(cikti, "gunluk.json");
const gunluk = existsSync(gunlukYolu) ? JSON.parse(readFileSync(gunlukYolu, "utf8")) : [];

/** Düz renkli arka planı (köşelerden okunur) kenarlardan başlayarak saydam yapar. Taşma dolgusu kullanıldığı için
    çizimin içindeki aynı renkli alanlar korunur; kenarda yumuşak geçiş bırakılır, arka plan renginin sızması bastırılır. */
async function arkaPlaniAyikla(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2]]; };
  const koseler = [px(2, 2), px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3)];
  const ap = [0, 1, 2].map((k) => Math.round(koseler.reduce((t, c) => t + c[k], 0) / 4));
  const fark = (i) => Math.hypot(data[i * 4] - ap[0], data[i * 4 + 1] - ap[1], data[i * 4 + 2] - ap[2]);
  const ic = 60, dis = 110;
  const gorulen = new Uint8Array(w * h);
  const yigin = [];
  for (let x = 0; x < w; x++) yigin.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) yigin.push(y * w, y * w + w - 1);
  while (yigin.length) {
    const i = yigin.pop();
    if (gorulen[i]) continue;
    const f = fark(i);
    if (f >= dis) continue;
    gorulen[i] = 1;
    const a = f < ic ? 0 : Math.round(((f - ic) / (dis - ic)) * 255);
    data[i * 4 + 3] = Math.min(data[i * 4 + 3], a);
    if (a > 0) for (let k = 0; k < 3; k++) {
      /* yarı saydam kenarda arka plan rengini çıkar (renk sızmasını önler) */
      const al = a / 255; data[i * 4 + k] = Math.max(0, Math.min(255, Math.round((data[i * 4 + k] - ap[k] * (1 - al)) / al)));
    }
    if (f < ic) {
      const x = i % w, y = (i - x) / w;
      if (x > 0) yigin.push(i - 1); if (x < w - 1) yigin.push(i + 1);
      if (y > 0) yigin.push(i - w); if (y < h - 1) yigin.push(i + w);
    }
  }
  return sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
}

async function isle(g, png, dosya) {
  if (!sharp) return;
  let goruntu = g.saydam ? await arkaPlaniAyikla(png) : png;
  let s = sharp(goruntu);
  if (g.saydam) s = sharp(await s.trim({ threshold: 1 }).toBuffer());
  const [en, boy] = g.boyut ?? [1024, 1024];
  s = s.resize(en, boy, { fit: g.saydam ? "contain" : "cover", background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await s.webp({ quality: g.kalite ?? 84, alphaQuality: 90, effort: 6 }).toFile(dosya);
}

const referansCache = new Map();
function referans(yol) {
  if (!referansCache.has(yol)) {
    const tam = resolve(KOK, yol);
    const tur = tam.endsWith(".png") ? "image/png" : tam.endsWith(".webp") ? "image/webp" : "image/jpeg";
    referansCache.set(yol, { inline_data: { mime_type: tur, data: readFileSync(tam).toString("base64") } });
  }
  return referansCache.get(yol);
}

let hata = 0;
for (const g of secilen) {
  const istem = [katalog.stil, g.istem, g.saydam ? katalog.saydamArkaPlan : "", katalog.yasak].filter(Boolean).join("\n\n");
  const parcalar = [{ text: istem }, ...[...(katalog.referanslar ?? []), ...(g.referanslar ?? [])].map(referans)];
  /* çeşit isteyen görsel (ör. 3 çeşit ağaç) istemler.json'da kendi aday sayısını verir */
  const kac = Math.max(adaySayisi, Math.min(4, g.aday ?? 1));
  for (let n = 1; n <= kac; n++) {
    process.stdout.write(`• ${g.kimlik} (${n}/${kac}) … `);
    const kayit = { kimlik: g.kimlik, model, aday: n, istemOzeti: createHash("sha1").update(istem).digest("hex").slice(0, 10), zaman: new Date().toISOString() };
    try {
      const r = await istek(`models/${model}:generateContent`, {
        contents: [{ role: "user", parts: parcalar }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: g.oran ?? "1:1" } }
      });
      const resim = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData || p.inline_data);
      if (!resim) throw new Error(`görsel dönmedi (${r.candidates?.[0]?.finishReason ?? r.promptFeedback?.blockReason ?? "sebep yok"})`);
      const png = Buffer.from((resim.inlineData ?? resim.inline_data).data, "base64");
      writeFileSync(join(cikti, "ham", `${g.kimlik}-${n}.png`), png);
      await isle(g, png, join(cikti, "son", `${g.kimlik}-${n}.webp`));
      kayit.sonuc = "tamam";
      console.log("tamam");
    } catch (e) {
      kayit.sonuc = "hata"; kayit.hata = gizle(e.message).slice(0, 400); hata++;
      console.log(`HATA: ${kayit.hata}`);
      if (/API key|PERMISSION_DENIED|billing|FAILED_PRECONDITION|limit: 0/i.test(kayit.hata)) { gunluk.push(kayit); writeFileSync(gunlukYolu, JSON.stringify(gunluk, null, 1)); process.exit(3); }
    }
    gunluk.push(kayit);
    writeFileSync(gunlukYolu, JSON.stringify(gunluk, null, 1));
  }
}
console.log(hata ? `\n${hata} görsel üretilemedi.` : "\nHepsi üretildi.");
process.exit(hata ? 1 : 0);
