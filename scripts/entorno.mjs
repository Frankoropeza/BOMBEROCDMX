export const produccion =
  process.env.CF_PAGES === "1"
    ? !process.env.CF_PAGES_BRANCH ||
      process.env.CF_PAGES_BRANCH === "main" ||
      process.env.BOMBEROCDMX_PRODUCCION === "1"
    : process.env.BOMBEROCDMX_PRODUCCION === "1" ||
      process.env.CI === "true" ||
      process.env.NODE_ENV === "production";
if (
  produccion &&
  (process.env.BOMBEROCDMX_PREVIEW || process.env.BOMBEROCDMX_RUTAS_PLANEADAS)
)
  throw new Error("No se admiten opciones de vista previa en producción");
