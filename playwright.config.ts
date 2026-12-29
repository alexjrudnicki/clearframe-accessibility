import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: "http://127.0.0.1:4189/clearframe-accessibility/" },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 4189 --strictPort",
    env: { PAGES: "true" },
    url: "http://127.0.0.1:4189/clearframe-accessibility/",
  },
});
