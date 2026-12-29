/* Platformu tek çıktıya derler:
     dist/            portal
     dist/lab/        Robotik Laboratuvarı
     dist/blok/       Blok Atölyesi
     dist/oyun/       Eğitici oyun
     dist/junior/     Python Atölyesi Junior (submodule)
     dist/ortaokul/   Python Atölyesi (submodule, site/ klasörü)
     dist/fare/       Fareyi Öğreniyorum (submodule; derleme yok, dosyalar olduğu gibi kopyalanır)
     dist/klavye/     Klavye Kaptanı, ilkokul fare ve klavye oyunu (submodule; derleme yok)
   ve uygulamaların ayarlar.js dosyasını ayarlar/platform.json'dan yeniden yazar.
   Kullanım: node scripts/derle.mjs [--deneme] */
import { execSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";

const KOK = resolve(import.meta.dirname, "..");
const DIST = join(KOK, "dist");
const arg = new Set(process.argv.slice(2));

function ayarOku() {
  if (arg.has("--deneme")) return { deneme: true };
  const yol = join(KOK, "ayarlar", "platform.json");
  if (!existsSync(yol)) return {};
  const a = JSON.parse(readFileSync(yol, "utf8"));
  if (a.supabaseKey && !/^sb_publishable_|^eyJ/.test(a.supabaseKey)) {
    console.error("✗ supabaseKey publishable anahtar gibi görünmüyor. Secret / service_role anahtarı asla kullanılmaz.");
    process.exit(1);
  }
  return a;
}

const sh = (komut, cwd) => { console.log(`  $ ${komut}   (${cwd.replace(KOK + "/", "")})`); execSync(komut, { cwd, stdio: "inherit" }); };

const KURSLAR = [
  { ad: "junior", dizin: join(KOK, "kurslar/junior"), degisken: "JUNIOR_AYAR" },
  { ad: "ortaokul", dizin: join(KOK, "kurslar/ortaokul/site"), degisken: "ATOLYE_AYAR" }
];

function ayarDosyasi(degisken, deger, platformDugmesi = false) {
  return `/* Platform derlemesi tarafından üretildi (scripts/derle.mjs). Elle düzenleme; ayarlar/platform.json'u değiştir. */\nwindow.${degisken} = ${JSON.stringify(deger, null, 2)};\n` + (platformDugmesi ? PLATFORM_DUGMESI : "");
}

/* Kursların sağ alt köşesine "← Platform" düğmesi: kursların koduna dokunmadan, yalnızca platform altında. */
const PLATFORM_DUGMESI = `
(function () {
  function ekle() {
    if (document.getElementById("sra-platform-don")) return;
    var a = document.createElement("a");
    a.id = "sra-platform-don"; a.href = "../"; a.textContent = "\u2190 Platform"; a.setAttribute("aria-label", "Sivas Robotik Akademi platformuna dön");
    a.style.cssText = "position:fixed;left:14px;bottom:14px;z-index:2147483000;padding:9px 14px;border-radius:999px;background:#141821;color:#fff;" +
      "font:600 14px/1 system-ui,-apple-system,'Segoe UI',sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(20,24,33,.25);opacity:.92";
    a.onmouseenter = function () { a.style.opacity = "1"; }; a.onmouseleave = function () { a.style.opacity = ".92"; };
    document.body.appendChild(a);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ekle); else ekle();
})();
`;

const ayar = ayarOku();
const mod = ayar.deneme ? "deneme" : ayar.supabaseUrl && ayar.supabaseKey ? "bulut" : "yerel";
/* Kurslar: bulut modunda aynı proje + ortak oturum anahtarı (tek giriş); deneme ve yerel modda hesapsız. */
const kursAyari = mod === "bulut" ? { supabaseUrl: ayar.supabaseUrl, supabaseKey: ayar.supabaseKey, storageKey: "sra-platform-auth" } : {};

console.log(`\nPlatform derleniyor · mod: ${mod}\n`);
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

console.log("• Portal");
sh(`npx vite build --outDir ${DIST} --emptyOutDir`, join(KOK, "apps/portal"));
writeFileSync(join(DIST, "ayarlar.js"), ayarDosyasi("SRA_AYAR", ayar));

/* platformun kendi uygulamaları: portalla aynı ayar ve aynı oturum */
for (const u of ["lab", "blok", "oyun-bahcesi"]) {
  console.log(`• Uygulama: ${u}`);
  sh(`npx vite build --outDir ${join(DIST, u)} --emptyOutDir`, join(KOK, "apps", u));
  writeFileSync(join(DIST, u, "ayarlar.js"), ayarDosyasi("SRA_AYAR", ayar));
}

/* eğitici oyun: oyunun kaydı tarayıcıda; Arduino Atölyesi (atolye.html) ve C++ Atölyesi (cpp.html) sayfaları portalla aynı oturumu görür */
console.log("• Uygulama: oyun");
sh(`npx vite build --outDir ${join(DIST, "oyun")} --emptyOutDir`, join(KOK, "apps/oyun"));
writeFileSync(join(DIST, "oyun", "ayarlar.js"), ayarDosyasi("SRA_AYAR", ayar));

{
  for (const k of KURSLAR) {
    console.log(`• Kurs: ${k.ad}`);
    if (!existsSync(join(k.dizin, "package.json"))) sh("git submodule update --init --depth 1", KOK);
    if (!existsSync(join(k.dizin, "node_modules"))) sh("npm ci --no-audit --no-fund", k.dizin);
    const hedef = join(DIST, k.ad);
    sh(`npx vite build --outDir ${hedef} --emptyOutDir`, k.dizin);
    writeFileSync(join(hedef, "ayarlar.js"), ayarDosyasi(k.degisken, kursAyari, true));
  }
}
/* Fareyi Öğreniyorum (okul öncesi) ve Klavye Kaptanı (ilkokul 1-2. sınıf): saf HTML/JS, derlenmez; yalnızca platforma dönüş
   düğmesi eklenir. Oyunların kendi depoları değişmez. */
for (const ad of ["fare", "klavye"]) {
  console.log(`• Kurs: ${ad}`);
  const kaynak = join(KOK, "kurslar", ad);
  if (!existsSync(join(kaynak, "index.html"))) sh(`git submodule update --init --depth 1 kurslar/${ad}`, KOK);
  const hedef = join(DIST, ad);
  cpSync(kaynak, hedef, { recursive: true, filter: (y) => !/[\\/](\.git|\.github)([\\/]|$)|README\.md$/.test(y) });
  writeFileSync(join(hedef, "platform.js"), `/* Platform derlemesi tarafından eklendi (scripts/derle.mjs). */\n${PLATFORM_DUGMESI}`);
  const sayfa = join(hedef, "index.html");
  writeFileSync(sayfa, readFileSync(sayfa, "utf8").replace("</body>", '<script src="platform.js"></script>\n</body>'));
}
console.log(`\n✓ Hazır: dist/  (npm run sun ile aç)\n`);
