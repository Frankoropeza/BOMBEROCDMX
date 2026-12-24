import { defineConfig } from "astro/config";
import { SITE } from "./src/config/site.ts";
import { satteri } from "@astrojs/markdown-satteri";
import { marcarCitas, tablasAccesibles } from "./scripts/lib/marcar-citas.mjs";
export default defineConfig({
  site: SITE.url,
  markdown: { processor: satteri({ hastPlugins: [marcarCitas, tablasAccesibles] }) },
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: (file) => file.endsWith(".js") ? false : undefined } },
  devToolbar: { enabled: false },
});
