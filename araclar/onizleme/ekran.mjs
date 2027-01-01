/* Önizleme: derlenmiş siteyi açar, sayfaların ekran görüntülerini ve süre ölçümlerini cikti/ klasörüne yazar. */
import { chromium } from "playwright";
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
const KOK = resolve("dist"), CIKTI = resolve("araclar/onizleme/cikti"); mkdirSync(CIKTI, { recursive: true });
const TUR = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const sv = createServer((q, r) => { let y = decodeURIComponent(new URL(q.url, "http://x").pathname); let d = normalize(join(KOK, y)); if (existsSync(d) && statSync(d).isDirectory()) d = join(d, "index.html"); if (!existsSync(d)) { r.writeHead(404).end(); return; } r.writeHead(200, { "Content-Type": TUR[extname(d)] || "application/octet-stream" }); createReadStream(d).pipe(r); }).listen(4991);
const log = []; const yaz = (...a) => { const s = a.join(" "); console.log(s); log.push(s); };
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const istek = JSON.parse(readFileSync("araclar/onizleme/istek.json", "utf8"));
for (const s of istek.sayfalar) {
  const p = await b.newPage({ viewport: { width: s.en ?? 1440, height: s.boy ?? 900 }, deviceScaleFactor: s.olcek ?? 1 });
  p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") yaz(`[${s.ad}] konsol ${m.type()}: ${m.text().slice(0, 300)}`); });
  p.on("pageerror", (e) => yaz(`[${s.ad}] sayfa hatası: ${e.message}`));
  if (s.baslangic) await p.addInitScript(s.baslangic);
  try {
    await p.goto("http://localhost:4991/" + s.adres);
    for (const [i, e] of (s.eylemler ?? []).entries()) {
      const t0 = Date.now();
      if (e.bekle) await p.waitForSelector(e.bekle, { timeout: e.zaman ?? 120000 });
      if (e.kosul) await p.waitForFunction(e.kosul, null, { timeout: e.zaman ?? 120000 });
      if (e.tikla) await p.click(e.tikla, { timeout: e.zaman ?? 30000 }).catch((h) => { if (!e.zaman) throw h; });
      if (e.secim) await p.selectOption(e.secim[0], e.secim[1]);
      if (e.tus) for (let i = 0; i < (e.kez ?? 1); i++) { await p.keyboard.press(e.tus); await p.waitForTimeout(400); }
      if (e.uyu) await p.waitForTimeout(e.uyu);
      if (e.js) yaz(`[${s.ad}] js: ${JSON.stringify(await p.evaluate(e.js))}`);
      if (e.olc) yaz(`[${s.ad}] ${e.olc}: ${Date.now() - t0} ms`);
      if (e.resim) await (e.oge ? p.locator(e.oge).first().screenshot({ path: join(CIKTI, e.resim) }) : p.screenshot({ path: join(CIKTI, e.resim), fullPage: !!e.tam }));
    }
  } catch (err) { yaz(`[${s.ad}] HATA: ${err.message.split("\n")[0]}`); await p.screenshot({ path: join(CIKTI, s.ad + "-hata.png") }).catch(() => {}); }
  await p.close();
}
await b.close(); sv.close();
writeFileSync(join(CIKTI, "kayit.txt"), log.join("\n") + "\n");
