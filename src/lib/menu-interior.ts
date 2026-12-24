import { NAV } from '../config/site'
import { articulos } from './articulos'
import { fichas, porRuta, type Entrada } from './rutas'

const catalogo = '/catalogo'
const hijos = (ruta: string) => NAV.find(n => n.href === ruta)?.children ?? []
const nombres = new Map(NAV.flatMap(n => [[n.href,n.text], ...n.children.map(c => [c.href,c.text])] as [string,string][]))
const gruposGuias = [['#extintores','Extintores'],['#proteccion-civil','Protección civil'],['#brigadas','Brigadas']]
export const anclasGuias = gruposGuias.map(([ancla]) => ancla.slice(1))

export function menuInterior(e: Entrada) {
  const ruta = e.ruta
  const padre = ruta.slice(0,ruta.lastIndexOf('/'))
  const ficha = fichas.find(f => f.ruta === ruta)
  const guia = articulos.find(g => g.ruta === ruta)
  const hermanas = (seccion: string) => hijos(seccion).map(c => c.href).filter(r => r !== ruta)
  function destinos() {
    if (ficha) return [...fichas.filter(f => f.familiaPadre === padre && f.ruta !== ruta).slice(0,4).map(f => f.ruta),padre]
    if (ruta === catalogo) return hermanas(catalogo)
    if (hermanas(catalogo).includes(padre)) return [...Array.from(porRuta.keys()).filter(r => r !== ruta && r.slice(0,r.lastIndexOf('/')) === padre),padre,catalogo]
    if (hijos(catalogo).some(c => c.href === ruta)) return [...hermanas(catalogo),catalogo]
    if (guia) return [...articulos.filter(g => g.ruta !== ruta && g.grupo === guia.grupo).slice(0,3).map(g => g.ruta),'/guias',...guia.relatedServices.slice(0,1)]
    if (ruta === '/guias') return [...anclasGuias.map(a => '#'+a),'/normativa-cdmx',catalogo]
    for (const seccion of ['/servicios','/soluciones','/normativa-cdmx']) {
      if (ruta === seccion) return hermanas(seccion).slice(0,6)
      if (padre === seccion) return [...hermanas(seccion).slice(0,4),seccion]
    }
    return NAV.map(n => n.href).filter(r => r !== ruta)
  }
  return [...new Set(destinos())].map(href => ({href,sub:'',text:gruposGuias.find(([a]) => a === href)?.[1] ?? nombres.get(href) ?? porRuta.get(href)?.modulos?.[0] ?? porRuta.get(href)?.consulta ?? href}))
}
