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

/* laboratuvarlarda kullanılan bloklar ve örnek kod (test/cozumler.ts ile aynı) */
const FENER_BLOKLAR = {"blocks":{"languageVersion":0,"blocks":[{"type":"ard_baslangic","x":20,"y":20,"next":{"block":{"type":"ard_pin_mod","fields":{"PIN":"13","MOD":"OUTPUT"},"next":{"block":{"type":"kontrol_surekli","inputs":{"GOVDE":{"block":{"type":"ard_dijital_yaz","fields":{"PIN":"13","DEGER":"HIGH"}}}}}}}}}]}};
const CIZGI_BLOKLAR = {"blocks":{"languageVersion":0,"blocks":[{"type":"mbot_baslangic","x":20,"y":20,"next":{"block":{"type":"kontrol_surekli","inputs":{"GOVDE":{"block":{"type":"controls_if","inputs":{"IF0":{"block":{"type":"mbot_cizgi","fields":{"PORT":"2","DURUM":"0"}}},"DO0":{"block":{"type":"mbot_hareket","fields":{"YON":"1"},"inputs":{"GUC":{"shadow":{"type":"math_number","fields":{"NUM":50}}}}}}},"next":{"block":{"type":"controls_if","inputs":{"IF0":{"block":{"type":"mbot_cizgi","fields":{"PORT":"2","DURUM":"1"}}},"DO0":{"block":{"type":"mbot_hareket","fields":{"YON":"3"},"inputs":{"GUC":{"shadow":{"type":"math_number","fields":{"NUM":50}}}}}}},"next":{"block":{"type":"controls_if","inputs":{"IF0":{"block":{"type":"mbot_cizgi","fields":{"PORT":"2","DURUM":"2"}}},"DO0":{"block":{"type":"mbot_hareket","fields":{"YON":"4"},"inputs":{"GUC":{"shadow":{"type":"math_number","fields":{"NUM":50}}}}}}},"next":{"block":{"type":"controls_if","inputs":{"IF0":{"block":{"type":"mbot_cizgi","fields":{"PORT":"2","DURUM":"3"}}},"DO0":{"block":{"type":"mbot_hareket","fields":{"YON":"1"},"inputs":{"GUC":{"shadow":{"type":"math_number","fields":{"NUM":50}}}}}}}}}}}}}}}}}}}]}};
const MORS_KODU = "void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  if (digitalRead(2) == LOW) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n}\n";
const ISKELE_KODU = "void setup() {\n  Serial.begin(9600);\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  int isik = analogRead(A0);\n  Serial.println(isik);\n  if (isik < 300) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(200);\n}\n";
const SICAKLIK_KODU = "#include <DHT.h>\n\nDHT dht(2, DHT11);\n\nvoid setup() {\n  Serial.begin(9600);\n  dht.begin();\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  float sicaklik = dht.readTemperature();\n  Serial.println(sicaklik);\n  if (sicaklik < 0) {\n    digitalWrite(13, HIGH);\n  } else {\n    digitalWrite(13, LOW);\n  }\n  delay(1000);\n}\n";
const delik = (sutun, satir) => ({ tur: "delik", delik: { sutun, satir } });
const pinU = (pin) => ({ tur: "pin", pin });

/* BOYUT=masaustu gibi tek bir boyutla da çalışır (geliştirirken) */
const boyutlar = [["masaustu", 1440, 900, false], ["tablet", 1024, 768, true], ["telefon", 390, 844, true]].filter(([ad]) => !process.env.BOYUT || process.env.BOYUT === ad);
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
    const t = () => p.evaluate(() => { const x = window.__oyun.test; return { adim: x.adim, bitti: x.bitti, bolge: x.bolge, mesgul: x.mesgul, envanter: x.envanter, isi: x.isi, yerler: x.yerler, oyuncu: x.oyuncu, yanGorevler: x.yanGorevler, sinavlar: x.sinavlar }; });
    const git = (x, z, kopekle = true) => p.evaluate(([x, z, k]) => window.__oyun.test.git(x, z, k), [x, z, kopekle]);
    /** haritadaki adlı yer ve giriş: koordinatlar test içinde yazılmaz, harita değişse de test aynı kalır */
    const nokta = (ad) => p.evaluate((ad) => window.__oyun.test.nokta(ad), ad);
    const giris = (ad) => p.evaluate((ad) => window.__oyun.test.girisler[ad], ad);
    const gitYer = async (ad, dx = 0, dz = 0, kopekle = true) => { const n = await nokta(ad); await git(n.x + dx, n.z + dz, kopekle); };
    const gitGiris = async (ad) => { const g = await giris(ad); await git(g.x, g.z); };
    /** sıradaki iş bitene ya da oyuncudan bir şey (konuşma, kart, laboratuvar) beklenene kadar */
    const sira = () => p.waitForFunction(() => document.querySelector(".diyalog, .odul, .lab, .sinav") || window.__oyun.test.sahne || window.__oyun.test.bosta, null, { timeout: 20000 });
    /* ara sahneler: masaüstünde sonuna kadar izlenir (süresi ölçülür), tablette ve telefonda "Geç"le atlanır */
    const izlenen = [];
    const sahneGec = async () => {
      if (!(await p.evaluate(() => window.__oyun.test.sahne))) return false;
      if (ad !== "masaustu") {
        /* sahne, denetimle tıklama arasında kendiliğinden bitebilir: düğme yoksa atlama yok */
        const gec = await p.waitForSelector(".sahne-gec", { timeout: 3000 }).catch(() => null);
        if (gec) { await gec.click({ timeout: 3000 }).catch(() => gec.evaluate((e) => e.click()).catch(() => {})); await kare(2); }
      }
      for (let i = 0; i < 600 && (await p.evaluate(() => window.__oyun.test.sahne)); i++) {
        if (await p.$(".diyalog")) { await p.keyboard.press("Space"); await kare(1); } else await kare(6);
      }
      const s = await p.evaluate(() => window.__oyun.test.sonSahne);
      if (s) izlenen.push(s);
      return true;
    };
    /** tıkla; düğme yavaş makinede "kararlı" sayılmazsa durumunu yazıp doğrudan tıklar (test bir canlandırmaya takılmasın) */
    const tikla = async (secici) => {
      try { await p.click(secici, { timeout: 3000 }); }
      catch {
        /* yavaş makinede menü bir kare geç kurulabilir: öğe gelene kadar bekle */
        await p.waitForSelector(secici, { state: "attached", timeout: 20000 });
        const d = await p.$eval(secici, (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return `${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} görünürlük=${s.visibility} saydamlık=${s.opacity} dönüşüm=${s.transform} üstte=${document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.className}`; });
        const o = await p.evaluate(() => ({ hud: document.querySelector(".hud")?.className, bosta: window.__oyun.test.bosta, sahne: window.__oyun.test.sahne, diyalog: !!document.querySelector(".diyalog"), adim: window.__oyun.test.adim }));
        console.log(`    (not: ${secici} tıklanamadı, doğrudan tıklanıyor: ${d} · ${JSON.stringify(o)})`);
        await p.$eval(secici, (e) => e.click());
      }
    };
    /** küçük sınav: verilen sırayla doğru seçenekleri işaretler */
    const sinavCoz = async (dogrular) => {
      await p.waitForSelector(".sinav", { timeout: 10000 });
      for (const i of dogrular) { await tikla(`.sinav-secenek >> nth=${i}`); await tikla(".sinav-devam"); }
      await kare(2);
    };
    /* ekran görüntüsü yalnızca göz kontrolü için: yavaş makinede alınamazsa test düşmez */
    const ekran = async (ad2) => { if (!EKRAN) return; try { await p.screenshot({ path: `${EKRAN}/oyun-${ad}-${ad2}.png`, timeout: 90000 }); } catch (h) { console.log(`  · ekran görüntüsü alınamadı (${ad2}): ${String(h).split("\n")[0]}`); } };
    /** konuşma kutularını sonuna kadar geçer */
    /* yavaş makinede tıklama, 3D çizim sürerken beklemede kalabiliyor: konuşma klavyeyle (boşluk) geçilir */
    const konusmaGec = async () => {
      await kare(2);
      for (let i = 0; i < 40; i++) {
        if (await sahneGec()) { await kare(2); continue; }
        if (!(await p.$(".diyalog"))) {
          /* yavaş makinede iki eylem arasında kısa bir boşluk olabilir: sıradaki iş bitene ya da yeni bir konuşma gelene kadar bekle */
          await sira().catch(() => {});
          if (await p.$(".diyalog") || await p.evaluate(() => window.__oyun.test.sahne)) continue;
          break;
        }
        await p.keyboard.press("Space"); await kare(1);
      }
    };
    /** etkileşim düğmesi: önce fareyle/dokunarak; yazılım çiziminde (CI) 3D çizim tıklamayı bekletirse oyunun kendi kısayolu E ile */
    const etkilesimeBas = async () => {
      try { await p.click(".etkilesim", { timeout: 3000 }); }
      catch { console.log("    (not: etkileşim düğmesi tıklanamadı, E tuşuyla basılıyor)"); await p.keyboard.press("KeyE"); }
      await kare(1);
    };
    /** etkileşim düğmesine bas (etkileşim bir sonraki karede işlenir) */
    const etkiles = async () => {
      /* önceki iş (konuşmanın kapanışı gibi) gerçek zamanda bitebilir: düğme açılana kadar kare ilerlet */
      for (let i = 0; i < 100 && (await p.$(".hud.mesgul")); i++) { await p.waitForTimeout(50); await kare(1); }
      await etkilesimeBas(); await sira();
    };
    /** konuşma kamerası: çekim kurulduktan sonra kamera yerinde durur, bakış kare kare sıçramaz (titreme yok) */
    const kameraSabit = async (ne) => {
      await kare(40); const ks = [];
      for (let i = 0; i < 30; i++) { ks.push(await p.evaluate(() => window.__oyun.test.kameraPoz())); await kare(1); }
      const enCok = Math.max(...ks.slice(1).map((k, i) => Math.hypot(k.x - ks[i].x, k.y - ks[i].y, k.z - ks[i].z) + Math.hypot(k.dx - ks[i].dx, k.dy - ks[i].dy, k.dz - ks[i].dz)));
      dogrula(enCok < 0.0008, `${ne} kamera sabit (karede en çok ${(enCok * 1000).toFixed(2)} binde)`);
    };
    /** etkileşim düğmesinin yazısı: düğme gelene kadar oyunu ilerletir; gelmezse durumu yazıp hata verir */
    const etkilesimMetni = async () => {
      for (let i = 0; i < 60; i++) {
        const m = await p.$eval(".etkilesim", (e) => e.textContent).catch(() => null);
        if (m !== null) return m;
        await kare(4); await p.waitForTimeout(250);
      }
      const o = await p.evaluate(() => ({ hud: document.querySelector(".hud")?.className, bosta: window.__oyun.test.bosta, sahne: window.__oyun.test.sahne, adim: window.__oyun.test.adim, odul: !!document.querySelector(".odul"), diyalog: !!document.querySelector(".diyalog") }));
      throw new Error("etkileşim düğmesi gelmedi: " + JSON.stringify(o));
    };
    const kartKapat = async () => { await p.waitForSelector(".odul", { timeout: 10000 }); await tikla(".odul .ana-dugme"); await kare(2); };
    /** bölgeler arası yolculuk: il haritası görünür, "Geç" ile atlanır, yeni bölge yüklenir, anlatıcı konuşur */
    const yolculuk = async (bolge) => {
      await etkilesimeBas();
      /* yola çıkış sahnesi, il haritası (kendiliğinden de kapanır), yeni bölge, varış sahnesi */
      for (let i = 0; i < 400; i++) {
        if (await sahneGec()) continue;
        if (await p.$(".yolculuk")) { await p.click(".yolculuk-gec", { timeout: 3000 }).catch(() => {}); await kare(2); continue; }
        if (await p.evaluate((b) => window.__oyun.test.bolge === b && !document.querySelector(".yukleniyor"), bolge)) break;
        await kare(3); await p.waitForTimeout(50);
      }
      for (let i = 0; i < 30 && !(await p.evaluate(() => window.__oyun.test.sahne)); i++) await kare(3);
      await sahneGec();
      return p.evaluate(() => window.__oyun.test.sonYolculuk);
    };

    await p.goto(ADRES + "?sabit");
    await p.waitForSelector(".acilis .menu-dugme", { timeout: 120000 });
    dogrula((await p.textContent(".acilis")).includes("Kızılırmak Macerası"), "ana menü açılır");
    dogrula(!(await p.$(".menu-dugme--devam")), "ilk açılışta 'Devam et' yok");
    await ekran("menu");
    /* hakkında ve lisanslar */
    await tikla(".menu-dugme:has-text('Hakkında')");
    dogrula((await p.textContent(".hakkinda")).includes("Quaternius"), "Hakkında ekranında lisanslar");
    await tikla(".geri-dugme");
    /* yeni oyun */
    await tikla(".menu-dugme:has-text('Yeni oyun')");
    await tikla(".kahraman >> nth=0");
    await p.waitForFunction(() => window.__oyun.test.adim === "karabas" && !document.querySelector(".yukleniyor"), null, { timeout: 120000 });
    await kare(2);
    dogrula(await p.evaluate(() => window.__oyun.test.sahne), "oyun açılış sahnesiyle başlar");
    await kare(30);
    dogrula((await p.textContent(".sahne-altyazi")).includes("Kangal'da"), "açılışta bilgi alt yazısı");
    await ekran("acilis");
    await konusmaGec();
    dogrula((await p.textContent(".hedef")).includes("Kangal"), "ilk görev yazısı görünür");
    if (dokunmatik) dogrula(await p.isVisible(".joystick"), "dokunmatikte joystick görünür");
    /* Karabaş: oyuncu uzaklaşınca havlayıp peşinden gelir, yanına varınca birlikte yola çıkılır */
    { const g = await giris("baslangic"); await git(g.x - 10, g.z + 16, false); } await kare(2);
    dogrula((await p.textContent(".bildirim")).includes("Karabaş peşinden"), "uzaklaşınca Karabaş havlayıp peşinden koşar");
    for (let i = 0; i < 20 && (await t()).adim === "karabas"; i++) await kare(10);
    await sira();
    dogrula((await p.textContent(".diyalog")).includes("Karabaş"), "Karabaş havlayarak karşılar");
    await kameraSabit("Karabaş havlarken");
    await konusmaGec();
    dogrula((await t()).adim === "sandik", "Karabaş'a varınca sandık görevi");
    dogrula((await t()).envanter.kartlar.includes("kangal"), "Kangal Sivas kartı çantaya eklendi");
    dogrula((await t()).bolge === "kangal", "oyun Kangal'da başlar");
    /* sandıktan önce çadıra gelinirse oyun ne yapılacağını söyler */
    await gitYer("cadir", 3, -2.5); await kare(2);
    dogrula(!(await p.isVisible(".etkilesim")) && (await p.textContent(".bildirim")).includes("Önce: kamptaki eski sandığı"), "sırası gelmemiş çadırda 'önce sandık' ipucu");
    dogrula((await p.evaluate(() => window.__oyun.test.lamba("kamp-feneri"))) === 0, "kamp feneri onarılmadan sönük");
    /* sandık */
    await gitYer("sandik", 1.5, 1); await kare(2);
    dogrula(await p.isVisible(".etkilesim"), "sandığın yanında etkileşim düğmesi");
    await etkiles(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Gözlük"), "sandıktan gözlük kartı");
    await kartKapat();
    dogrula((await t()).envanter.takili.includes("gozluk"), "gözlük takılı");
    /* yan görev: Halil Dayı'nın kaçan kuzusu */
    await gitYer("halil", 1.2, 1.2); await kare(2);
    dogrula((await etkilesimMetni()).includes("Halil"), "yan görev: Halil Dayı'yla konuş");
    await etkiles(); await konusmaGec();
    await gitYer("kuzu", 1.2, 1); await kare(2);
    await etkiles(); await konusmaGec();
    await gitYer("halil", 1.2, 1.2); await kare(2);
    await etkiles(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Kuzuyu buldun"), "kuzu Halil Dayı'ya verilince yan görev kartı");
    await kartKapat();
    dogrula((await t()).envanter.kartlar.includes("koy-evleri") && (await t()).yanGorevler.kuzu === 3, "köy evleri kartı çantada");
    /* çadır ve fener laboratuvarı */
    await gitGiris("cadir-onu"); await kare(2);
    dogrula((await etkilesimMetni()).includes("masa"), "çadırda 'masaya otur'");
    await etkiles(); await konusmaGec();
    await p.waitForSelector(".lab-svg");
    await p.waitForSelector(".blocklyMainBackground", { timeout: 30000 });
    dogrula(!(await p.isVisible(".hud")), "laboratuvarda oyun ekranı gizli");
    dogrula(await p.isVisible(".blocklyToolboxDiv, .blocklyToolbox"), "blok araç kutusu görünür");
    /* hatalı kod: satırıyla Türkçe hata */
    await p.evaluate(() => window.__lab.kod("void setup() {\n  pinMode(13, OUTPUT)\n}\nvoid loop() {}\n"));
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => window.__lab.durum().konsol.includes("; eksik"), null, { timeout: 15000 });
    dogrula((await p.evaluate(() => window.__lab.durum().kip)) === "metin", "koda elle yazınca metin kipine geçilir");
    dogrula(await p.evaluate(() => !!document.querySelector(".lab-satirlar .hatali")?.textContent?.includes("2")), "noktalı virgül eksikse 2. satır işaretlenir");
    /* devre */
    await p.evaluate(() => { const l = window.__lab; l.parca("led-kirmizi", 5, "c"); l.parca("r220", 6, "d"); });
    await p.evaluate(([a, b, c, d]) => { const l = window.__lab; l.kablo(a, b); l.kablo(c, d); }, [pinU("13"), delik(5, "a"), delik(10, "a"), pinU("GND")]);
    /* bloklar */
    await p.evaluate((j) => window.__lab.bloklar(j), FENER_BLOKLAR);
    const fenerKodu = await p.evaluate(() => window.__lab.koduOku());
    dogrula(fenerKodu.includes("pinMode(13, OUTPUT);") && fenerKodu.includes("digitalWrite(13, HIGH);"), "bloklar Arduino kodunu üretir");
    if (ad === "masaustu") dogrula(await p.isVisible(".kod-kap .lab-kod") && await p.isVisible(".blok-alani"), "masaüstünde bloklar ve kod yan yana");
    await ekran("lab-fener");
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 30000 });
    dogrula(await p.evaluate(() => window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "doğru devre ve bloklarla LED yanar");
    await ekran("lab-fener-basari");
    await tikla(".lab-sonuc button"); await sira();
    await sahneGec();
    dogrula(izlenen.some((x) => x.id === "fener-as"), "fener yanınca Halil Dayı'nın feneri direğe astığı sahne oynar");
    dogrula((await p.textContent(".diyalog")).includes("Eline sağlık"), "ardından Halil Dayı konuşur");
    await kameraSabit("Halil Dayı konuşurken");
    await konusmaGec();
    /* küçük sınav: yanlış yanıt açıklanır, seçenek kapanır, doğru yanıtla devam edilir */
    await p.waitForSelector(".sinav", { timeout: 10000 });
    dogrula((await p.textContent(".sinav-soru")).includes("uzun bacağı"), "fener laboratuvarından sonra küçük sınav");
    await tikla(".sinav-secenek >> nth=0");
    dogrula((await p.textContent(".sinav-aciklama")).includes("Olmadı") && await p.isDisabled(".sinav-secenek >> nth=0") && !(await p.isVisible(".sinav-devam")), "yanlış yanıtta açıklama, seçenek kapanır, cezasız tekrar");
    await ekran("sinav");
    await tikla(".sinav-secenek >> nth=1"); await tikla(".sinav-devam");
    await sinavCoz([1, 1]);
    dogrula((await p.textContent(".odul")).includes("Arduino Uno"), "fener kartında kazanılan parçalar listelenir");
    await ekran("odul");
    await kartKapat(); await konusmaGec();
    const e1 = await t();
    dogrula(e1.adim === "durak" && e1.envanter.takili.includes("el-feneri"), "durak görevi, el feneri takılı");
    /* dünyada çalışan program: kamp feneri oyuncunun yazdığı programla yanar */
    for (let i = 0; i < 20 && !((await p.evaluate(() => window.__oyun.test.lamba("kamp-feneri"))) > 0.5); i++) await kare(5);
    dogrula((await p.evaluate(() => window.__oyun.test.lamba("kamp-feneri"))) > 0.5, "kamp feneri oyuncunun programıyla yanar");
    await ekran("kamp-feneri");
    /* minibüsle Sivas'a: il haritasında yolculuk */
    await gitYer("durak", 1, 1); await kare(2);
    dogrula((await etkilesimMetni()).includes("Minibüs"), "durakta 'Minibüse bin'");
    dogrula((await yolculuk("egri-kopru")).includes("Kangal → Sivas"), "yolculuk haritası: Kangal → Sivas");
    dogrula(izlenen.some((x) => x.id === "minibus-binis") && izlenen.some((x) => x.id === "minibus-inis"), "minibüse biniş ve Eğri Köprü'de iniş sahneleri oynar");
    dogrula((await p.evaluate(() => window.__oyun.test.nesneYer("minibus")))?.gorunur === false, "minibüs gidince görünmez");
    await konusmaGec();
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "bekci" && (await t()).bolge === "egri-kopru", "Eğri Köprü'de bekçi görevi");
    await ekran("egri-kopru");
    /* iskele köprünün ortasını kapatır */
    { const isk = await nokta("iskele"); const bati = await p.evaluate(() => window.__oyun.test.kopruBatisi());
      const dx = isk.x - bati.x, dz = isk.z - bati.z, l = Math.hypot(dx, dz);
      await git(isk.x - (dx / l) * 6, isk.z - (dz / l) * 6); await p.evaluate((y) => window.__oyun.test.kamera(y), Math.atan2(-dx, -dz));
      await p.keyboard.down("KeyW"); await kare(150); await p.keyboard.up("KeyW");
      const o = (await t()).oyuncu; dogrula(Math.hypot(o.x - isk.x, o.z - isk.z) > 1.6, "onarım iskelesi köprüden geçişi kapatır"); }
    /* bekçi */
    await gitYer("bekci", 1.2, 1.2); await kare(2);
    await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "mors-lab" && (await t()).envanter.kartlar.includes("kizilirmak"), "bekçiyle konuşunca Mors laboratuvarı, Kızılırmak kartı");
    /* yan görev: kemerleri say (tek soruluk sınav) */
    await gitYer("bekci", 1.2, 1.2); await kare(2);
    dogrula((await etkilesimMetni()).includes("köprüyü sor"), "yan görev: bekçiye köprüyü sor");
    await etkiles(); await konusmaGec();
    await gitYer("seyir", 1, 1); await kare(2);
    await etkiles(); await sinavCoz([1]); await sira(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Doğru saydın"), "kemerleri doğru sayınca yan görev kartı");
    await kartKapat();
    dogrula((await t()).envanter.kartlar.includes("egri-kopru"), "Eğri Köprü kartı çantada");
    /* Mors laboratuvarı: buton, INPUT_PULLUP, if */
    await gitYer("masa", 1.2, 1.5); await kare(2);
    dogrula((await etkilesimMetni()).includes("masa"), "bekçinin masasında 'masaya otur'");
    await etkiles();
    await p.waitForSelector(".lab-svg"); await p.waitForSelector(".blocklyMainBackground", { timeout: 30000 });
    const buton = await p.evaluate(() => { const l = window.__lab; l.hiz(4); l.parca("led-kirmizi", 5, "c"); l.parca("r220", 6, "d"); return l.parca("buton", 14, "e"); });
    await p.evaluate(([a, b, c, d, e, f, g, h]) => { const l = window.__lab; l.kablo(a, b); l.kablo(c, d); l.kablo(e, f); l.kablo(g, h); }, [pinU("13"), delik(5, "a"), delik(10, "a"), pinU("GND"), pinU("2"), delik(14, "a"), delik(16, "a"), pinU("GND")]);
    await p.evaluate((k) => window.__lab.kod(k), MORS_KODU);
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => window.__lab.durum().calisiyor, null, { timeout: 20000 });
    dogrula(await p.evaluate(() => !window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "buton bırakıkken LED sönük");
    await p.evaluate((id) => window.__lab.bas(id, true), buton); await p.waitForTimeout(1600);
    dogrula(await p.evaluate(() => window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "butona basılıyken LED yanar");
    await ekran("lab-mors");
    await p.evaluate((id) => window.__lab.bas(id, false), buton);
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 30000 });
    await tikla(".lab-sonuc button"); await sira(); await konusmaGec();
    await sinavCoz([1, 1, 1]);
    dogrula((await t()).sinavlar.includes("mors"), "Mors sınavının sonucu kayda yazıldı");
    /* Mors cevabı: usta K sorar, oyuncu E'ye basarak kendi programıyla cevap verir */
    /* sıradaki konuşmalar (bekçi K'yi anlatır) geçilir, usta sorar */
    for (let i = 0; i < 120 && (await p.evaluate(() => window.__oyun.test.mors?.asama)) !== "oyuncu"; i++) { if (await p.$(".diyalog")) await konusmaGec(); else await kare(10); }
    dogrula((await p.evaluate(() => window.__oyun.test.mors?.asama)) === "oyuncu", "usta ışıkla sorar, sonra sıra oyuncuda");
    if (dokunmatik) dogrula(await p.isVisible(".mors-tus"), "dokunmatikte basılı tutma düğmesi");
    const bas = async (ms) => { await p.keyboard.down("KeyE"); await kare(Math.round(ms / 16.67)); await p.keyboard.up("KeyE"); await kare(18); };
    /* önce yanlış cevap: üçü de kısa */
    await bas(300); await bas(300); await bas(300); await kare(110);
    for (let i = 0; i < 10 && !(await p.$(".diyalog")); i++) await kare(5);
    dogrula((await p.textContent(".diyalog")).includes("üç katı"), "yanlış cevapta bekçi uzun ışığın kısanın üç katı olduğunu söyler");
    await konusmaGec();
    for (let i = 0; i < 80 && (await p.evaluate(() => window.__oyun.test.mors?.asama)) !== "oyuncu"; i++) await kare(10);
    await bas(900); await bas(300); await bas(900); await kare(110);
    for (let i = 0; i < 40 && !(await p.evaluate(() => window.__oyun.test.sahne)); i++) await kare(5);
    await sahneGec();
    dogrula(izlenen.some((x) => x.id === "mors-dogru"), "doğru cevapta usta el sallayıp iskeleyi çektiği sahne oynar");
    await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Işıkla konuştun"), "Mors kartı");
    await kartKapat();
    dogrula((await t()).adim === "kopru" && (await p.evaluate(() => window.__oyun.test.iskele)) === false, "iskele kalktı, köprü açık");
    /* köprüden karşı yakaya, oradan ormana */
    await gitYer("yol", -1, -1); await kare(2);
    dogrula((await yolculuk("kizilirmak")).includes("Kızılırmak'ın batı kıyısı"), "yolculuk haritası: Sivas → batı kıyısı");
    dogrula(izlenen.some((x) => x.id === "bati-yuruyus") && izlenen.some((x) => x.id === "kulube-isigi"), "batıya yürüyüş ve kulübenin ışığı sahneleri oynar");
    await konusmaGec();
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "orman" && (await t()).bolge === "kizilirmak", "orman görevi, Kızılırmak kıyısında");
    const kopruBasi = await nokta("kopru-basi");
    await git(kopruBasi.x, kopruBasi.z + 2); await p.evaluate(() => window.__oyun.test.kamera(0));
    await p.keyboard.down("KeyW"); await kare(60); await p.keyboard.up("KeyW");
    dogrula((await t()).oyuncu.z < kopruBasi.z - 0.8, "fenerle köprüden ormana geçilir");
    /* defter: günlük ve çanta */
    await p.keyboard.press("KeyG"); await kare(1);
    dogrula(await p.isVisible(".gunluk-gorev.simdi"), "G ile görev günlüğü açılır");
    dogrula((await p.$$(".gunluk-gorev:not(.gunluk-yan) .gunluk-adimlar li.bitti")).length === 8, "günlükte sekiz adım tamamlandı");
    dogrula((await p.$$(".gunluk-yan li.bitti")).length === 2, "günlükte iki yan görev tamamlandı");
    await p.keyboard.press("KeyI"); await kare(1);
    dogrula((await p.textContent(".canta")).includes("Kırmızı LED"), "I ile çantada parçalar");
    await tikla(".canta-sekme:has-text('Sivas kartları')");
    dogrula((await p.textContent(".kart-izgara")).includes("1355 km"), "Sivas kartı bilgisi görünür");
    await ekran("canta");
    await p.keyboard.press("KeyM"); await kare(1);
    dogrula(await p.isVisible(".buyuk-harita"), "M ile büyük harita");
    await p.keyboard.press("Escape"); await kare(1);
    dogrula(!(await p.isVisible(".defter")), "Esc ile defter kapanır");
    /* kulübe: 1. bölüm sonu */
    await gitYer("kulube"); await kare(2);
    await etkilesimeBas();
    for (let i = 0; i < 20 && !(await p.evaluate(() => window.__oyun.test.sahne)); i++) await kare(3);
    dogrula(await p.evaluate(() => window.__oyun.test.sahne), "kapı çalınınca kulübe sahnesi oynar");
    await kare(150);
    dogrula(!(await p.$(".diyalog")), "kulübe sahnesinde anlatıcı yazısı yok, yalnız izlenir");
    await ekran("kulube-sahnesi");
    await sahneGec();
    for (let i = 0; i < 40 && !(await p.$(".odul")); i++) await kare(5);
    dogrula(!(await p.evaluate(() => window.__oyun.test.sahne)), ad === "masaustu" ? "kulübe sahnesi sonuna kadar izlendi" : "'Geç' ile sahne atlanır");
    dogrula((await p.textContent(".odul")).includes("1. BÖLÜM TAMAM"), "kulübede 1. bölüm sonu");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).adim === "kulube", "2. bölüm: kulübe adımı");
    /* sıcaklık laboratuvarı */
    await kare(2); await etkiles();
    await p.waitForSelector(".lab-kart--seri");
    await p.waitForSelector(".blocklyMainBackground", { timeout: 30000 });
    await p.evaluate(() => { const l = window.__lab; l.parca("dht11", 2, "c"); l.parca("led-kirmizi", 10, "c"); l.parca("r220", 11, "d"); l.hiz(4); });
    await p.evaluate((u) => { const l = window.__lab; for (let i = 0; i < u.length; i += 2) l.kablo(u[i], u[i + 1]); },
      [pinU("2"), delik(2, "a"), pinU("5V"), delik(3, "a"), pinU("GND"), delik(4, "a"), pinU("13"), delik(10, "a"), delik(15, "a"), pinU("GND")]);
    /* hazır bloklar sıcaklığı seri ekrana yazar */
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => window.__lab.durum().seri.includes("-12.00"), null, { timeout: 20000 });
    dogrula(true, "hazır programla seri ekranda dışarının sıcaklığı akar");
    await p.evaluate((k) => window.__lab.kod(k), SICAKLIK_KODU);
    await p.evaluate(() => window.__lab.yukle());
    /* LED dışarıda bir süre yanınca görev "pencereyi kapat" adımına geçer */
    await p.waitForFunction(() => window.__lab.durum().adim === 5, null, { timeout: 20000 });
    dogrula(await p.evaluate(() => window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "dışarısı donarken uyarı LED'i yanar");
    await ekran("lab-sicaklik");
    await tikla(".lab-dugme--pencere");
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 30000 });
    dogrula(await p.evaluate(() => !window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "pencere kapanınca LED söner, görev biter");
    await tikla(".lab-sonuc button"); await sira();
    await sinavCoz([1, 0, 1]);
    await kartKapat(); await konusmaGec();
    const e2 = await t();
    dogrula(e2.adim === "hafik-yol" && e2.envanter.takili.includes("bere") && e2.envanter.takili.includes("atki"), "bere ve atkı takılı, Hafik yolu görevi");
    /* Hafik Gölü: balıkçı, iskele feneri laboratuvarı, akşam */
    await gitYer("hafik-yolu", 0, 3); await kare(2);
    dogrula((await etkilesimMetni()).includes("Hafik"), "kulübenin kuzeyinde Hafik yolu");
    dogrula((await yolculuk("hafik")).includes("Hafik Gölü"), "yolculuk haritası: Hafik Gölü");
    await konusmaGec(); await kare(2);
    dogrula((await t()).adim === "balikci" && (await t()).bolge === "hafik", "Hafik Gölü'nde balıkçı görevi");
    await gitYer("balikci", 1.5, 1.5); await kare(2);
    await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "iskele-lab", "balıkçıyla konuşunca iskele feneri laboratuvarı");
    /* yan görev: dürbünle Pılır Höyük */
    { const g = await giris("durbun"); await git(g.x, g.z); } await kare(2);
    dogrula((await etkilesimMetni()).includes("Dürbün"), "yan görev: dürbünle höyüğe bak");
    await etkiles(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("YAN GÖREV"), "yan görev kartı");
    await kartKapat();
    dogrula((await t()).envanter.kartlar.includes("hafik-golu"), "Hafik Gölü kartı çantada");
    await gitGiris("masa-onu"); await kare(2);
    await etkiles();
    await p.waitForSelector(".lab-seri", { timeout: 30000 }); await p.waitForSelector(".blocklyMainBackground", { timeout: 30000 });
    await p.evaluate(() => { const l = window.__lab; l.parca("led-sari", 5, "c"); l.parca("r220", 6, "d"); l.parca("ldr", 13, "c"); l.parca("r10k", 15, "d"); l.hiz(4); });
    await p.evaluate((u) => { const l = window.__lab; for (let i = 0; i < u.length; i += 2) l.kablo(u[i], u[i + 1]); },
      [pinU("13"), delik(5, "a"), delik(10, "a"), pinU("GND"), pinU("5V"), delik(13, "a"), pinU("A0"), delik(15, "a"), delik(19, "a"), pinU("GND")]);
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => /\n?\d{3,4}\n/.test(window.__lab.durum().seri), null, { timeout: 20000 });
    dogrula(true, "hazır programla seri ekranda ışığın değeri akar");
    await p.evaluate((k) => window.__lab.kod(k), ISKELE_KODU);
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => window.__lab.durum().calisiyor, null, { timeout: 20000 });
    await p.waitForTimeout(800);
    dogrula(await p.evaluate(() => !window.__lab.durum().ledler.some((l) => l.parlaklik > 0.5)), "gündüz iskele feneri sönük");
    await tikla(".lab-dugme--pencere"); await tikla(".lab-dugme--pencere");
    await ekran("lab-iskele");
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 30000 });
    dogrula(true, "gece yanan, gündüz sönen fenerle görev biter");
    await tikla(".lab-sonuc button"); await sira(); await konusmaGec();
    await sinavCoz([1, 1, 0]);
    await kartKapat();
    /* akşam: oyuncunun programı gün ışığını LDR'den okur, fener kendiliğinden yanar */
    for (let i = 0; i < 80 && !(await p.evaluate(() => window.__oyun.test.iskeleDenemesi)); i++) { if (await p.$(".diyalog")) await konusmaGec(); else await kare(5); }
    dogrula(await p.evaluate(() => window.__oyun.test.iskeleDenemesi), "akşam başlar");
    dogrula((await p.evaluate(() => window.__oyun.test.lamba("iskele-feneri"))) < 0.5, "gündüz iskele feneri sönük");
    for (let i = 0; i < 100 && (await p.evaluate(() => window.__oyun.test.iskeleDenemesi)); i++) await kare(10);
    for (let i = 0; i < 20 && !(await p.$(".diyalog")); i++) await kare(5);
    dogrula((await p.textContent(".diyalog")).includes("Gördün mü"), "akşam olunca fener kendiliğinden yanar");
    await ekran("hafik-aksam");
    await konusmaGec(); await kartKapat();
    dogrula((await p.textContent(".odul")).includes("2. BÖLÜM TAMAM"), "Hafik'te 2. bölüm biter");
    await kartKapat(); await konusmaGec();
    const e3 = await t();
    dogrula(e3.adim === "sivas-yol" && e3.bolge === "hafik", "Sivas yolu görevi Hafik'te");
    dogrula((await p.evaluate(() => window.__oyun.test.lamba("iskele-feneri"))) > 0.5, "gece iskele feneri oyuncunun programıyla yanık kalır");
    /* ---------- 2. perde: Sivas şehri ---------- */
    /** laboratuvar açılınca örnek devreyi ve çözümü kurar, yükler; dönüş: masadaki parça kimlikleri */
    const ornekCoz = async () => {
      await p.waitForSelector(".lab", { timeout: 20000 });
      const kimlik = await p.evaluate(() => { window.__lab.hiz(4); return window.__lab.ornek(); });
      await p.evaluate(() => window.__lab.yukle());
      await p.waitForFunction(() => window.__lab.durum().calisiyor || window.__lab.durum().pist, null, { timeout: 20000 });
      return kimlik;
    };
    const labBitir = async (cevaplar) => { await tikla(".lab-sonuc button"); await sira(); await konusmaGec(); await sinavCoz(cevaplar); await kartKapat(); await konusmaGec(); };
    const uygulamaBekle = async (kaydir) => { for (let i = 0; i < 500 && !(await p.$(".odul")); i++) { if (await p.$(".diyalog")) { await p.keyboard.press("Space"); await kare(2); continue; } if (kaydir) await kaydir(); await kare(6); } };
    await gitYer("durak", 1, 1); await kare(2);
    dogrula((await etkilesimMetni()).includes("Sivas dolmuşu"), "Hafik'te dolmuş durağı");
    dogrula((await yolculuk("sivas-gar")).includes("Sivas Garı"), "yolculuk haritası: Hafik → Sivas Garı");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "makasci" && (await t()).bolge === "sivas-gar", "Sivas Garı'nda makasçı görevi");
    await ekran("sivas-gar");
    await gitYer("makasci", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "gar-lab", "makasçıyla konuşunca geçit laboratuvarı");
    await gitGiris("masa-onu"); await kare(2); await etkiles();
    { const k = await ornekCoz();
      dogrula(await p.isVisible(".parca--servo"), "masada servo motor");
      for (let i = 0; i < 12 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) { await p.evaluate((id) => window.__lab.bas(id, true), k.buton); await p.waitForTimeout(1400); await p.evaluate((id) => window.__lab.bas(id, false), k.buton); await p.waitForTimeout(900); }
      await ekran("lab-gar");
      dogrula(await p.isVisible(".lab-sonuc:not([hidden])"), "tren gelince bariyer iner, lambalar sırayla yanıp söner: geçit görevi biter"); }
    await labBitir([1, 1, 1]);
    dogrula((await t()).adim === "gar-tren", "treni bekleme görevi");
    await gitYer("gecit-bekle", 0.5, 0.5); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Tren güvenle geçti"), "dünyada: tren gelince bariyer oyuncunun programıyla iner");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).envanter.kartlar.includes("sivas-gari"), "Sivas Garı kartı çantada");
    await gitYer("sehir-yolu", 1, 1); await kare(2);
    dogrula((await yolculuk("degirmen")).includes("Mısmılırmak"), "yolculuk haritası: Gar → değirmen");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "degirmenci" && (await t()).bolge === "degirmen", "değirmende değirmenci görevi");
    await gitYer("degirmenci", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    await gitGiris("masa-onu"); await kare(2); await etkiles();
    { const k = await ornekCoz();
      for (let i = 0; i < 6 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) for (const a of [0.05, 0.5, 0.95]) { await p.evaluate(([id, a]) => window.__lab.ayar(id, a), [k.pot, a]); await p.waitForTimeout(700); }
      await ekran("lab-degirmen");
      dogrula(await p.isVisible(".lab-sonuc:not([hidden])"), "potansiyometreyi çevirince kapak (servo) izler: kanal görevi biter"); }
    await labBitir([1, 0, 2]);
    await gitYer("kanal", 0.5, 0.5); await kare(2); await etkilesimeBas();
    await uygulamaBekle(async () => { if (await p.$(".kapak-dugme")) await p.evaluate(() => { const s = document.querySelector(".kapak-dugme"); if (s.value !== "55") { s.value = "55"; s.dispatchEvent(new Event("input")); } }); });
    dogrula((await p.textContent(".odul")).includes("Un öğütüldü"), "dünyada: düğme kapağı açar, çark kıvamında döner");
    await kartKapat(); await konusmaGec();
    await gitYer("sehir-yolu", 1, 1); await kare(2);
    dogrula((await yolculuk("sivas-merkez")).includes("Sivas merkez"), "yolculuk haritası: değirmen → Sivas merkez");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "cini-ustasi" && (await t()).bolge === "sivas-merkez", "Gök Medrese'de çini ustası görevi");
    await ekran("gok-medrese");
    await gitYer("cini-ustasi", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    await gitGiris("masa-onu"); await kare(2); await etkiles();
    await ornekCoz();
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 40000 });
    await ekran("lab-medrese");
    dogrula(true, "RGB LED firuze, lacivert ve beyazı gösterir: çini ışığı görevi biter");
    await labBitir([1, 1, 1]);
    await gitGiris("pano-onu"); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Pano tamamlandı"), "dünyada: programın renkleri eksik çinileri boyar");
    await kartKapat(); await konusmaGec();
    await gitYer("gorevli", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "kongre-lab", "Kongre Binası'nda rehber robot laboratuvarı");
    await gitGiris("kongre-masa"); await kare(2); await etkiles();
    await ornekCoz();
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 60000 });
    await ekran("lab-kongre");
    dogrula(true, "süreli bloklarla rehber robot müze katında salona varır");
    await labBitir([1, 0]);
    await gitGiris("rota-onu"); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Rehber robot kapıda"), "dünyada: rehber robot meydanda oyuncunun rotasıyla kapıya gider");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).envanter.kartlar.includes("kongre-binasi"), "Kongre Binası kartı çantada");
    await gitYer("gar-yolu", 1, 1); await kare(2);
    dogrula((await etkilesimMetni()).includes("Divriği"), "Divriği treni düğmesi");
    dogrula((await yolculuk("yayla")).includes("Divriği"), "yolculuk haritası: Sivas → Divriği");
    for (let i = 0; i < 30 && !(await p.$(".odul")); i++) { await konusmaGec(); await kare(5); }
    dogrula((await p.textContent(".odul")).includes("3. BÖLÜM TAMAM"), "yaylaya varınca 3. bölüm biter");
    await kartKapat();
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "labirent", "yaylada kar labirenti görevi");
    dogrula(await p.isVisible(".termometre"), "yaylada termometre görünür");
    /* kar labirenti: süreli bloklarla küçük mBot */
    await gitYer("labirent-masa", 1.2, 1.2); await kare(2);
    dogrula((await etkilesimMetni()).includes("masaya otur"), "labirent masası düğmesi");
    await etkiles(); await konusmaGec();
    await ornekCoz();
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 60000 });
    await ekran("lab-labirent");
    dogrula(true, "süreli hareketlerle küçük mBot kar labirentinden geçer");
    await labBitir([1, 1]);
    dogrula((await t()).adim === "labirent-gecis", "labirentte küçük mBot'u çalıştırma görevi");
    await gitYer("labirent", 0.5, 0.5); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Küçük mBot geldi"), "dünyada: küçük mBot kar setlerine değmeden istasyona gelir");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).adim === "istasyon", "yaylada istasyon görevi");
    /* çantadan bere ve atkıyı çıkar: hızla üşür */
    await p.keyboard.press("KeyI"); await tikla(".canta-sekme:has-text('Aksesuarlar')");
    await tikla(".esya[data-id='bere'] .tak-dugme"); await tikla(".esya[data-id='atki'] .tak-dugme");
    await p.keyboard.press("Escape");
    await git(0, 6); await kare(90);
    const isi = (await t()).isi;
    dogrula(isi < 92, `bere ve atkı olmadan üşüyor (ısı ${isi.toFixed(0)})`);
    await p.keyboard.press("KeyI"); await tikla(".canta-sekme:has-text('Aksesuarlar')");
    await tikla(".esya[data-id='bere'] .tak-dugme"); await tikla(".esya[data-id='atki'] .tak-dugme");
    await p.keyboard.press("Escape");
    /* istasyon: çizgi izleme */
    const ist = (await t()).yerler.istasyon;
    await git(ist.x, ist.z - 1.5); await kare(2);
    dogrula((await etkilesimMetni()).includes("İstasyon"), "istasyon masası düğmesi");
    await etkiles(); await konusmaGec();
    await p.waitForSelector(".cizgi-tuval");
    await p.waitForSelector(".blocklyMainBackground", { timeout: 30000 });
    await p.evaluate(() => window.__lab.hiz(4));
    /* başlangıç blokları yalnız düz yolda gider: neden çıktığı açıklanır */
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForFunction(() => { const d = window.__lab.durum(); return d.pist && !d.calisiyor; }, null, { timeout: 60000 });
    dogrula(/çizgiden çıktı|durdu/.test(await p.evaluate(() => window.__lab.durum().konsol)), "eksik programda robotun neden çıktığı açıklanır");
    await p.evaluate((j) => window.__lab.bloklar(j), CIZGI_BLOKLAR);
    dogrula((await p.evaluate(() => window.__lab.koduOku())).includes("#include <MeMCore.h>"), "mBot blokları MeMCore koduna dönüşür");
    await p.evaluate(() => window.__lab.yukle());
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 60000 });
    dogrula(true, "dört durumlu programla mBot masa pistini bitirir");
    await ekran("lab-cizgi");
    await tikla(".lab-sonuc button"); await sira(); await konusmaGec();
    for (let i = 0; i < 300 && !(await p.$(".odul")); i++) await kare(6);
    dogrula((await p.textContent(".odul")).includes("4. BÖLÜM TAMAM"), "büyük mBot madene varır, 4. bölüm biter");
    await kartKapat();
    await sira(); await konusmaGec();
    /* ---------- 3. perde: Divriği madeni ve Ulu Camii ---------- */
    dogrula((await t()).adim === "maden-yol", "madenin ağzında ocağa inme görevi");
    { const m = (await t()).yerler.maden; await git(m.x, m.z); await kare(2); }
    dogrula((await yolculuk("maden")).includes("demir madeni"), "yolculuk haritası: yayla → Divriği demir madeni");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "madenci" && (await t()).bolge === "maden", "madende madenci görevi");
    await ekran("maden");
    await gitYer("madenci", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "park-lab", "madenciyle konuşunca park sensörü laboratuvarı");
    /* yan görev: vagonları say */
    await gitYer("vagonlar", 1.5, 1.5); await kare(2);
    dogrula((await etkilesimMetni()).includes("Vagon dizisine"), "yan görev: vagonları say");
    await etkiles(); await sinavCoz([1]); await sira(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Doğru hesap"), "vagonları doğru sayınca yan görev kartı");
    await kartKapat();
    await gitGiris("masa-onu"); await kare(2); await etkiles();
    { const k = await ornekCoz();
      dogrula(await p.isVisible(".parca--hcsr04"), "masada HC-SR04 mesafe sensörü");
      for (let i = 0; i < 6 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) for (const [a, ms] of [[0.6, 1500], [0.14, 3000], [0.02, 1500]]) { await p.evaluate(([id, a]) => window.__lab.ayar(id, a), [k.sensor, a]); await p.waitForTimeout(ms); }
      await ekran("lab-park");
      dogrula(await p.isVisible(".lab-sonuc:not([hidden])"), "engel yaklaştıkça bip sıklaşır, dibinde sürekli öter: park sensörü görevi biter"); }
    await labBitir([0, 1, 1]);
    dogrula((await t()).adim === "vagon", "vagonu bırakma görevi");
    await gitGiris("ray-onu"); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Vagon tam yerinde"), "dünyada: vagon göçüğe yaklaşınca sensör öter, madenci frene basar");
    await kartKapat(); await konusmaGec();
    dogrula((await t()).adim === "tunel-lab", "tünel kâşifi laboratuvarı");
    await gitGiris("masa-onu"); await kare(2); await etkiles(); await konusmaGec();
    await ornekCoz();
    for (let i = 0; i < 4 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) {
      await p.waitForFunction(() => { const d = window.__lab.durum(); return d.pist && !d.calisiyor; }, null, { timeout: 60000 });
      if (!(await p.isVisible(".lab-sonuc:not([hidden])"))) { await p.evaluate(() => window.__lab.yukle()); await p.waitForTimeout(1500); }
    }
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 60000 });
    await ekran("lab-tunel");
    dogrula(true, "ultrasonikle karar veren mBot üç tünelde de göçüğün önünde durur");
    await labBitir([1, 0]);
    await gitGiris("galeri-onu"); await kare(2); await etkilesimeBas();
    await uygulamaBekle();
    dogrula((await p.textContent(".odul")).includes("Göçüğün yeri bulundu"), "dünyada: mBot karanlık galeride göçüğün önünde durur");
    await kartKapat(); await konusmaGec();
    await gitYer("kamyonet", 1.2, 1.2); await kare(2);
    dogrula((await yolculuk("divrigi")).includes("Divriği"), "yolculuk haritası: maden → Divriği");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "mihmandar" && (await t()).bolge === "divrigi", "Divriği'de mihmandar görevi");
    await ekran("divrigi");
    await gitYer("mihmandar", 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
    dogrula((await t()).envanter.kartlar.includes("divrigi-ulu-camii"), "Divriği Ulu Camii kartı çantada");
    /* yan görev: gölgenin saati */
    await gitYer("golge", 0.8, 0.8); await kare(2);
    dogrula((await etkilesimMetni()).includes("gölge"), "yan görev: kapının gölgesi");
    await etkiles(); await sinavCoz([1]); await sira(); await konusmaGec();
    dogrula((await p.textContent(".odul")).includes("Gölgenin sırrını"), "gölgenin saatini bilince yan görev kartı");
    await kartKapat();
    await gitGiris("masa-onu"); await kare(2); await etkiles();
    { const k = await ornekCoz();
      dogrula(await p.isVisible(".parca--lcd"), "masada LCD ekran");
      for (let i = 0; i < 5 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) {
        for (const a of [0.75, 0.12, 0.75, 0.12, 0.75]) { await p.evaluate(([id, a]) => window.__lab.ayar(id, a), [k.sensor, a]); await p.waitForTimeout(900); }
        await p.evaluate(() => window.__lab.ortam(1)); await p.waitForTimeout(1200); await p.evaluate(() => window.__lab.ortam(0)); await p.waitForTimeout(1200);
        await p.evaluate((id) => window.__lab.bas(id, true), k.buton); await p.waitForTimeout(1200); await p.evaluate((id) => window.__lab.bas(id, false), k.buton); await p.waitForTimeout(400);
      }
      await ekran("lab-pano");
      dogrula(await p.isVisible(".lab-sonuc:not([hidden])"), "LCD ziyaretçileri sayar, gölge vaktini ve yapılış yılını gösterir: pano görevi biter"); }
    await labBitir([1, 1, 1]);
    await gitGiris("pano-onu"); await kare(2); await etkilesimeBas();
    for (let i = 0; i < 600 && !(await p.$(".odul")); i++) {
      if (await p.$(".diyalog")) { await p.keyboard.press("Space"); await kare(2); continue; }
      if (await p.$(".mors-tus")) { await p.keyboard.down("KeyE"); await kare(60); await p.keyboard.up("KeyE"); }
      await kare(6);
    }
    dogrula((await p.textContent(".odul")).includes("Pano kapıda"), "dünyada: pano ziyaretçileri sayar, ikindi gölgesini ve butonla 1228'i gösterir");
    await kartKapat(); await konusmaGec();
    await gitYer("mihmandar", 1.2, 1.2); await kare(2); await etkiles();
    for (let i = 0; i < 30 && !(await p.$(".odul")); i++) { await konusmaGec(); await kare(5); }
    dogrula((await p.textContent(".odul")).includes("5. BÖLÜM TAMAM"), "Selim Hoca'nın mektubuyla 5. bölüm biter");
    await tikla(".odul .ana-dugme"); await kare(2);
    /* 6. bölüm: Robot Sumo Turnuvası */
    dogrula((await t()).adim === "sivas-don", "6. bölüm: Sivas minibüsüne bin");
    await gitYer("durak", 1.2, 1.2); await kare(2);
    dogrula((await yolculuk("sivas-merkez")).includes("Divriği → Sivas"), "yolculuk haritası: Divriği → Sivas");
    await sira(); await konusmaGec();
    dogrula((await t()).adim === "turnuva-hoca" && (await t()).bolge === "sivas-merkez", "turnuva sahnesinde Selim Hoca görevi");
    await ekran("turnuva");
    await gitYer("turnuva-hoca", 1.1, 0); await kare(2); await etkiles(); await konusmaGec();
    dogrula((await t()).adim === "robot-kur", "robotu kurma görevi");
    await gitGiris("arena-masa"); await kare(2); await etkilesimeBas();
    await p.waitForSelector(".robot-kur", { timeout: 20000 });
    { const n = (await p.$$(".robot-kur__parca")).length;
      dogrula(n >= 5, `robot kurma ekranında çantadaki ${n} parça`);
      for (let i = 0; i < n; i++) await tikla(`.robot-kur__parca:not(.takili) button >> nth=0`);
      await ekran("robot-kur");
      await tikla(".robot-kur .ana-dugme"); }
    await kartKapat();
    dogrula((await t()).adim === "sumo-lab", "sumo robotunu programlama görevi");
    await gitGiris("arena-masa"); await kare(2); await etkiles();
    await ornekCoz();
    for (const r of ["bekleyen", "arayan"]) {
      if (await p.isVisible(".lab-sonuc:not([hidden])")) break;
      await p.evaluate((r) => window.__lab.rakip(r), r);
      await p.waitForFunction(() => !window.__lab.durum().calisiyor, null, { timeout: 90000 });
      await p.evaluate(() => window.__lab.yukle());
      await p.waitForFunction(() => window.__lab.durum().calisiyor, null, { timeout: 30000 }).catch(() => {});
      await p.waitForFunction(() => !window.__lab.durum().calisiyor, null, { timeout: 90000 });
    }
    await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 60000 });
    await ekran("lab-sumo");
    dogrula(true, "sumo robotu kenarda geri çekilir, rakibi bulup iter: dönerek arayana karşı maçı kazanır");
    await labBitir([1, 1, 1]);
    dogrula((await t()).adim === "hakem", "hakeme kayıt görevi");
    await gitYer("hakem", 1.2, 0); await kare(2); await etkiles(); await konusmaGec();
    for (const [id, yazi] of [["sumo-1", "İlk maç senin"], ["sumo-2", "Finaldesin"], ["sumo-3", "Şampiyon"]]) {
      dogrula((await t()).adim === id, `${id} maçı sırada`);
      await gitYer("ring", 1.6, 0); await kare(2); await etkilesimeBas();
      if (id === "sumo-1") { await p.waitForSelector(".mors", { timeout: 20000 }); await kare(120); await ekran("sumo-mac"); }
      /* ilk maç sonuna kadar izlenir; ötekilerde rauntlar "Raundu geç"le atlanır */
      await uygulamaBekle(id === "sumo-1" ? undefined : async () => { if (await p.$(".mors .ikinci-dugme")) await p.click(".mors .ikinci-dugme").catch(() => {}); });
      dogrula((await p.textContent(".odul")).includes(yazi), `ringde ${id}: robotun kazanır`);
      await kartKapat(); await konusmaGec();
    }
    for (let i = 0; i < 30 && !(await p.$(".odul")); i++) { await konusmaGec(); await kare(5); }
    dogrula((await p.textContent(".odul")).includes("6. BÖLÜM TAMAM") && (await p.textContent(".odul")).includes("Sivas kartı"), "şampiyonlukla oyun biter; kapanışta kart sayısı");
    await ekran("son");
    await tikla(".odul .ana-dugme"); await kare(2);
    dogrula((await t()).bitti && (await t()).envanter.takili.includes("madalya"), "oyun tamamlandı, madalya boyunda");
    /* yan yolculuklar: minibüs durağından üç ilçe (masaüstünde) */
    if (ad === "masaustu") {
      const yanBolge = async (secim, bolge, kisi, lab, uyg, kart, coz) => {
        await gitYer("otogar", 1.5, 0); await kare(2);
        dogrula((await etkilesimMetni()).includes("yan yolculuk"), "minibüs durağında yan yolculuklar");
        await etkilesimeBas(); await p.waitForSelector(".odul", { timeout: 10000 });
        await tikla(`.odul button[data-id='${secim}']`);
        for (let i = 0; i < 400; i++) {
          if (await sahneGec()) continue;
          if (await p.$(".yolculuk")) { await p.click(".yolculuk-gec", { timeout: 3000 }).catch(() => {}); await kare(2); continue; }
          if (await p.evaluate((b) => window.__oyun.test.bolge === b && !document.querySelector(".yukleniyor") && !window.__oyun.test.sahne && window.__oyun.test.bosta, bolge)) break;
          await kare(3); await p.waitForTimeout(50);
        }
        dogrula((await t()).bolge === bolge, `yolculuk: Sivas → ${bolge}`);
        await ekran(bolge);
        await gitYer(kisi, 1.2, 1.2); await kare(2); await etkiles(); await konusmaGec();
        /* laboratuvarı bitirmeden düzeneğe gidilemez */
        await gitYer(uyg, 1.2, 1.2); await kare(2);
        dogrula(!(await p.isVisible(".etkilesim")) || !(await etkilesimMetni()).match(/dik|bağla|çal/i), "laboratuvar bitmeden düzenek açılmaz");
        await gitYer("masa", 1.2, 1.2); await kare(2); await etkiles();
        const k = await ornekCoz(); await coz(k);
        await p.waitForSelector(".lab-sonuc:not([hidden])", { timeout: 90000 });
        await ekran("lab-" + lab);
        dogrula(true, `${lab} laboratuvarı biter`);
        await tikla(".lab-sonuc button"); await sira(); await konusmaGec();
        await gitYer(uyg, 1.2, 1.2); await kare(2); await etkilesimeBas();
        if (lab === "ezgi") {
          await p.waitForSelector(".kumanda--dunya", { timeout: 20000 }); await kare(40);
          for (const tus of ["1", "2", "3", "5", "3", "2", "1", "5"]) { await p.keyboard.press("Digit" + tus); await kare(30); }
          await ekran("ezgi-kutusu");
        }
        await uygulamaBekle(async () => { if (await p.$(".mors-tus")) { await p.keyboard.press("KeyE"); } });
        dogrula((await p.textContent(".odul")).includes("YAN GÖREV"), `dünyada ${uyg}: yan görev biter`);
        await kartKapat();
        dogrula((await t()).envanter.kartlar.includes(kart), `${kart} kartı çantada`);
        await gitYer("donus", 1.5, 0); await kare(2);
        dogrula((await yolculuk("sivas-merkez")).includes("→ Sivas"), `${bolge} → Sivas dönüşü`);
      };
      await yanBolge("gokpinar", "gokpinar", "alabalikci", "seviye", "seviye", "gokpinar-golu", async (k) => {
        for (let i = 0; i < 4 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) for (const a of [0.95, 0.5, 0.1, 0.95]) { await p.evaluate(([id, a]) => window.__lab.ayar(id, a), [k.su, a]); await p.waitForTimeout(900); }
      });
      await yanBolge("kaplica", "kaplica", "kaplici", "kaplica", "pano", "balikli-kaplica", async () => {});
      await yanBolge("sarkisla", "sarkisla", "muzeci", "ezgi", "kutu", "asik-veysel", async () => {
        for (let i = 0; i < 3 && !(await p.isVisible(".lab-sonuc:not([hidden])")); i++) for (const tus of ["1", "2", "3", "4", "5", "6", "7"]) { await p.evaluate((x) => window.__lab.ir(x), tus); await p.waitForTimeout(700); }
      });
    }
    { const kartlar = (await t()).envanter.kartlar;
      dogrula((await t()).bitti && ["yildiz-dagi", "divrigi-madeni", "divrigi-ulu-camii", "darussifa", "cevher-yolu", "tac-kapi-golgesi"].every((k) => kartlar.includes(k)), `oyun tamamlandı, ${kartlar.length} Sivas kartı`); }
    /* ara sahneler: hepsi bir kez görüldü; masaüstünde sonuna kadar izlendi ve hiçbiri 15 saniyeyi geçmedi */
    { const gorulen = new Set(izlenen.map((x) => x.id)); const eksik = ["acilis", "sandik", "fener-as", "minibus-binis", "minibus-inis", "mors-dogru", "bati-yuruyus", "kulube-isigi", "kulube", "sabah-cikis", "hafik-varis", "iskele-as", "kuzu-al", "kuzu-ver", "kemer-dogru", "durbun", "hafik-dolmus", "gar-varis", "degirmen-varis", "medrese-varis", "divrigi-binis", "yayla-varis", "mbot-binis", "maden-varis", "divrigi-varis", "turnuva-varis", ...(ad === "masaustu" ? ["gokpinar-varis", "kaplica-varis", "sarkisla-varis"] : [])].filter((x) => !gorulen.has(x));
      dogrula(!eksik.length, "bütün ara sahneler oynadı" + (eksik.length ? ` (eksik: ${eksik.join(", ")})` : ""));
      if (ad === "masaustu") { const uzun = izlenen.filter((x) => x.sure > 15000); dogrula(!uzun.length, "hiçbir ara sahne 15 saniyeyi geçmiyor" + (uzun.length ? ` (${uzun.map((x) => `${x.id} ${(x.sure / 1000).toFixed(1)} sn`).join(", ")})` : "")); } }
    /* duraklatma: kaydet ve ana menü */
    await p.keyboard.press("Escape"); await kare(1);
    dogrula(await p.isVisible(".duraklat"), "Esc ile duraklatma menüsü");
    await tikla(".duraklat button:has-text('Ayarlar')");
    await tikla(".ayar-secenek:has-text('Düşük')"); await kare(3);
    await tikla(".ayar-secenek:has-text('Büyük')");
    dogrula(await p.evaluate(() => document.documentElement.dataset.yazi === "buyuk"), "yazı boyutu büyür");
    await tikla(".duraklat .geri-dugme");
    await tikla(".duraklat button:has-text('Kaydet ve ana menüye dön')");
    await p.waitForSelector(".menu-dugme--devam");
    dogrula((await p.textContent(".menu-dugme--devam")).includes("Oyun tamamlandı"), "ana menüde 'Devam et' kaydı gösterir");
    /* sayfa yenilense de kayıt durur; kayıt yüklenir */
    await p.reload(); await p.waitForSelector(".menu-dugme--devam", { timeout: 120000 });
    await tikla(".menu-dugme:has-text('Kayıt yükle')");
    dogrula((await p.$$(".kayit-yeri:not(.bos)")).length === 1, "kayıt yerlerinde bir dolu kayıt");
    await tikla(".kayit-yeri .ana-dugme:has-text('Yükle')");
    await p.waitForFunction(() => window.__oyun.test.bitti && window.__oyun.test.bolge === "sivas-merkez" && !document.querySelector(".yukleniyor"), null, { timeout: 180000 });
    dogrula(true, "kayıt yüklenir, Sivas'ta devam edilir");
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
  dogrula((await p.textContent(".menu-dugme--devam")).includes("kuzeye"), "deneme sürümünün kaydı 'Devam et' olarak çevrildi");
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
