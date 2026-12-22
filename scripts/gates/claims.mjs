import { PATRONES_PROHIBIDOS, afirmacionPermitida } from '../../src/config/claims.ts';
import { cargarPaginas, crearResultado, reportar, textoVisible } from './lib.mjs';
/** Identifica afirmaciones comerciales sin respaldo registrado. */
export default function ejecutar({ dir } = {}) {
  const resultado = crearResultado('claims');
  for (const pagina of cargarPaginas(dir)) {
    const texto = textoVisible(pagina.raiz.querySelector('body'));
    for (const patron of PATRONES_PROHIBIDOS) {
      const regex = new RegExp(patron.regex.source, `${patron.regex.flags.replace('g', '')}g`);
      for (const coincidencia of texto.matchAll(regex)) {
        const indice = coincidencia.index ?? 0;
        const fragmento = texto.slice(
          Math.max(0, indice - 40),
          indice + coincidencia[0].length + 40,
        );
        if (!afirmacionPermitida(fragmento))
          reportar(resultado, 'errores', pagina.ruta, `${patron.id}: «${fragmento}»`);
      }
    }
  }
  return resultado;
}
