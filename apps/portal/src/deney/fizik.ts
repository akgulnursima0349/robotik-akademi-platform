/* Deneylerdeki sumo ve çizgi izleyen simülasyonları gerçek fizikte çalışır (Rapier, @sra/fizik/motorlar).
   Ders sayfası açılınca motorlar arka planda yüklenir. Hazırsa deney düğmesi hemen hesaplar (bekleme yok: sonuç tıklamayla
   aynı anda gelir); değilse düğme yüklenene kadar kapalı kalır. */
let hazir = false;
let soz: Promise<boolean> | null = null;
export function fizikHazir(): Promise<boolean> {
  soz ??= import("@sra/fizik/motorlar").then((m) => m.fizikMotorlariniKur()).then((v) => { hazir = true; return v; });
  return soz;
}
/** Fizik hazırsa f'yi hemen çalıştırır; değilse düğmeyi kapatıp yüklenince çalıştırır. */
export function fizikleCalistir(dugme: HTMLButtonElement, f: () => void): void {
  if (hazir) { f(); return; }
  dugme.disabled = true;
  void fizikHazir().then(() => { dugme.disabled = false; f(); });
}
