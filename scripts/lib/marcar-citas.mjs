const oficial = /^(?:https?:\/\/)(?:[\w-]+\.)*(?:dof\.gob\.mx|cdmx\.gob\.mx|nfpa\.org)(?:\/|$)/i;
export const marcarCitas = {
  name: 'citas-oficiales',
  element: {
    filter: ['a'],
    visit(nodo) {
      if (oficial.test(nodo.properties?.href)) return { ...nodo, properties: { ...nodo.properties, 'data-fuente': '' } };
    },
  },
};

function texto(nodo) {
  return nodo.value ?? (nodo.children ?? []).map(texto).join(' ').trim();
}

export const tablasAccesibles = {
  name: 'tablas-accesibles',
  element: {
    filter: ['table'],
    visit(nodo) {
      return { type:'element', tagName:'div', properties:{
        className:['tabla-desplazable'], role:'region', tabIndex:0, ariaLabel:'Tabla de ' + texto(nodo.children.find(hijo => hijo.tagName === 'thead') ?? nodo.children[0]),
      }, children:[nodo] };
    },
  },
};
