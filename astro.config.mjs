import { defineConfig } from "astro/config";
import { SITE } from "./src/config/site.ts";
export default defineConfig({
  site: SITE.url,
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: (file) => file.endsWith(".js") ? false : undefined } },
  devToolbar: { enabled: false },
});
