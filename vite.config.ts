import { defineConfig } from "vite";
export default defineConfig({
  root: "apps/web",
  build: {
    rollupOptions: {
      input: { main: "apps/web/index.html", drill: "apps/web/drill.html" },
    },
    outDir: "../../dist",
    emptyOutDir: true,
  },
  worker: { format: "es" },
  server: { port: 5173, strictPort: true },
});
