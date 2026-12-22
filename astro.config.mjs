import { defineConfig } from "astro/config";
import { SITE } from "./src/config/site.ts";
export default defineConfig({
  site: SITE.url,
  output: "static",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "never" },
  devToolbar: { enabled: false },
});
