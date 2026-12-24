import { readFileSync } from "node:fs";

const css = readFileSync("src/styles/tokens.css", "utf8");
export function colorMarca(token: string) {
  const declaracion = css.split("\n").find(linea => linea.trimStart().startsWith(token + ":"));
  if (!declaracion) throw new Error("Token de marca ausente: " + token);
  return declaracion.split(":")[1].split(";")[0].trim();
}
