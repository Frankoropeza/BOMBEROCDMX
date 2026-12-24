import { parse, type HTMLElement, type Node } from 'node-html-parser';

export const palabras = (texto: string) => texto.match(/[\p{L}\p{N}_]+/gu)?.length ?? 0;
const ocultos = 'script,style,svg,template,[hidden]';

export function secciones(html: string, excluirDelConteo?: string) {
  const raiz = parse(html);
  raiz.querySelectorAll(ocultos).forEach(n => n.remove());
  const titulos = raiz.querySelectorAll('h1,h2,h3,h4,h5,h6');
  return titulos.map((h,i) => {
    const inicio = h.range[1];
    const contenedor = h.closest('article,section,aside,nav,header');
    const fin = Math.min(titulos[i+1]?.range[0] ?? html.length, contenedor?.range[1] ?? html.length);
    const contenido = parse(html.slice(inicio,fin));
    contenido.querySelectorAll(excluirDelConteo ? ocultos + ',' + excluirDelConteo : ocultos).forEach(n => n.remove());
    return {nivel:h.tagName, titulo:h.text.trim(), inicio, fin, palabras:palabras(contenido.structuredText)};
  });
}

const segmentador = new Intl.Segmenter('es-MX',{granularity:'sentence'});
const bloques = new Set('ARTICLE ASIDE BLOCKQUOTE CAPTION DD DETAILS DIV DL DT FIGCAPTION FIGURE FOOTER H1 H2 H3 H4 H5 H6 HEADER LI MAIN NAV OL P SECTION SUMMARY TABLE TD TH UL'.split(' '));
const abreviaturas = /\b(pág|págs|art|arts|fr|núm|ext)\.(?=\s+[\p{L}\p{N}])/giu;

export function oraciones(main: HTMLElement) {
  const frases: string[] = [];
  const raiz = parse(main.innerHTML);
  raiz.querySelectorAll(ocultos + ',table,blockquote,cite,q,[data-cita],a[data-fuente]').forEach(n => n.remove());
  let texto = '';
  function terminarBloque() {
    const normal = texto.replace(/\s+/g,' ').trim().replace(abreviaturas,'$1∯');
    for (const {segment} of segmentador.segment(normal)) {
      const frase = segment.trim().replaceAll('∯','.');
      if (palabras(frase) >= 7 && /[.!?…»][”»)]?$/.test(frase)) frases.push(frase.toLocaleLowerCase('es-MX'));
    }
    texto = '';
  }
  function leer(n: Node) {
    if (n.nodeType === 3) { texto += n.text; return; }
    const tag = (n as HTMLElement).tagName;
    if (tag === 'BR') texto += ' ';
    if (bloques.has(tag)) terminarBloque();
    n.childNodes.forEach(leer);
    if (bloques.has(tag)) terminarBloque();
  }
  leer(raiz);
  terminarBloque();
  return frases;
}
