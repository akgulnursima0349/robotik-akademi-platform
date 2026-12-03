/* Ses motoru: müzik, ortam, efekt ve arayüz için ayrı ses düzeyleri (Web Audio).
   Sesler public/ses/ klasöründe (araclar/ses/uret.py üretir); gerektikçe indirilir. Sekme arka plana geçince ses kısılır. */

export type SesKanali = "muzik" | "ortam" | "efekt" | "arayuz";
export interface SesDuzeyleri { muzik: number; ortam: number; efekt: number; arayuz: number }

interface Dongu { kaynak: AudioBufferSourceNode; kazanc: GainNode; hedef: number }

export class SesMotoru {
  private ctx: AudioContext | null = null;
  private kanallar = {} as Record<SesKanali, GainNode>;
  private tamponlar = new Map<string, Promise<AudioBuffer | null>>();
  private donguler = new Map<string, Dongu>();
  private muzikAdi: string | null = null;
  private duzey: SesDuzeyleri = { muzik: 0.6, ortam: 0.8, efekt: 0.8, arayuz: 0.6 };

  /** ilk kullanıcı dokunuşunda çağrılır (tarayıcılar sesi ancak o zaman açar) */
  baslat() {
    if (this.ctx || typeof AudioContext === "undefined") { void this.ctx?.resume(); return; }
    const ctx = new AudioContext();
    this.ctx = ctx;
    const ana = ctx.createGain(); ana.connect(ctx.destination);
    for (const k of ["muzik", "ortam", "efekt", "arayuz"] as SesKanali[]) { const g = ctx.createGain(); g.connect(ana); this.kanallar[k] = g; }
    this.duzeyleriUygula();
    document.addEventListener("visibilitychange", () => { if (document.hidden) void ctx.suspend(); else void ctx.resume(); });
  }
  get acik() { return !!this.ctx; }

  duzeyler(d: SesDuzeyleri) { this.duzey = d; this.duzeyleriUygula(); }
  private duzeyleriUygula() {
    if (!this.ctx) return;
    /* kaydırıcı doğrusal, kulak logaritmik: kare */
    for (const k of Object.keys(this.kanallar) as SesKanali[]) this.kanallar[k].gain.setTargetAtTime(this.duzey[k] ** 2, this.ctx.currentTime, 0.05);
  }

  private tampon(ad: string): Promise<AudioBuffer | null> {
    let p = this.tamponlar.get(ad);
    if (!p) {
      const ctx = this.ctx!;
      p = fetch(new URL(`./ses/${ad}.mp3`, document.baseURI)).then((y) => (y.ok ? y.arrayBuffer() : Promise.reject(new Error(String(y.status)))))
        .then((b) => ctx.decodeAudioData(b)).catch(() => null);
      this.tamponlar.set(ad, p);
    }
    return p;
  }
  /** sesleri önceden indir */
  hazirla(adlar: string[]) { if (this.ctx) for (const a of adlar) void this.tampon(a); }

  /** tek seferlik ses; `ad` birden çok çeşit için "adim-cimen-" gibi bir önek ve `cesit` sayısı */
  cal(ad: string, kanal: SesKanali = "efekt", s: { duzey?: number; hiz?: number; cesit?: number } = {}) {
    const ctx = this.ctx; if (!ctx || ctx.state !== "running") return;
    const gercek = s.cesit ? ad + (1 + Math.floor(Math.random() * s.cesit)) : ad;
    void this.tampon(gercek).then((b) => {
      if (!b || !this.ctx) return;
      const k = ctx.createBufferSource(), g = ctx.createGain();
      k.buffer = b; k.playbackRate.value = (s.hiz ?? 1) * (0.96 + Math.random() * 0.08);
      g.gain.value = s.duzey ?? 1;
      k.connect(g); g.connect(this.kanallar[kanal]); k.start();
    });
  }
  /** sürekli çalan döngü (ortam sesi); düzeyi yumuşakça değişir, 0'da durmaz ama duyulmaz */
  dongu(ad: string, duzey: number, kanal: SesKanali = "ortam") {
    const ctx = this.ctx; if (!ctx) return;
    const d = this.donguler.get(ad);
    if (d) { if (Math.abs(d.hedef - duzey) > 0.01) { d.hedef = duzey; d.kazanc.gain.setTargetAtTime(duzey, ctx.currentTime, 0.6); } return; }
    if (duzey <= 0.001) return;
    const kazanc = ctx.createGain(); kazanc.gain.value = 0; kazanc.connect(this.kanallar[kanal]);
    const kaynak = ctx.createBufferSource();
    const kayit: Dongu = { kaynak, kazanc, hedef: duzey };
    this.donguler.set(ad, kayit);
    void this.tampon(ad).then((b) => {
      if (!b) return;
      kaynak.buffer = b; kaynak.loop = true; kaynak.connect(kazanc);
      /* aynı döngüler aynı anda başlamasın: rastgele yerden */
      kaynak.start(0, Math.random() * b.duration);
      kazanc.gain.setTargetAtTime(kayit.hedef, ctx.currentTime, 0.8);
    });
  }
  /** bütün ortam döngülerini kıs (bölge değişince) */
  ortamiKis() { for (const ad of this.donguler.keys()) if (!ad.startsWith("muzik")) this.dongu(ad, 0); }
  /** müzik: öncekinden yumuşak geçişle */
  muzik(ad: string | null, duzey = 1) {
    if (!this.ctx || ad === this.muzikAdi) return;
    if (this.muzikAdi) this.dongu(this.muzikAdi, 0, "muzik");
    this.muzikAdi = ad;
    if (ad) {
      const d = this.donguler.get(ad);
      if (d) d.kaynak.loop = true;
      this.dongu(ad, duzey, "muzik");
    }
  }
}

export const ses = new SesMotoru();
