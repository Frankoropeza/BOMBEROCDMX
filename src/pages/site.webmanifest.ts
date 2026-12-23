import { SITE } from "../config/site";

export function GET() {
  const manifest = {
    name: SITE.nombreSocial,
    short_name: SITE.nombreSocial,
    lang: "es-MX",
    start_url: "/",
    display: "standalone",
    theme_color: SITE.themeColor,
    background_color: SITE.themeColor,
    icons: [192, 512].map(size => ({
      src: `/marca/${SITE.conceptoLogo}/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
}
