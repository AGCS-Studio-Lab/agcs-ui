// Fila o tarjeta que abre algo (ui/open.css): la inversión usa los roles de
// tokens/colors.css, conserva estados y lime, y es instantánea.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const strip = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "");
const css = strip(readFileSync(new URL("../ui/open.css", import.meta.url), "utf8"));
const colors = strip(readFileSync(new URL("../tokens/colors.css", import.meta.url), "utf8"));

// Declaraciones del bloque cuyo selector termina justo antes de " {".
function vars(source, selector) {
  const start = source.indexOf(`${selector} {`);
  assert.notEqual(start, -1, selector);
  const body = source.slice(start + selector.length + 2, source.indexOf("}", start));
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

// El :root de los roles es el que empieza con --surface (el primero es la paleta).
const lightRoles = vars(colors.slice(colors.indexOf(":root {\n  --surface:")), ":root");
const darkRoles = vars(colors, '[data-mode="dark"]');
const onInk = vars(css, ".agcs-open:focus-visible");
const onPaper = vars(css, '[data-mode="dark"] .agcs-open:focus-visible');
const hoverOnInk = vars(css, "  .agcs-open:hover");
const hoverOnPaper = vars(css, '  [data-mode="dark"] .agcs-open:hover');

describe("ui/open.css", () => {
  it("cambia todos los roles del modo oscuro menos los estados", () => {
    const expected = Object.keys(darkRoles).filter((name) => !name.startsWith("--state-")).sort();
    assert.deepEqual(Object.keys(onInk).sort(), expected);
    assert.deepEqual(Object.keys(onPaper).sort(), expected);
  });

  it("sobre tinta, los roles del modo oscuro con superficie Carbon y línea gris 700", () => {
    const changed = { "--surface": "var(--agcs-carbon)", "--surface-2": "var(--agcs-obsidian)", "--grid": "var(--agcs-obsidian)", "--rule": "var(--agcs-gray-700)" };
    for (const [name, value] of Object.entries(onInk)) assert.equal(value, changed[name] ?? darkRoles[name], name);
    assert.equal(onInk["--surface"], lightRoles["--ink"]);
  });

  it("sobre Paper, en modo oscuro, los roles del modo claro", () => {
    for (const [name, value] of Object.entries(onPaper)) assert.equal(value, lightRoles[name], name);
    assert.equal(onPaper["--surface"], darkRoles["--ink"]);
  });

  it("hover y foco invierten igual", () => {
    assert.deepEqual(hoverOnInk, onInk);
    assert.deepEqual(hoverOnPaper, onPaper);
  });

  it("no toca estados ni el lime", () => {
    assert.doesNotMatch(css, /--state-|--highlight:|--highlight-ink|--chart-focus/);
  });

  it("es instantánea, el hover solo con puntero fino, sin radio ni sombra", () => {
    assert.doesNotMatch(css, /transition|animation|transform/);
    assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{\s*\.agcs-open:hover/);
    assert.doesNotMatch(css, /border-radius|box-shadow|#[\da-f]{3,8}\b|rgba?\(/i);
  });

  it("el foco queda dentro de la fila, en el color del texto invertido", () => {
    assert.match(css, /\.agcs-open:focus-visible \{[^}]*outline: 2px solid var\(--ink\);\s*outline-offset: -4px;/);
  });
});
