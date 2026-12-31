import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  // Los componentes y las páginas son JSX en ficheros .js: sin esto, un test
  // no puede importarlos.
  oxc: {
    include: /\.js$/,
    exclude: /node_modules/,
    lang: "jsx",
    jsx: { runtime: "automatic" },
  },
  test: {
    environment: "node",
    include: ["app/**/*.test.js"],
  },
});
