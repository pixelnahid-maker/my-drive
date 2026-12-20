import { defineConfig } from "vite";
import { nodePolyfills } from "vite-plugin-node-polyfills";
export default defineConfig({
  plugins: [nodePolyfills()],
  worker: { format: "es", plugins: () => [nodePolyfills()] },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: { output: { manualChunks(id) { if (!id.includes("node_modules")) return; if (id.includes("/telegram/")) return "tg"; if (id.includes("/pdfjs-dist/")) return "pdf"; return "vendor"; } } }
  }
});
