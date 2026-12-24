import { secciones, oraciones } from '../../src/lib/lectura.ts';
export function revisarLectura(main) {
  const errores = secciones(main.innerHTML).filter(s => s.nivel === 'H2' && !s.palabras)
    .map(s => 'H2 sin cuerpo: '+s.titulo);
  const vistas = new Set();
  for (const frase of oraciones(main)) {
    if (vistas.has(frase)) errores.push('Oración repetida: '+frase);
    vistas.add(frase);
  }
  return errores;
}
