const normalizar = (texto) =>
  " " +
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";
export function tripletaValida(titulo, descripcion, entrada) {
  const partes = titulo.split(" | ");
  return (
    partes.length === 3 &&
    titulo.length <= 60 &&
    partes.every((p) => p.trim() && !p.includes("|")) &&
    new Set(partes.map(normalizar)).size === 3 &&
    titulo === entrada?.modulos?.join(" | ") &&
    descripcion === entrada.descripcion &&
    partes.every((p, i) =>
      [p, ...(entrada.variantesDescripcion?.[i] ?? [])].some((v) =>
        normalizar(descripcion).includes(normalizar(v)),
      ),
    )
  );
}
