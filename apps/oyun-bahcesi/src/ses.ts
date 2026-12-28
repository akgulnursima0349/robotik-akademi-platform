/* Ses sırası: ses/<kimlik>.mp3 (dosyalar.json'da varsa; Piper ile üretildi, bkz. ses/OKU.md) → tarayıcının Türkçe sesi (hız 0,9) → sessiz (Robi'nin ağzı oynar). */
let dosyalar: Set<string> | null = null;
const liste = fetch("./ses/dosyalar.json").then((r) => (r.ok ? r.json() : [])).then((x: string[]) => { dosyalar = new Set(x); }).catch(() => { dosyalar = new Set(); });

let calan: HTMLAudioElement | null = null;
let konusuyor = 0;
const dinleyiciler = new Set<(acik: boolean) => void>();
const bildir = (a: boolean) => dinleyiciler.forEach((f) => f(a));

function turkceSes(): SpeechSynthesisVoice | null {
  if (!("speechSynthesis" in window)) return null;
  return speechSynthesis.getVoices().find((s) => s.lang?.toLowerCase().startsWith("tr")) ?? null;
}

export function sus() {
  konusuyor++;
  calan?.pause(); calan = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  bildir(false);
}

/** Cümleyi söyler; bitince (ya da sessiz modda okuma süresi kadar sonra) çözülür. */
export async function soyle(kimlik: string, metin: string): Promise<void> {
  sus();
  const no = ++konusuyor;
  await liste;
  if (no !== konusuyor) return;
  bildir(true);
  const bitti = () => { if (no === konusuyor) bildir(false); };
  if (dosyalar?.has(kimlik) && !window.__oyunBahcesiSessiz) {
    const a = new Audio(`./ses/${kimlik}.mp3`);
    calan = a;
    const caldi = await new Promise<boolean>((r) => { a.onended = () => r(true); a.onerror = () => r(false); a.play().catch(() => r(false)); });
    if (no !== konusuyor) return;
    if (caldi) return bitti();
    /* dosya açılamadıysa tarayıcının sesine geç */
  }
  const ses = turkceSes();
  if (ses && !window.__oyunBahcesiSessiz) {
    await new Promise<void>((r) => {
      const u = new SpeechSynthesisUtterance(metin);
      u.voice = ses; u.lang = "tr-TR"; u.rate = 0.9; u.pitch = 1.05;
      u.onend = u.onerror = () => r();
      speechSynthesis.speak(u);
      setTimeout(r, 400 + metin.length * 110);
    });
    return bitti();
  }
  await new Promise((r) => setTimeout(r, window.__oyunBahcesiHizli ? 5 : Math.min(4000, 300 + metin.length * 45)));
  bitti();
}

/** Robi'nin ağzı: konuşurken oynar. */
export const konusmaDinle = (f: (acik: boolean) => void) => { dinleyiciler.add(f); return () => dinleyiciler.delete(f); };

declare global { interface Window { __oyunBahcesiSessiz?: boolean; __oyunBahcesiHizli?: boolean } }
