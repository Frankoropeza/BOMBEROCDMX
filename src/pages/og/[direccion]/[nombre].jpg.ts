import sharp from "sharp";
import { resolve } from "node:path";
import type { APIRoute } from "astro";
import { publicables } from "../../../lib/rutas";
import { fotoSocial, rutaSocial } from "../../../lib/foto-social";

export function getStaticPaths() {
  const fotos = publicables().map(fotoSocial).filter(foto => foto != null);
  return [...new Map(fotos.map(foto => [rutaSocial(foto), foto])).values()].map(foto => ({
    params: { direccion: foto.direccion, nombre: foto.nombre },
  }));
}

export const GET: APIRoute = async ({ params }) => {
  const { direccion, nombre } = params;
  if (!direccion || !/^(catalogo|d[123])$/.test(direccion) || !nombre || !/^[a-z0-9-]+$/.test(nombre))
    throw new Error("Foto social sin ruta de origen válida");
  const carpeta = direccion === "catalogo" ? direccion : `referencia/${direccion}`;
  const bytes = await sharp(resolve("src/assets", carpeta, nombre + ".webp"))
    .resize(1200, 630, { fit: "cover" }).jpeg({ quality: 68, mozjpeg: true, progressive: true }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/jpeg" } });
};
