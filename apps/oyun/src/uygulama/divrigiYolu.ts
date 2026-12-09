/* 3. perdenin dünyada çalışan düzenekleri: kar labirentinde küçük mBot, madende vagonun park sensörü,
   eski galeride mBot'un ultrasonik gözü, Ulu Camii'nin batı kapısında ziyaretçi panosu.
   Oyunun kendisine yalnız dar bir bağlamla dokunur (kamera, kilit, kare kare işler, laboratuvarı açma). */
import * as THREE from "three";
import type { Bolge } from "../bolge/bolge";
import type { LabAdi, UygulamaAdi } from "../gorev/tipler";
import type { LabKaydi } from "../lab/kabuk/lab";
import type { Karakter, KarakterModeli } from "../karakter/kahraman";
import { el } from "../arayuz/el";

export interface UygulamaBaglami {
  aktif(): Bolge;
  kok: HTMLElement;
  bildir(m: string): void;
  lab(lab: LabAdi): Promise<void>;
  diyalog(id: string): Promise<void>;
  bitti(id: UygulamaAdi): void;
  kilitliyken<T>(f: () => Promise<T>): Promise<T>;
  kareKare(f: (dt: number, t: number) => boolean): Promise<void>;
  kamera(konum: THREE.Vector3, bak: THREE.Vector3, sure?: number): Promise<void>;
  /** kamerayı her kare bir yere koyar (kovalayan çekim) */
  kameraKoy(konum: THREE.Vector3, bak: THREE.Vector3): void;
  kameraBirak(): void;
  program(lab: LabAdi): LabKaydi | undefined;
  nesne(ad: string): THREE.Object3D | undefined;
  kisi(model: KarakterModeli): Promise<Karakter>;
  /** bölgenin gece/gündüz ayarı (0 gündüz) */
  gece(g?: number): number;
}

/** dünyadaki buzzer: kare dalga, çok kısık */
class Ses {
  private s: { ctx: AudioContext; osc: OscillatorNode } | null = null;
  cal(f: number | null) {
    try {
      if (f === null) { this.dur(); return; }
      if (!this.s) { const ctx = new AudioContext(), osc = ctx.createOscillator(), k = ctx.createGain(); osc.type = "square"; k.gain.value = 0.03; osc.connect(k).connect(ctx.destination); osc.start(); this.s = { ctx, osc }; }
      this.s.osc.frequency.value = Math.max(40, Math.min(6000, f));
    } catch { /* ses yoksa sessiz */ }
  }
  dur() { if (this.s) { try { this.s.osc.stop(); void this.s.ctx.close(); } catch { /* yok */ } this.s = null; } }
}

const panelKur = (b: UygulamaBaglami, yazi: string) => {
  const durum = el("p", "mors-durum", {}, yazi), ek = el("div", "mors-isaretler");
  const panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum, ek);
  b.kok.append(panel);
  return { panel, durum, ek };
};

/** küçük ya da büyük mBot modeli (gövde +X'e bakar) */
async function mbotModeli(olcek: number) {
  const { mbot } = await import("@sra/sahne/mbot");
  const m = mbot(); m.kok.scale.setScalar(0.001 * (17 * olcek / 0.17));
  m.kok.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return m.kok;
}

export class DivrigiYolu {
  constructor(private b: UygulamaBaglami) {}

  /* ---------------- yayla: kar labirenti ---------------- */
  async labirent() {
    const b = this.b, bolge = b.aktif();
    const [{ calistir, LABIRENT_PISTI }, { kodKontrolcusu }, { labirentDunya }] = await Promise.all([import("../lab/cizgi"), import("../lab/mbot/mbot"), import("../bolgeler/yayla/yayla")]);
    const kod = b.program("labirent")?.kod?.kod ?? "";
    let iz;
    try { iz = calistir(LABIRENT_PISTI, kodKontrolcusu(kod), 40); }
    catch (h) { b.bildir("Küçük mBot'un programı çalışmıyor: " + (h instanceof Error ? h.message : String(h))); await b.lab("labirent"); return; }
    const robot = await mbotModeli(0.12);
    /* sırtında sensör kutusu */
    const kutu = new THREE.Mesh(new THREE.BoxGeometry(60, 50, 80), new THREE.MeshStandardMaterial({ color: 0xc89a5a, roughness: 0.9 })); kutu.position.set(-10, 110, 0); robot.add(kutu);
    bolge.sahne.add(robot);
    const koy = (d: { x: number; y: number; a: number }) => { const p = labirentDunya(d.x, d.y); robot.position.set(p.x, bolge.yukseklik(p.x, p.z) + 0.05, p.z); robot.rotation.y = d.a; };
    koy(iz.iz[0]);
    const { panel, durum } = panelKur(b, "Küçük mBot depodan çıktı…");
    await b.kilitliyken(async () => {
      try {
        const orta = labirentDunya(70, 18);
        await b.kamera(orta.clone().add(new THREE.Vector3(2, 0, 13)).setY(bolge.yukseklik(orta.x, orta.z) + 13), orta.clone().setY(bolge.yukseklik(orta.x, orta.z)));
        const n = iz.iz.length;
        await b.kareKare((_dt, t) => { const i = Math.min(n - 1, Math.floor(t / 40)); koy(iz.iz[i]); return i >= n - 1 && t > n * 40 + 500; });
        durum.textContent = iz.sonuc === "tamam" ? "Küçük mBot istasyona vardı!" : iz.sonuc === "cikti" ? "Küçük mBot kar setine takıldı." : "Küçük mBot yolda kaldı.";
        await b.kareKare((_dt, t) => t > 1200);
      } finally { panel.remove(); b.kameraBirak(); }
    });
    bolge.sahne.remove(robot);
    if (iz.sonuc === "tamam") { b.bitti("labirent"); return; }
    await b.diyalog("labirent-cikti");
    await b.lab("labirent");
  }

  /* ---------------- maden: göçük ve vagon ---------------- */
  /** göçük yığını ve madenin süsleri (bir kez) */
  madenSusle(bolge: Bolge, gocuk: [number, number]) {
    if (bolge.sahne.getObjectByName("gocuk")) return;
    const g = new THREE.Group(); g.name = "gocuk";
    const kaya = new THREE.MeshStandardMaterial({ color: 0x7b6a5c, roughness: 0.95, flatShading: true }), demir = new THREE.MeshStandardMaterial({ color: 0x7b3a26, roughness: 0.95, flatShading: true });
    let t = 5; const r = () => ((t = (t * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 14; i++) {
      const s = 0.5 + r() * 0.9, m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 3 ? kaya : demir);
      m.position.set((r() - 0.7) * 2.6, s * 0.4 + (i > 9 ? 0.8 : 0), (r() - 0.5) * 3.2); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = m.receiveShadow = true; g.add(m);
    }
    g.position.set(gocuk[0], bolge.yukseklik(gocuk[0], gocuk[1]), gocuk[1]);
    bolge.sahne.add(g);
  }

  async vagon() {
    const b = this.b, bolge = b.aktif();
    const [{ DunyaDuzenegi }, { VAGON_HATTI, GOCUK }] = await Promise.all([import("../lab/dunya"), import("../veri/bolgeler/maden")]);
    this.madenSusle(bolge, GOCUK);
    const kur = () => DunyaDuzenegi.kur(b.program("park"));
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) { b.bildir(`Park sensörün çalışmıyor: ${d.hata} Madencinin masasında düzelt.`); await b.lab("park"); d = kur(); if (!(d instanceof DunyaDuzenegi)) return; }
    const duzenek = d, vagon = b.nesne("vagon"); if (!vagon) return;
    const [bas, son] = VAGON_HATTI, yon = new THREE.Vector3(son[0] - bas[0], 0, son[1] - bas[1]).normalize();
    const BAS_X = 26, ON = 0.95, YUZ = GOCUK[0] + 1.5;
    let x = BAS_X, v = 0, fren = false, surekli = 0, ilkSurekli: number | null = null, sonuc: "tamam" | "erken" | "carpti" | null = null;
    const ses = new Ses();
    const { panel, durum, ek } = panelKur(b, "Vagon iniyor: bipleri dinle…");
    const yerlestir = () => { vagon.position.set(x, bolge.yukseklik(x, bas[1]) + 0.02, bas[1]); vagon.rotation.y = Math.atan2(yon.x, yon.z); };
    yerlestir();
    await b.kilitliyken(async () => {
      try {
        const orta = new THREE.Vector3((BAS_X + YUZ) / 2 - 6, 0, bas[1]);
        await b.kamera(orta.clone().add(new THREE.Vector3(4, 0, 13)).setY(bolge.yukseklik(orta.x, orta.z) + 5.5), orta.clone().setY(bolge.yukseklik(orta.x, orta.z) + 0.8));
        await b.kareKare((dt, t) => {
          const bosluk = x - ON - YUZ;
          /* gerçek uzaklık oyunda kısaltılmış: 1 m = 4 cm sensör ölçüsü (10 cm'de 2,5 m, 50 cm'de 12,5 m) */
          duzenek.mesafe(Math.max(2, Math.min(200, bosluk * 4)));
          duzenek.ilerlet(dt * 1000);
          const f = duzenek.buzzer;
          ses.cal(f);
          ek.textContent = f ? "♪ " + (surekli > 0.25 ? "sürekli" : "bip") : "";
          surekli = f ? surekli + dt : 0;
          /* madenci sürekli ötüşü duyunca freni çeker */
          if (!fren && surekli > 0.3) { fren = true; ilkSurekli = bosluk; durum.textContent = "Sürekli ötüyor: Osman Usta freni çekti!"; }
          const hedef = fren ? 0 : 2.2;
          v = fren ? Math.max(0, v - 3 * dt) : Math.min(hedef, v + 0.8 * dt);
          x -= v * dt;
          if (x - ON <= YUZ) { x = YUZ + ON; sonuc = "carpti"; }
          yerlestir();
          const cam = new THREE.Vector3(x - 4, 0, bas[1] + 9); b.kameraKoy(cam.setY(bolge.yukseklik(cam.x, cam.z) + 4.5), new THREE.Vector3(x - 6, bolge.yukseklik(x, bas[1]) + 0.8, bas[1]));
          if (sonuc) return true;
          if (fren && v === 0) { sonuc = ilkSurekli !== null && ilkSurekli > 4.6 ? "erken" : "tamam"; return true; }
          return t > 40000;
        });
        ses.dur();
        durum.textContent = sonuc === "tamam" ? "Vagon göçüğün dibinde durdu!" : sonuc === "erken" ? "Vagon göçüğe varmadan, yolun ortasında durdu." : "Vagon göçüğe dayandı!";
        await b.kareKare((_dt, t) => t > 1400);
      } finally { ses.dur(); panel.remove(); b.kameraBirak(); }
    });
    /* vagon başa döner */
    x = BAS_X; yerlestir();
    if (sonuc === "tamam") { b.bitti("park"); return; }
    await b.diyalog(sonuc === "erken" ? "vagon-erken" : "vagon-carpti");
    await b.lab("park");
  }

  /* ---------------- maden: eski galeri ---------------- */
  async galeri() {
    const b = this.b, bolge = b.aktif();
    const [{ calistir, koridorCiz }, { kodKontrolcusu }, { GALERI }] = await Promise.all([import("../lab/cizgi"), import("../lab/mbot/mbot"), import("../veri/bolgeler/maden")]);
    /* dünyadaki galeri masadakilerden uzun: süreyle yazılan program burada tutmaz */
    const P = koridorCiz([0, 0], 0, [170], 30, { tema: "tunel", hedefDur: [4, 25] });
    const kod = b.program("tunel")?.kod?.kod ?? "";
    let iz;
    try { iz = calistir(P, kodKontrolcusu(kod), 60); }
    catch (h) { b.bildir("mBot'un programı çalışmıyor: " + (h instanceof Error ? h.message : String(h))); await b.lab("tunel"); return; }
    const K = 0.12, ag = bolge.yer("galeri")!;
    const y0 = bolge.yukseklik(GALERI[0], GALERI[1]) - 40;
    /* galerinin içi: toprağın altında, dışarıyla görüşmeyen kapalı bir koridor */
    const tunel = new THREE.Group(); tunel.name = "galeri-ici";
    const L = 170 * K, W = 30 * K, H = 3.2, O = new THREE.Vector3(ag.x, y0, ag.z);
    const kaya = new THREE.MeshStandardMaterial({ color: 0x3a3029, roughness: 1, side: THREE.DoubleSide }), tahta = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.95 });
    const kutu = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.receiveShadow = true; tunel.add(k); return k; };
    kutu(L + 11, 0.2, W, L / 2 - 2.5, -0.1, 0, kaya); kutu(L + 11, 0.2, W, L / 2 - 2.5, H, 0, kaya);
    kutu(L + 11, H, 0.2, L / 2 - 2.5, H / 2, -W / 2, kaya); kutu(L + 11, H, 0.2, L / 2 - 2.5, H / 2, W / 2, kaya);
    kutu(0.2, H, W, -8, H / 2, 0, kaya); kutu(0.2, H, W, L + 3, H / 2, 0, kaya);
    for (let x = 0; x < L; x += 2.4) { kutu(0.25, H, 0.25, x, H / 2, -W / 2 + 0.2, tahta); kutu(0.25, H, 0.25, x, H / 2, W / 2 - 0.2, tahta); kutu(0.25, 0.25, W, x, H - 0.15, 0, tahta); }
    for (const z of [-0.36, 0.36]) kutu(L + 6, 0.08, 0.07, L / 2 - 3, 0.05, z, new THREE.MeshStandardMaterial({ color: 0x5d5f63, metalness: 0.6, roughness: 0.4 }));
    /* göçük */
    const tas = new THREE.MeshStandardMaterial({ color: 0x6e5d50, roughness: 1, flatShading: true });
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + (i % 3) * 0.25, 0), tas); m.position.set(L + 0.4 + (i % 4) * 0.35, 0.3 + Math.floor(i / 4) * 0.7, -W / 2 + 0.4 + ((i * 7) % 10) / 10 * (W - 0.8)); tunel.add(m); }
    kutu(1.2, H, W, L + 1.2, H / 2, 0, tas);
    const ortam = new THREE.PointLight(0xffa24a, 6, 9, 1.4); ortam.position.set(-4, 2.6, 0); tunel.add(ortam);
    tunel.position.copy(O); bolge.sahne.add(tunel);
    const robot = await mbotModeli(K);
    const far = new THREE.SpotLight(0xfff1c8, 40, 14, 0.5, 0.5, 1.2); far.position.set(80, 60, 0); far.target.position.set(400, 0, 0); robot.add(far, far.target);
    tunel.add(robot);
    const koy = (d: { x: number; y: number; a: number }) => { robot.position.set(d.x * K, 0.02, -d.y * K); robot.rotation.y = d.a; };
    koy(iz.iz[0]);
    const { panel, durum, ek } = panelKur(b, "mBot galeriye girdi…");
    let son = iz.iz[iz.iz.length - 1];
    await b.kilitliyken(async () => {
      try {
        const n = iz.iz.length;
        await b.kareKare((_dt, t) => {
          const i = Math.min(n - 1, Math.floor(t / 40)), d = iz.iz[i]; koy(d);
          const p = robot.getWorldPosition(new THREE.Vector3());
          b.kameraKoy(new THREE.Vector3(p.x - 3.2, O.y + 2.2, p.z + 0.6), new THREE.Vector3(p.x + 4, O.y + 0.6, p.z));
          ek.textContent = d.uzaklik !== undefined ? `Sensör: ${Math.round(d.uzaklik)} cm` : "";
          son = d;
          return i >= n - 1 && t > n * 40 + 600;
        });
        durum.textContent = iz.sonuc === "tamam" ? `mBot göçüğün ${Math.round(son.uzaklik ?? 0)} cm önünde durdu. Göçük girişten ${Math.round((son.x * K + 2) * 10) / 10} m içeride!` : iz.sonuc === "carpti" ? "mBot göçüğe çarptı!" : "mBot göçüğe varmadan durdu.";
        await b.kareKare((_dt, t) => t > 1800);
      } finally { panel.remove(); b.kameraBirak(); }
    });
    bolge.sahne.remove(tunel);
    if (iz.sonuc === "tamam") { b.bitti("tunel"); return; }
    await b.diyalog("galeri-carpti");
    await b.lab("tunel");
  }

  /* ---------------- Divriği: batı kapısının panosu ---------------- */
  private panoNesnesi: { kok: THREE.Group; tuval: HTMLCanvasElement; doku: THREE.CanvasTexture; golge: THREE.Mesh } | null = null;
  /** panonun direği ve LCD'si, kapının gölgesi (bir kez kurulur) */
  panoKur(bolge: Bolge, pano: THREE.Vector3, kapi: [number, number], bati: [number, number]) {
    if (this.panoNesnesi && this.panoNesnesi.kok.parent === bolge.sahne) return this.panoNesnesi;
    const kok = new THREE.Group(); kok.name = "kapi-panosu";
    const tahta = new THREE.MeshStandardMaterial({ color: 0x5b3f2a, roughness: 0.9 });
    const direk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.14), tahta); direk.position.y = 0.75; kok.add(direk);
    const kasa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.12), new THREE.MeshStandardMaterial({ color: 0x1d6a3a, roughness: 0.6 })); kasa.position.y = 1.62; kok.add(kasa);
    const tuval = document.createElement("canvas"); tuval.width = 512; tuval.height = 128;
    const doku = new THREE.CanvasTexture(tuval); doku.colorSpace = THREE.SRGBColorSpace;
    const ekran = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.3), new THREE.MeshBasicMaterial({ map: doku })); ekran.position.set(0, 1.62, 0.065); kok.add(ekran);
    const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.06), new THREE.MeshStandardMaterial({ color: 0x2366b8 })); sensor.position.set(0, 1.25, 0.08); kok.add(sensor);
    kok.position.set(pano.x, bolge.yukseklik(pano.x, pano.z), pano.z);
    /* pano batıdan gelen ziyaretçiye bakar */
    kok.rotation.y = Math.atan2(bati[0], bati[1]);
    bolge.sahne.add(kok);
    /* kapının yüzündeki gölge: ikindi güneşinde belirir */
    const gt = document.createElement("canvas"); gt.width = 128; gt.height = 256;
    const c = gt.getContext("2d")!;
    c.fillStyle = "rgba(20,14,8,0.8)";
    c.beginPath(); c.ellipse(64, 46, 17, 20, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(40, 70); c.quadraticCurveTo(64, 60, 88, 70); c.lineTo(96, 200); c.quadraticCurveTo(64, 214, 32, 200); c.closePath(); c.fill();
    c.fillRect(30, 96, 68, 22);
    const golge = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gt), transparent: true, opacity: 0, depthWrite: false }));
    const kx = kapi[0] + bati[0] * 1.3, kz = kapi[1] + bati[1] * 1.3;
    golge.position.set(kx, bolge.yukseklik(kapi[0], kapi[1]) + 2.6, kz); golge.rotation.y = Math.atan2(bati[0], bati[1]); golge.name = "kapi-golgesi";
    bolge.sahne.add(golge);
    this.panoNesnesi = { kok, tuval, doku, golge };
    this.ekranCiz(null);
    return this.panoNesnesi;
  }
  /** LCD'nin dünyadaki görüntüsü */
  ekranCiz(lcd: { satirlar: string[]; isik: boolean } | null) {
    const p = this.panoNesnesi; if (!p) return;
    const c = p.tuval.getContext("2d")!;
    c.fillStyle = lcd?.isik ? "#a6d24a" : "#34431f"; c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#13260b"; c.font = "600 44px ui-monospace, Menlo, Consolas, monospace"; c.textBaseline = "middle";
    (lcd?.satirlar ?? ["", ""]).slice(0, 2).forEach((s, i) => c.fillText(s.slice(0, 16), 18, 34 + i * 60));
    p.doku.needsUpdate = true;
  }

  async pano() {
    const b = this.b, bolge = b.aktif();
    const [{ DunyaDuzenegi }, { BATI_KAPI, BATI }] = await Promise.all([import("../lab/dunya"), import("../veri/bolgeler/divrigi")]);
    const kur = () => DunyaDuzenegi.kur(b.program("pano"), { isik: 150 });
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) { b.bildir(`Panon çalışmıyor: ${d.hata} Masada düzelt.`); await b.lab("pano"); d = kur(); if (!(d instanceof DunyaDuzenegi)) return; }
    const duzenek = d, yer = bolge.yer("pano")!;
    const P = this.panoKur(bolge, yer, BATI_KAPI, BATI);
    /* iki ziyaretçi: yoldan panoya gelir, bakar, kapıya yürür */
    const ziyaretciler = await Promise.all((["koylu-kadin-2", "koylu-erkek-1"] as KarakterModeli[]).map((m) => b.kisi(m)));
    const bati = new THREE.Vector3(BATI[0], 0, BATI[1]), yan = new THREE.Vector3(0.469, 0, -0.883);
    const nokta = (d_: number, y_: number) => yer.clone().addScaledVector(bati, d_).addScaledVector(yan, y_);
    const rotalar = [[nokta(14, 6), nokta(1.4, 0.3), nokta(-1.5, -4)], [nokta(14, -5), nokta(1.5, -0.3), nokta(-1.5, -6)]];
    ziyaretciler.forEach((z, i) => { const p = rotalar[i][0]; z.kok.position.set(p.x, bolge.yukseklik(p.x, p.z), p.z); z.kok.visible = false; bolge.sahne.add(z.kok); });
    const gorulen = { hosgeldiniz: false, golge: false, yil: false, sayilar: [] as number[] };
    const tus = el("button", "mors-tus", { type: "button", "aria-label": "Panonun butonuna bas" }, "BAS");
    let basili = false, basildi = false;
    const bas = (v: boolean) => { basili = v; if (v) basildi = true; tus.classList.toggle("basili", v); };
    tus.addEventListener("pointerdown", (e) => { e.preventDefault(); bas(true); });
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) tus.addEventListener(t, () => bas(false));
    const asagi = (e: KeyboardEvent) => { if (e.code === "KeyE" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); if (!e.repeat) bas(true); } };
    const yukari = (e: KeyboardEvent) => { if (e.code === "KeyE" || e.code === "Space") { e.preventDefault(); e.stopPropagation(); bas(false); } };
    const { panel, durum, ek } = panelKur(b, "Öğle vakti: kapı gölgede. Ziyaretçiler geliyor…");
    const gece0 = b.gece();
    let evre: "ogle" | "ikindi" | "buton" = "ogle", buttonSure = 0;
    await b.kilitliyken(async () => {
      try {
        const kam = nokta(9, 7.5);
        await b.kamera(kam.clone().setY(bolge.yukseklik(kam.x, kam.z) + 3.6), nokta(0, -1.5).setY(bolge.yukseklik(yer.x, yer.z) + 1.8));
        await b.kareKare((dt, t) => {
          /* ziyaretçilerin yürüyüşü: ilki 0–9 sn, ikincisi 8–17 sn */
          let enYakin = 400;
          ziyaretciler.forEach((z, i) => {
            const t0 = i * 8000, r = rotalar[i], u = (t - t0) / 1000;
            if (u < 0 || u > 11) { z.kok.visible = false; z.hiz = 0; return; }
            z.kok.visible = true;
            const [a, bb, c] = r, ab = a.distanceTo(bb), bc = bb.distanceTo(c), hiz = 2.2;
            let p: THREE.Vector3, hedef: THREE.Vector3;
            if (u * hiz < ab) { p = a.clone().lerp(bb, (u * hiz) / ab); hedef = bb; z.hiz = 1.3; }
            else if (u < ab / hiz + 2.2) { p = bb.clone(); hedef = yer; z.hiz = 0; }
            else { const s = Math.min(1, ((u - ab / hiz - 2.2) * hiz) / bc); p = bb.clone().lerp(c, s); hedef = c; z.hiz = s < 1 ? 1.3 : 0; if (s >= 1) z.kok.visible = false; }
            z.kok.position.set(p.x, bolge.yukseklik(p.x, p.z), p.z);
            z.kok.rotation.y = Math.atan2(hedef.x - p.x, hedef.z - p.z);
            z.animasyon(dt, t / 1000);
            if (z.kok.visible) enYakin = Math.min(enYakin, Math.hypot(p.x - yer.x, p.z - yer.z));
          });
          /* sensör ölçüsü: 1 m = 30 cm (5 m'de 150 cm) */
          duzenek.mesafe(Math.max(2, Math.min(200, enYakin * 30)));
          if (evre === "ogle" && t > 19500) { evre = "ikindi"; durum.textContent = "İkindi: güneş batı kapısına döndü…"; duzenek.ortam({ isik: 20000 }); }
          if (evre === "ikindi") { b.gece(Math.min(0.32, b.gece() + dt * 0.1)); (P.golge.material as THREE.MeshBasicMaterial).opacity = Math.min(0.75, (P.golge.material as THREE.MeshBasicMaterial).opacity + dt * 0.3); }
          if (evre === "ikindi" && t > 26000) { evre = "buton"; durum.textContent = "Bir ziyaretçi bilgi istiyor: panonun butonuna bas (E ya da BAS)."; b.kok.append(tus); addEventListener("keydown", asagi, true); addEventListener("keyup", yukari, true); }
          duzenek.buton(basili);
          duzenek.ilerlet(dt * 1000);
          const lcd = duzenek.lcd; this.ekranCiz(lcd);
          const yazi = (lcd?.isik ? lcd.satirlar.join(" ") : "").toLocaleLowerCase("tr");
          if (evre === "ogle" && yazi.includes("hos geldiniz")) gorulen.hosgeldiniz = true;
          if (evre !== "ogle" && yazi.includes("golge")) gorulen.golge = true;
          if (basili && yazi.includes("1228")) gorulen.yil = true;
          const z = lcd?.isik ? lcd.satirlar.filter((s) => /ziyaret/i.test(s)).join(" ").match(/\d+/g) : null;
          if (z?.length) { const n = Number(z[z.length - 1]); if (gorulen.sayilar[gorulen.sayilar.length - 1] !== n) gorulen.sayilar.push(n); }
          ek.textContent = lcd?.isik ? lcd.satirlar.map((s) => s.trimEnd()).join(" · ") : "Ekran karanlık";
          if (evre === "buton" && basildi) buttonSure += dt;
          return (evre === "buton" && basildi && !basili && buttonSure > 1) || t > 120000;
        });
      } finally {
        panel.remove(); tus.remove(); removeEventListener("keydown", asagi, true); removeEventListener("keyup", yukari, true);
        for (const z of ziyaretciler) bolge.sahne.remove(z.kok);
        b.gece(gece0); b.kameraBirak();
      }
    });
    const sayac = gorulen.sayilar.length >= 2 && gorulen.sayilar[gorulen.sayilar.length - 1] - gorulen.sayilar[0] >= 2 && gorulen.sayilar[gorulen.sayilar.length - 1] - gorulen.sayilar[0] <= 3;
    const eksik = [!gorulen.hosgeldiniz && "\"Hos geldiniz\" yazmadı", !sayac && "iki ziyaretçiyi doğru saymadı", !gorulen.golge && "gölge vaktini haber vermedi", !gorulen.yil && "butona basınca 1228'i göstermedi"].filter(Boolean) as string[];
    if (!eksik.length) { b.bitti("pano"); return; }
    b.bildir("Pano: " + eksik.join("; ") + ".");
    (P.golge.material as THREE.MeshBasicMaterial).opacity = 0;
    await b.diyalog("pano-eksik");
    await b.lab("pano");
  }
}
