/* Yumuşak ses efektleri (Web Audio ile üretilir; dosya yok). Ses yüksek değil, “yanlış” sesi yok. */
let ctx: AudioContext | null = null;
function ton(frekans: number, sure: number, tip: OscillatorType = "sine", hacim = 0.12) {
  try {
    ctx ??= new AudioContext();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.value = frekans;
    g.gain.setValueAtTime(hacim, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + sure);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + sure);
  } catch { /* ses yok */ }
}
export const tik = () => ton(880, 0.12, "triangle");
export const sevinc = () => { ton(660, 0.18); setTimeout(() => ton(880, 0.22), 140); setTimeout(() => ton(1100, 0.3), 280); };
export const pop = () => ton(520, 0.1, "triangle", 0.08);
