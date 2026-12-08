import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  root: "source",
  base: command === "build" ? "/web-course-2026/task10-11/" : "/",
  plugins: [react()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
}));
