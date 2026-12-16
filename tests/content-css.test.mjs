// Reglas propias de los CSS del lote de formularios y contenido, además de las
// comunes de tests/ui-css-rules.test.mjs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (name) => readFileSync(new URL(`../ui/${name}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
function block(css, selector) {
  const start = `\n${css}`.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, selector);
  return css.slice(start, css.indexOf("}", start));
}

describe("CSS de formularios y contenido", () => {
  it("Input: 44 px, borde de campo, foco en tinta, inválido en rojo de error", () => {
    const css = read("input.css");
    assert.match(block(css, ".agcs-input"), /min-height: 44px;[\s\S]*border: 1px solid var\(--field-edge\);/);
    assert.match(block(css, ".agcs-input:focus-visible"), /border-color: var\(--ink\);[\s\S]*outline: 2px solid var\(--ink\);/);
    assert.match(block(css, '.agcs-input[aria-invalid="true"]'), /border-color: var\(--text-error\);/);
    assert.match(block(css, ".agcs-input::placeholder"), /color: var\(--ink-3\);/);
  });
  it("Textarea: 88 px y resize vertical", () => {
    assert.match(block(read("textarea.css"), ".agcs-textarea"), /min-height: 88px;[\s\S]*resize: vertical;/);
  });
  it("InputGroup: el grupo lleva el borde y mide 44 px", () => {
    const css = read("input-group.css");
    assert.match(block(css, ".agcs-input-group"), /min-height: 44px;[\s\S]*border: 1px solid var\(--field-edge\);/);
    assert.match(block(css, ".agcs-input-group:focus-within"), /border-color: var\(--ink\);/);
  });
  it("Skeleton: gris y sin animación", () => {
    const css = read("skeleton.css");
    assert.match(block(css, ".agcs-skeleton"), /background: var\(--grid\);/);
    assert.doesNotMatch(css, /animation|transition|@keyframes/);
  });
  it("Spinner: gira lineal y queda quieto con movimiento reducido", () => {
    const css = read("spinner.css");
    assert.match(block(css, ".agcs-spinner"), /animation: agcs-spinner-turn 800ms linear infinite;/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.agcs-spinner \{\s*animation: none;/);
  });
  it("Badge: 24 px, mono 12 px; estados por rol y el lime con su borde negro", () => {
    const css = read("badge.css");
    assert.match(block(css, ".agcs-badge"), /min-height: 24px;[\s\S]*font-family: var\(--font-mono\);[\s\S]*font-size: 12px;/);
    assert.match(block(css, ".agcs-badge--ok"), /var\(--state-ok-ink\);[\s\S]*var\(--state-ok-bg\);[\s\S]*var\(--state-ok-edge\);/);
    assert.match(block(css, ".agcs-badge--risk"), /color: var\(--state-risk-ink\);[\s\S]*background: var\(--state-risk-bg\);/);
    assert.match(block(css, ".agcs-badge--highlight"), /color: var\(--highlight-ink\);[\s\S]*background: var\(--highlight\);[\s\S]*border-color: var\(--highlight-edge\);/);
  });
  it("el lime solo está en Badge y en la acción de Empty", () => {
    for (const name of ["input.css", "textarea.css", "label.css", "field.css", "input-group.css", "button-group.css",
      "kbd.css", "separator.css", "card.css", "alert.css", "aspect-ratio.css", "skeleton.css", "spinner.css",
      "typography.css", "item.css", "table.css", "breadcrumb.css", "pagination.css", "button.css"]) {
      assert.doesNotMatch(read(name), /--highlight/, name);
    }
    // La acción de un vacío es el lime de su vista, con su borde (Max, 16.12.2026).
    const empty = read("empty.css");
    assert.match(block(empty, ".agcs-empty .agcs-button--primary"),
      /color: var\(--highlight-ink\);[\s\S]*background: var\(--highlight\);[\s\S]*border-color: var\(--highlight-edge\);/);
    assert.equal(empty.match(/--highlight\)/g).length, 1, "un solo relleno lime en empty.css");
  });
  it("Alert: rojo y ámbar de fondo, nunca como texto", () => {
    const css = read("alert.css");
    assert.match(block(css, ".agcs-alert--destructive"), /color: var\(--state-risk-ink\);[\s\S]*background: var\(--state-risk-bg\);/);
    assert.match(block(css, ".agcs-alert--warn"), /color: var\(--state-warn-ink\);[\s\S]*background: var\(--state-warn-bg\);/);
    assert.doesNotMatch(css, /(?:^|[\s;{])color: var\(--state-(?:risk|warn)-bg\)/m);
  });
  it("Table: filas de 44 px, números a la derecha con cifras fijas, elegida en --surface-2", () => {
    const css = read("table.css");
    assert.match(block(css, ".agcs-table__cell"), /height: 44px;/);
    assert.match(css, /\.agcs-table__cell\[data-numeric\],\s*\.agcs-table__cell--numeric \{\s*text-align: right;\s*font-variant-numeric: tabular-nums;/);
    assert.match(block(css, '.agcs-table__row[data-state="selected"]'), /background: var\(--surface-2\);/);
  });
  it("Pagination: la página actual en tinta con texto en superficie", () => {
    assert.match(block(read("pagination.css"), '.agcs-pagination__link[aria-current="page"]'),
      /color: var\(--surface\);[\s\S]*background: var\(--ink\);/);
  });
});
