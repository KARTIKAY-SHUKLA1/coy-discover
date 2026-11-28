import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    poolOptions: {
      forks: {
        execArgv: ["--experimental-sqlite"],
      },
    },
  },
  plugins: [
    {
      // Vite 5 strips the `node:` protocol prefix when resolving built-in
      // modules from ESM source, leaving bare `sqlite` which it cannot find.
      // This plugin intercepts the resolution of `node:sqlite` (and `sqlite`)
      // and redirects them to our CJS shim before Vite's resolver runs.
      name: "node-sqlite-shim",
      enforce: "pre",
      resolveId(id, importer) {
        if (id === "node:sqlite" || id === "sqlite") {
          return path.resolve(__dirname, "./src/lib/db/sqlite-adapter.shim.cjs");
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
