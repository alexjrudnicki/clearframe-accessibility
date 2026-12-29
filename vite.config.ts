import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  base: process.env.PAGES ? "/clearframe-accessibility/" : "./",
  plugins: [react(), tailwind()],
  test: { include: ["tests/**/*.test.ts*"] },
});
