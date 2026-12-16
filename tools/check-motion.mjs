#!/usr/bin/env node
// Copia este archivo en cada app. Sin dependencias; rutas relativas al cwd.
// Hover, transición y duración viven en los componentes únicos (Button, NavItem,
// Switch, selector segmentado, .agcs-open, .agcs-link). Este checker marca las
// clases de Tailwind que los reimplementan a mano fuera de esos archivos.
// Su lector de clases (scan y run con otro juego de reglas) también lo usa
// check-spacing.mjs, que va junto a este archivo.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { posix, resolve, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const defaults = ["**/node_modules/**", "**/agcs-ui/**", "**/*.{test,spec}.{js,jsx,ts,tsx,mjs,cjs,html}",
  "**/{test,tests,__tests__,spec,specs,__mocks__}/**"];
const extensions = /\.(?:js|jsx|ts|tsx|mjs|cjs|html)$/;
export const ruleIds = ["hover-class", "transition-class", "duration-class"];
const advice = {
  "hover-class": "el hover lo dan Button, IconButton, .agcs-open o .agcs-link",
  "transition-class": "la transición la dan los componentes de agcs-ui",
  "duration-class": "duración y curva las fijan los componentes de agcs-ui",
};
const hoverVariant = /^(?:group|peer)?-?hover(?:\/[\w-]+)?$/;
const arbitraryHover = /^\[.*hover.*\]$/;

/** Glob pequeño: *, **, ?, y alternativas {a,b}; siempre con /. */
function glob(pattern) {
  let source = "";
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === "*" && pattern[i + 1] === "*") {
      i++;
      if (pattern[i + 1] === "/") { i++; source += "(?:.*/)?"; }
      else source += ".*";
    } else if (ch === "*") source += "[^/]*";
    else if (ch === "?") source += "[^/]";
    else if (ch === "{") source += "(?:";
    else if (ch === "}") source += ")";
    else if (ch === ",") source += "|";
    else source += ch.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${source}$`);
}

/** Separa variantes y utilidad respetando corchetes: `hover:[transition:x]`. */
function splitClass(token) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[" || ch === "(") depth++;
    else if ((ch === "]" || ch === ")") && depth) depth--;
    else if (ch === ":" && !depth) { parts.push(token.slice(start, i)); start = i + 1; }
  }
  parts.push(token.slice(start));
  return parts;
}

/** Reglas que rompe una clase de Tailwind, o [] si no es de movimiento. */
export function classRules(token) {
  if (!/^[!\w[(@*-]/.test(token) || /^(?:https?|mailto):/.test(token)) return [];
  const parts = splitClass(token);
  const utility = parts.pop().replace(/^!/, "").replace(/!$/, "").replace(/^-/, "");
  if (!utility) return [];
  const rules = [];
  if (parts.some((variant) => hoverVariant.test(variant) || arbitraryHover.test(variant))) rules.push("hover-class");
  if (/^transition(?:-|$)/.test(utility) || /^\[transition(?:-property)?:/.test(utility)) rules.push("transition-class");
  if (/^(?:duration|ease|delay)-/.test(utility) || /^\[(?:transition-(?:duration|delay|timing-function)|animation-duration):/.test(utility)) {
    rules.push("duration-class");
  }
  return rules;
}

// Una palabra suelta no es una clase: «transition» o «ease-out» solas suelen
// ser texto o valores de CSS y Web Animations. Cuentan si conviven con otras
// clases o si la cadena está en un contexto de clases (className, cn, cva…).
const proseLike = /^(?:transition|ease-(?:in|out|in-out))$/;
const classAttribute = /(?<![\w$.-])(?:class|className)\s*=\s*\{?\s*$/;

/**
 * Lo que distingue a un checker: sus reglas, qué palabra suelta pide un
 * contexto de clases, su config y sus mensajes. check-spacing.mjs pasa el suyo.
 */
const motion = {
  name: "check-motion",
  config: "agcs-motion.json",
  ruleIds,
  advice,
  classRules: (token) => classRules(token),
  lone: (token) => proseLike.test(token),
  done: "Movimiento: sin hallazgos pendientes ni excepciones desactualizadas",
};
const classHelper = /(?<![\w$.])(?:cn|clsx|cx|cva|classnames|classNames|twMerge|twJoin)\s*$/;

/** ¿La cadena que empieza al final de `before` es una lista de clases? */
function inClassContext(before) {
  if (classAttribute.test(before)) return true;
  // Sube por paréntesis, llaves y corchetes abiertos hasta la llamada que la contiene.
  let depth = 0;
  for (let i = before.length - 1; i >= 0; i--) {
    const ch = before[i];
    if (ch === ")" || ch === "}" || ch === "]") depth++;
    else if (ch === "{" || ch === "[") { if (depth) depth--; }
    else if (ch === "(") {
      if (depth) { depth--; continue; }
      return classHelper.test(before.slice(0, i));
    }
  }
  return false;
}

function checkText(text, offset, add, checker, before = null) {
  const tokens = [...text.matchAll(/\S+/g)];
  for (const { 0: token, index } of tokens) {
    if (before !== null && tokens.length === 1 && checker.lone(token) && !inClassContext(before)) continue;
    for (const rule of checker.classRules(token)) add(rule, offset + index);
  }
}

// Un atributo JSX entre comillas puede ocupar varias líneas; una cadena de JS no.
const jsxAttributeBefore = /(?<![\w$.])[A-Za-z_][\w:-]*\s*=\s*$/;

const regexAfter = /(?:^|[=(,:[!&|?{;+\-*%~^]|\b(?:return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await))\s*$/;

/**
 * Recorre cadenas y plantillas de JS/JSX/TS sin evaluar el código. Salta
 * comentarios y expresiones regulares. Una cadena con comillas que llega a un
 * salto de línea sin cerrarse se descarta (suele ser un apóstrofo en texto JSX),
 * salvo el valor de un atributo JSX (`className="…"`), que puede seguir.
 */
function scanScript(source, offset, add, checker) {
  let i = 0;
  const n = source.length;
  const templates = [];
  let braces = 0;
  let last = 0;
  while (i < n) {
    const ch = source[i];
    if (ch === "/" && source[i + 1] === "/") { const end = source.indexOf("\n", i); i = end < 0 ? n : end; continue; }
    if (ch === "/" && source[i + 1] === "*") { const end = source.indexOf("*/", i + 2); i = end < 0 ? n : end + 2; continue; }
    if (ch === "/" && regexAfter.test(source.slice(Math.max(last, i - 40), i))) {
      let j = i + 1;
      let klass = false;
      for (; j < n && source[j] !== "\n"; j++) {
        if (source[j] === "\\") { j++; continue; }
        if (source[j] === "[") klass = true;
        else if (source[j] === "]") klass = false;
        else if (source[j] === "/" && !klass) break;
      }
      if (j < n && source[j] === "/") { i = j + 1; last = i; continue; }
    }
    if (ch === "'" || ch === '"') {
      const before = source.slice(Math.max(0, i - 2000), i);
      const multiline = jsxAttributeBefore.test(before.slice(-80));
      let j = i + 1;
      let text = "";
      for (; j < n && source[j] !== ch && (multiline || source[j] !== "\n"); j++) {
        if (source[j] === "\\") { text += " "; j++; continue; }
        text += source[j];
      }
      if (source[j] === ch) { checkText(text, offset + i + 1, add, checker, before); i = j + 1; last = i; }
      else i++;
      continue;
    }
    if (ch === "`" || (ch === "}" && templates.length && templates.at(-1) === braces)) {
      if (ch === "}") templates.pop();
      let j = i + 1;
      let start = j;
      for (; j < n; j++) {
        if (source[j] === "\\") { j++; continue; }
        if (source[j] === "`") break;
        if (source[j] === "$" && source[j + 1] === "{") break;
      }
      // Cada tramo de la plantilla se revisa por separado; ${…} parte una clase.
      checkText(source.slice(start, j).replace(/\\./g, " "), offset + start, add, checker);
      if (source[j] === "$") { templates.push(braces); i = j + 2; }
      else i = j + 1;
      last = i;
      continue;
    }
    if (ch === "{") braces++;
    else if (ch === "}") braces--;
    i++;
  }
}

/** Fin de una etiqueta: el primer > después de `from`, o el final del texto. */
function tagEnd(source, from) {
  const end = source.indexOf(">", from);
  return end < 0 ? source.length : end + 1;
}

/**
 * Recorre el HTML sin expresiones regulares sobre etiquetas: los comentarios
 * terminan en el primer --> (o --!>), un script en el primer </script
 * seguido de espacio, / o >, como en el tokenizador de HTML.
 */
function scanHtml(source, add, checker) {
  const lower = source.toLowerCase();
  const blank = (text, from, to) => text.slice(0, from) + " ".repeat(to - from) + text.slice(to);
  let markup = source;
  let i = 0;
  while (i < source.length) {
    const comment = lower.indexOf("<!--", i);
    const script = lower.indexOf("<script", i);
    if (comment < 0 && script < 0) break;
    if (comment >= 0 && (script < 0 || comment < script)) {
      const ends = [lower.indexOf("-->", comment + 4), lower.indexOf("--!>", comment + 4)].filter((at) => at >= 0);
      const end = ends.length ? Math.min(...ends) + (lower[Math.min(...ends) + 2] === "!" ? 4 : 3) : source.length;
      markup = blank(markup, comment, end);
      i = end;
      continue;
    }
    if (!/[\s/>]/.test(lower[script + 7] ?? ">")) { i = script + 7; continue; }
    const body = tagEnd(lower, script);
    let close = body;
    for (;;) {
      close = lower.indexOf("</script", close);
      if (close < 0 || /[\s/>]/.test(lower[close + 8] ?? ">")) break;
      close += 8;
    }
    const stop = close < 0 ? source.length : close;
    scanScript(source.slice(body, stop), body, add, checker);
    const end = close < 0 ? source.length : tagEnd(lower, close);
    markup = blank(markup, script, end);
    i = end;
  }
  const attribute = /\sclass\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  for (const match of markup.matchAll(attribute)) {
    const value = match[1] ?? match[2];
    checkText(value, match.index + match[0].length - value.length - 1, add, checker);
  }
}

export function scan(source, path, checker = motion) {
  const findings = [];
  const add = (rule, at) => {
    const line = source.slice(0, at).split("\n").length;
    findings.push({ path, line, rule, at });
  };
  if (path.endsWith(".html")) scanHtml(source, add, checker);
  else scanScript(source, 0, add, checker);
  return findings.sort((a, b) => a.at - b.at).map(({ at, ...finding }) => finding);
}

export function run(args = process.argv.slice(2), cwd = process.cwd(), checker = motion) {
  const { ruleIds, advice } = checker;
  let configPath = checker.config;
  let explicit = false;
  let baseline = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--config" && args[i + 1]) { configPath = args[++i]; explicit = true; }
    else if (args[i] === "--write-baseline") baseline = true;
    else throw new Error(`Argumento desconocido: ${args[i]}`);
  }
  const target = resolve(cwd, configPath);
  if (explicit && !existsSync(target)) throw new Error(`No existe ${configPath}`);
  const config = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
  const { roots = ["src"], ignore = [], components = [], allow = [] } = config;
  const strings = (list) => Array.isArray(list) && list.every((p) => typeof p === "string" && p.trim());
  if (!strings(roots) || !roots.length || !strings(ignore) || !strings(components) || !Array.isArray(allow)) {
    throw new Error("Config inválida: revisa roots, ignore, components y allow");
  }
  if (!baseline) for (const entry of allow) {
    if (!entry || typeof entry.path !== "string" || !entry.path.trim() || typeof entry.reason !== "string" || !entry.reason.trim()
        || !ruleIds.includes(entry.rule) || !Number.isInteger(entry.max) || entry.max < 1) {
      throw new Error("Cada excepción necesita path, rule válido, max entero positivo y reason no vacío");
    }
  }
  const ignored = [...defaults, ...ignore].map(glob);
  const owners = components.map(glob);
  const seen = new Set();
  const findings = [];
  const isIgnored = (path, directory) => ignored.some((pattern) => pattern.test(path) || (directory && pattern.test(`${path}/_`)));
  function visit(file, entry) {
    const path = relative(cwd, file).split(sep).join("/");
    if (isIgnored(path, entry.isDirectory())) return;
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && extensions.test(path) && !seen.has(path)) {
      seen.add(path);
      if (owners.some((pattern) => pattern.test(path))) return;
      findings.push(...scan(readFileSync(file, "utf8"), path, checker));
    }
  }
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      visit(resolve(dir, entry.name), entry);
    }
  }
  for (const root of roots) {
    const file = resolve(cwd, root);
    const entry = statSync(file);
    if (!entry.isFile()) { walk(file); continue; }
    let parent = posix.dirname(relative(cwd, file).split(sep).join("/"));
    while (parent !== "." && !isIgnored(parent, false)) parent = posix.dirname(parent);
    if (parent === ".") visit(file, entry);
  }
  const counts = new Map();
  for (const { path, rule } of findings) counts.set(`${path}\0${rule}`, (counts.get(`${path}\0${rule}`) ?? 0) + 1);
  if (baseline) {
    const rows = [...counts].map(([key, max]) => {
      const [path, rule] = key.split("\0");
      return { path, rule, max, reason: "baseline: migrar" };
    });
    writeFileSync(target, `${JSON.stringify({ ...config, roots, ignore, components, allow: rows }, null, 2)}\n`);
    console.log(`${configPath}: ${rows.length} excepciones baseline: migrar`);
    return 0;
  }
  let failed = false;
  const covered = new Set();
  for (const entry of allow) {
    const pattern = glob(entry.path);
    let found = 0;
    for (const [key, count] of counts) {
      const [path, rule] = key.split("\0");
      if (rule !== entry.rule || !pattern.test(path)) continue;
      found += count;
      covered.add(key);
    }
    if (!found) {
      console.error(`${entry.path}: excepción obsoleta (${entry.rule}); elimina la entrada de allow`);
      failed = true;
    } else if (found > entry.max) {
      console.error(`${entry.path}: ${found} usos de ${entry.rule}, el máximo es ${entry.max}; ${advice[entry.rule]}`);
      for (const f of findings) if (f.rule === entry.rule && pattern.test(f.path)) console.error(`  ${f.path}:${f.line}`);
      failed = true;
    } else if (found < entry.max) {
      console.error(`${entry.path}: quedan ${found} usos de ${entry.rule}; baja max de ${entry.max} a ${found}`);
      failed = true;
    }
  }
  for (const finding of findings) {
    if (covered.has(`${finding.path}\0${finding.rule}`)) continue;
    console.error(`${finding.path}:${finding.line} ${finding.rule}: ${advice[finding.rule]}`);
    failed = true;
  }
  if (!failed) console.log(checker.done);
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { process.exitCode = run(); }
  catch (error) { console.error(`check-motion: ${error.message}`); process.exitCode = 1; }
}
