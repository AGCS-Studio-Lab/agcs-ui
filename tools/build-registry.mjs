#!/usr/bin/env node
// Arma el registro de shadcn de agcs-ui: lee registry.json y escribe
// public/r/<item>.json (lo que baja `npx shadcn add @agcs/<item>`),
// public/r/registry.json (el catálogo para `list` y `search`) y ui/index.css
// (todos los CSS de ui/, para quien instala @agcs/all).
//
//   node tools/build-registry.mjs           escribe
//   node tools/build-registry.mjs --check   falla si algo quedó desactualizado
//
// Las dependencias no se escriben a mano: salen de los imports de cada
// archivo. Un paquete de npm se fija con la versión de package.json; un
// archivo de otro ítem se vuelve `@agcs/<ítem>`. Todo ítem con CSS depende de
// @agcs/tokens. Cada archivo se instala en src/agcs-ui/, con la misma ruta
// que tiene aquí, y lleva una cabecera que dice de dónde viene. Las pantallas
// base de blocks/ son registry:block: quedan fuera de @agcs/all y su cabecera
// dice que se copian a las rutas de la app.
// Sin dependencias.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = "public/r";
const INSTALL_ROOT = "~/src/agcs-ui";
const NAMESPACE = "@agcs";
const REPO = "AGCS-Studio-Lab/agcs-ui";
const PEERS = new Set(["react", "react-dom"]);
const SCHEMA_ITEM = "https://ui.shadcn.com/schema/registry-item.json";
const INDEX = "ui/index.css";

/** @param {string} path */
const read = (path) => readFileSync(join(root, path), "utf8");

/** Los imports de un archivo: npm y relativos. */
export function importsOf(path, content) {
  const specs = [];
  if (path.endsWith(".css")) {
    const clean = content.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, spec] of clean.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) specs.push(spec);
  } else if (/\.(?:[cm]?jsx?|tsx?)$/.test(path)) {
    const clean = content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const [, spec] of clean.matchAll(/(?:^|[;\s])(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']/g)) specs.push(spec);
    for (const [, spec] of clean.matchAll(/(?:^|[;\s])import\s*["']([^"']+)["']/g)) specs.push(spec);
    for (const [, spec] of clean.matchAll(/\b(?:require|import)\(\s*["']([^"']+)["']\s*\)/g)) specs.push(spec);
  }
  return [...new Set(specs)];
}

/** El nombre del paquete de un import de npm: `@base-ui/react/dialog` → `@base-ui/react`. */
export function packageOf(spec) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function header(path, version) {
  // Una pantalla base es un punto de partida: la app la copia a sus rutas y la cambia ahí.
  const text = path.startsWith("blocks/")
    ? `Pantalla base de ${REPO} (${path}), registro ${NAMESPACE} v${version}. Cópiala a tus rutas y cámbiala ahí.`
    : `Copiado de ${REPO} (${path}) por el registro ${NAMESPACE}, v${version}. No editar aquí: el cambio va en agcs-ui.`;
  if (path.endsWith(".css")) return `/* ${text} */\n`;
  if (/\.(?:[cm]?jsx?|tsx?)$/.test(path)) return `// ${text}\n`;
  return "";
}

/** Construye todo en memoria: `{ files: Map<ruta, texto> }`. */
export function build() {
  const registry = JSON.parse(read("registry.json"));
  const pkg = JSON.parse(read("package.json"));
  const versions = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const problems = [];

  /** @type {Map<string, string>} */
  const owner = new Map();
  for (const item of registry.items) {
    for (const file of item.files ?? []) {
      if (owner.has(file.path)) problems.push(`${file.path} está en ${owner.get(file.path)} y en ${item.name}`);
      owner.set(file.path, item.name);
      if (file.path !== INDEX && !existsSync(join(root, file.path))) problems.push(`${item.name}: no existe ${file.path}`);
    }
  }
  if (problems.length) throw new Error(problems.join("\n"));

  // ui/index.css importa todos los CSS de primer nivel de ui/; lo arma este script.
  const cssFiles = [...owner.keys()].filter((path) => /^ui\/[^/]+\.css$/.test(path) && path !== INDEX).sort();
  const index = [
    "/* AGCS UI — todos los componentes. Generado por tools/build-registry.mjs: no editar.",
    "   Importa después de tokens/colors.css. */",
    ...cssFiles.map((path) => `@import "./${posix.relative("ui", path)}";`),
    "",
  ].join("\n");
  const source = (path) => (path === INDEX ? index : read(path));

  const out = new Map();
  const catalog = { ...registry, items: [] };

  for (const item of registry.items) {
    const deps = new Set(item.dependencies ?? []);
    const registryDeps = new Set(item.registryDependencies ?? []);
    // @agcs/all es la librería: las pantallas base se instalan una por una.
    if (item.name === "all") {
      for (const other of registry.items) {
        if (other.name !== "all" && other.type !== "registry:block") registryDeps.add(`${NAMESPACE}/${other.name}`);
      }
    }
    let hasCss = false;
    const files = [];
    for (const file of item.files ?? []) {
      const content = source(file.path);
      if (file.path.endsWith(".css")) hasCss = true;
      for (const spec of importsOf(file.path, content)) {
        if (spec.startsWith(".")) {
          let target = posix.normalize(posix.join(posix.dirname(file.path), spec));
          if (!owner.has(target)) {
            const found = ["", ".js", ".jsx", ".css"].map((ext) => target + ext).find((candidate) => owner.has(candidate));
            if (!found) {
              if (!target.startsWith("fonts/")) problems.push(`${file.path}: importa ${spec}, que no está en ningún ítem`);
              continue;
            }
            target = found;
          }
          if (owner.get(target) !== item.name) registryDeps.add(`${NAMESPACE}/${owner.get(target)}`);
        } else if (!spec.startsWith("/") && !/^[a-z]+:/.test(spec) && !spec.startsWith("@/")) {
          const name = packageOf(spec);
          if (PEERS.has(name)) continue;
          const version = versions[name];
          if (!version) problems.push(`${file.path}: importa ${name}, que no está en package.json`);
          else deps.add(`${name}@${version.replace(/^[~^]/, "^")}`);
        }
      }
      // La cabecera va después del shebang, si lo hay.
      const shebang = content.startsWith("#!") ? content.slice(0, content.indexOf("\n") + 1) : "";
      files.push({
        path: file.path,
        content: shebang + header(file.path, pkg.version) + content.slice(shebang.length),
        type: file.type,
        target: file.target ?? `${INSTALL_ROOT}/${file.path}`,
      });
    }
    if (hasCss && item.name !== "tokens") registryDeps.add(`${NAMESPACE}/tokens`);

    const docs = [];
    const css = (item.files ?? []).filter((file) => /^ui\/[^/]+\.css$/.test(file.path));
    // La ruta depende de dónde está el CSS global: src/app/globals.css en Next
    // (management) y src/index.css en Vite (DRIs).
    const imports = (prefix) => css.map((file) => `@import "${prefix}agcs-ui/${file.path}";`).join(" ");
    if (css.length) docs.push(`Importa en tu CSS global, después de tokens/colors.css. Desde src/app/globals.css (Next): ${imports("../")} Desde src/index.css (Vite): ${imports("./")}`);
    if (item.docs) docs.push(item.docs);

    const built = {
      $schema: SCHEMA_ITEM,
      name: item.name,
      type: item.type,
      title: item.title,
      description: item.description,
      ...(deps.size ? { dependencies: [...deps].sort() } : {}),
      ...(registryDeps.size ? { registryDependencies: [...registryDeps].sort() } : {}),
      files,
      ...(docs.length ? { docs: docs.join("\n\n") } : {}),
      ...(item.categories ? { categories: item.categories } : {}),
      ...(item.meta ? { meta: item.meta } : {}),
    };
    out.set(`${OUT}/${item.name}.json`, `${JSON.stringify(built, null, 2)}\n`);
    const { files: listed, $schema, ...summary } = built;
    catalog.items.push({ ...summary, files: listed.map(({ path, type, target }) => ({ path, type, target })) });
  }
  if (problems.length) throw new Error(problems.join("\n"));

  out.set(`${OUT}/registry.json`, `${JSON.stringify(catalog, null, 2)}\n`);
  out.set(INDEX, index);
  return out;
}

function main() {
  const check = process.argv.includes("--check");
  const out = build();
  const stale = [];
  for (const [path, text] of out) {
    const abs = join(root, path);
    const current = existsSync(abs) ? readFileSync(abs, "utf8") : null;
    if (current === text) continue;
    if (check) stale.push(path);
    else {
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, text);
    }
  }
  const outDir = join(root, OUT);
  const extra = existsSync(outDir)
    ? readdirSync(outDir).map((name) => `${OUT}/${name}`).filter((path) => !out.has(path))
    : [];
  if (check) {
    stale.push(...extra.map((path) => `${path} (sobra)`));
    if (stale.length) {
      console.error(`El registro está desactualizado. Corre \`npm run registry\`:\n  ${stale.join("\n  ")}`);
      process.exit(1);
    }
    console.log(`Registro al día: ${out.size - 2} ítems.`);
  } else {
    for (const path of extra) rmSync(join(root, path));
    console.log(`Registro escrito: ${out.size - 2} ítems en ${relative(root, outDir)}/.`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
