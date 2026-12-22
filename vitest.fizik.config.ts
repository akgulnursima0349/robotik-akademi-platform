/* Müfredatın gerçek fizikte doğrulanması: dersler, görevlerin örnek çözümleri ve hazır rakipler, platformda olduğu gibi
   Rapier motorlarıyla çalıştırılır (test/fizik-kurulum.ts). Düzlem motorlarının kendi testleri vitest.config.ts'de. */
import { defineConfig } from "vitest/config";
export default defineConfig({ test: { include: ["packages/mufredat/test/**/*.test.ts", "packages/python/test/**/*.test.ts"], setupFiles: ["test/fizik-kurulum.ts"], environment: "node", testTimeout: 120000 } });
