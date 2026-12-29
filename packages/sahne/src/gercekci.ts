/* Gerçekçi ortam: atölye tezgâhı (ahşap üst tabla, masa kenarı), oda (beton zemin, sıva duvar), tezgâh üstü nesneleri
   (dizüstü bilgisayar, tornavida, bant, vida kutusu) ve gerçek malzemeler (boyalı kontrplak ring, kontrplak kenar katmanları).
   Hepsi kodla üretilir: dış dosya ya da indirme yok. Birim metre; tezgâh üst yüzü y = 0. */
import * as THREE from "three";

/* ---------- küçük yardımcılar ---------- */
const sozde = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function tuval(n: number, m = n) { const cv = document.createElement("canvas"); cv.width = n; cv.height = m; return { cv, c: cv.getContext("2d")! }; }
function doku(cv: HTMLCanvasElement, renkli = true, tekrar = true) {
  const t = new THREE.CanvasTexture(cv);
  if (renkli) t.colorSpace = THREE.SRGBColorSpace;
  if (tekrar) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
/** değer gürültüsü (yumuşak): ahşap damarı ve leke için */
function gurultu(x: number, y: number, tohum = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a: number, b: number) => sozde(a * 57.3 + b * 131.7 + tohum * 17.1);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
}

/* ---------- dokular ---------- */
/** kayın tezgâh: 8 cm'lik lamba zıvanalı çıtalar, uzun damar, hafif renk farkı, birkaç iş izi. Dönen: renk ve pürüz dokusu (1 doku = 0,64 m) */
export function tezgahDokusu(): { renk: THREE.CanvasTexture; puruz: THREE.CanvasTexture } {
  const n = 1024, { cv, c } = tuval(n), { cv: pv, c: pc } = tuval(n);
  const cita = n / 8;
  pc.fillStyle = "#9a9a9a"; pc.fillRect(0, 0, n, n);
  for (let i = 0; i < 8; i++) {
    const ton = sozde(i + 3) * 26 - 13;
    const g = c.createLinearGradient(i * cita, 0, (i + 1) * cita, 0);
    g.addColorStop(0, `rgb(${196 + ton},${160 + ton},${118 + ton * 0.8})`);
    g.addColorStop(0.5, `rgb(${206 + ton},${170 + ton},${127 + ton * 0.8})`);
    g.addColorStop(1, `rgb(${192 + ton},${156 + ton},${114 + ton * 0.8})`);
    c.fillStyle = g; c.fillRect(i * cita, 0, cita, n);
    /* damar: çıta boyunca hafif dalgalı ince çizgiler */
    for (let k = 0; k < 26; k++) {
      const x0 = i * cita + sozde(i * 31 + k) * cita, koyu = 0.05 + sozde(k * 7 + i) * 0.12;
      c.strokeStyle = `rgba(110,72,38,${koyu})`; c.lineWidth = 0.6 + sozde(k + i * 9) * 1.6;
      c.beginPath();
      for (let y = 0; y <= n; y += 16) { const x = x0 + Math.sin(y / (60 + k * 3) + i) * 2.2 + (gurultu(x0 / 40, y / 120, i) - 0.5) * 5; if (y === 0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
    /* çıta ekleri (alın birleşimi) */
    const ek = sozde(i * 5 + 1) * n;
    c.fillStyle = "rgba(80,50,25,.35)"; c.fillRect(i * cita, ek, cita, 2);
    /* çıta arası derz */
    c.fillStyle = "rgba(70,45,22,.45)"; c.fillRect(i * cita, 0, 1.5, n);
    pc.fillStyle = `rgb(${140 + sozde(i) * 30},${140 + sozde(i) * 30},${140 + sozde(i) * 30})`; pc.fillRect(i * cita, 0, cita, n);
  }
  /* kullanım izleri: kalem çizgisi, hafif lekeler, parlamış bölgeler */
  for (let i = 0; i < 40; i++) {
    const x = sozde(i * 3.3) * n, y = sozde(i * 7.7) * n, r = 10 + sozde(i * 1.9) * 50;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(90,60,30,${0.03 + sozde(i) * 0.05})`); g.addColorStop(1, "rgba(90,60,30,0)");
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    const pg = pc.createRadialGradient(x, y, 0, x, y, r * 1.6); pg.addColorStop(0, "rgba(90,90,90,.5)"); pg.addColorStop(1, "rgba(90,90,90,0)");
    pc.fillStyle = pg; pc.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
  for (let i = 0; i < 6; i++) { c.strokeStyle = "rgba(60,60,70,.18)"; c.lineWidth = 1; c.beginPath(); const x = sozde(i + 40) * n, y = sozde(i + 60) * n; c.moveTo(x, y); c.lineTo(x + 40 + sozde(i) * 120, y + (sozde(i + 2) - 0.5) * 30); c.stroke(); }
  return { renk: doku(cv), puruz: doku(pv, false) };
}

/** fırçalanmış çelik: tek yönde ince çizgiler (pürüz dokusu, tekrarlı) */
let celikOnbellek: THREE.CanvasTexture | null = null;
export function fircalanmisCelik(): THREE.CanvasTexture {
  if (celikOnbellek) return celikOnbellek;
  const n = 256, { cv, c } = tuval(n);
  c.fillStyle = "#7a7a7a"; c.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) { const g = 90 + sozde(i) * 90; c.fillStyle = `rgba(${g},${g},${g},.5)`; c.fillRect(0, sozde(i * 1.7) * n, n, 0.6 + sozde(i * 3.1)); }
  celikOnbellek = doku(cv, false); celikOnbellek.repeat.set(0.02, 0.02);
  return celikOnbellek;
}

/** perdahlı beton zemin (1 doku = 2 m) */
export function betonDokusu(): THREE.CanvasTexture {
  const n = 1024, { cv, c } = tuval(n), img = c.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const b = gurultu(x / 160, y / 160, 1) * 0.5 + gurultu(x / 40, y / 40, 2) * 0.3 + gurultu(x / 8, y / 8, 3) * 0.2;
    const v = 150 + (b - 0.5) * 34 + (sozde(x * 0.37 + y * 1.13) - 0.5) * 10, i = (y * n + x) * 4;
    img.data[i] = v; img.data[i + 1] = v - 1; img.data[i + 2] = v - 4; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  /* derz: 2 m'de bir kesme çizgisi */
  c.fillStyle = "rgba(60,60,60,.35)"; c.fillRect(0, 0, n, 3); c.fillRect(0, 0, 3, n);
  return doku(cv);
}

/** sıva duvar: çok hafif doku */
function duvarDokusu(): THREE.CanvasTexture {
  const n = 512, { cv, c } = tuval(n);
  c.fillStyle = "#e9e6e0"; c.fillRect(0, 0, n, n);
  for (let i = 0; i < 5000; i++) { const g = sozde(i) > 0.5 ? 255 : 200; c.fillStyle = `rgba(${g},${g},${g - 6},.05)`; c.fillRect(sozde(i * 1.7) * n, sozde(i * 2.9) * n, 2, 2); }
  return doku(cv);
}

/** ring üstü: mat koyu gri boya, hafif rulo izi, teker izleri; beyaz kenar ve başlama çizgileri. Dönen: renk + pürüz */
export function ringDokulari(yaricap: number, kenarIc: number, cizgiler = true, cizgiMerkez = 0.055): { renk: THREE.CanvasTexture; puruz: THREE.CanvasTexture } {
  const n = 2048, { cv, c } = tuval(n), { cv: pv, c: pc } = tuval(n), m = n / 2, o = m / yaricap;
  c.fillStyle = "#1f2023"; c.fillRect(0, 0, n, n);
  pc.fillStyle = "#cfcfcf"; pc.fillRect(0, 0, n, n);
  /* boya dokusu: ince tanecik */
  for (let i = 0; i < 90000; i++) { const g = 26 + sozde(i) * 18; c.fillStyle = `rgba(${g},${g},${g + 3},.35)`; c.fillRect(sozde(i * 1.3) * n, sozde(i * 2.1) * n, 2, 2); }
  /* boya lekesi: büyük, çok hafif bulutlar (düz renk ekran gibi durmasın) */
  for (let i = 0; i < 40; i++) {
    const x = sozde(i * 4.1) * n, y = sozde(i * 6.3) * n, r = 120 + sozde(i) * 260;
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.006 + sozde(i * 9) * 0.01})`); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* teker izleri: ortada yoğun, siyahımsı yaylar (pürüzde parlak) */
  for (let i = 0; i < 34; i++) {
    const a0 = sozde(i * 2.2) * Math.PI * 2, r = sozde(i * 3.7) ** 1.6 * kenarIc * o * 0.9, l = 0.15 + sozde(i) * 0.5;
    c.strokeStyle = `rgba(8,8,10,${0.05 + sozde(i * 5) * 0.08})`; c.lineWidth = 8 + sozde(i * 8) * 10;
    c.beginPath(); c.arc(m + Math.cos(a0) * r * 0.3, m + Math.sin(a0) * r * 0.3, r + 20, a0, a0 + l); c.stroke();
    pc.strokeStyle = "rgba(140,140,140,.35)"; pc.lineWidth = c.lineWidth; pc.beginPath(); pc.arc(m + Math.cos(a0) * r * 0.3, m + Math.sin(a0) * r * 0.3, r + 20, a0, a0 + l); pc.stroke();
  }
  /* beyaz kenar: yarı mat boya, kenara yakın sürtünme izleri */
  c.strokeStyle = "#ecebe6"; c.lineWidth = (yaricap - kenarIc) * o; c.beginPath(); c.arc(m, m, ((yaricap + kenarIc) / 2) * o, 0, Math.PI * 2); c.stroke();
  pc.strokeStyle = "#8a8a8a"; pc.lineWidth = c.lineWidth; pc.beginPath(); pc.arc(m, m, ((yaricap + kenarIc) / 2) * o, 0, Math.PI * 2); pc.stroke();
  for (let i = 0; i < 420; i++) { const a = sozde(i * 1.1) * Math.PI * 2, r = (kenarIc + sozde(i * 2.3) * (yaricap - kenarIc)) * o; c.fillStyle = `rgba(40,40,44,${0.05 + sozde(i) * 0.16})`; c.save(); c.translate(m + Math.cos(a) * r, m + Math.sin(a) * r); c.rotate(a + Math.PI / 2); c.fillRect(-4 - sozde(i * 3) * 10, -1, 8 + sozde(i * 3) * 20, 2 + sozde(i * 4) * 2); c.restore(); }
  /* başlama çizgileri: kahverengi PVC bant, 10 × 1 cm, aralarında 10 cm */
  if (cizgiler) {
    c.fillStyle = "#86562f"; pc.fillStyle = "#6a6a6a";
    for (const s of [-1, 1]) { const x = m + s * cizgiMerkez * o - 0.005 * o, y = m - 0.05 * o; c.fillRect(x, y, 0.01 * o, 0.1 * o); pc.fillRect(x, y, 0.01 * o, 0.1 * o); }
  }
  return { renk: doku(cv, true, false), puruz: doku(pv, false, false) };
}

/** boyalı yüzey: düz renk üstünde ince tanecik ve hafif leke (tekrarlı; 1 doku ≈ 0,5 m) */
export function boyaDokusu(renk: string, tanecik = 0.25): THREE.CanvasTexture {
  const n = 512, { cv, c } = tuval(n);
  c.fillStyle = renk; c.fillRect(0, 0, n, n);
  const acik = parseInt(renk.slice(1, 3), 16) < 90;
  for (let i = 0; i < 26000; i++) { const g = acik ? 255 : 0; c.fillStyle = `rgba(${g},${g},${g},${sozde(i) * tanecik * 0.12})`; c.fillRect(sozde(i * 1.3) * n, sozde(i * 2.7) * n, 1.5, 1.5); }
  for (let i = 0; i < 14; i++) {
    const x = sozde(i * 5.1) * n, y = sozde(i * 3.9) * n, r = 60 + sozde(i) * 120, g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, acik ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.03)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  return doku(cv);
}

/** kontrplak kesit: ince katmanlar (ring ve maket yanları) */
export function kontrplakKesitDokusu(katman = 17, ustRenk = "#2b2c30"): THREE.CanvasTexture {
  const w = 512, h = 128, { cv, c } = tuval(w, h);
  for (let i = 0; i < katman; i++) {
    const t = sozde(i * 3.3) * 20;
    c.fillStyle = i % 2 ? `rgb(${214 + t},${184 + t},${140 + t})` : `rgb(${196 + t},${162 + t},${118 + t})`;
    c.fillRect(0, (i * h) / katman, w, h / katman + 1);
    c.fillStyle = "rgba(90,60,30,.35)"; c.fillRect(0, (i * h) / katman, w, 1);
  }
  /* üstteki boya taşması */
  c.fillStyle = ustRenk; c.fillRect(0, 0, w, 3);
  return doku(cv);
}

/* ---------- ring ---------- */
/** Mini sumo ringi (dohyo): 25 mm kontrplak, mat koyu boya, beyaz kenar; yanlar kontrplak kesiti. y = 0 tabanı. */
export function gercekciRing(yaricap: number, kenarIc: number, yukseklik: number, secenek: { cizgiler?: boolean; dokuDondur?: number; /** başlama çizgilerinin merkezden uzaklığı (m) */ cizgiMerkez?: number } = {}): THREE.Mesh {
  const { renk, puruz } = ringDokulari(yaricap, kenarIc, secenek.cizgiler ?? true, secenek.cizgiMerkez);
  if (secenek.dokuDondur) for (const t of [renk, puruz]) { t.center.set(0.5, 0.5); t.rotation = secenek.dokuDondur; }
  const ust = new THREE.MeshStandardMaterial({ map: renk, roughnessMap: puruz, roughness: 0.82, metalness: 0 });
  const kesit = kontrplakKesitDokusu(); kesit.repeat.set(Math.round((2 * Math.PI * yaricap) / 0.12), 1);
  const yan = new THREE.MeshStandardMaterial({ map: kesit, roughness: 0.85 });
  const alt = new THREE.MeshStandardMaterial({ color: 0xb08c62, roughness: 0.9 });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(yaricap, yaricap, yukseklik, 192, 1), [yan, ust, alt]);
  ring.position.y = yukseklik / 2; ring.castShadow = ring.receiveShadow = true; ring.name = "ring";
  return ring;
}

/* ---------- tezgâh ve oda ---------- */
export interface OrtamSecenek {
  /** "tezgah": ahşap tezgâh + oda (küçük sahneler); "atolye": nesneler doğrudan beton zeminde (büyük pistler) */
  tur: "tezgah" | "atolye";
  /** tezgâh üst tablası (x, z) metre; merkez */
  genislik?: number; derinlik?: number; merkez?: [number, number];
  /** tezgâh üstü nesneleri */
  nesneler?: boolean;
}

/** Ortamı kurar; zemin (y = 0) üstündeki her şey tezgâhın üstünde durur. Dönen grup sahneye eklenmiş olur. */
export function ortamKur(sahne: THREE.Scene, s: OrtamSecenek): THREE.Group {
  const kok = new THREE.Group(); kok.name = "ortam";
  const tezgah = s.tur === "tezgah";
  const W = s.genislik ?? 2.0, D = s.derinlik ?? 1.3, [mx, mz] = s.merkez ?? [0.1, 0.1];
  const zeminY = tezgah ? -0.9 : 0;

  /* oda: beton zemin, iki sıva duvar (köşe), süpürgelik */
  const bd = betonDokusu(); bd.repeat.set(6, 6);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: bd, roughness: 0.62, metalness: 0 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = zeminY - 0.0005; zemin.receiveShadow = true; zemin.name = "zemin";
  kok.add(zemin);
  const dd = duvarDokusu(); dd.repeat.set(4, 2);
  const duvarM = new THREE.MeshStandardMaterial({ map: dd, roughness: 0.95 });
  const uzak = tezgah ? 1.6 : 3.2, yuk = 3;
  const d1 = new THREE.Mesh(new THREE.PlaneGeometry(12, yuk), duvarM); d1.position.set(mx, zeminY + yuk / 2, mz - uzak); d1.receiveShadow = true; kok.add(d1);
  const d2 = new THREE.Mesh(new THREE.PlaneGeometry(12, yuk), duvarM); d2.rotation.y = Math.PI / 2; d2.position.set(mx - uzak - 0.4, zeminY + yuk / 2, mz); d2.receiveShadow = true; kok.add(d2);
  const supM = new THREE.MeshStandardMaterial({ color: 0x9fa3a8, roughness: 0.6 });
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 0.015), supM); s1.position.set(mx, zeminY + 0.04, mz - uzak + 0.008); kok.add(s1);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 12), supM); s2.position.set(mx - uzak - 0.4 + 0.008, zeminY + 0.04, mz); kok.add(s2);

  if (tezgah) {
    /* tezgâh: 4 cm kayın tabla, ön kenarda pah, çelik ayaklar ve alt raf */
    const { renk, puruz } = tezgahDokusu();
    renk.repeat.set(W / 0.64, D / 0.64); puruz.repeat.copy(renk.repeat);
    const tablaUst = new THREE.MeshStandardMaterial({ map: renk, roughnessMap: puruz, roughness: 0.72 });
    const kenarD = renk.clone(); kenarD.needsUpdate = true; kenarD.repeat.set(W / 0.64, 0.06);
    const tablaYan = new THREE.MeshStandardMaterial({ map: kenarD, roughness: 0.7, color: 0xe8ddd0 });
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(W, 0.04, D), [tablaYan, tablaYan, tablaUst, tablaYan, tablaYan, tablaYan]);
    tabla.position.set(mx, -0.02, mz); tabla.receiveShadow = true; tabla.castShadow = true; tabla.name = "tezgah";
    kok.add(tabla);
    const celik = new THREE.MeshStandardMaterial({ color: 0x3d4148, roughness: 0.45, metalness: 0.6 });
    const ayak = new THREE.BoxGeometry(0.05, 0.86, 0.05);
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = new THREE.Mesh(ayak, celik); a.position.set(mx + ax * (W / 2 - 0.08), -0.47, mz + az * (D / 2 - 0.08)); a.castShadow = true; kok.add(a); }
    const raf = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, 0.02, D - 0.12), new THREE.MeshStandardMaterial({ color: 0x5b5f66, roughness: 0.6, metalness: 0.4 }));
    raf.position.set(mx, -0.72, mz); raf.receiveShadow = true; kok.add(raf);
    const kusak = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.06, 0.03), celik); kusak.position.set(mx, -0.07, mz + D / 2 - 0.08); kok.add(kusak);
    if (s.nesneler !== false) kok.add(tezgahNesneleri(W, D, mx, mz));
  }
  sahne.add(kok);
  return kok;
}

/** Tezgâh üstü: kapalı dizüstü bilgisayar, tornavida, yalıtım bandı, vida kutusu, kumpas. Ringden uzakta, arka kenara yakın. */
function tezgahNesneleri(W: number, D: number, mx: number, mz: number): THREE.Group {
  const g = new THREE.Group(); g.name = "tezgah-nesneleri";
  const arka = mz - D / 2, sol = mx - W / 2;
  /* dizüstü: alüminyum gövde, açık kapak, ekranda koyu cam */
  const alu = new THREE.MeshStandardMaterial({ color: 0xb9bcc1, roughness: 0.32, metalness: 0.85 });
  const cam = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.08, metalness: 0.1, emissive: 0x1a2a44, emissiveIntensity: 0.35 });
  const tus = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.6 });
  const dizustu = new THREE.Group();
  const alt = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.012, 0.215), alu); alt.position.y = 0.006; dizustu.add(alt);
  const klavye = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.0012, 0.1), tus); klavye.position.set(0, 0.0125, -0.025); dizustu.add(klavye);
  const iz = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.0006, 0.07), new THREE.MeshStandardMaterial({ color: 0xa9adb3, roughness: 0.25, metalness: 0.8 })); iz.position.set(0, 0.0122, 0.06); dizustu.add(iz);
  const kapak = new THREE.Group(); kapak.position.set(0, 0.012, -0.107); kapak.rotation.x = -1.85;
  const kp = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.006, 0.215), alu); kp.position.z = 0.1075; kapak.add(kp);
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.18), cam); ekran.rotation.x = -Math.PI / 2; ekran.position.set(0, -0.0032, 0.11); ekran.rotation.z = Math.PI; kapak.add(ekran);
  dizustu.add(kapak);
  dizustu.position.set(sol + 0.32, 0, arka + 0.22); dizustu.rotation.y = 0.35;
  g.add(dizustu);
  /* tornavida: turuncu sap, çelik uç */
  const tv = new THREE.Group();
  const sap = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0115, 0.1, 6), new THREE.MeshStandardMaterial({ color: 0xe0601e, roughness: 0.4 })); sap.rotation.z = Math.PI / 2; tv.add(sap);
  const bas = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0125, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.5 })); bas.rotation.z = Math.PI / 2; bas.position.x = 0.06; tv.add(bas);
  const uc = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.1, 10), new THREE.MeshStandardMaterial({ color: 0xd5d8dc, roughness: 0.2, metalness: 1 })); uc.rotation.z = Math.PI / 2; uc.position.x = 0.12; tv.add(uc);
  tv.position.set(mx + W / 2 - 0.42, 0.0125, arka + 0.2); tv.rotation.y = 0.9;
  g.add(tv);
  /* yalıtım bandı: siyah halka */
  const bant = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.012, 14, 36), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.35 }));
  bant.rotation.x = Math.PI / 2; bant.scale.z = 1.6; bant.position.set(mx + W / 2 - 0.22, 0.019, arka + 0.32);
  g.add(bant);
  /* vida kutusu: yarı saydam bölmeli kutu */
  const kutu = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.1), new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.15, transparent: true, opacity: 0.6, depthWrite: false }));
  kutu.position.set(sol + 0.24, 0.015, mz + D / 2 - 0.2); kutu.rotation.y = -0.2;
  g.add(kutu);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

/** Işıklar: tavandan gelen yumuşak ana ışık (pencere ışığı gibi), oda dolgusu; gerçekçi ton eşleme */
export function isikAyarla(renderer: THREE.WebGLRenderer, sahne: THREE.Scene, gunes: THREE.DirectionalLight) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  sahne.environmentIntensity = 0.6;
  gunes.color.set(0xfff1e2); gunes.intensity = 3.4;
  sahne.background = new THREE.Color(0xe7e4de);
  sahne.fog = null;
}
