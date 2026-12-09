/* 4. perde: Sivas Robot Sumo Turnuvası. Masada robotun kurulması, ringde üç boyutlu maç (oyuncunun mBot programı
   mini sumo motorunda hazır rakiplere karşı oynar), skor tabelası, şampiyonluk kupası ve dostluk maçı.
   Maçın kendisi laboratuvardakiyle aynı hesap: aynı program, aynı rakip, aynı sonuç. */
import * as THREE from "three";
import type { UygulamaBaglami } from "./divrigiYolu";
import type { LabAdi } from "../gorev/tipler";
import { el } from "../arayuz/el";

/** ring dünyada 4 kat büyük: 77 cm'lik ring 3,08 m, 10 cm'lik robot 40 cm */
const S = 4;

export interface TurnuvaBaglami extends UygulamaBaglami {
  /** çantadaki, robota takılabilen parçalar (ad ve açıklama) */
  robotParcalari(): { id: string; ad: string; aciklama: string }[];
  /** laboratuvar kaydındaki programın Arduino kodu (bloklardan da üretilir) */
  kod(lab: LabAdi): Promise<string | null>;
}

type Rakip = "arayan" | "kacan" | "saldiran";
const MACLAR: Record<"sumo-1" | "sumo-2" | "sumo-3", { rakip: Rakip; baslik: string }> = {
  "sumo-1": { rakip: "arayan", baslik: "1. maç" },
  "sumo-2": { rakip: "kacan", baslik: "Yarı final" },
  "sumo-3": { rakip: "saldiran", baslik: "Final" }
};
const SEBEP: Record<string, string> = { dustu: "ringden düştü", sure: "süre doldu", ikisi_dustu: "ikisi birden düştü" };

async function mbotModeli(boy: number, renk?: number) {
  const { mbot } = await import("@sra/sahne/mbot");
  const m = mbot(); m.kok.scale.setScalar(0.001 * (boy * 1000 / 170));
  m.kok.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    mesh.castShadow = true;
    /* rakibin mavi gövdesi kırmızıya boyanır */
    if (renk !== undefined) {
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat?.color) { const hsl = { h: 0, s: 0, l: 0 }; mat.color.getHSL(hsl); if (hsl.h > 0.5 && hsl.h < 0.72 && hsl.s > 0.3) { mesh.material = mat.clone(); (mesh.material as THREE.MeshStandardMaterial).color.setHex(renk); } }
    }
  });
  return m.kok;
}

export class Turnuva {
  constructor(private b: TurnuvaBaglami) {}

  /** sahnenin dünyadaki yerleri */
  private async sahne() {
    const { ARENA, arenada } = await import("../veri/bolgeler/sivas-merkez");
    const bolge = this.b.aktif();
    const zemin = bolge.yukseklik(ARENA[0], ARENA[1]);
    const ring = new THREE.Vector3(ARENA[0], zemin + 0.86, ARENA[1]);
    const nokta = (x: number, z: number, y = 0) => { const [px, pz] = arenada(x, z); return new THREE.Vector3(px, zemin + y, pz); };
    return { bolge, ring, nokta, zemin };
  }

  /* ---------------- skor tabelası ---------------- */
  private tabela: { tuval: HTMLCanvasElement; doku: THREE.CanvasTexture; mesh: THREE.Mesh } | null = null;
  private async tabelaKur() {
    const { nokta, bolge } = await this.sahne();
    if (this.tabela && this.tabela.mesh.parent === bolge.sahne) return this.tabela;
    const tuval = document.createElement("canvas"); tuval.width = 512; tuval.height = 272;
    const doku = new THREE.CanvasTexture(tuval); doku.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.75), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false }));
    mesh.position.copy(nokta(0, -6.12, 3.4)); mesh.rotation.y = Math.PI / 2;
    bolge.sahne.add(mesh);
    this.tabela = { tuval, doku, mesh };
    /* giriş kemerindeki pankart */
    const pt = document.createElement("canvas"); pt.width = 1024; pt.height = 120;
    const c = pt.getContext("2d")!; c.fillStyle = "#2a5a8a"; c.fillRect(0, 0, 1024, 120);
    c.fillStyle = "#ffffff"; c.font = "bold 58px 'Baloo 2', Lexend, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SİVAS ROBOT SUMO TURNUVASI", 512, 64);
    const pd = new THREE.CanvasTexture(pt); pd.colorSpace = THREE.SRGBColorSpace;
    const pankart = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 0.76), new THREE.MeshBasicMaterial({ map: pd }));
    pankart.position.copy(nokta(0, 7.57, 3.8)); pankart.rotation.y = Math.PI / 2; bolge.sahne.add(pankart);
    this.tabelaYaz("SİVAS ROBOT SUMO", "TURNUVASI", null);
    return this.tabela;
  }
  private tabelaYaz(ust: string, alt: string, skor: [number, number] | null, sure?: string) {
    const t = this.tabela; if (!t) return;
    const c = t.tuval.getContext("2d")!;
    c.fillStyle = "#14161c"; c.fillRect(0, 0, 512, 272);
    c.fillStyle = "#f2b51f"; c.font = "bold 34px Lexend, sans-serif"; c.textAlign = "center"; c.fillText(ust, 256, 52);
    c.fillStyle = "#e8e8e8"; c.font = "26px Lexend, sans-serif"; c.fillText(alt, 256, 92);
    if (skor) {
      c.font = "bold 96px 'JetBrains Mono', monospace";
      c.fillStyle = "#5aa9ff"; c.fillText(String(skor[0]), 150, 208);
      c.fillStyle = "#e8e8e8"; c.fillText("–", 256, 208);
      c.fillStyle = "#ff6a5a"; c.fillText(String(skor[1]), 362, 208);
      c.font = "22px Lexend, sans-serif"; c.fillStyle = "#5aa9ff"; c.fillText("SEN", 150, 252); c.fillStyle = "#ff6a5a"; c.fillText("RAKİP", 362, 252);
    }
    if (sure) { c.font = "bold 26px 'JetBrains Mono', monospace"; c.fillStyle = "#f2b51f"; c.fillText(sure, 256, 252); }
    t.doku.needsUpdate = true;
  }

  /** bölgeye girilince: tabela, masadaki robot, kupa (dünyanın durumuna göre) */
  async susle(durum: { robot: boolean; kupa: boolean }) {
    const { bolge, nokta, ring } = await this.sahne();
    await this.tabelaKur();
    if (durum.robot && !bolge.sahne.getObjectByName("masa-robotu")) {
      const m = await mbotModeli(0.3); m.name = "masa-robotu";
      const p = nokta(5.6, 9.2, 0.82); m.position.copy(p); m.rotation.y = 2.2; bolge.sahne.add(m);
    }
    if (durum.kupa && !bolge.sahne.getObjectByName("kupa")) {
      const kupa = this.kupaModeli(); kupa.name = "kupa";
      kupa.position.copy(ring).add(new THREE.Vector3(-1.9, 0, 0)); kupa.position.y = ring.y - 0.06;
      bolge.sahne.add(kupa);
      this.tabelaYaz("ŞAMPİYON", "SENİN ROBOTUN", null);
    }
  }
  private kupaModeli() {
    const g = new THREE.Group(), altin = new THREE.MeshStandardMaterial({ color: 0xe6b422, roughness: 0.25, metalness: 0.85 }), koyu = new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.6 });
    const taban = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.34), koyu); taban.position.y = 0.08; g.add(taban);
    const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.24, 16), altin); ayak.position.y = 0.28; g.add(ayak);
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.34, 24, 1, true), altin); govde.position.y = 0.57; (govde.material as THREE.Material).side = THREE.DoubleSide; g.add(govde);
    for (const s of [-1, 1]) { const kulp = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16, Math.PI), altin); kulp.position.set(s * 0.2, 0.58, 0); kulp.rotation.z = -s * Math.PI / 2; g.add(kulp); }
    g.traverse((o) => { o.castShadow = true; });
    return g;
  }

  /* ---------------- robotu kurma ---------------- */
  async robotKur() {
    const b = this.b, parcalar = b.robotParcalari().sort((x, y) => (y.id === "mbot" ? 1 : 0) - (x.id === "mbot" ? 1 : 0));
    const takili = new Set<string>();
    const liste = el("div", "robot-kur__liste");
    const bitir = el("button", "ana-dugme", { type: "button", disabled: "" }, "Robot hazır");
    const ozet = el("p", "robot-kur__ozet", {}, `Çantanda robota takılabilen ${parcalar.length} parça var. Her birini mBot'a tak.`);
    const pencere = el("div", "robot-kur", { role: "dialog", "aria-label": "Sumo robotunu kur" },
      el("h2", "robot-kur__baslik", {}, "Sumo robotunu kur"), ozet, liste, bitir);
    const nereye: Record<string, string> = { mbot: "Gövde", tekerlek: "Altta, iki motorun miline", "cizgi-sensoru": "Altta, önde: ringin kenarını görür", "mesafe-sensoru": "Önde: rakibi görür", "lcd-ekran": "Üstte: skoru ve durumu yazar", servo: "Arkada: bayrak kolu", "rgb-led": "Üstte: durum ışığı" };
    for (const p of parcalar) {
      const dugme = el("button", "ikinci-dugme", { type: "button" }, p.id === "mbot" ? "Masaya koy" : "Tak");
      const satir = el("div", "robot-kur__parca", {}, el("div", "", {}, el("strong", "", {}, p.ad), el("span", "", {}, nereye[p.id] ?? p.aciklama)), dugme);
      dugme.addEventListener("click", () => {
        takili.add(p.id); satir.classList.add("takili"); dugme.textContent = "Takıldı ✓"; dugme.setAttribute("disabled", "");
        if (takili.size === parcalar.length) { bitir.removeAttribute("disabled"); ozet.textContent = "Hepsi yerinde. Şimdi robotu programlamak kaldı."; bitir.focus(); }
      });
      liste.append(satir);
    }
    if (!parcalar.length) bitir.removeAttribute("disabled");
    b.kok.append(pencere);
    (liste.querySelector("button") as HTMLButtonElement | null)?.focus();
    await b.kilitliyken(() => new Promise<void>((son) => bitir.addEventListener("click", () => son(), { once: true })));
    pencere.remove();
    await this.susle({ robot: true, kupa: false });
    b.bitti("robot");
  }

  /* ---------------- maç ---------------- */
  /** Turnuva maçı: kazanılırsa adım biter; kaybedilirse hakem söyler, masaya dönülebilir */
  async mac(id: "sumo-1" | "sumo-2" | "sumo-3") {
    const b = this.b, m = MACLAR[id];
    const kod = await this.oyuncuKodu("sumo"); if (!kod) return;
    const { mbotSumoBeyni, rakipBeyni, sumoMaciOyna, RAKIP_ADLARI } = await import("../lab/mbot/sumo");
    let sonuc;
    try { sonuc = sumoMaciOyna(mbotSumoBeyni(kod), () => rakipBeyni(m.rakip)); }
    catch (h) { b.bildir("Robotun programı çalışırken hata verdi: " + (h instanceof Error ? h.message : String(h)) + " Masada düzelt."); return; }
    const kazandi = await this.oynat(sonuc, `${m.baslik}: ${RAKIP_ADLARI[m.rakip]}`, ["Senin robotun", RAKIP_ADLARI[m.rakip]]);
    if (kazandi) { b.bitti(id); return; }
    await b.diyalog("sumo-kaybetti");
  }
  /** Dostluk maçı: senin robotun ile arkadaşının robotu */
  async dostluk() {
    const b = this.b;
    const kod = await this.oyuncuKodu("sumo"), kod2 = await this.oyuncuKodu("sumo-arkadas"); if (!kod || !kod2) return;
    const { mbotSumoBeyni, sumoMaciOyna } = await import("../lab/mbot/sumo");
    let sonuc;
    try { sonuc = sumoMaciOyna(mbotSumoBeyni(kod), mbotSumoBeyni(kod2), 5); }
    catch (h) { b.bildir("Programlardan biri çalışırken hata verdi: " + (h instanceof Error ? h.message : String(h))); return; }
    await this.oynat(sonuc, "Dostluk maçı", ["Senin robotun", "Arkadaşının robotu"]);
    await b.diyalog("dostluk-bitti");
    b.bitti("dostluk");
  }
  private async oyuncuKodu(lab: LabAdi): Promise<string | null> {
    const kod = await this.b.kod(lab);
    if (kod) return kod;
    this.b.bildir("Masada yüklenmiş bir sumo programı yok. Önce masaya otur, programı yaz ve yükle.");
    return null;
  }

  /** Maçı ringde gösterir; oyuncu (0) kazandı mı? */
  private async oynat(sonuc: import("../lab/mbot/sumo").MacSonucu, baslik: string, adlar: [string, string]): Promise<boolean> {
    const b = this.b;
    const { bolge, ring, nokta } = await this.sahne();
    await this.tabelaKur();
    const robotlar = await Promise.all([mbotModeli(0.1 * S), mbotModeli(0.1 * S, 0xd63a3a)]);
    for (const r of robotlar) bolge.sahne.add(r);
    const yerlestir = (i: number, k: { x: number; y: number; yon: number; dustu: boolean }, dusus: number) => {
      const r = robotlar[i];
      /* sumo (x, y) mm → sahnenin yerel (x, −z); bkz. arenada */
      const dx = -k.y / 1000 * S, dz = -k.x / 1000 * S;
      r.position.set(ring.x + dx, ring.y - dusus * 0.3, ring.z + dz);
      r.rotation.set(0, Math.PI / 2 + k.yon, dusus * 0.5);
    };
    const durum = el("p", "mors-durum", {}, baslik), ek = el("div", "mors-isaretler mors-isaretler--yazi");
    const atla = el("button", "ikinci-dugme", { type: "button" }, "Raundu geç");
    const panel = el("div", "mors mors--alt", { role: "status", "aria-live": "polite" }, durum, ek, atla);
    let gec = false; atla.addEventListener("click", () => { gec = true; });
    b.kok.append(panel);
    const skor: [number, number] = [0, 0];
    try {
      await b.kilitliyken(async () => {
        const kam = nokta(0, 5.6, 2.9), bak = ring.clone().add(new THREE.Vector3(0, -0.35, 0));
        await b.kamera(kam, bak);
        for (let i = 0; i < sonuc.rauntlar.length; i++) {
          const r = sonuc.rauntlar[i], son = r.kareler.length - 1;
          durum.textContent = `${baslik} · ${i + 1}. raunt`;
          ek.textContent = `${adlar[0]} (mavi) – ${adlar[1]} (kırmızı)`;
          this.tabelaYaz(baslik.toLocaleUpperCase("tr"), `${i + 1}. RAUNT`, skor);
          yerlestir(0, r.kareler[0].robotlar[0], 0); yerlestir(1, r.kareler[0].robotlar[1], 0);
          /* hakem işareti: 1,2 sn bekleme */
          await b.kareKare((_dt, t) => { ek.textContent = t < 1200 ? `Hazır… ${3 - Math.floor(t / 400)}` : "Başla!"; return t > 1400; });
          gec = false;
          const dusus = [0, 0];
          await b.kareKare((dt, t) => {
            const n = Math.min(son, Math.floor(t / 20));
            const k = r.kareler[n];
            for (const j of [0, 1] as const) { if (k.robotlar[j].dustu) dusus[j] = Math.min(1, dusus[j] + dt * 3); yerlestir(j, k.robotlar[j], dusus[j]); }
            this.tabelaYaz(baslik.toLocaleUpperCase("tr"), `${i + 1}. RAUNT`, skor, `${(k.t).toFixed(1)} sn`);
            return n >= son || gec;
          });
          const sk = r.kareler[son];
          for (const j of [0, 1] as const) yerlestir(j, sk.robotlar[j], sk.robotlar[j].dustu ? 1 : 0);
          if (r.kazanan !== null) skor[r.kazanan]++;
          const kim = r.kazanan === null ? "Berabere" : `${adlar[r.kazanan]} kazandı`;
          const neden = r.kazanan === null ? SEBEP[r.sebep] : `${adlar[r.kazanan === 0 ? 1 : 0]} ${SEBEP[r.sebep] ?? ""}`;
          ek.textContent = `${i + 1}. raunt: ${kim} (${neden}). Skor ${skor[0]}–${skor[1]}`;
          this.tabelaYaz(baslik.toLocaleUpperCase("tr"), `${i + 1}. RAUNT BİTTİ`, skor);
          await b.kareKare((_dt, t) => t > 2200);
        }
        const kazandi = sonuc.kazanan === 0;
        durum.textContent = sonuc.kazanan === null ? "Maç berabere bitti" : kazandi ? `${adlar[0]} maçı ${skor[0]}–${skor[1]} kazandı!` : `${adlar[1]} maçı ${skor[1]}–${skor[0]} kazandı`;
        this.tabelaYaz(baslik.toLocaleUpperCase("tr"), sonuc.kazanan === null ? "BERABERE" : kazandi ? "KAZANDIN!" : "RAKİP KAZANDI", skor);
        atla.remove();
        await b.kareKare((_dt, t) => t > 2600);
      });
    } finally {
      panel.remove();
      for (const r of robotlar) bolge.sahne.remove(r);
      b.kameraBirak();
    }
    return sonuc.kazanan === 0;
  }
}
