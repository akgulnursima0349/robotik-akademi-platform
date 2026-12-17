// Grafik kalitelerinin ölçümü: ilk açılış süresi, indirilen boyut, çizim çağrısı ve kare süresi.
// Kullanım: önce derle (npm run build -w apps/oyun), sonra: node apps/oyun/araclar/olcum.mjs
// Not: başsız tarayıcıda çizim işlemcide (SwiftShader) yapılır; kare süreleri yalnızca kaliteler arası karşılaştırma içindir.
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { chromium } from "playwright";

const KOK = resolve(import.meta.dirname, "../../..");
const PORT = 4962, ADRES = `http://localhost:${PORT}/`;
const sunucu = spawn(process.execPath, [resolve(KOK, "scripts/sun.mjs")], { env: { ...process.env, PORT: String(PORT), DIZIN: "apps/oyun/dist" }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 600));
const tarayici = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const satirlar = [];
try {
  for (const kalite of ["dusuk", "orta", "yuksek"]) {
    const b = await tarayici.newContext({ viewport: { width: 1366, height: 768 } });
    await b.addInitScript((k) => localStorage.setItem("sra-oyun-ayarlar", JSON.stringify({ kalite: k, kaliteOto: false })), kalite);
    const p = await b.newPage();
    const t0 = Date.now();
    await p.goto(ADRES + "?sabit");
    await p.waitForSelector(".acilis .menu-dugme", { timeout: 120000 });
    const acilis = Date.now() - t0;
    const boyut = await p.evaluate(() => performance.getEntriesByType("resource").reduce((a, r) => a + (r.encodedBodySize || 0), 0) + (performance.getEntriesByType("navigation")[0]?.encodedBodySize ?? 0));
    const yaylaIndi = await p.evaluate(() => performance.getEntriesByType("resource").some((r) => r.name.includes("yayla")));
    await p.click(".menu-dugme:has-text('Yeni oyun')"); await p.click(".kahraman >> nth=0");
    await p.waitForFunction(() => window.__oyun.test.adim === "karabas" && !document.querySelector(".yukleniyor"), null, { timeout: 120000 });
    const olc = async () => {
      await p.evaluate(() => window.__kare(10));
      const ms = await p.evaluate(() => { const o = window.__oyun.test; o.esitle(); const t = performance.now(); for (let i = 0; i < 20; i++) { window.__kare(1); o.esitle(); } return (performance.now() - t) / 20; });
      return { ms, ...(await p.evaluate(() => window.__oyun.test.cizim)) };
    };
    for (let i = 0; i < 10 && (await p.$(".diyalog")); i++) await p.click(".diyalog-ileri");
    const kiyi = await olc();
    await p.evaluate(() => window.__oyun.test.atla("istasyon"));
    await p.waitForFunction(() => window.__oyun.test.bolge === "yayla" && !document.querySelector(".yukleniyor"), null, { timeout: 180000 });
    const yayla = await olc();
    satirlar.push({ kalite, acilis, boyut, yaylaIndi, kiyi, yayla });
    await b.close();
  }
} finally { await tarayici.close(); sunucu.kill(); }
const mb = (x) => (x / 1048576).toFixed(1) + " MB";
console.log("| Kalite | Menüye kadar | İndirilen (menü) | Yayla ilk açılışta | Kıyı: çizim / üçgen / kare | Yayla: çizim / üçgen / kare |");
console.log("| --- | --- | --- | --- | --- | --- |");
for (const s of satirlar) console.log(`| ${s.kalite} | ${(s.acilis / 1000).toFixed(1)} sn | ${mb(s.boyut)} | ${s.yaylaIndi ? "indiriliyor" : "indirilmiyor"} | ${s.kiyi.cizim} / ${(s.kiyi.ucgen / 1000).toFixed(0)} bin / ${s.kiyi.ms.toFixed(0)} ms | ${s.yayla.cizim} / ${(s.yayla.ucgen / 1000).toFixed(0)} bin / ${s.yayla.ms.toFixed(0)} ms |`);
