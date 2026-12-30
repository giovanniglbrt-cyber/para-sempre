import { spawnSync } from "node:child_process";
import { copyFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const executable = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const saida = fileURLToPath(new URL("../out", import.meta.url));
const env = { ...process.env, NEXT_PUBLIC_PAGES_BASE_PATH: "/para-sempre" };

for (const nome of ["DATA", "PRAZO", "CONVITE", "CERIMONIA", "LOCAL", "CIDADE", "ENDERECO", "MAPA", "SITE"]) {
  env[`NEXT_PUBLIC_EVENTO_${nome}`] = "";
}

function copiarSegmentos(pasta) {
  for (const item of readdirSync(pasta, { withFileTypes: true })) {
    if (!item.isDirectory() || item.name === "_next") continue;
    const caminho = join(pasta, item.name);
    if (!item.name.startsWith("__next.")) {
      copiarSegmentos(caminho);
      continue;
    }

    // O cliente da exportação estática solicita os segmentos com nomes planos.
    for (const arquivo of readdirSync(caminho, { recursive: true })) {
      if (arquivo.endsWith(".txt")) {
        copyFileSync(join(caminho, arquivo), join(pasta, [item.name, ...arquivo.split(sep)].join(".")));
      }
    }
  }
}

const build = spawnSync(process.execPath, [executable, "build"], { stdio: "inherit", env });
if (build.error) console.error(build.error.message);
process.exitCode = build.status ?? 1;

if (process.exitCode === 0) {
  copiarSegmentos(saida);
  writeFileSync(join(saida, ".nojekyll"), "");
}
