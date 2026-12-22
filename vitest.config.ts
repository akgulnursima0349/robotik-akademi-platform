import { defineConfig } from "vitest/config";
/* Motorların kendi testleri burada (düzlem motorları ve fizik paketi). Müfredatın ve Python görevlerinin testleri platformdaki gibi
   gerçek fizikte koşar: vitest.fizik.config.ts (npm test ikisini de çalıştırır). */
export default defineConfig({ test: { include: ["packages/**/test/**/*.test.ts", "apps/**/test/**/*.test.ts"], exclude: ["**/node_modules/**", "packages/mufredat/test/**", "packages/python/test/**", "packages/fizik/test/_*"], environment: "node" } });
