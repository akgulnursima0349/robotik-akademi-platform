/* 3D sahne anı: dersin robotu (Lab'daki modelin aynısı) hazır bir açıdan, bir parçası vurgulu, isteğe bağlı küçük hareketle.
   3D kodu yalnız bu dosya yüklenince gelir (ders sayfası 3D'siz adımda yüklemez). WebGL yoksa anın açıklamasıyla sade bir kart. */
import * as THREE from "three";
import { el } from "@sra/tasarim/v2";
import type { SahneAni, TanitimAdimi } from "@sra/mufredat";
import { Studyo, webglVar } from "@sra/sahne/studyo";
import { siroline } from "@sra/sahne/siroline";
import { kenshin } from "@sra/sahne/kenshin";
import { rizbot } from "@sra/sahne/rizbot";
import { mbot } from "@sra/sahne/mbot";
import { mbot2 } from "@sra/sahne/mbot2";
import { aciBul } from "./sahne-acilari";

export interface SahneOynatici { kap: HTMLElement; basaDon(): void; kapat(): void }

export function sahneAniKur(ad: string, an: SahneAni): SahneOynatici {
  const kap = el("figure", "sa", { style: "margin:0", "data-sahne": ad, role: "img", "aria-label": an.aciklama });
  if (!webglVar()) {
    /* önceden çizilmiş hâli (scripts/sahne-resimleri.mjs üretir) ve açıklaması */
    kap.classList.add("sa--yedek");
    kap.append(el("img", "", { src: `gorseller/${ad}.webp`, alt: "", width: "800", height: "600" }), el("figcaption", "", {}, an.aciklama));
    kap.dataset.hazir = "yedek";
    return { kap, basaDon() {}, kapat() {} };
  }
  const tuval = el("div", "sa-tuval");
  const etiket = an.vurgu || an.tanitim ? el("span", "sa-etiket", { "aria-hidden": "true" }, an.vurgu?.etiket ?? an.tanitim?.[0].etiket ?? "") : null;
  const basa = el("button", "s2-dugme s2-dugme--kucuk sa-basa", { type: "button" }, "Baştaki açı");
  kap.append(tuval, ...(etiket ? [etiket] : []), basa);

  const s = new Studyo(tuval);
  s.sahne.background = new THREE.Color(0x2b2770);
  s.sahne.fog = null;
  s.kontrol.minDistance = 0.08;

  /* zemin */
  if (an.zemin === "bant" || an.zemin === "beyaz-bant") {
    const siyahZemin = an.zemin === "beyaz-bant";
    const kagit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.001, 0.3), new THREE.MeshStandardMaterial({ color: siyahZemin ? 0x1d1b19 : 0xf7f7f4, roughness: 0.9 }));
    kagit.position.set(0.05, 0.0005, 0); kagit.receiveShadow = true;
    const bant = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.0012, 0.019), new THREE.MeshStandardMaterial({ color: siyahZemin ? 0xf4f4f0 : 0x141414, roughness: 0.5 }));
    bant.position.set(0.05, 0.0011, 0); bant.receiveShadow = true;
    s.sahne.add(kagit, bant);
  }

  if (an.zemin === "ring") {
    /* 77 cm dohyo: siyah zemin, kenarında 2,5 cm beyaz çizgi; ortada kahverengi başlangıç çizgileri */
    const halka = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.001, 96), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.8 }));
    const ic = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.0012, 96), new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.6 }));
    halka.position.set(0.09, 0.0005, 0); ic.position.set(0.09, 0.0008, 0);
    halka.receiveShadow = ic.receiveShadow = true;
    s.sahne.add(halka, ic);
    for (const x of [-0.05, 0.05]) {
      const cizgi = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.0014, 0.1), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 }));
      cizgi.position.set(0.09 + x, 0.0009, 0); s.sahne.add(cizgi);
    }
  }

  if (an.zemin === "labirent") {
    /* MEB hücresi (20 cm): siyah mat zemin, 8 cm yüksek 18 mm kalın beyaz duvarlar; robotun solunda ve önünde duvar, sağı açık */
    const zemin = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.002, 0.7), new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.95 }));
    zemin.position.set(0.09, -0.001, 0); zemin.receiveShadow = true; s.sahne.add(zemin);
    const duvarM = new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.35 });
    const duvar = (x: number, z: number, uzX: number, uzZ: number) => {
      const d = new THREE.Mesh(new THREE.BoxGeometry(uzX, 0.08, uzZ), duvarM); d.position.set(0.09 + x, 0.04, z); d.castShadow = d.receiveShadow = true; s.sahne.add(d);
    };
    duvar(0.1, -0.1, 0.018, 0.218);     // ön
    duvar(-0.1, -0.1, 0.418, 0.018);    // sol (arka hücreye uzanır)
  }

  /* robot */
  let kok: THREE.Object3D, parcalar: Record<string, THREE.Group>;
  if (an.robot === "SiroLine") { const r = siroline(); kok = r.kok; parcalar = r.parcalar as Record<string, THREE.Group>; }
  else if (an.robot === "Kenshin") { const r = kenshin(); r.bayraklar(0); kok = r.kok; parcalar = r.parcalar as Record<string, THREE.Group>; }
  else if (an.robot === "mBot2") { const r = mbot2(); kok = r.kok; parcalar = r.parcalar as Record<string, THREE.Group>; }
  else if (an.robot === "mBot") { const r = mbot(); kok = r.kok; parcalar = r.parcalar as Record<string, THREE.Group>; }
  else { const r = rizbot(); kok = r.kok; parcalar = r.parcalar as Record<string, THREE.Group>; }
  const vurgulanan: THREE.Object3D | null = an.vurgu ? parcalar[an.vurgu.parca] ?? null : null;
  const tasiyici = new THREE.Group(); tasiyici.add(kok); s.sahne.add(tasiyici);
  if (an.aci === "alttan") { tasiyici.rotation.x = Math.PI; tasiyici.position.y = an.robot === "mBot" || an.robot === "mBot2" ? 0.07 : 0.06; }
  /* Kenshin'in merkezi gövdesinin ortasında; kameralar SiroLine'a göre (merkez önde) ayarlı */
  if (an.robot === "Kenshin" || an.robot === "RizBot") tasiyici.position.x += 0.09;

  /* vurgu: parçanın malzemeleri kendine ait kopyalara geçer ve kırmızı parlar; öbür parçalar soluklaşır */
  const parlayan: THREE.MeshStandardMaterial[] = [];
  const vurguda = new Set<THREE.Object3D>();
  vurgulanan?.traverse((o) => vurguda.add(o));
  const gri = new THREE.Color(0xc9c6d6);
  if (vurgulanan) kok.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const ici = vurguda.has(m);
    const kopya = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => {
      const c = (x as THREE.MeshStandardMaterial).clone();
      if (ici) { c.emissive = new THREE.Color(0xe3262f); c.emissiveIntensity = 0.55; parlayan.push(c); }
      else if (c.color) { c.color.lerp(gri, 0.45); if ("envMapIntensity" in c) c.envMapIntensity *= 0.6; }
      return c;
    });
    m.material = Array.isArray(m.material) ? kopya : kopya[0];
  });

  const [kp, hd] = aciBul(an.robot, an.aci);
  /* sönümleme kapatılıp açılır ki dönmenin artakalan hızı baştaki açıyı bozmasın */
  const kameraKoy = (k: readonly number[], h: readonly number[]) => { s.kontrol.enableDamping = false; s.kontrol.update(); s.kamera.position.set(k[0], k[1], k[2]); s.kontrol.target.set(h[0], h[1], h[2]); s.kontrol.update(); s.kontrol.enableDamping = true; };
  let basaDon = () => kameraKoy(kp, hd);
  s.golgeyiTasi(new THREE.Vector3(0.09, 0, 0));

  const kutu = new THREE.Box3(), merkez = new THREE.Vector3();
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tanitim = an.tanitim ? tanitimKur(an, parcalar, tasiyici, kap, azHareket) : null;
  if (tanitim) {
    basa.remove();
    kap.append(tanitim.panel);
    basaDon = () => tanitim.git(0);
  }
  basaDon();
  basa.addEventListener("click", basaDon);
  /* kullanıcı sahneyi elle çevirirse tanıtım durur, kamerayı o yönetir */
  s.kontrol.addEventListener("start", () => tanitim?.durdur());

  let bagliydi = false;
  s.guncelle = (dt, t) => {
    /* ders sayfasından çıkıldıysa (kap belgeden düştü) döngüyü durdur */
    if (kap.isConnected) bagliydi = true; else if (bagliydi) { s.kapat(); return; }
    let etiketHedef: THREE.Object3D | null = vurgulanan;
    if (tanitim) {
      const k = tanitim.ilerle(dt, t);
      if (k) kameraKoy(k[0], k[1]);
      etiketHedef = tanitim.hedef();
      if (etiket) etiket.textContent = tanitim.etiket();
    } else if (!azHareket) {
      if (an.hareket === "salinim") tasiyici.position.z = Math.sin(t * 0.9) * 0.03;
      if (an.hareket === "nabiz") for (const m of parlayan) m.emissiveIntensity = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 3));
    }
    if (etiket && etiketHedef) {
      kutu.setFromObject(etiketHedef).getCenter(merkez); merkez.project(s.kamera);
      const w = tuval.clientWidth, h = tuval.clientHeight;
      /* etiket çerçevenin içinde kalır */
      const ew = etiket.offsetWidth, x = Math.min(Math.max((merkez.x * 0.5 + 0.5) * w, ew / 2 + 6), w - ew / 2 - 6);
      const y = Math.min(Math.max((-merkez.y * 0.5 + 0.5) * h - 34, 6), h - 40);
      etiket.style.transform = `translate(${x - ew / 2}px, ${y}px)`;
      etiket.hidden = merkez.z > 1;
    }
    kap.dataset.hazir = "1";
    kap.dataset.kamera = s.kamera.position.toArray().map((v) => v.toFixed(3)).join(",");
  };
  return { kap, basaDon, kapat: () => s.kapat() };
}

/* Sahneli tanıtım: adımlar zamanla ilerler; parçalar ayrılıp birleşir, vurgulanan parça parlar, kamera adımın açısına kayar.
   Az hareket isteyen kullanıcıda kendiliğinden oynamaz: adım düğmeleriyle gezilir ve her adım hemen yerine oturur. */
const ADIM_SURESI = 3.4;
const GECIS = 1.1;
/** parça grubunun ayrık (patlatılmış) görünümdeki kayması, model biriminde (mm) */
const AYRIK: Record<string, [number, number, number]> = {
  kart: [0, 70, 0], ledler: [0, 70, 0], isikSensoru: [0, 70, 0],
  ultrasonik: [55, 10, 0], cizgiSensoru: [35, -8, 0], motorlar: [0, 0, 0]
};
const yumusak = (x: number) => { const k = Math.min(Math.max(x, 0), 1); return k * k * (3 - 2 * k); };

function tanitimKur(an: SahneAni, parcalar: Record<string, THREE.Group>, tasiyici: THREE.Group, kap: HTMLElement, azHareket: boolean) {
  const adimlar = an.tanitim as TanitimAdimi[];
  /* parçaların özgün yerleri; tekerler grubunun iki çocuğu yana açılır */
  const yer = new Map<THREE.Object3D, THREE.Vector3>();
  const kayma = new Map<THREE.Object3D, THREE.Vector3>();
  for (const [ad, g] of Object.entries(parcalar)) {
    if (ad === "tekerler") for (const c of g.children) { yer.set(c, c.position.clone()); kayma.set(c, new THREE.Vector3(0, 0, Math.sign(c.position.z || 1) * 45)); }
    else { yer.set(g, g.position.clone()); kayma.set(g, new THREE.Vector3(...(AYRIK[ad] ?? [0, 0, 0]))); }
  }
  /* her parçanın malzemeleri kendine kopyalanır ki parlama başka parçaya geçmesin */
  const parlak = new Map<string, THREE.MeshStandardMaterial[]>();
  for (const [ad, g] of Object.entries(parcalar)) {
    const liste: THREE.MeshStandardMaterial[] = [];
    g.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      const kopya = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => { const c = (x as THREE.MeshStandardMaterial).clone(); c.emissive = new THREE.Color(0xe3262f); c.emissiveIntensity = 0; liste.push(c); return c; });
      m.material = Array.isArray(m.material) ? kopya : kopya[0];
    });
    parlak.set(ad, liste);
  }
  const tabanY = tasiyici.position.y;

  const panel = el("div", "sa-tanitim");
  const oynat = el("button", "s2-dugme s2-dugme--kucuk sa-oynat", { type: "button" }) as HTMLButtonElement;
  const noktalar = el("div", "sa-adimlar", { role: "group", "aria-label": "Tanıtım adımları" });
  const dugmeler = adimlar.map((a, i) => {
    const b = el("button", "sa-adim", { type: "button", "aria-label": `${i + 1}. adım: ${a.etiket}`, title: a.etiket }) as HTMLButtonElement;
    b.addEventListener("click", () => git(i));
    noktalar.append(b); return b;
  });
  panel.append(oynat, noktalar);

  let simdiki = 0, gecen = 0, oynuyor = !azHareket, anlik = true, kameraSerbest = false;
  let ayrik = adimlar[0].ayrik as number;
  const kameraBas = { k: new THREE.Vector3(), h: new THREE.Vector3() };
  const kameraCikti: [number[], number[]] = [[0, 0, 0], [0, 0, 0]];
  const kutu = new THREE.Box3(), parcaKutusu = new THREE.Box3();
  /* adımın kamerası: vurgulanan parçaların (yoksa bütün robotun) ortasına, adımın açısından bakar; parçalar hareket ettikçe izler */
  const kameraHedef = (a: TanitimAdimi) => {
    const [k, h] = aciBul(an.robot, a.aci);
    const yon = new THREE.Vector3(k[0] - h[0], k[1] - h[1], k[2] - h[2]);
    const uzaklik = yon.length() * (a.parcalar?.length ? 0.85 : a.ayrik ? 1.4 : 1);
    kutu.makeEmpty();
    if (a.parcalar?.length) for (const ad of a.parcalar) { const g = parcalar[ad]; if (g) kutu.union(parcaKutusu.setFromObject(g)); }
    if (kutu.isEmpty()) kutu.setFromObject(tasiyici);
    const hv = kutu.getCenter(new THREE.Vector3());
    if (!a.parcalar?.length) hv.x = a.surus ? hv.x * 0.5 : hv.x;
    return { k: hv.clone().addScaledVector(yon.normalize(), uzaklik), h: hv };
  };
  const dugmeYaz = () => {
    oynat.textContent = oynuyor ? "Durdur" : simdiki === adimlar.length - 1 && gecen >= ADIM_SURESI ? "Yeniden oynat" : "Oynat";
    oynat.setAttribute("aria-pressed", String(oynuyor));
    dugmeler.forEach((b, i) => { b.classList.toggle("etkin", i === simdiki); if (i === simdiki) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    kap.dataset.adim = String(simdiki);
  };
  function git(i: number) {
    kameraBas.k.fromArray(kameraCikti[0]); kameraBas.h.fromArray(kameraCikti[1]);
    simdiki = i; gecen = 0; kameraSerbest = false;
    if (azHareket) anlik = true;
    dugmeYaz();
  }
  oynat.addEventListener("click", () => {
    if (oynuyor) oynuyor = false;
    else { oynuyor = true; kameraSerbest = false; if (simdiki === adimlar.length - 1 && gecen >= ADIM_SURESI) { anlik = false; git(0); } }
    dugmeYaz();
  });
  if (azHareket) oynat.hidden = true;

  const geciciK = new THREE.Vector3(), geciciH = new THREE.Vector3();
  return {
    panel,
    git: (i: number) => { anlik = true; git(i); },
    durdur: () => { oynuyor = false; kameraSerbest = true; dugmeYaz(); },
    etiket: () => adimlar[simdiki].etiket,
    hedef: () => {
      const p = adimlar[simdiki].parcalar;
      return p?.length ? parcalar[p[0]] ?? null : null;
    },
    /** her karede çağrılır; kameranın o anki yerini döndürür (kullanıcı elle çevirdiyse null) */
    ilerle(dt: number, t: number): [number[], number[]] | null {
      const a = adimlar[simdiki];
      gecen += dt;
      if (oynuyor && gecen >= ADIM_SURESI) {
        if (simdiki < adimlar.length - 1) { anlik = false; git(simdiki + 1); }
        else { oynuyor = false; dugmeYaz(); }
      }
      const g = anlik ? 1 : yumusak(gecen / GECIS);
      let anlikKamera = anlik;
      /* parçalar: ayrıklık hedefe doğru yaklaşır */
      const hedefAyrik = a.ayrik;
      ayrik = anlik ? hedefAyrik : ayrik + (hedefAyrik - ayrik) * Math.min(1, dt * 2.6);
      if (Math.abs(ayrik - hedefAyrik) < 0.002) ayrik = hedefAyrik;
      for (const [o, p] of yer) o.position.copy(p).addScaledVector(kayma.get(o) as THREE.Vector3, ayrik);
      /* ayrıkken robot havaya kalkar ki çizgi sensörü zemine girmesin */
      tasiyici.position.y = tabanY + 0.04 * ayrik;
      /* sürüş: son adımda robot ileri gidip geri gelir */
      tasiyici.position.x = a.surus && !azHareket ? Math.sin(Math.min(gecen / ADIM_SURESI, 1) * Math.PI) * 0.12 : 0;
      /* ilk adımda robot kendi çevresinde yavaşça döner */
      tasiyici.rotation.y = simdiki === 0 && !azHareket ? Math.sin(t * 0.6) * 0.35 : tasiyici.rotation.y * 0.9;
      /* parlama */
      const vurgu = new Set(a.parcalar ?? []);
      const nabiz = azHareket ? 0.4 : 0.22 + 0.25 * (0.5 + 0.5 * Math.sin(t * 3));
      for (const [ad, liste] of parlak) { const hedef = vurgu.has(ad) ? nabiz : 0; for (const m of liste) m.emissiveIntensity += (hedef - m.emissiveIntensity) * (anlik ? 1 : Math.min(1, dt * 6)); }
      if (anlik) { anlik = false; gecen = Math.max(gecen, GECIS); }
      if (kameraSerbest) return null;
      const son = kameraHedef(a);
      if (anlikKamera) { kameraBas.k.copy(son.k); kameraBas.h.copy(son.h); anlikKamera = false; }
      geciciK.lerpVectors(kameraBas.k, son.k, g); geciciH.lerpVectors(kameraBas.h, son.h, g);
      kameraCikti[0] = geciciK.toArray(); kameraCikti[1] = geciciH.toArray();
      return kameraCikti;
    }
  };
}

export const SAHNE_STILI = `
.sa{position:relative;width:100%;height:100%;overflow:hidden;border-radius:inherit}
.sa-tuval{position:absolute;inset:0}
.sa-tuval canvas{width:100% !important;height:100% !important;display:block;touch-action:none}
.sa-etiket{position:absolute;left:0;top:0;padding:4px 10px;border-radius:999px;background:var(--sra2-sari);color:var(--sra2-murekkep);font:800 13px var(--sra2-yazi);white-space:nowrap;pointer-events:none;box-shadow:0 3px 0 var(--sra2-sari-taban)}
.sa-basa{position:absolute;right:10px;bottom:10px}
.sa-tanitim{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;gap:12px;pointer-events:none}
.sa-tanitim>*{pointer-events:auto}
.sa-adimlar{display:flex;gap:6px;flex:1;max-width:320px}
.sa-adim{flex:1;height:10px;min-width:18px;border:0;border-radius:999px;background:rgba(255,255,255,.35);cursor:pointer;padding:0}
.sa-adim.etkin{background:var(--sra2-sari)}
.sa-adim:focus-visible{outline:3px solid #fff;outline-offset:2px}
.sa--yedek img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.sa--yedek figcaption{position:absolute;left:10px;right:10px;bottom:10px;padding:8px 12px;border-radius:12px;background:rgba(23,20,74,.82);color:#fff;font-weight:700;font-size:14px;line-height:1.35}
`;
