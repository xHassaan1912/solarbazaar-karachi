import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { uiverifyPlugin } from "@uiverify/vitest/plugin";
import path from "node:path";

export default defineConfig({
  plugins: [react(), uiverifyPlugin()],
  publicDir: path.resolve(__dirname, "./public"),
  test: {
    include: ["src/**/*.visual.test.tsx"],
    setupFiles: ["./vitest.visual.setup.ts"],
    browser: {
      enabled: true,
      provider: playwright(),
      headless: true,
      instances: [{ browser: "chromium" }],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "next/link": path.resolve(__dirname, "./vitest.next-mocks.tsx"),
      "next/navigation": path.resolve(__dirname, "./vitest.next-mocks.tsx"),
    },
  },
});
