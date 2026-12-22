export const PATRONES_PROHIBIDOS = [
  ['dc3', /\bDC[- ]?3\b/iu],
  ['ropc', /\bROPC\b/iu],
  ['certificados', /certificad[oa]s?/iu],
  ['acreditados', /acreditad[oa]s?/iu],
  ['distribuidor-autorizado', /distribuidor(es)? (autorizad|oficial)/iu],
  ['247', /24\s*\/\s*7/iu],
  ['24-horas', /24\s*horas/iu],
  ['mismo-dia', /el mismo d[ií]a/iu],
  ['garantia', /garant[ií]a/iu],
  ['experiencia', /a[nñ]os de experiencia/iu],
  ['muchos-clientes', /m[aá]s de \d[\d,.]*\s+(clientes|empresas|proyectos|estaciones)/iu],
  ['clientes', /\+\s?\d[\d,.]*\s+(clientes|empresas|proyectos)/iu],
  ['lideres', /l[ií]deres/iu],
  ['mejores', /los mejores/iu],
  ['numero-uno', /n[uú]mero 1/iu],
  ['envio-gratis', /env[ií]o gratis/iu],
  ['existencia', /en existencia/iu],
  ['stock', /stock/iu],
  ['precio-bajo', /precio m[aá]s bajo/iu],
].map(([id, regex]) => ({
  id: id as string,
  regex: regex as RegExp,
  motivo: 'Afirmación comercial sin respaldo',
}));
const REGISTRO_AFIRMACIONES: {
  id: string;
  texto: string;
  respaldo: string;
  fecha: string;
}[] = [];
export const afirmacionPermitida = (textoFragmento: string) =>
  REGISTRO_AFIRMACIONES.some((a) => a.texto.includes(textoFragmento));
