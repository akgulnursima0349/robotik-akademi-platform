/* Sumo Ligi'nin sahnesi: derslerdeki çalışma masası (yumuşak gölge, ortam kapatması, ızgaralı kâğıt, cetvel, tartı) üstünde
   77 cm'lik ring ve ayrıntılı iki Kenshin. Maçlar gerçek fizikle (Rapier) hesaplanır; burada kaydı oynatılır.
   "Ringde dene" kipinde fizik canlı akar: öğrencinin kodu ya da sürgülerle elle sürüş, robot başına motor gücü. */
import * as THREE from "three";
import { baslangic, KARAR, RAUNT_SURESI, type Dizilis, type RauntSonucu, type SumoBeyni, type SumoGirdi } from "@sra/robot-motoru";
import { Sahne } from "@sra/sahne/masa";
import { Arena, rauntKareleri, type Kare } from "@sra/sahne/masa-arena";

export const TAKIM = [0xd7262e, 0x2a62d6] as const;

/** canlı denemede bir robotu kim yönetir: kod (20 ms'de bir beyin) ya da elle (sürgü, -1…1) */
export type Yonetici = { tur: "kod"; beyin: SumoBeyni; guc: number } | { tur: "elle"; oku: () => [number, number]; guc: number } | { tur: "dur" };
export interface CanliSonuc { kazanan: 0 | 1 | null; sebep: "dustu" | "sure" | "ikisi_dustu"; sure: number; hata: string | null }

export class LigMasasi {
  readonly sahne: Sahne;
  readonly arena: Arena;
  /** her karede: geçen süre (sn) */
  kareDinle: (t: number) => void = () => {};
  /** canlı denemede her kararda: robotların sensör okumaları */
  sensorDinle: (g: SumoGirdi[]) => void = () => {};
  private bitir: ((tamam: boolean) => void) | null = null;

  constructor(kap: HTMLElement) {
    this.sahne = new Sahne(kap);
    this.arena = new Arena(this.sahne, { renkler: TAKIM, bayrak: true });
    this.arena.okGoster = false;
    this.arena.karede = (k) => this.kareDinle(k.t);
    this.sahne.guncelle = (dt) => this.arena.ilerle(dt);
    this.dizilisGoster("karsi");
    this.genelBakis(0);
  }

  /** maç başlamadan: robotlar başlangıç çizgilerinin arkasında, bayraklar kapalı */
  dizilisGoster(d: Dizilis, tohum = 0) {
    const k: Kare = {
      t: 0, temas: false,
      robotlar: baslangic(d, tohum).map(([x, y, yon]) => ({ p: [x / 1000, 0.025, -y / 1000] as [number, number, number], q: [0, Math.sin(yon / 2), 0, Math.cos(yon / 2)] as [number, number, number, number], ta: [0, 0] as [number, number], kalkti: false, dustu: false }))
    };
    this.arena.goster(k);
  }

  genelBakis(sure = 1.1) { this.sahne.kameraGit({ x: 0.5, y: 0.5, z: 0.72 }, { x: 0, y: 0.02, z: 0 }, sure); }
  ustten(sure = 1.1) { this.sahne.kameraGit({ x: 0, y: 1.32, z: 0.02 }, { x: 0, y: 0, z: 0 }, sure); }
  yakin(sure = 1.1) { this.sahne.kameraGit({ x: 0.26, y: 0.17, z: 0.34 }, { x: 0, y: 0.03, z: 0 }, sure); }

  set hiz(h: number) { this.arena.tekrarHizi(h); this._hiz = h; }
  get hiz() { return this._hiz; }
  private _hiz = 1;

  /** Bir raundun kaydını oynatır; bitince true, yarıda kesilirse false */
  oynat(r: RauntSonucu): Promise<boolean> {
    this.durdur();
    const kareler = rauntKareleri(r);
    if (this.sahne.hareketAzalt) { this.arena.goster(kareler[kareler.length - 1]); return Promise.resolve(true); }
    return new Promise((bitir) => {
      this.bitir = bitir;
      this.arena.tekrarOynat(kareler, this._hiz, 0, Infinity, () => { const b = this.bitir; this.bitir = null; b?.(true); });
    });
  }
  /** oynatmayı ya da canlı denemeyi keser */
  durdur() {
    if (this.arena.mod !== "dur") this.arena.durdur();
    const b = this.bitir; this.bitir = null; b?.(false);
  }
  get oynuyor() { return this.arena.mod !== "dur"; }

  /** Canlı deneme: fizik gerçek zamanda akar. Biri düşünce ya da süre bitince sonuç döner (yarıda kesilirse null). */
  async canli(yoneticiler: [Yonetici, Yonetici], d: Dizilis, tohum: number): Promise<CanliSonuc | null> {
    this.durdur();
    const yer = baslangic(d, tohum).map(([x, y, yon]) => ({ x: x / 1000, z: -y / 1000, yon }));
    await this.arena.kur(yer);
    const ring = this.arena.ring!, fizik = this.arena.fizik;
    let sonrakiKarar = 0, hata: string | null = null;
    const pwm: [number, number][] = [[0, 0], [0, 0]];
    const karar = (t: number) => {
      const girdiler = fizik.map((f) => ring.okuma(f));
      yoneticiler.forEach((y, i) => {
        if (y.tur === "kod") {
          girdiler[i].zaman = Math.round(t * 1000);
          try { const p = y.beyin(girdiler[i]); pwm[i] = [(Number(p?.[0]) || 0) / 255, (Number(p?.[1]) || 0) / 255]; }
          catch (e) { hata ??= e instanceof Error ? e.message : String(e); yoneticiler[i] = { tur: "dur" }; pwm[i] = [0, 0]; }
          pwm[i] = pwm[i].map((v) => Math.max(-1, Math.min(1, v)) * y.guc) as [number, number];
        }
      });
      this.sensorDinle(girdiler);
    };
    return new Promise((coz) => {
      this.bitir = (tamam) => { if (!tamam) coz(null); };
      this.arena.baslat((t, i) => {
        if (i === 0 && t >= sonrakiKarar - 1e-9) { karar(t); sonrakiKarar += KARAR; }
        const y = yoneticiler[i];
        if (y.tur === "elle") { const [a, b] = y.oku(); return [a * y.guc, b * y.guc]; }
        return y.tur === "dur" ? [0, 0] : pwm[i];
      }, RAUNT_SURESI, () => {
        this.bitir = null;
        const dustu = fizik.map((f) => ring.dustu(f)), zaman = fizik.map((f) => ring.dusmeZamani(f) ?? Infinity);
        const t = +(Math.min(...zaman) - this.baslangicZamani).toFixed(2);
        if (dustu[0] && dustu[1] && Math.abs(zaman[0] - zaman[1]) < 1e-9) coz({ kazanan: null, sebep: "ikisi_dustu", sure: t, hata });
        else if (dustu[0] || dustu[1]) coz({ kazanan: zaman[0] < zaman[1] ? 1 : 0, sebep: "dustu", sure: t, hata });
        else coz({ kazanan: null, sebep: "sure", sure: RAUNT_SURESI, hata });
      });
      this.baslangicZamani = this.arena.dunya!.zaman;
    });
  }
  private baslangicZamani = 0;

  kapat() { this.durdur(); this.sahne.kapat(); }
}

/** iki bayrak rengi CSS'te */
export const TAKIM_CSS = TAKIM.map((c) => "#" + new THREE.Color(c).getHexString());
