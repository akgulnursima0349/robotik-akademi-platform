/** Devre, mBot ve sumo sahnelerinde yıldız: başarısız çalıştırma 0-1 → 3, 2-4 → 2, 5 ve üstü → 1. */
export function benzetimYildizi(basarisiz: number): number {
  return basarisiz <= 1 ? 3 : basarisiz <= 4 ? 2 : 1;
}
