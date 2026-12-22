import assert from "node:assert/strict";
import test from "node:test";
import { publicables } from "../../src/lib/rutas.ts";
import { tripletaValida } from "./tripleta.mjs";
const modulos = ["Extintores", "Equipo para brigadas", "Servicios"];
const descripcion = "Extintores, equipo para brigadas y servicios.";
const entrada = {
  ruta: "/",
  estado: "aprobada",
  fuentes: [
    {
      cuaderno: "Prueba",
      documento: "Prueba",
      pagina: 1,
      url: "https://example.org",
    },
  ],
  contenido: "Prueba",
  modulos,
  descripcion,
};
test("una entrada nueva, sin fuente o en borrador permanece cerrada", () => {
  for (const campos of [
    { estado: undefined },
    { draft: true },
    { fuentes: [] },
    { contenido: "" },
  ])
    assert.equal(publicables([{ ...entrada, ...campos }]).length, 0);
});
test("un hijo solo se emite con el padre publicable", () => {
  const hijo = { ...entrada, ruta: "/servicios" };
  assert.equal(publicables([hijo]).length, 0);
  assert.equal(publicables([entrada, hijo]).length, 2);
});
test("la tripleta exige los tres módulos aprobados en título y descripción", () => {
  const titulo = modulos.join(" | ");
  assert.ok(tripletaValida(titulo, descripcion, entrada));
  for (const t of [
    modulos.slice(0, 2).join(" | "),
    titulo + " | CDMX",
    modulos.join(" · "),
    titulo.replace("Servicios", "Venta"),
  ])
    assert.equal(tripletaValida(t, descripcion, entrada), false);
  const corta = "Extintores y servicios.";
  assert.equal(
    tripletaValida(titulo, corta, { ...entrada, descripcion: corta }),
    false,
  );
});
