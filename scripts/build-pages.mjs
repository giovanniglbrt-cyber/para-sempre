import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const executable = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const env = { ...process.env, NEXT_PUBLIC_PAGES_BASE_PATH: "/para-sempre" };

for (const nome of ["DATA", "PRAZO", "CONVITE", "CERIMONIA", "LOCAL", "CIDADE", "ENDERECO", "MAPA", "SITE"]) {
  env[`NEXT_PUBLIC_EVENTO_${nome}`] = "";
}

const build = spawnSync(process.execPath, [executable, "build"], { stdio: "inherit", env });
if (build.error) console.error(build.error.message);
process.exitCode = build.status ?? 1;
