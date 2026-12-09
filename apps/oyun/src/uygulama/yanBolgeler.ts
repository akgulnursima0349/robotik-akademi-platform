/* Sivas'tan yan yolculukların dünyada çalışan düzenekleri: Gökpınar'da alabalık havuzunun seviye lambası,
   Balıklı Kaplıca'da sıcaklık panosu, Sivrialan'da kumandalı ezgi kutusu. Hepsi masada yazılan programla çalışır. */
import * as THREE from "three";
import type { UygulamaBaglami } from "./divrigiYolu";
import type { LabAdi } from "../gorev/tipler";
import { el } from "../arayuz/el";

/** dünyadaki buzzer sesi: kare dalga, kısık */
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
  const durum = el("p", "mors-durum", {}, yazi), ek = el("div", "mors-isaretler mors-isaretler--yazi");
  const panel = el("div", "mors", { role: "status", "aria-live": "polite" }, durum, ek);
  b.kok.append(panel);
  return { panel, durum, ek };
};

/** ezgi kutusunun çaldırdığı özgün dizi (do re mi sol mi re do sol) */
export const EZGI_DIZISI = ["1", "2", "3", "5", "3", "2", "1", "5"];
const NOTA_ADI: Record<string, string> = { "1": "do", "2": "re", "3": "mi", "4": "fa", "5": "sol", "6": "la", "7": "si" };

export class YanBolgeler {
  constructor(private b: UygulamaBaglami) {}

  private async duzenek(lab: LabAdi, ortam: Record<string, number> = {}) {
    const { DunyaDuzenegi } = await import("../lab/dunya");
    const kur = () => DunyaDuzenegi.kur(this.b.program(lab), ortam);
    let d = kur();
    if (!(d instanceof DunyaDuzenegi)) { this.b.bildir(`Düzenek çalışmıyor: ${d.hata} Masada düzelt.`); await this.b.lab(lab); d = kur(); if (!(d instanceof DunyaDuzenegi)) return null; }
    return d;
  }

  /* ---------------- Gökpınar: alabalık havuzu ---------------- */
  /** havuzun beton kenarı, suyu ve seviye lambasının direği (bölgeye girişte) */
  havuzKur() {
    const bolge = this.b.aktif(); if (bolge.sahne.getObjectByName("alabalik-havuzu")) return;
    const yer = bolge.yer("havuz"), direk = bolge.yer("seviye"); if (!yer || !direk) return;
    const g = new THREE.Group(); g.name = "alabalik-havuzu";
    const beton = new THREE.MeshStandardMaterial({ color: 0xb9b4a8, roughness: 0.9 });
    const y0 = bolge.yukseklik(yer.x, yer.z);
    const [U, V, H] = [8, 4, 0.7];
    for (const [w, d, x, z] of [[U + 0.4, 0.3, 0, -V / 2], [U + 0.4, 0.3, 0, V / 2], [0.3, V, -U / 2, 0], [0.3, V, U / 2, 0]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), beton); m.position.set(x, H / 2, z); m.castShadow = m.receiveShadow = true; g.add(m);
    }
    const dip = new THREE.Mesh(new THREE.BoxGeometry(U, 0.1, V), new THREE.MeshStandardMaterial({ color: 0x6d7a6e, roughness: 1 })); dip.position.y = 0.05; g.add(dip);
    const su = new THREE.Mesh(new THREE.BoxGeometry(U - 0.02, 1, V - 0.02), new THREE.MeshStandardMaterial({ color: 0x2bb5b0, roughness: 0.15, transparent: true, opacity: 0.78 }));
    su.name = "havuz-suyu"; g.add(su);
    /* alabalıklar */
    const balikMat = new THREE.MeshStandardMaterial({ color: 0x7a8a7a, roughness: 0.5, metalness: 0.2 });
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), balikMat); f.rotation.z = Math.PI / 2; f.name = "balik"; f.userData.faz = i * 0.7; g.add(f); }
    g.position.set(yer.x, y0, yer.z); g.rotation.y = 0.4;
    bolge.sahne.add(g);
    this.suYuksekligi(g, 0.95);
    /* seviye lambası: direk ve üç lamba */
    const L = new THREE.Group(); L.name = "seviye-lambasi";
    const dm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x6d7278, metalness: 0.5, roughness: 0.4 })); dm.position.y = 1.1; L.add(dm);
    const kutu = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.8, 0.22), new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6 })); kutu.position.y = 2.2; L.add(kutu);
    [0x3ac46a, 0xf2b51f, 0xe23b3b].forEach((r, i) => {
      const lamba = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), new THREE.MeshStandardMaterial({ color: r, emissive: r, emissiveIntensity: 0.05, roughness: 0.3 }));
      lamba.position.set(0, 2.45 - i * 0.25, 0.12); lamba.name = "lamba" + i; L.add(lamba);
    });
    L.position.set(direk.x, bolge.yukseklik(direk.x, direk.z), direk.z); L.rotation.y = 0.4;
    L.traverse((o) => { o.castShadow = true; });
    bolge.sahne.add(L);
  }
  private suYuksekligi(g: THREE.Object3D, seviye: number) {
    const su = g.getObjectByName("havuz-suyu"); if (!su) return;
    const h = 0.1 + seviye * 0.5; su.scale.y = h; su.position.y = 0.1 + h / 2 - 0.05;
  }
  private baliklar(g: THREE.Object3D, t: number, seviye: number) {
    g.traverse((o) => {
      if (o.name !== "balik") return;
      const f = o.userData.faz as number, a = t * 0.4 + f;
      o.position.set(Math.cos(a) * (2.4 - (f % 1)), 0.12 + seviye * 0.32, Math.sin(a * 1.3) * 1.2);
      o.rotation.y = -a - Math.PI / 2;
    });
  }
  private lambalar(yesil: number, sari: number, kirmizi: number) {
    const L = this.b.aktif().sahne.getObjectByName("seviye-lambasi"); if (!L) return;
    [yesil, sari, kirmizi].forEach((v, i) => { const m = (L.getObjectByName("lamba" + i) as THREE.Mesh).material as THREE.MeshStandardMaterial; m.emissiveIntensity = 0.05 + v * 2.4; });
  }

  /** su azalır (kapak tıkalı), lamba sarıya sonra kırmızıya döner; oyuncu kapağı açar, su dolar */
  async seviye() {
    const b = this.b, bolge = b.aktif();
    this.havuzKur();
    const d = await this.duzenek("seviye"); if (!d) return;
    const havuz = bolge.sahne.getObjectByName("alabalik-havuzu"), yer = bolge.yer("havuz")!; if (!havuz) return;
    const { panel, durum, ek } = panelKur(b, "Kanalın kapağı tıkandı: havuzun suyu azalıyor…");
    const tus = el("button", "mors-tus", { type: "button", "aria-label": "Kanalın kapağını aç" }, "KAPAĞI AÇ");
    let acildi = false;
    tus.addEventListener("click", () => { acildi = true; tus.remove(); });
    const tusla = (e: KeyboardEvent) => { if ((e.code === "KeyE" || e.code === "Space") && tus.isConnected) { e.preventDefault(); e.stopPropagation(); acildi = true; tus.remove(); } };
    const gorulen = { dolu: false, orta: false, az: false, yeniden: false };
    let seviye = 0.95, evre: "azal" | "bekle" | "dol" = "azal", durgun = 0;
    try {
      await b.kilitliyken(async () => {
        const kam = yer.clone().add(new THREE.Vector3(4.5, 0, 6.5)); kam.y = bolge.yukseklik(kam.x, kam.z) + 4;
        await b.kamera(kam, yer.clone().setY(bolge.yukseklik(yer.x, yer.z) + 0.8));
        addEventListener("keydown", tusla, true);
        await b.kareKare((dt, t) => {
          if (evre === "azal") { seviye = Math.max(0.08, seviye - dt * 0.045); if (seviye <= 0.08) { evre = "bekle"; durum.textContent = "Su çok azaldı! Kapağı aç (E ya da düğme)."; b.kok.append(tus); } }
          else if (evre === "bekle" && acildi) { evre = "dol"; durum.textContent = "Kapak açıldı: kanaldan su geliyor…"; }
          else if (evre === "dol") seviye = Math.min(0.95, seviye + dt * 0.12);
          d.su(seviye); d.ilerlet(dt * 1000);
          const [y, s, k] = ["led-yesil", "led-sari", "led-kirmizi"].map((x) => d.led(x));
          this.lambalar(y, s, k); this.suYuksekligi(havuz, seviye); this.baliklar(havuz, t / 1000, seviye);
          const yanan = (v: number) => v > 0.4;
          /* durumlar ancak bir süre aynı kalınca sayılır */
          durgun += dt;
          if (seviye > 0.82 && yanan(y) && !yanan(s) && !yanan(k)) { if (evre === "dol") gorulen.yeniden = true; else gorulen.dolu = true; }
          if (seviye > 0.42 && seviye < 0.58 && yanan(s) && !yanan(y) && !yanan(k)) gorulen.orta = true;
          if (seviye < 0.22 && yanan(k) && !yanan(y) && !yanan(s)) gorulen.az = true;
          ek.textContent = `Su: %${Math.round(seviye * 100)} · Lamba: ${[yanan(y) && "yeşil", yanan(s) && "sarı", yanan(k) && "kırmızı"].filter(Boolean).join(" + ") || "sönük"}`;
          return (evre === "dol" && seviye >= 0.95 && durgun > 0) || t > 90000;
        });
        await b.kareKare((dt, t) => { d.su(seviye); d.ilerlet(dt * 1000); const [y, s, k] = ["led-yesil", "led-sari", "led-kirmizi"].map((x) => d.led(x)); this.lambalar(y, s, k); if (y > 0.4 && s <= 0.4 && k <= 0.4) gorulen.yeniden = true; this.baliklar(havuz, t / 1000 + 50, seviye); return t > 1200; });
      });
    } finally { panel.remove(); tus.remove(); removeEventListener("keydown", tusla, true); b.kameraBirak(); }
    const eksik = [!gorulen.dolu && "su doluyken yalnız yeşil yanmadı", !gorulen.orta && "su yarıya inince yalnız sarı yanmadı", !gorulen.az && "su çok azalınca yalnız kırmızı yanmadı"].filter(Boolean) as string[];
    if (!eksik.length) { await b.diyalog("seviye-tamam"); b.bitti("seviye"); return; }
    b.bildir("Seviye lambası: " + eksik.join("; ") + ".");
    await b.diyalog("seviye-cikti");
  }

  /* ---------------- Balıklı Kaplıca: sıcaklık panosu ---------------- */
  private panoDokusu: { tuval: HTMLCanvasElement; doku: THREE.CanvasTexture } | null = null;
  panoKur() {
    const bolge = this.b.aktif(); if (bolge.sahne.getObjectByName("sicaklik-panosu")) return;
    const yer = bolge.yer("pano"); if (!yer) return;
    const g = new THREE.Group(); g.name = "sicaklik-panosu";
    const metal = new THREE.MeshStandardMaterial({ color: 0x6d7278, metalness: 0.5, roughness: 0.4 });
    for (const x of [-0.7, 0.7]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2, 8), metal); d.position.set(x, 1, 0); g.add(d); }
    const tuval = document.createElement("canvas"); tuval.width = 384; tuval.height = 256;
    const doku = new THREE.CanvasTexture(tuval); doku.colorSpace = THREE.SRGBColorSpace;
    const ekran = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false })); ekran.position.set(0, 1.7, 0.03); g.add(ekran);
    const arka = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.05), new THREE.MeshStandardMaterial({ color: 0x2a2d33 })); arka.position.set(0, 1.7, 0); g.add(arka);
    g.position.set(yer.x, bolge.yukseklik(yer.x, yer.z), yer.z);
    const havuz = bolge.yer("havuz"); if (havuz) g.rotation.y = Math.atan2(havuz.x - yer.x, havuz.z - yer.z) + Math.PI;
    g.traverse((o) => { o.castShadow = true; });
    bolge.sahne.add(g);
    this.panoDokusu = { tuval, doku };
    this.panoYaz([], null);
  }
  private panoYaz(olcumler: number[], ortalama: number | null) {
    const p = this.panoDokusu; if (!p) return;
    const c = p.tuval.getContext("2d")!;
    c.fillStyle = "#10261f"; c.fillRect(0, 0, 384, 256);
    c.fillStyle = "#9ef0c8"; c.font = "bold 26px Lexend, sans-serif"; c.textAlign = "left"; c.fillText("Su sıcaklığı (°C)", 18, 36);
    c.font = "20px 'JetBrains Mono', monospace";
    olcumler.slice(-10).forEach((v, i) => c.fillText(v.toFixed(1), 18 + (i % 5) * 72, 80 + Math.floor(i / 5) * 32));
    c.font = "bold 40px 'JetBrains Mono', monospace"; c.fillStyle = "#f2b51f";
    c.fillText(ortalama === null ? "Ortalama: —" : `Ortalama: ${ortalama.toFixed(1)}`, 18, 210);
    p.doku.needsUpdate = true;
  }
  async kaplica() {
    const b = this.b, bolge = b.aktif();
    this.panoKur();
    const d = await this.duzenek("kaplica", { sicaklik: 35, nem: 70 }); if (!d) return;
    const { ortalamaBul } = await import("../lab/kabuk/gozlem");
    const yer = bolge.yer("pano")!, havuz = bolge.yer("havuz")!;
    const { panel, durum, ek } = panelKur(b, "Sensör havuzun suyunda; program ölçüyor…");
    let sonuc: { yazilan: number; olcumler: number[] } | null = null;
    try {
      await b.kilitliyken(async () => {
        const kam = yer.clone().lerp(havuz, -0.6); kam.y = bolge.yukseklik(kam.x, kam.z) + 2.6;
        await b.kamera(kam, yer.clone().setY(bolge.yukseklik(yer.x, yer.z) + 1.6));
        let sanal = 0;
        await b.kareKare((dt, t) => {
          /* sanal zaman iki kat hızlı akar: on ölçüm yaklaşık on saniyede */
          for (let i = 0; i < 2; i++) { sanal += dt * 1000; d.ortam({ sicaklik: 35 + 1.2 * Math.sin((2 * Math.PI * sanal) / 1000 / 7.3) }); d.ilerlet(dt * 1000); }
          const o = ortalamaBul(d.seri);
          const satirlar = d.seri.split("\n").map((x) => x.trim()).filter((x) => /^-?\d+(\.\d+)?$/.test(x)).map(Number);
          this.panoYaz(satirlar, o ? o.yazilan : null);
          ek.textContent = o ? `Ortalama: ${o.yazilan}` : `Ölçüm: ${satirlar.length}`;
          if (o && o.olcumler.length >= 10) { sonuc = o; return true; }
          return t > 40000;
        });
        await b.kareKare((_dt, t) => t > 1500);
      });
    } finally { panel.remove(); b.kameraBirak(); }
    durum.textContent = "";
    const s = sonuc as { yazilan: number; olcumler: number[] } | null;
    const gercek = s ? s.olcumler.reduce((a, x) => a + x, 0) / s.olcumler.length : NaN;
    if (s && Math.abs(gercek - s.yazilan) <= 0.1 && new Set(s.olcumler).size >= 2) { await b.diyalog("kaplica-tamam"); b.bitti("kaplica"); return; }
    b.bildir(s ? `Pano: yazılan ortalama ${s.yazilan}, ölçümlerin gerçek ortalaması ${gercek.toFixed(2)}.` : "Pano: on ölçümden sonra \"Ortalama: …\" satırı gelmedi.");
    await b.diyalog("kaplica-cikti");
  }

  /* ---------------- Sivrialan: ezgi kutusu ---------------- */
  kutuKur() {
    const bolge = this.b.aktif(); if (bolge.sahne.getObjectByName("ezgi-kutusu")) return;
    const yer = bolge.yer("kutu"); if (!yer) return;
    const g = new THREE.Group(); g.name = "ezgi-kutusu";
    const ahsap = new THREE.MeshStandardMaterial({ color: 0x8a5a36, roughness: 0.8 }), koyu = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.8 });
    const ayak = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), koyu); ayak.position.y = 0.45; g.add(ayak);
    const kutu = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.6), ahsap); kutu.position.y = 1.15; g.add(kutu);
    for (let i = 0; i < 5; i++) { const delik = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 8), koyu); delik.rotation.x = Math.PI / 2; delik.position.set(-0.16 + i * 0.08, 1.18, 0.305); g.add(delik); }
    const isik = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff3a2a, emissive: 0xff3a2a, emissiveIntensity: 0.1 })); isik.position.set(0.28, 1.32, 0.3); isik.name = "kutu-isigi"; g.add(isik);
    g.position.set(yer.x, bolge.yukseklik(yer.x, yer.z), yer.z);
    /* kutunun önü oyuncunun geldiği yana (girişe) bakar */
    const onu = bolge.girisler["kutu-onu"]?.konum; if (onu) g.rotation.y = Math.atan2(onu.x - yer.x, onu.z - yer.z);
    g.traverse((o) => { o.castShadow = true; });
    bolge.sahne.add(g);
  }
  async ezgi() {
    const b = this.b, bolge = b.aktif();
    this.kutuKur();
    const d = await this.duzenek("ezgi"); if (!d) return;
    const { KUMANDA_TUSLARI } = await import("../lab/devre/parcalar");
    const { TUS_NOTALARI } = await import("../lab/kabuk/gozlem");
    const yer = bolge.yer("kutu")!, ses = new Ses();
    const isik = (bolge.sahne.getObjectByName("kutu-isigi") as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined;
    const { panel, durum, ek } = panelKur(b, `Kumandayla bu ezgiyi çal: ${EZGI_DIZISI.join(" ")}`);
    const kumanda = el("div", "kumanda kumanda--dunya", { role: "group", "aria-label": "Kumanda" });
    let sira = 0, bekleyen: { tus: string; t: number } | null = null, zaman = 0, hata = "";
    const bas = (tus: string) => {
      const kod = KUMANDA_TUSLARI.find(([a]) => a === tus)?.[1]; if (kod === undefined) return;
      d.kumanda(kod); bekleyen = { tus, t: zaman };
    };
    for (const [tus] of KUMANDA_TUSLARI) {
      if (!/^[1-7]$/.test(tus)) continue;
      const t = el("button", "kumanda__tus", { type: "button", "aria-label": `${tus} (${NOTA_ADI[tus]})` }, tus);
      t.addEventListener("click", () => bas(tus)); kumanda.append(t);
    }
    const tusla = (e: KeyboardEvent) => { if (/^Digit[1-7]$/.test(e.code) || /^Numpad[1-7]$/.test(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) bas(e.code.slice(-1)); } };
    let vazgecildi = false;
    const vazgec = el("button", "ikinci-dugme", { type: "button" }, "Vazgeç");
    vazgec.addEventListener("click", () => { vazgecildi = true; });
    panel.append(vazgec);
    b.kok.append(kumanda);
    let basarili = false;
    try {
      await b.kilitliyken(async () => {
        /* kamera kutunun önünde, oyuncunun yanından çaprazdan bakar */
        const onu = bolge.girisler["kutu-onu"]?.konum ?? yer.clone().add(new THREE.Vector3(2, 0, -2));
        const yon = new THREE.Vector3(onu.x - yer.x, 0, onu.z - yer.z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.9);
        const kam = yer.clone().addScaledVector(yon, 3.4); kam.y = bolge.yukseklik(kam.x, kam.z) + 1.9;
        await b.kamera(kam, yer.clone().setY(bolge.yukseklik(yer.x, yer.z) + 1.1));
        addEventListener("keydown", tusla, true);
        await b.kareKare((dt) => {
          zaman += dt * 1000;
          d.ilerlet(dt * 1000);
          const f = d.buzzer; ses.cal(f);
          if (isik) isik.emissiveIntensity = f ? 2.2 : 0.1;
          if (bekleyen) {
            const beklenen = TUS_NOTALARI[bekleyen.tus];
            if (f && Math.abs(f - beklenen) / beklenen <= 0.03) {
              if (bekleyen.tus === EZGI_DIZISI[sira]) { sira++; hata = ""; } else { sira = bekleyen.tus === EZGI_DIZISI[0] ? 1 : 0; hata = "Dizi baştan."; }
              bekleyen = null;
            } else if (zaman - bekleyen.t > 600) { hata = `${bekleyen.tus} tuşu ${NOTA_ADI[bekleyen.tus]} (${beklenen} Hz) çalmadı${f ? `, ${Math.round(f)} Hz çaldı` : ""}.`; bekleyen = null; sira = 0; }
          }
          ek.textContent = EZGI_DIZISI.map((x, i) => (i < sira ? `[${x}]` : x)).join(" ") + (hata ? "  ·  " + hata : "");
          if (sira >= EZGI_DIZISI.length) { basarili = true; return true; }
          return vazgecildi || zaman > 300000;
        });
        durum.textContent = basarili ? "Ezgi tamam!" : vazgecildi ? "Kutu kapandı." : "Süre doldu.";
        await b.kareKare((dt, t) => { d.ilerlet(dt * 1000); ses.cal(d.buzzer); return t > 900; });
      });
    } finally { ses.dur(); panel.remove(); kumanda.remove(); removeEventListener("keydown", tusla, true); b.kameraBirak(); }
    if (basarili) { await b.diyalog("ezgi-tamam"); b.bitti("ezgi"); return; }
    if (!vazgecildi) await b.diyalog("ezgi-cikti");
  }
}
