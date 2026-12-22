import { cargarPaginas, crearResultado, reportar } from './lib.mjs';
const PATRONES = [
  /\[Pendiente de validar/i,
  /\[Texto SEO pendiente\]/i,
  /\bPENDIENTE\b/,
  /1234 5678/i,
  /12345678/i,
  /520000000000/,
  /lorem ipsum/i,
  /example\.com/i,
  /example\.invalid/i,
  /\bTODO\b/,
  /\bFIXME\b/,
  // Sin guion a los lados: «XXX-Large» (talla) o «57-371-X-XXX» (número de parte) son datos reales.
  /(?<![\w-])XXX(?![\w-])/,
];
/** Detecta marcadores y datos de prueba en el HTML compilado. */
export default function ejecutar({ dir } = {}) {
  const resultado = crearResultado('placeholders');
  for (const pagina of cargarPaginas(dir)) {
    for (const patron of PATRONES) {
      const coincidencia = pagina.html.match(patron);
      if (!coincidencia || coincidencia.index === undefined) continue;
      const inicio = Math.max(0, coincidencia.index - 30);
      const fin = Math.min(pagina.html.length, coincidencia.index + coincidencia[0].length + 30);
      reportar(
        resultado,
        'errores',
        pagina.ruta,
        `placeholder «${coincidencia[0]}» cerca de «${pagina.html.slice(inicio, fin)}»`,
      );
    }
  }
  return resultado;
}
