/* Maden istasyonu laboratuvarı: mBot'a bloklarla çizgi izleme programı yazılır, masa pistinde denenir. */
import { calistir, MASA_PISTI, MBOT, type Durum, type Goz, type Hareket, type Kural, type Pist, type Sonuc } from "./cizgi";

function h<K extends keyof HTMLElementTagNameMap>(etiket: K, sinif = "", oz: Record<string, string> = {}, ...cocuk: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiket); if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
  for (const c of cocuk) e.append(c);
  return e;
}
const HAREKET_ADI: Record<Hareket, string> = { ileri: "ileri git", geri: "geri git", sola: "sola dön", saga: "sağa dön", dur: "dur" };
const HIZLAR = [20, 30, 40, 50, 60, 70, 80, 100];

/** pistin çizileceği alan (cm) */
function sinirlar(p: Pist) {
  const xs = p.yol.map((q) => q[0]), ys = p.yol.map((q) => q[1]);
  return { x0: Math.min(...xs) - 14, x1: Math.max(...xs) + 14, y0: Math.min(...ys) - 14, y1: Math.max(...ys) + 14 };
}

export function cizgiLab(kap: HTMLElement, bitti: (program: Kural[]) => void, vazgec: () => void, baslangic?: Kural[]) {
  let program: Kural[] = baslangic?.map((k) => ({ ...k })) ?? [{ sol: "siyah", sag: "siyah", hareket: "ileri", hiz: 50 }];
  let son: Sonuc | null = null, basarili = false;

  /* ---------- arayüz ---------- */
  const tuval = h("canvas", "cizgi-tuval", { role: "img", "aria-label": "Masa pisti: beyaz zeminde siyah çizgi ve mBot" });
  const durumYazi = h("div", "cizgi-durum", { "aria-live": "polite" });
  const gozGostergesi = h("div", "cizgi-gozler", { "aria-hidden": "true" });
  const kurallarEl = h("div", "blok-ic blok-ic--tekrar");
  const ekleD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "+ Kural ekle");
  const calistirD = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "▶ mBot'a yükle ve çalıştır");
  const sifirlaD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "Başa al");
  const konsol = h("div", "lab-konsol cizgi-konsol", { role: "log", "aria-live": "polite" });
  const sonucEl = h("div", "lab-sonuc", { hidden: "" });
  const kalk = h("button", "lab-dugme lab-dugme--kapat", { type: "button" }, "Masadan kalk");
  const adimlar = [
    { ad: "Düz çizgi: iki göz siyahsa ileri git", ipucu: "Robot çizginin tam üstündeyken iki gözü de siyahı görür. Bu durumda ileri gitmeli." },
    { ad: "Sol göz beyazsa sağa dön", ipucu: "Sol göz beyaza çıktıysa robot çizginin soluna kaymıştır; çizgi sağında kalmıştır. Sağa dönmeli." },
    { ad: "Sağ göz beyazsa sola dön", ipucu: "Sağ göz beyaza çıktıysa çizgi solda kalmıştır. Sola dönmeli." },
    { ad: "İki göz beyazsa: kesikten geç", ipucu: "Pistte çizginin kesildiği bir yer var. İki göz de beyazı görünce ne yapsın? Biraz ileri giderse çizgiyi yeniden bulur." },
    { ad: "Pistin sonuna var", ipucu: "Hepsi hazırsa çalıştır. Robot virajda çıkıyorsa hızı düşür." }
  ];
  const adimListe = h("ol", "lab-adimlar");
  const adimEl = adimlar.map((a, i) => { const li = h("li", "", {}, h("span", "lab-adim-no", {}, String(i + 1)), h("span", "", {}, a.ad)); adimListe.append(li); return li; });
  const ipucuKutu = h("p", "lab-ipucu", { "aria-live": "polite" });
  const ipucuD = h("button", "lab-dugme lab-dugme--ikinci", { type: "button" }, "İpucu");

  const bayrak = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2v16" stroke="#3d7a1f" stroke-width="2.4" stroke-linecap="round"/><path d="M6 3h10l-2.5 3.5L16 10H6z" fill="#4cbf4b"/></svg>`;
  const olay = h("div", "blok blok--olay"); olay.innerHTML = `<span class="blok-bayrak">${bayrak}</span> tıklanınca`;
  const tekrar = h("div", "blok blok--tekrar", {}, h("div", "blok-satir", {}, "sürekli tekrarla"), kurallarEl, h("div", "blok-alt", {}, h("span", "", { "aria-hidden": "true" }, "↻")));
  const editor = h("div", "blok-alan", { role: "group", "aria-label": "Blok programı" }, olay, tekrar);
  const panel = h("aside", "lab-panel", {},
    h("section", "lab-kart", {}, h("div", "lab-etiket", {}, "GÖREV"), h("p", "lab-gorev", {}, "Yol karla kapalı, yalnız eski maden izi görünüyor. mBot'a çizgi izlemeyi öğret: önce masadaki pistte dene."), adimListe, h("div", "lab-satir", {}, ipucuD), ipucuKutu),
    h("section", "lab-kart lab-kart--blok", {}, h("div", "lab-kod-ust", {}, h("span", "lab-dosya", {}, "mBot programı"), h("span", "lab-kart-ad", {}, "çizgi izleme")), editor, h("div", "lab-satir", {}, ekleD), h("div", "lab-satir", {}, calistirD, sifirlaD), konsol),
    sonucEl);
  const kok = h("div", "lab lab--cizgi", { role: "dialog", "aria-label": "Çizgi izleme laboratuvarı" },
    h("header", "lab-ust", {}, h("span", "lab-etiket lab-etiket--sari", {}, "LAB"), h("h2", "", {}, "Çizgi izleyen robot"), h("span", "lab-bilgi", {}, "Kural ekle · Göz ve hareket seç · Çalıştır"), kalk),
    h("div", "lab-masa cizgi-masa", {}, h("div", "cizgi-tuval-kap", {}, tuval, gozGostergesi, durumYazi)), panel);
  kok.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") { kapat(); vazgec(); } });
  kap.replaceChildren(kok);

  /* ---------- bloklar ---------- */
  const secim = <T extends string | number>(deger: T, secenekler: [T, string][], etiket: string, degisti: (v: T) => void) => {
    const s = h("select", "blok-sec", { "aria-label": etiket });
    for (const [v, ad] of secenekler) { const o = h("option", "", { value: String(v) }, ad); if (v === deger) o.selected = true; s.append(o); }
    s.addEventListener("change", () => { const v = secenekler.find(([x]) => String(x) === s.value)![0]; degisti(v); degisti_(); });
    return s;
  };
  const gozSec = (deger: Goz, ad: string, degisti: (g: Goz) => void) => {
    const kutu = h("span", "blok-goz");
    const nokta = h("span", `goz-nokta goz-nokta--${deger}`, { "aria-hidden": "true" });
    kutu.append(ad, " ", secim<Goz>(deger, [["siyah", "siyah"], ["beyaz", "beyaz"]], `${ad} ne görüyor`, (g) => { degisti(g); nokta.className = `goz-nokta goz-nokta--${g}`; }), nokta);
    return kutu;
  };
  function degisti_() { son = null; basarili = false; sonucEl.hidden = true; adimlariGuncelle(); ciz(); }
  function bloklariCiz(aktif = -1, hatali = -1) {
    kurallarEl.replaceChildren(...program.map((k, i) => {
      const sil = h("button", "blok-mini", { type: "button", "aria-label": `${i + 1}. kuralı sil` }, "✕");
      sil.addEventListener("click", () => { program.splice(i, 1); bloklariCiz(); degisti_(); });
      const yukari = h("button", "blok-mini", { type: "button", "aria-label": `${i + 1}. kuralı yukarı taşı` }, "↑"); yukari.disabled = i === 0;
      yukari.addEventListener("click", () => { [program[i - 1], program[i]] = [program[i], program[i - 1]]; bloklariCiz(); degisti_(); });
      const eger = h("div", `blok blok--eger${i === aktif ? " aktif" : ""}${i === hatali ? " hatali" : ""}`, {},
        h("div", "blok-satir", {}, "eğer ", gozSec(k.sol, "sol göz", (g) => (k.sol = g)), " ve ", gozSec(k.sag, "sağ göz", (g) => (k.sag = g)), " ise", h("span", "blok-araclar", {}, yukari, sil)),
        h("div", "blok-ic", {}, h("div", "blok blok--hareket", {},
          secim<Hareket>(k.hareket, (Object.keys(HAREKET_ADI) as Hareket[]).map((x) => [x, HAREKET_ADI[x]]), `${i + 1}. kuralın hareketi`, (v) => (k.hareket = v)),
          " hız ", secim<number>(k.hiz, HIZLAR.map((x) => [x, String(x)]), `${i + 1}. kuralın hızı`, (v) => (k.hiz = v)), " %")),
        h("div", "blok-alt"));
      return eger;
    }));
    if (!program.length) kurallarEl.append(h("div", "blok-bos", {}, "Henüz kural yok. “+ Kural ekle” ile başla."));
  }
  ekleD.addEventListener("click", () => {
    /* sırayla eksik göz durumlarını öner */
    const durumlar: [Goz, Goz][] = [["siyah", "siyah"], ["beyaz", "siyah"], ["siyah", "beyaz"], ["beyaz", "beyaz"]];
    const yeni = durumlar.find(([a, b]) => !program.some((k) => k.sol === a && k.sag === b)) ?? ["siyah", "siyah"];
    program.push({ sol: yeni[0], sag: yeni[1], hareket: "ileri", hiz: 50 });
    bloklariCiz(); degisti_();
  });

  /* ---------- pist çizimi ---------- */
  const S = sinirlar(MASA_PISTI);
  let olcek = 4, ofsX = 0, ofsY = 0;
  const boyutla = () => {
    const r = tuval.parentElement!.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(200, r.width), hgt = Math.max(160, Math.min(r.height || w * 0.7, w * ((S.y1 - S.y0) / (S.x1 - S.x0))));
    tuval.width = w * dpr; tuval.height = hgt * dpr; tuval.style.height = `${hgt}px`;
    olcek = Math.min(tuval.width / (S.x1 - S.x0), tuval.height / (S.y1 - S.y0));
    ofsX = (tuval.width - (S.x1 - S.x0) * olcek) / 2; ofsY = (tuval.height - (S.y1 - S.y0) * olcek) / 2;
  };
  const px = (x: number, y: number): [number, number] => [ofsX + (x - S.x0) * olcek, tuval.height - ofsY - (y - S.y0) * olcek];
  let robot: Durum | null = null, iz: Durum[] = [];
  function ciz() {
    const c = tuval.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#6b4a2f"; c.fillRect(0, 0, tuval.width, tuval.height);
    /* beyaz mat */
    const [mx0, my1] = px(S.x0 + 2, S.y0 + 2), [mx1, my0] = px(S.x1 - 2, S.y1 - 2);
    c.fillStyle = "#f7f5ef"; c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 14 * (olcek / 4); c.fillRect(mx0, my0, mx1 - mx0, my1 - my0); c.shadowBlur = 0;
    c.strokeStyle = "rgba(0,0,0,.05)"; c.lineWidth = 1;
    for (let x = Math.ceil(S.x0 / 10) * 10; x < S.x1; x += 10) { const [a, b] = px(x, S.y0 + 2), [, d] = px(x, S.y1 - 2); c.beginPath(); c.moveTo(a, b); c.lineTo(a, d); c.stroke(); }
    /* siyah çizgi; kesikler boş */
    c.strokeStyle = "#141414"; c.lineWidth = MASA_PISTI.genislik * olcek; c.lineCap = "butt"; c.lineJoin = "round";
    let top = 0; c.beginPath(); let ciziyor = false;
    for (let i = 0; i < MASA_PISTI.yol.length; i++) {
      const q = MASA_PISTI.yol[i];
      if (i) top += Math.hypot(q[0] - MASA_PISTI.yol[i - 1][0], q[1] - MASA_PISTI.yol[i - 1][1]);
      const bosta = MASA_PISTI.kesikler.some(([a, b]) => top > a && top < b);
      const [x, y] = px(q[0], q[1]);
      if (bosta) { ciziyor = false; continue; }
      if (!ciziyor) { c.moveTo(x, y); ciziyor = true; } else c.lineTo(x, y);
    }
    c.stroke();
    /* başlangıç ve bitiş */
    const [bx, by] = px(...MASA_PISTI.yol[0]); c.fillStyle = "#2fbf5b"; c.fillRect(bx - 2 * olcek, by - 4 * olcek, 1.2 * olcek, 8 * olcek);
    const sonQ = MASA_PISTI.yol[MASA_PISTI.yol.length - 1], [fx, fy] = px(...sonQ);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#141414" : "#fff"; c.fillRect(fx - 4 * olcek + i * 2 * olcek, fy - 2 * olcek + j * 2 * olcek, 2 * olcek, 2 * olcek); }
    c.strokeStyle = "#141414"; c.lineWidth = 1; c.strokeRect(fx - 4 * olcek, fy - 2 * olcek, 8 * olcek, 4 * olcek);
    /* iz */
    if (iz.length > 1) { c.strokeStyle = "rgba(47,128,237,.55)"; c.lineWidth = Math.max(1.5, olcek * 0.5); c.setLineDash([olcek * 1.5, olcek]); c.beginPath(); iz.forEach((d, i) => { const [x, y] = px(d.x, d.y); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke(); c.setLineDash([]); }
    /* mBot (üstten) */
    const r = robot ?? baslangicDurumu();
    const [rx, ry] = px(r.x, r.y);
    c.save(); c.translate(rx, ry); c.rotate(-r.a); c.scale(olcek, olcek);
    c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(-7.5, -6.8, 17, 13.6);
    c.fillStyle = "#1d1d22"; c.fillRect(-4.5, -7.6, 7, 2.2); c.fillRect(-4.5, 5.4, 7, 2.2);
    c.fillStyle = "#2f80ed"; roundRect(c, -8, -6, 15.5, 12, 2.2); c.fill();
    c.fillStyle = "#1c5fc2"; roundRect(c, -6.5, -4.5, 9, 9, 1.4); c.fill();
    c.fillStyle = "#e9eef5"; c.beginPath(); c.arc(-2, 0, 2.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#14532d"; c.fillRect(MBOT.gozOnde - 1.2, -2.4, 2.4, 4.8);
    const gozler = r.gozler;
    [[1, gozler[0]], [-1, gozler[1]]].forEach(([yan, g]) => {
      c.beginPath(); c.arc(MBOT.gozOnde, (-(yan as number) * MBOT.gozAraligi) / 2, 0.75, 0, Math.PI * 2);
      c.fillStyle = g === "siyah" ? "#4cc3ff" : "#25313c"; c.fill(); c.lineWidth = 0.25; c.strokeStyle = "#fff"; c.stroke();
    });
    c.restore();
    gozGostergesi.replaceChildren(h("span", `goz-nokta goz-nokta--${r.gozler[0]}`), h("span", "", {}, `sol: ${r.gozler[0]}`), h("span", `goz-nokta goz-nokta--${r.gozler[1]}`), h("span", "", {}, `sağ: ${r.gozler[1]}`));
  }
  function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, hh: number, r: number) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const baslangicDurumu = (): Durum => calistir(MASA_PISTI, [], 0.001).iz[0];

  /* ---------- adımlar ---------- */
  const var_ = (a: Goz, b: Goz, ...hareketler: Hareket[]) => program.some((k) => k.sol === a && k.sag === b && hareketler.includes(k.hareket));
  function adimlariGuncelle() {
    const d = [var_("siyah", "siyah", "ileri"), var_("beyaz", "siyah", "saga"), var_("siyah", "beyaz", "sola"), var_("beyaz", "beyaz", "ileri"), basarili];
    const ilk = d.findIndex((x) => !x);
    adimEl.forEach((li, i) => { li.classList.toggle("tamam", d[i]); li.classList.toggle("simdi", i === ilk); });
    return ilk < 0 ? adimlar.length - 1 : ilk;
  }
  ipucuD.addEventListener("click", () => { ipucuKutu.textContent = adimlar[adimlariGuncelle()].ipucu; });

  /* ---------- çalıştırma ---------- */
  let oynatma = 0;
  const yaz = (m: string, tur = "") => { konsol.append(h("div", tur, {}, m)); konsol.scrollTop = konsol.scrollHeight; };
  function aciklama(s: Sonuc): { metin: string; resim?: string } {
    const hizli = Math.max(...program.map((k) => k.hiz));
    const ters = program.some((k) => (k.sol === "beyaz" && k.sag === "siyah" && k.hareket === "sola") || (k.sol === "siyah" && k.sag === "beyaz" && k.hareket === "saga"));
    if (s.sonuc === "kural-yok") {
      const [a, b] = s.gozler;
      if (a === "beyaz" && b === "beyaz") return { metin: "İki göz de beyaz gördü ve bu durum için kural yok; robot ne yapacağını bilemeyip durdu. Pistte çizgi kesiliyor: “iki göz beyazsa” için bir kural ekle." };
      return { metin: `Sol göz ${a}, sağ göz ${b} gördü ama bu durum için kural yok; robot durdu. Bu göz durumu için bir kural ekle.` };
    }
    if (s.sonuc === "cikti" && ters) return { metin: "Robot çizgiden çıktı: dönüş yönleri ters. Sol göz beyaza çıktıysa robot çizginin soluna kaymıştır, çizgi sağında kalır; sağa dönmesi gerekir. Sen sola döndürünce çizgiden daha da uzaklaştı.", resim: tersResmi() };
    if (s.sonuc === "cikti" && hizli >= 70) return { metin: `Robot virajda savruldu: %${hizli} hızla gelince durup dönmeye yetişemedi. Hızı %40–50'ye düşür.` };
    if (s.sonuc === "cikti") return { metin: `Robot çizgiden çıktı. En son ${s.sonKural + 1}. kural çalışıyordu. Göz durumlarını ve dönüş yönlerini kontrol et.` };
    if (s.sonuc === "durdu") return { metin: "Robot durdu: çalışan kural onu “dur”a ya da sıfır hıza götürdü. Çizgi bitmeden durmamalı." };
    if (s.sonuc === "zaman") return { metin: "Robot çok yavaş ilerledi ya da yerinde döndü. Hızları ve kuralları kontrol et." };
    return { metin: "Robot pistin sonuna vardı!" };
  }
  function tersResmi() {
    return `<svg viewBox="0 0 220 110" class="cizgi-resim" role="img" aria-label="Robot çizginin solunda: sol göz beyaz, sağ göz siyah; doğru hareket sağa dönmek">
      <rect width="220" height="110" rx="10" fill="#f7f5ef"/><rect x="118" y="0" width="22" height="110" fill="#141414"/>
      <rect x="62" y="44" width="56" height="44" rx="8" fill="#2f80ed"/><circle cx="104" cy="40" r="7" fill="#25313c" stroke="#fff" stroke-width="2"/><circle cx="124" cy="40" r="7" fill="#4cc3ff" stroke="#fff" stroke-width="2"/>
      <text x="80" y="22" font-size="11" fill="#333" text-anchor="middle">sol göz: beyaz</text><text x="168" y="22" font-size="11" fill="#333" text-anchor="middle">sağ göz: siyah</text>
      <path d="M150 70 q30 -6 40 -30" stroke="#27ae60" stroke-width="5" fill="none" marker-end="url(#ok1)"/><text x="182" y="92" font-size="12" font-weight="700" fill="#1e8a4c" text-anchor="middle">sağa dön ✓</text>
      <path d="M58 70 q-28 -6 -38 -30" stroke="#e5484d" stroke-width="5" fill="none" marker-end="url(#ok2)"/><text x="34" y="92" font-size="12" font-weight="700" fill="#c4262e" text-anchor="middle">sola ✗</text>
      <defs><marker id="ok1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#27ae60"/></marker><marker id="ok2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#e5484d"/></marker></defs></svg>`;
  }
  function calistirVeOynat() {
    cancelAnimationFrame(oynatma); konsol.replaceChildren(); sonucEl.hidden = true; basarili = false;
    if (!program.length) { yaz("Programda hiç kural yok.", "sari"); return; }
    yaz("mBot'a yükleniyor…", "soluk");
    const s = calistir(MASA_PISTI, program);
    son = s; iz = []; robot = s.iz[0];
    calistirD.disabled = true;
    let t0 = performance.now(), i = 0;
    const kare = (zaman: number) => {
      const t = (zaman - t0) / 1000;
      while (i < s.iz.length - 1 && i * 0.04 < t) { i++; iz.push(s.iz[i]); }
      if (s.iz[i].kural !== robot?.kural) bloklariCiz(s.iz[i].kural);
      robot = s.iz[i];
      durumYazi.textContent = `${(i * 0.04).toFixed(1)} sn`;
      ciz();
      if (i < s.iz.length - 1) { oynatma = requestAnimationFrame(kare); return; }
      bitir(s);
    };
    oynatma = requestAnimationFrame((z) => { t0 = z; kare(z); });
  }
  function bitir(s: Sonuc) {
    calistirD.disabled = false;
    const a = aciklama(s);
    if (s.sonuc === "tamam") {
      basarili = true; bloklariCiz();
      yaz(`Pist ${s.sure.toFixed(1)} saniyede bitti.`, "yesil");
      sonucEl.replaceChildren(h("div", "lab-etiket lab-etiket--yesil", {}, "BAŞARDIN"), h("h3", "", {}, "mBot çizgiyi izledi!"),
        h("p", "", {}, `${program.length} kuralla robot pistin sonuna vardı. Aynı program şimdi madendeki büyük mBot'u yayladaki izden götürecek.`));
      const al = h("button", "lab-dugme lab-dugme--yukle", { type: "button" }, "Programı büyük mBot'a yükle");
      al.addEventListener("click", () => { kapat(); bitti(program.map((k) => ({ ...k }))); });
      sonucEl.append(al); sonucEl.hidden = false; al.focus();
    } else {
      bloklariCiz(-1, s.sonKural);
      yaz(`Robot pistin %${Math.round(s.ilerleme * 100)} kadarını gitti.`, "soluk");
      const k = h("div", "sari"); k.textContent = a.metin; konsol.append(k);
      if (a.resim) { const r = h("div", "cizgi-resim-kap"); r.innerHTML = a.resim; konsol.append(r); }
      konsol.scrollTop = konsol.scrollHeight;
    }
    adimlariGuncelle();
  }
  calistirD.addEventListener("click", calistirVeOynat);
  sifirlaD.addEventListener("click", () => { cancelAnimationFrame(oynatma); robot = null; iz = []; calistirD.disabled = false; bloklariCiz(); ciz(); durumYazi.textContent = ""; });
  kalk.addEventListener("click", () => { kapat(); vazgec(); });
  const yeniden = () => { boyutla(); ciz(); };
  addEventListener("resize", yeniden);
  function kapat() { cancelAnimationFrame(oynatma); removeEventListener("resize", yeniden); delete (window as unknown as { __cizgi?: unknown }).__cizgi; }

  bloklariCiz(); adimlariGuncelle();
  requestAnimationFrame(() => { boyutla(); ciz(); });
  (window as unknown as { __cizgi: unknown }).__cizgi = {
    program: (p: Kural[]) => { program = p.map((k) => ({ ...k })); bloklariCiz(); degisti_(); },
    calistir: () => calistirD.click(),
    durum: () => ({ son: son && { sonuc: son.sonuc, ilerleme: son.ilerleme }, basarili, adim: adimlariGuncelle(), oynuyor: calistirD.disabled })
  };
}
