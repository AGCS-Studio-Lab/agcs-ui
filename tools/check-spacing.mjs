#!/usr/bin/env node
// Copia este archivo en cada app, junto a check-motion.mjs: usa su lector de
// clases. Rutas relativas al cwd.
// El espacio sale de la escala de AGCS (tokens/spacing.css, docs/espaciado.md):
// 4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 96 px, que en Tailwind son los
// pasos 1, 2, 3, 4, 6, 8, 10, 12, 16, 20 y 24, y los roles page, section, group
// y related. Este checker marca las clases de padding, margin y gap que se
// salen: pasos como 0.5, 1.5, 5 o 7, y valores arbitrarios como p-[13px].
// Config en agcs-spacing.json, con la misma forma que agcs-motion.json.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { run as runWith, scan as scanWith } from "./check-motion.mjs";

export const ruleIds = ["spacing-step", "spacing-arbitrary"];
const advice = {
  "spacing-step": "usa un paso de la escala (1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24) o un rol (page, section, group, related)",
  "spacing-arbitrary": "un valor arbitrario sale de la escala: usa un paso (p-4) o un rol (gap-group)",
};

export const STEPS = ["0", "1", "2", "3", "4", "6", "8", "10", "12", "16", "20", "24"];
const ROLES = ["page", "section", "group", "related"];
// La hairline (`-mt-px`) y las palabras que no son una medida.
const KEYWORDS = new Set(["px", "auto", "reverse"]);
const utilityPattern = /^(gap-[xy]|space-[xy]|gap|p[xytrblse]?|m[xytrblse]?)-(.+)$/;

/** Separa variantes y utilidad respetando corchetes y paréntesis: `md:p-[13px]`. */
function utilityOf(token) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[" || ch === "(") depth++;
    else if ((ch === "]" || ch === ")") && depth) depth--;
    else if (ch === ":" && !depth) start = i + 1;
  }
  return token.slice(start).replace(/^!/, "").replace(/!$/, "").replace(/^-/, "");
}

/** Reglas que rompe una clase de Tailwind, o [] si no es de espacio o está en la escala. */
export function classRules(token) {
  if (!/^[!\w[(@*-]/.test(token) || /^(?:https?|mailto):/.test(token)) return [];
  const match = utilityPattern.exec(utilityOf(token));
  if (!match) return [];
  const value = match[2].replace(/\/.*$/, "");
  if (/^\[.*\]$|^\(.*\)$/.test(value)) {
    // p-[var(--space-4)] y p-(--space-4) siguen en la escala.
    return /^(?:\[var\(--space-[\w-]+\)\]|\(--space-[\w-]+\))$/.test(value) ? [] : ["spacing-arbitrary"];
  }
  if (STEPS.includes(value) || ROLES.includes(value) || KEYWORDS.has(value)) return [];
  if (/^\d+(?:\.\d+)?$/.test(value)) return ["spacing-step"];
  return [];
}

const spacing = {
  name: "check-spacing",
  config: "agcs-spacing.json",
  ruleIds,
  advice,
  classRules,
  // «p-4» suelta en el código puede ser cualquier cosa: cuenta en un contexto de clases.
  lone: () => true,
  done: "Espaciado: sin hallazgos pendientes ni excepciones desactualizadas",
};

export const scan = (source, path) => scanWith(source, path, spacing);
export const run = (args = process.argv.slice(2), cwd = process.cwd()) => runWith(args, cwd, spacing);

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exitCode = run(); }
  catch (error) { console.error(`check-spacing: ${error.message}`); process.exitCode = 1; }
}
