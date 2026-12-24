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
