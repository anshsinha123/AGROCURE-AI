import { cpSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const repositoryDir = resolve(frontendDir, "..");
const publicDir = resolve(frontendDir, "public");

for (const directory of ["vendor", "samples", "team"]) {
  const source = resolve(repositoryDir, "static", directory);
  const destination = resolve(publicDir, "static", directory);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(source, destination, { recursive: true, force: true });
}

const translationsDestination = resolve(publicDir, "frontend", "translations.js");
mkdirSync(dirname(translationsDestination), { recursive: true });
cpSync(
  resolve(frontendDir, "translations.js"),
  translationsDestination,
  { force: true },
);
