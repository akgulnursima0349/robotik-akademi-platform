/* Ses düzeyleri: kanallar ayrı, kaydırıcı değeri kulağa göre (kare) uygulanır; eski ayar kaydı yeni ses ayarlarını alır. */
import { afterEach, describe, expect, it, vi } from "vitest";

class SahteKazanc { gain = { value: 1, setTargetAtTime: (v: number) => { this.gain.value = v; } }; connect() { return this; } }
class SahteBaglam { currentTime = 0; state = "running"; destination = {}; createGain() { return new SahteKazanc(); } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } }

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("ses motoru", () => {
  it("dört kanalın düzeyi ayrı ayrı ve karesiyle uygulanır", async () => {
    vi.stubGlobal("AudioContext", SahteBaglam);
    vi.stubGlobal("document", { addEventListener: () => {}, hidden: false });
    const { SesMotoru } = await import("../src/ses/ses");
    const s = new SesMotoru();
    s.baslat();
    s.duzeyler({ muzik: 0.5, ortam: 1, efekt: 0, arayuz: 0.8 });
    const k = (s as unknown as { kanallar: Record<string, SahteKazanc> }).kanallar;
    expect(k.muzik.gain.value).toBeCloseTo(0.25);
    expect(k.ortam.gain.value).toBeCloseTo(1);
    expect(k.efekt.gain.value).toBe(0);
    expect(k.arayuz.gain.value).toBeCloseTo(0.64);
  });
  it("ses açılmadan çağrılar sessizce geçer", async () => {
    const { SesMotoru } = await import("../src/ses/ses");
    const s = new SesMotoru();
    expect(() => { s.cal("tik"); s.dongu("ortam-nehir", 1); s.muzik("muzik-kesif"); }).not.toThrow();
    expect(s.acik).toBe(false);
  });
});

describe("ses ayarları", () => {
  it("eski kayıtta olmayan ortam ve arayüz düzeyleri varsayılanla gelir", async () => {
    const depo = new Map<string, string>([["sra-oyun-ayarlar", JSON.stringify({ kalite: "dusuk", muzik: 0.3, efekt: 0.4 })]]);
    vi.stubGlobal("localStorage", { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => depo.set(k, v) });
    vi.stubGlobal("navigator", { hardwareConcurrency: 4 });
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("innerWidth", 1280);
    const { ayarOku } = await import("../src/ayar/ayar");
    const a = ayarOku();
    expect(a.muzik).toBe(0.3);
    expect(a.efekt).toBe(0.4);
    expect(a.ortam).toBe(0.8);
    expect(a.arayuz).toBe(0.5);
  });
});
