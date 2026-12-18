import { defineConfig } from "vite";

/* GOMULU=1: modeller base64 JS modülü olarak gömülür (yalnız .glb sunmayan önizleme ortamları için). */
const gomulu = process.env.GOMULU === "1";
export default defineConfig({
  base: "./",
  define: { "import.meta.env.VITE_GOMULU": JSON.stringify(gomulu ? "1" : "") },
  /* gömülü derlemede .glb yerine base64 modüller sunulur */
  publicDir: gomulu ? "gomulu" : "public",
  worker: { format: "es" },
  build: { outDir: "dist", assetsInlineLimit: 0, chunkSizeWarningLimit: 1500, rollupOptions: { input: { oyun: "index.html", atolye: "atolye.html", cpp: "cpp.html", etkinlik: "etkinlik.html", duzey1: "duzey1.html" } } }
});
