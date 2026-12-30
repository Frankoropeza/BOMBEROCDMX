const header = document.querySelector('header');
function cerrarMenus() {
  header?.querySelectorAll('details[open]').forEach(d => d.removeAttribute('open'));
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header?.querySelector('details[open]')) {
    const abierto = header.querySelector('.nav-movil[open]') || (event.target instanceof Element && event.target.closest('header .categorias[open]'));
    const menu = abierto || header.querySelector('details[open]');
    menu.querySelector('summary')?.focus();
    menu.removeAttribute('open');
  }
  const cajon = header?.querySelector('.nav-movil[open]');
  if (event.key === 'Tab' && cajon?.getClientRects().length) {
    const controles = [...cajon.querySelectorAll('summary, a[href]')].filter(el => !el.closest('.categorias:not([open]) ul') && el.getClientRects().length);
    const primero = controles[0], ultimo = controles.at(-1);
    if ((event.shiftKey && document.activeElement === primero) ||
        (!event.shiftKey && document.activeElement === ultimo)) {
      event.preventDefault();
      (event.shiftKey ? ultimo : primero).focus();
    }
  }
  const tabla = event.target;
  if (tabla instanceof HTMLElement && tabla.matches('.tabla-desplazable') && ['ArrowRight','ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    tabla.scrollBy({left: event.key === 'ArrowRight' ? 64 : -64});
  }
});
document.addEventListener('click', event => { if (!header?.contains(event.target)) cerrarMenus(); });
header?.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) cerrarMenus();
});

for (const menu of header?.querySelectorAll('.nav-escritorio .categorias') ?? []) {
  let espera;
  menu.addEventListener('pointerenter', evento => {
    clearTimeout(espera);
    if (evento.pointerType === 'mouse') espera = setTimeout(() => { menu.open = true; }, 180);
  });
  menu.addEventListener('pointerleave', () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!menu.contains(document.activeElement)) menu.open = false;
    }, 200);
  });
  menu.addEventListener('pointerdown', () => clearTimeout(espera));
}

const hoja = document.querySelector('[data-hoja]');
if (hoja) {
  const acciones = hoja.querySelector('[data-acciones]');
  acciones.querySelector('[data-imprimir]').addEventListener('click', () => window.print());
  acciones.querySelector('[data-copiar]').addEventListener('click', async () => {
    const salida = hoja.querySelector('[role="status"]');
    const seleccion = Array.from(hoja.querySelectorAll('input:checked'), input => input.value);
    if (!seleccion.length) { salida.textContent = 'Marca al menos una partida para copiar la lista.'; return; }
    const lista = ['Lista de requerimiento', ...seleccion.map(texto => '• ' + texto)].join('\n');
    try {
      await navigator.clipboard.writeText(lista);
      salida.textContent = 'Lista copiada.';
    } catch {
      salida.textContent = 'Selecciona y copia esta lista:\n' + lista;
    }
  });
  hoja.querySelector('[data-partidas]').hidden = false;
  acciones.hidden = false;
}

const escritorio = matchMedia('(min-width: 1024px)');
function ajustarIndices() {
  document.querySelectorAll('details.toc-card, details.pliegue').forEach(indice => { indice.open = escritorio.matches; });
}
ajustarIndices();
escritorio.addEventListener('change', ajustarIndices);
