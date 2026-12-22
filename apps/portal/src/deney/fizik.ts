/* Deneylerdeki sumo ve çizgi izleyen simülasyonları gerçek fizikte çalışır (Rapier, @sra/fizik/motorlar).
   Ders sayfası açılınca motorlar arka planda yüklenir; deney düğmeleri hesaptan önce hazır olmasını bekler. */
export const fizikHazir = (): Promise<boolean> => import("@sra/fizik/motorlar").then((m) => m.fizikMotorlariniKur());
