export function numero(valor: string) {
  const limpio = valor.replace(/[ ()-]/g, '')
  if (/^\d{10}$/.test(limpio)) return '52' + limpio
  return /^\+?[1-9]\d{10,14}$/.test(limpio) ? limpio.replace(/^\+/, '') : ''
}

interface Nap { razonSocial: string; direccion: string; telefono: string }
export function tieneNap(contacto: Nap) {
  return [contacto.razonSocial, contacto.direccion].every(valor => valor.trim() && !/pendiente/i.test(valor))
    && Boolean(numero(contacto.telefono))
}

export function waUrl(numeroInternacional: string) {
  return 'https://wa.me/' + numeroInternacional
}
