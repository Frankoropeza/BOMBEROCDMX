import { execFileSync } from "node:child_process";

let fechas: Map<string, string> | undefined;

export function fechaArticulo(slug: string) {
  if (!fechas) {
    const historial = execFileSync("git", ["log", "--format=@%cs", "--name-only", "--", "src/content/articulos"], { encoding: "utf8" });
    fechas = new Map();
    let fecha = "";
    for (const linea of historial.split("\n")) {
      if (linea.startsWith("@")) fecha = linea.slice(1);
      else if (linea && !fechas.has(linea)) fechas.set(linea, fecha);
    }
  }
  return fechas.get("src/content/articulos/" + slug + ".md");
}
