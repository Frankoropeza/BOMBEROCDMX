import type { Entrada } from "./rutas";
import { SITE } from "../config/site";

export function fotoSocial(entrada: Entrada) {
  return entrada.ruta === "/" ? { direccion: "d2", nombre: "hero" } : entrada.preview?.foto;
}

export function rutaSocial(foto: ReturnType<typeof fotoSocial>) {
  return foto ? `/og/${foto.direccion}/${foto.nombre}.jpg` : SITE.tarjetaPredeterminada;
}
