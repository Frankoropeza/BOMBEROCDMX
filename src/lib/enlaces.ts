import { publicables } from "./rutas";
export function navegacion() {
  return publicables().filter(
    (e) => e.ruta === "/" || e.ruta.lastIndexOf("/") === 0,
  );
}
