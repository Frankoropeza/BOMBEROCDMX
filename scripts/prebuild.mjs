import { produccion } from "./entorno.mjs";
import { spawnSync } from "node:child_process";
if (produccion)
  process.exit(
    spawnSync(process.execPath, ["scripts/check-demo.mjs"], {
      stdio: "inherit",
    }).status ?? 1,
  );
console.log("Build de revisión local o rama de preview.");
