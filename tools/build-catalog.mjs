#!/usr/bin/env node
// Arma el catálogo de la librería en un solo HTML: catalog/dist/index.html,
// con el JS, el CSS y las fuentes adentro, para abrirlo sin servidor.
//
//   npm run catalog
//
// Fuente: catalog/catalog.jsx (las muestras) y catalog/catalog.css. Compila
// con React 19, como management.
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "catalog/dist");

const [js, css] = await Promise.all([
  build({
    entryPoints: [join(root, "catalog/catalog.jsx")],
    bundle: true,
    write: false,
    format: "esm",
    platform: "browser",
    jsx: "automatic",
    minify: true,
    define: { "process.env.NODE_ENV": '"production"' },
    loader: { ".json": "json" },
    // Chevron, BrandFooter, BrandIcon y LabStamp importan `cn` de la app.
    alias: { "@/lib/utils": join(root, "catalog/shims/lib-utils.js") },
    logLevel: "warning",
  }),
  build({
    entryPoints: [join(root, "catalog/catalog.css")],
    bundle: true,
    write: false,
    minify: true,
    loader: { ".otf": "dataurl", ".ttf": "dataurl" },
    logLevel: "warning",
  }),
]);

const html = readFileSync(join(root, "catalog/index.html"), "utf8")
  .replace("<!-- css -->", () => `<style>${css.outputFiles[0].text}</style>`)
  .replace("<!-- js -->", () => `<script type="module">${js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")}</script>`);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "index.html"), html);
console.log(`Catálogo: ${join("catalog/dist", "index.html")} (${Math.round(html.length / 1024)} KB)`);
