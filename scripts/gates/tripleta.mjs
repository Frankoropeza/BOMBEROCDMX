const normalizar = (texto) =>
  " " +
  texto
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim() +
  " ";
// El título es la frase natural de titulos.json (2026-12-29); los tres módulos
// ya no se muestran en él, pero la descripción debe seguir cubriéndolos.
export function tripletaValida(titulo, descripcion, entrada, esperado) {
  const partes = entrada?.modulos ?? [];
  return (
    partes.length === 3 &&
    Boolean(titulo) &&
    titulo === esperado &&
    titulo.length <= 60 &&
    !titulo.includes("|") &&
    partes.every((p) => p.trim() && !p.includes("|")) &&
    new Set(partes.map(normalizar)).size === 3 &&
    descripcion === entrada.descripcion &&
    partes.every((p, i) =>
      [p, ...(entrada.variantesDescripcion?.[i] ?? [])].some((v) =>
        normalizar(descripcion).includes(normalizar(v)),
      ),
    )
  );
}
