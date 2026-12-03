// Oyunun uçtan uca akışı (masaüstü, tablet, telefon): menü, iki bölüm, defter, kayıt, ayarlar, geliştirici kipi.
// Kullanım: önce platformu derle (node scripts/derle.mjs), sonra: node apps/oyun/test/akis.mjs
//   OYUN_DIZIN=apps/oyun/dist: yalnız oyunun kendi derlemesini dener · EKRAN=klasör: ekran görüntüleri
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";

const KOK = resolve(import.meta.dirname, "../../..");
const DIZIN = process.env.OYUN_DIZIN ?? "dist";
const PORT = 4961, ADRES = `http://localhost:${PORT}/${DIZIN === "dist" ? "oyun/" : ""}`;
const EKRAN = process.env.EKRAN; if (EKRAN) mkdirSync(EKRAN, { recursive: true });
const sunucu = spawn(process.execPath, [resolve(KOK, "scripts/sun.mjs")], { env: { ...process.env, PORT: String(PORT), DIZIN }, stdio: "ignore" });
await new Promise((r) => setTimeout(r, 600));

const boyutlar = [["masaustu", 1440, 900, false], ["tablet", 1024, 768, true], ["telefon", 390, 844, true]];
const tarayici = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
let hataVar = false;
const dogrula = (kosul, mesaj) => { if (!kosul) { hataVar = true; console.log("  ✗", mesaj); } else console.log("  ✓", mesaj); };

try {
  for (const [ad, G, Y, dokunmatik] of boyutlar) {
    console.log(ad);
    const baglam = await tarayici.newContext({ viewport: { width: G, height: Y }, hasTouch: dokunmatik, isMobile: ad === "telefon", reducedMotion: "reduce" });
    /* yazılım çiziminde (CI) akış testi düşük grafikle çalışır; kalite ölçümü araclar/olcum.mjs ile ayrıca yapılır */
    await baglam.addInitScript(() => { if (!localStorage.getItem("sra-oyun-ayarlar")) localStorage.setItem("sra-oyun-ayarlar", JSON.stringify({ kalite: "dusuk" })); });
    const p = await baglam.newPage();
    const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
    const kare = (n = 1) => p.evaluate((n) => window.__kare(n), n);
    const t = () => p.evaluate(() => { const x = window.__oyun.test; return { adim: x.adim, bitti: x.bitti, bolge: x.bolge, mesgul: x.mesgul, envanter: x.envanter, isi: x.isi, yerler: x.yerler, oyuncu: x.oyuncu }; });
    const git = (x, z, kopekle = true) => p.evaluate(([x, z, k]) => window.__oyun.test.git(x, z, k), [x, z, kopekle]);
    /** sıradaki iş bitene ya da oyuncudan bir şey (konuşma, kart, laboratuvar) beklenene kadar */
    const sira = () => p.waitForFunction(() => document.querySelector(".diyalog, .odul, .lab") || window.__oyun.test.bosta, null, { timeout: 20000 });
    /* ekran görüntüsü yalnızca göz kontrolü için: yavaş makinede alınamazsa test düşmez */
    const ekran = async (ad2) => { if (!EKRAN) return; try { await p.screenshot({ path: `${EKRAN}/oyun-${ad}-${ad2}.png`, timeout: 90000 }); } catch (h) { console.log(`  · ekran görüntüsü alınamadı (${ad2}): ${String(h).split("\n")[0]}`); } };
    /** konuşma kutularını sonuna kadar geçer */
    /* yavaş makinede tıklama, 3D çizim sürerken beklemede kalabiliyor: konuşma klavyeyle (boşluk) geçilir */
    const konusmaGec = async () => { await kare(2); for (let i = 0; i < 20 && (await p.$(".diyalog")); i++) { await p.keyboard.press("Space"); await kare(1); } };
    /** etkileşim düğmesine bas (etkileşim bir sonraki karede işlenir) */
    const etkiles = async () => { await p.click(".etkilesim"); await kare(1); await sira(); };
    const kartKapat = async () => { await p.waitForSelector(".odul", { timeout: 10000 }); await p.click(".odul .ana-dugme"); await kare(2); };

    await p.goto(ADRES + "?sabit");
    await p.waitForSelector(".acilis .menu-dugme", { timeout: 120000 });
    dogrula((await p.textContent(".acilis")).includes("Kızılırmak Macerası"), "ana menü açılır");
    dogrula(!(await p.$(".menu-dugme--devam")), "ilk açılışta 'Devam et' yok");
    await ekran("menu");
    /* hakkında ve lisanslar */
    await p.click(".menu-dugme:has-text('Hakkında')");
    dogrula((await p.textContent(".hakkinda")).includes("Quaternius"), "Hakkında ekranında lisanslar");
    await p.click(".geri-dugme");
    /* yeni oyun */
    await p.click(".menu-dugme:has-text('Yeni oyun')");
    await p.click(".kahraman >> nth=0");
    await p.waitForFunction(() => window.__oyun.test.adim === "karabas" && !document.querySelector(".yukleniyor"), null, { timeout: 120000 });
    await kare(2);
    dogrula(await p.isVisible(".diyalog"), "oyun konuşmayla başlar");
    await ekran("diyalog");
    await konusmaGec();
    dogrula((await p.textContent(".hedef")).includes("Kangal"), "ilk görev yazısı görünür");
    if (dokunmatik) dogrula(await p.isVisible(".joystick"), "dokunmatikte joystick görünür");
    /* Karabaş: oyuncu uzaklaşınca havlayıp peşinden gelir, yanına varınca birlikte yola çıkılır */
    await git(-6, -30, false); await kare(2);
    dogrula((await p.textContent(".bildirim")).includes("Karabaş peşinden"), "uzaklaşınca Karabaş havlayıp peşinden koşar");
    for (let i = 0; i < 20 && (await t()).adim === "karabas"; i++) await kare(10);
    await sira();
    await konusmaGec();
    dogrula((await t()).adim === "sandik", "Karabaş'a varınca sandık görevi");
    dogrula((await t()).envanter.kartlar.includes("kangal"), "Kangal Sivas kartı çantaya eklendi");
    /* sandıktan önce çadıra gelinirse oyun ne yapılacağını söyler */
    await git(-5, -12); await kare(2);
    dogrula(!(await p.isVisible(".etkilesim")) && (await p.textContent(".bildirim")).includes("Önce: ağaçların arasında parlayan sandığı"), "sırası gelmemiş çadırda 'önce sandık' ipucu");
    /* fenersiz orman kapalı */
    await git(0, 1.5); await p.evaluate(() => window.__oyun.test.kamera(Math.PI));
    await p.keyboard.down("KeyW"); await kare(15); await p.keyboard.up("KeyW");
    dogrula((await t()).oyuncu.z <= 2.01, "fenersiz ormana girilemez");
    /* sandık */
    await git(9, -31); await kare(2);
    dogrula(await p.isVisible(".etkilesim"), "sandığın yanında etkileşim düğmesi");
    await etkiles(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Gözlük"), "sandıktan gözlük kartı");
    await kartKapat();
    dogrula((await t()).envanter.takili.includes("gozluk"), "gözlük takılı");
    /* çadır ve fener laboratuvarı */
    await git(-4, -12.6); await kare(2);
    dogrula((await p.textContent(".etkilesim")).includes("masa"), "çadırda 'masaya otur'");
    await etkiles(); await konusmaGec();
    await p.waitForSelector(".lab-svg");
    dogrula(!(await p.isVisible(".hud")), "laboratuvarda oyun ekranı gizli");
    await p.click(".lab-dugme--yukle"); await p.waitForFunction(() => !document.querySelector(".lab-dugme--yukle").disabled);
    dogrula((await p.textContent(".lab-konsol")).includes("boşluğu doldur"), "boş kod hatası konsolda");
    await p.evaluate(() => { const l = window.__lab; l.yerlestir("led", 6, "c"); l.yerlestir("r220", 7, "d");
      l.kablo({ tur: "pin", pin: "13" }, { tur: "delik", delik: { sutun: 6, satir: "a" } });
      l.kablo({ tur: "delik", delik: { sutun: 11, satir: "a" } }, { tur: "pin", pin: "GND" }); });
    await p.fill(".lab-kod", "void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}\n");
    await p.click(".lab-dugme--yukle");
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 10000 });
    await p.click(".lab-sonuc button"); await sira();
    dogrula((await p.textContent(".odul")).includes("Arduino Uno"), "fener kartında kazanılan parçalar listelenir");
    await ekran("odul");
    await kartKapat(); await konusmaGec();
    const e1 = await t();
    dogrula(e1.adim === "orman" && e1.envanter.takili.includes("el-feneri"), "orman görevi, el feneri takılı");
    await git(0, 1.5); await p.keyboard.down("KeyW"); await kare(15); await p.keyboard.up("KeyW");
    dogrula((await t()).oyuncu.z > 2.2, "fenerle orman açık");
    /* defter: günlük ve çanta */
    await p.keyboard.press("KeyG"); await kare(1);
    dogrula(await p.isVisible(".gunluk-gorev.simdi"), "G ile görev günlüğü açılır");
    dogrula((await p.$$(".gunluk-adimlar li.bitti")).length === 3, "günlükte üç adım tamamlandı");
    await p.keyboard.press("KeyI"); await kare(1);
    dogrula((await p.textContent(".canta")).includes("Kırmızı LED"), "I ile çantada parçalar");
    await p.click(".canta-sekme:has-text('Sivas kartları')");
    dogrula((await p.textContent(".kart-izgara")).includes("1355 km"), "Sivas kartı bilgisi görünür");
    await ekran("canta");
    await p.keyboard.press("KeyM"); await kare(1);
    dogrula(await p.isVisible(".buyuk-harita"), "M ile büyük harita");
    await p.keyboard.press("Escape"); await kare(1);
    dogrula(!(await p.isVisible(".defter")), "Esc ile defter kapanır");
    /* kulübe: 1. bölüm sonu */
    await git(1, 108.5); await kare(2);
    await etkiles();
    dogrula((await p.textContent(".odul")).includes("1. BÖLÜM TAMAM"), "kulübede 1. bölüm sonu");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).adim === "kulube", "2. bölüm: kulübe adımı");
    /* sıcaklık laboratuvarı */
    await kare(2); await etkiles();
    await p.waitForSelector(".lab-kart--seri");
    await p.evaluate(() => { const l = window.__lab;
      l.yerlestir("dht11", 3, "c");
      l.kablo({ tur: "pin", pin: "2" }, { tur: "delik", delik: { sutun: 3, satir: "a" } });
      l.kablo({ tur: "pin", pin: "5V" }, { tur: "delik", delik: { sutun: 4, satir: "a" } });
      l.kablo({ tur: "pin", pin: "GND" }, { tur: "delik", delik: { sutun: 5, satir: "a" } });
      l.yerlestir("led", 10, "c"); l.yerlestir("r220", 11, "d");
      l.kablo({ tur: "pin", pin: "13" }, { tur: "delik", delik: { sutun: 10, satir: "a" } });
      l.kablo({ tur: "delik", delik: { sutun: 15, satir: "a" } }, { tur: "pin", pin: "GND" }); });
    await p.fill(".lab-kod", (await p.inputValue(".lab-kod")).replace("dht(__", "dht(2").replace("sicaklik __ 0", "sicaklik < 0"));
    await p.click(".lab-dugme--yukle"); await p.waitForTimeout(3000);
    await p.click(".lab-dugme--pencere"); await p.waitForTimeout(2500);
    dogrula(await p.isVisible(".lab-sonuc"), "sıcaklık görevi biter");
    await p.click(".lab-sonuc button"); await sira();
    await kartKapat(); await konusmaGec();
    const e2 = await t();
    dogrula(e2.adim === "kapi" && e2.envanter.takili.includes("bere") && e2.envanter.takili.includes("atki"), "bere ve atkı takılı, kapı görevi");
    /* Divriği kapısı → yayla */
    await git(1.5, 123); await kare(2);
    dogrula((await p.textContent(".etkilesim")).includes("Divriği"), "kapının önünde geçiş düğmesi");
    await etkiles();
    await p.waitForFunction(() => window.__oyun.test.bolge === "yayla" && !document.querySelector(".yukleniyor"), null, { timeout: 180000 });
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "istasyon", "yaylada istasyon görevi");
    dogrula(await p.isVisible(".termometre"), "yaylada termometre görünür");
    /* çantadan bere ve atkıyı çıkar: hızla üşür */
    await p.keyboard.press("KeyI"); await p.click(".canta-sekme:has-text('Aksesuarlar')");
    await p.click(".esya[data-id='bere'] .tak-dugme"); await p.click(".esya[data-id='atki'] .tak-dugme");
    await p.keyboard.press("Escape");
    await git(0, 6); await kare(90);
    const isi = (await t()).isi;
    dogrula(isi < 92, `bere ve atkı olmadan üşüyor (ısı ${isi.toFixed(0)})`);
    await p.keyboard.press("KeyI"); await p.click(".canta-sekme:has-text('Aksesuarlar')");
    await p.click(".esya[data-id='bere'] .tak-dugme"); await p.click(".esya[data-id='atki'] .tak-dugme");
    await p.keyboard.press("Escape");
    /* istasyon: çizgi izleme */
    const ist = (await t()).yerler.istasyon;
    await git(ist.x, ist.z - 1.5); await kare(2);
    dogrula((await p.textContent(".etkilesim")).includes("İstasyon"), "istasyon masası düğmesi");
    await etkiles(); await konusmaGec();
    await p.waitForSelector(".cizgi-tuval");
    await p.evaluate(() => window.__cizgi.program([{ sol: "siyah", sag: "siyah", hareket: "ileri", hiz: 50 }, { sol: "beyaz", sag: "siyah", hareket: "saga", hiz: 50 }, { sol: "siyah", sag: "beyaz", hareket: "sola", hiz: 50 }, { sol: "beyaz", sag: "beyaz", hareket: "ileri", hiz: 50 }]));
    await p.evaluate(() => window.__cizgi.calistir()); await p.waitForFunction(() => !window.__cizgi.durum().oynuyor, null, { timeout: 30000 });
    dogrula(await p.isVisible(".lab-sonuc"), "doğru programla masa pisti biter");
    await p.click(".lab-sonuc button"); await sira(); await konusmaGec();
    for (let i = 0; i < 300 && !(await p.$(".odul")); i++) await kare(6);
    dogrula((await p.textContent(".odul")).includes("2. BÖLÜM TAMAM"), "büyük mBot madene varır, 2. bölüm biter");
    await ekran("son");
    await p.click(".odul .ana-dugme"); await kare(2);
    dogrula((await t()).bitti && (await t()).envanter.kartlar.length === 4, "oyun tamamlandı, dört Sivas kartı");
    /* duraklatma: kaydet ve ana menü */
    await p.keyboard.press("Escape"); await kare(1);
    dogrula(await p.isVisible(".duraklat"), "Esc ile duraklatma menüsü");
    await p.click(".duraklat button:has-text('Ayarlar')");
    await p.click(".ayar-secenek:has-text('Düşük')"); await kare(3);
    await p.click(".ayar-secenek:has-text('Büyük')");
    dogrula(await p.evaluate(() => document.documentElement.dataset.yazi === "buyuk"), "yazı boyutu büyür");
    await p.click(".duraklat .geri-dugme");
    await p.click(".duraklat button:has-text('Kaydet ve ana menüye dön')");
    await p.waitForSelector(".menu-dugme--devam");
    dogrula((await p.textContent(".menu-dugme--devam")).includes("Oyun tamamlandı"), "ana menüde 'Devam et' kaydı gösterir");
    /* sayfa yenilense de kayıt durur; kayıt yüklenir */
    await p.reload(); await p.waitForSelector(".menu-dugme--devam", { timeout: 120000 });
    await p.click(".menu-dugme:has-text('Kayıt yükle')");
    dogrula((await p.$$(".kayit-yeri:not(.bos)")).length === 1, "kayıt yerlerinde bir dolu kayıt");
    await p.click(".kayit-yeri .ana-dugme:has-text('Yükle')");
    await p.waitForFunction(() => window.__oyun.test.bitti && window.__oyun.test.bolge === "yayla" && !document.querySelector(".yukleniyor"), null, { timeout: 180000 });
    dogrula(true, "kayıt yüklenir, yaylada devam edilir");
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "yatay taşma yok");
    dogrula(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
    await baglam.close();
  }

  /* geliştirici kipi ve eski kaydın çevrilmesi (masaüstü) */
  console.log("geliştirici ve kayıt çevirme");
  const baglam = await tarayici.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await baglam.addInitScript(() => { if (!sessionStorage.getItem("hazir")) { localStorage.setItem("sra-oyun-1", JSON.stringify({ cinsiyet: "erkek", asama: "orman", gozluk: true, gozlukTakili: true, fener: true })); localStorage.setItem("sra-oyun-ayarlar", JSON.stringify({ kalite: "dusuk" })); sessionStorage.setItem("hazir", "1"); } });
  const p = await baglam.newPage();
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.goto(ADRES + "?sabit&gelistirici");
  await p.waitForSelector(".menu-dugme--devam", { timeout: 120000 });
  dogrula((await p.textContent(".menu-dugme--devam")).includes("güneye"), "deneme sürümünün kaydı 'Devam et' olarak çevrildi");
  dogrula(await p.evaluate(() => localStorage.getItem("sra-oyun-1") === null), "eski kayıt silindi");
  await p.click(".menu-dugme--devam");
  await p.waitForFunction(() => window.__oyun.test.adim === "orman" && !document.querySelector(".yukleniyor"), null, { timeout: 120000 });
  dogrula(await p.isVisible(".gelistirici"), "?gelistirici ile panel görünür");
  await p.evaluate(() => window.__kare(12));
  dogrula((await p.textContent(".gel-olcum")).includes("FPS"), "panelde kare hızı");
  await p.selectOption(".gelistirici select", "istasyon"); await p.click(".gelistirici button:has-text('Atla')");
  await p.waitForFunction(() => window.__oyun.test.adim === "istasyon" && window.__oyun.test.bolge === "yayla" && !document.querySelector(".yukleniyor"), null, { timeout: 180000 });
  const env = await p.evaluate(() => window.__oyun.test.envanter);
  dogrula(env.takili.includes("bere") && env.parcalar["dht11"] === 1, "atlayınca önceki ödüller verilir");
  dogrula(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  /* oyuncu arayüzünde geliştirici izi yok */
  const q = await (await tarayici.newContext()).newPage();
  await q.goto(ADRES + "?sabit"); await q.waitForSelector(".acilis .menu-dugme", { timeout: 120000 });
  dogrula(!(await q.$(".gelistirici")) || !(await q.isVisible(".gelistirici")), "geliştirici paneli oyuncuya görünmez");
  dogrula(!(await q.textContent("body")).includes("Nereden başlasın"), "oyuncu menüsünde başlangıç yeri seçici yok");
} finally {
  await tarayici.close();
  sunucu.kill();
}
process.exit(hataVar ? 1 : 0);
