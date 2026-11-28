import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const alias = {
  "@": fileURLToPath(new URL("./src", import.meta.url)),
  "@test": fileURLToPath(new URL("./test", import.meta.url)),
  // The real package throws outside a Server Component.
  "server-only": fileURLToPath(
    new URL("./test/server-only.ts", import.meta.url),
  ),
};

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    passWithNoTests: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["./vitest.setup.dom.ts"],
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/model/**", "src/**/api/**"],
      exclude: ["**/*.test.*", "**/index.ts"],
    },
  },
});
