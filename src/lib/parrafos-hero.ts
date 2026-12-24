import { secciones, palabras } from './lectura.ts';
import { parse } from 'node-html-parser';

// Trasladar solo HTML ya renderizado por las plantillas locales. Conservar atributos, citas y fragmentos.
export function distribuirParrafos(html: string, compacto = false) {
  const raiz = parse(html);
  // La ampliación al pie de un H2 no cambia qué texto previo se traslada al pliegue.
  const disponibles = secciones(html, '[data-solo-cuerpo="editorial"]');
  const fragmentos: { inicio:number; fin:number; html:string }[] = [];
  for (const p of raiz.querySelectorAll('p')) {
    if (p.closest('aside, nav, table, figure, li, details, blockquote') || p.querySelector('time, img') || p.text.trim().split(/\s+/).length < 8) continue;
    if (p.hasAttribute('data-solo-cuerpo')) continue;
    if (p.closest('[id="preparar"],[id="equipo"]')) continue;
    const [inicio,fin] = p.range;
    const seccion = disponibles.find(s => s.inicio <= inicio && fin <= s.fin);
    const cantidad = palabras(p.text);
    if (compacto && cantidad > 40) continue;
    if (!seccion || seccion.palabras - cantidad < 30) continue;
    seccion.palabras -= cantidad;
    fragmentos.push({inicio,fin,html:html.slice(inicio,fin)});
    if (fragmentos.length === (compacto ? 1 : 2)) break;
  }
  let cuerpo = html;
  for (const {inicio,fin} of [...fragmentos].reverse()) cuerpo = cuerpo.slice(0,inicio) + cuerpo.slice(fin);
  return { cuerpo, derecha:fragmentos.map(f => f.html).join('') };
}

/** Sitúa la foto en la columna de consulta cuando la plantilla ya dispone de una. */
export function alrededorDeFoto(html: string) {
  const lateral = parse(html).querySelector('aside.lateral, aside.indice-guia');
  const posicion = lateral ? html.indexOf('>',lateral.range[0]) + 1 : 0;
  return { antes:html.slice(0,posicion), despues:html.slice(posicion) };
}
