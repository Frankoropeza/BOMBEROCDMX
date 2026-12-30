import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parse } from "node-html-parser";
import { cargarPaginas } from "./lib.mjs";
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
test("una cifra sin respaldo documental impide compilar la ficha", async () => {
  const { especificacion } = await import("../../src/schemas/fichas.ts");
  const fila = { nombre: "Descarga", valor: "8 a 25 s" };
  for (const fuente of [undefined, "ficha del fabricante", {}])
    assert.equal(especificacion.safeParse({ ...fila, fuente }).success, false);
  assert.ok(especificacion.safeParse({ ...fila, fuente: entrada.fuentes[0] }).success);
});

test("un hijo solo se emite con el padre publicable", () => {
  const hijo = { ...entrada, ruta: "/servicios" };
  assert.equal(publicables([hijo]).length, 0);
  assert.equal(publicables([entrada, hijo]).length, 2);
});
test("exige el título aprobado y los tres módulos en la descripción", () => {
  const titulo = "Extintores y equipo para brigadas en CDMX";
  assert.ok(tripletaValida(titulo, descripcion, entrada, titulo));
  for (const t of [
    "",
    titulo + " | CDMX",
    modulos.join(" | "),
    titulo.replace("brigadas", "empresas"),
  ])
    assert.equal(tripletaValida(t, descripcion, entrada, titulo), false);
  const conBarras = modulos.join(" | ");
  assert.equal(tripletaValida(conBarras, descripcion, entrada, conBarras), false);
  const corta = "Extintores y servicios.";
  assert.equal(
    tripletaValida(titulo, corta, { ...entrada, descripcion: corta }, titulo),
    false,
  );
});

test("producción publica las mismas 88 páginas editoriales que preview", async () => {
  const { manifiesto } = await import("../../src/lib/rutas.ts");
  const preview = publicables(manifiesto, true);
  assert.equal(preview.length, 88);
  for (const ruta of ["/nosotros", "/cotizar", "/preguntas-frecuentes", "/cobertura-cdmx"])
    assert.ok(preview.some(e => e.ruta === ruta), ruta);
  assert.ok(!preview.some(e => e.ruta === "/aviso-de-privacidad"));
  assert.equal(preview.filter(e => e.preview?.guia).length, 4);
  assert.equal(preview.filter(e => e.ruta.startsWith("/soluciones/") && e.preview?.bloques).length, 5);
  assert.equal(preview.filter(e => e.ruta.startsWith("/servicios/")).length, 10);
  assert.ok(preview.some(e => e.ruta === "/servicios"));
  assert.deepEqual(publicables(manifiesto, false), preview);
  const futura = { ...preview[0], ruta: "/proxima", estado: "cerrada" };
  assert.ok(publicables([...manifiesto, futura], true).some(e => e.ruta === futura.ruta));
  assert.ok(!publicables([...manifiesto, futura], false).some(e => e.ruta === futura.ruta));
});

test("main acepta contacto vacío y rechaza marcadores y NAP no autorizado", async t => {
  const temporal = await mkdtemp(join(tmpdir(), "bomberocdmx-sin-nap-"));
  t.after(() => rm(temporal, { recursive: true, force: true }));
  await symlink(resolve("scripts"), join(temporal, "scripts"), "dir");
  const config = join(temporal, "src/config");
  await mkdir(config, { recursive: true });
  async function probar(contacto, resumen) {
    await writeFile(join(config, "site.ts"), "export const CONTACT = " + JSON.stringify(contacto));
    await writeFile(join(config, "mapa-keywords.json"), JSON.stringify([{ preview: { resumen } }]));
    return spawnSync(process.execPath, ["scripts/prebuild.mjs"], {
      cwd: temporal, encoding: "utf8",
      env: { ...process.env, CF_PAGES: "1", CF_PAGES_BRANCH: "main" },
    });
  }
  const limpio = await probar({}, "Texto editorial");
  assert.equal(limpio.status, 0, limpio.stderr);
  for (const [contacto, resumen, motivo] of [
    [{}, "[Pendiente de confirmar]", /marcador pendiente/i],
    [{ telefono: "+1 202 555 0100" }, "Texto editorial", /contacto no autorizado.*telefono/i],
    [{}, "Escribe a fixture@otro-sitio.invalid", /contacto no autorizado/i],
  ]) {
    const resultado = await probar(contacto, resumen);
    assert.equal(resultado.status, 1, resultado.stdout);
    assert.match(resultado.stderr, motivo);
    t.diagnostic("Caso negativo: salida " + resultado.status + " · " + resultado.stderr.split("\n").find(linea => motivo.test(linea))?.trim());
  }
});

test("la barra se renderiza con NAP de prueba y se omite en las páginas sin NAP", async t => {
  const temporal = await mkdtemp(join(resolve(".astro"), "bomberocdmx-contacto-"));
  t.after(() => rm(temporal, { recursive: true, force: true }));
  const { build } = await import("astro");
  await build({
    configFile: false,
    srcDir: "./scripts/fixtures/contacto",
    publicDir: "./scripts/fixtures/contacto/public",
    outDir: temporal,
    cacheDir: join(temporal, ".cache"),
    logLevel: "silent",
  });
  const html = parse(await readFile(join(temporal, "index.html"), "utf8"));
  assert.equal(html.querySelector("form")?.getAttribute("action"), "https://wa.me/12025550101");
  assert.ok(html.querySelector('form textarea[name="text"]'));
  assert.ok(html.querySelector('a[href="mailto:fixture@example.org"]'));
  assert.equal(html.querySelector("#parcial").innerHTML.trim(), "");
  const cotizar = cargarPaginas().find(p => p.ruta === "/cotizar");
  assert.ok(cotizar);
  assert.equal(cotizar.raiz.querySelector('form, a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me/"]'), null);
  const links = html.querySelectorAll(".contacto-movil a").map(a => a.getAttribute("href"));
  assert.deepEqual(links, ["tel:+12025550100", "https://wa.me/12025550101"]);
  for (const { raiz, ruta } of cargarPaginas()) {
    assert.equal(raiz.querySelector('.contacto-movil, .canales-cotizacion, form, a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me/"]'), null, ruta);
    const modulos = raiz.querySelectorAll('script[src]');
    assert.equal(modulos.length, ruta.startsWith('/referencia/') ? 0 : 1, ruta);
    for (const modulo of modulos) {
      assert.match(modulo.getAttribute('src'), /^\/_astro\/[\w.-]+\.js$/);
      assert.equal(modulo.getAttribute('type'), 'module');
      assert.equal(modulo.innerHTML.trim(), '');
    }
    for (const script of raiz.querySelectorAll("script:not([src])")) {
      assert.equal(script.getAttribute("type"), "application/ld+json", ruta);
      const datos = JSON.parse(script.innerHTML);
      assert.doesNotMatch(JSON.stringify(datos), /"LocalBusiness"|"address":|"telephone":/, ruta);
    }
  }
});

test("las guías de normativa en HTML conservan la estructura CON-07", () => {
  const paginas = cargarPaginas();
  for (const entrada of publicables(undefined, true).filter(e => e.preview?.guia)) {
    const html = paginas.find(p => p.ruta === entrada.ruta)?.raiz;
    assert.ok(html?.querySelector("main .intro")?.text.trim(), entrada.ruta);
    const articulo = html.querySelector("article.lectura");
    assert.equal(articulo?.querySelector("aside strong")?.text.trim(), "En corto");
    assert.equal(articulo.querySelectorAll("tbody tr").length, entrada.preview.guia.pasajes.length);
    assert.ok(articulo.querySelectorAll("section h3").some(h => h.text === "Fuentes"));
    assert.ok(articulo.querySelector("li a[data-fuente]"));
    assert.ok(html.querySelectorAll(".faq__item").length >= 8);
  }
});

test("la FAQ institucional remite a sus fuentes y evita duplicados literales", () => {
  const paginas = cargarPaginas().filter(p => !p.ruta.startsWith("/referencia/"));
  const general = paginas.find(p => p.ruta === "/preguntas-frecuentes");
  assert.ok(general);
  const preguntasPrevias = new Set(paginas.filter(p => p !== general)
    .flatMap(p => p.raiz.querySelectorAll(".faq__q").map(q => q.text.trim())));
  const temas = general.raiz.querySelectorAll("article.lectura a");
  assert.equal(temas.length, 8);
  const preguntas = general.raiz.querySelectorAll(".faq__q").map(q => q.text.trim());
  assert.equal(new Set(preguntas).size, 8);
  for (const q of preguntas) assert.ok(!preguntasPrevias.has(q), q);
});

test("CON-07 rechaza una guía sin tabla, resumen, FAQ, fuente o alt", async () => {
  const { analizarArticulo } = await import("../lib/con07.mjs");
  const { articulo } = await import("../../src/schemas/articulos.ts");
  const { articulos } = await import("../../src/lib/articulos.ts");
  const original = await readFile("src/content/articulos/cuantos-extintores-necesita-un-local.md", "utf8");
  for (const [patron, problema] of [
    [/^\|.*$/gm, /sin tabla/],
    [/^> \*\*En corto\*\*.*$/gm, /sin resumen/],
    [/^  - question:.*$/gm, /preguntas en faqs/],
    [/^## Fuentes$/gm, /sin sección de fuentes/],
  ]) {
    const prueba = analizarArticulo(original.replace(patron, ""), { clavesFrontmatter: [] });
    assert.ok(prueba.problemas.some(p => problema.test(p)), String(problema));
  }
  assert.ok(analizarArticulo(original + "\n![](equipo.webp)").problemas.some(p => p.includes("sin alt")));
  const { ruta, ...frontmatter } = articulos[0];
  assert.ok(articulo.safeParse(frontmatter).success, ruta);
  assert.equal(articulo.safeParse({ ...frontmatter, alt: "" }).success, false);
  assert.equal(articulo.safeParse({ ...frontmatter, fuentes: [] }).success, false);
});
