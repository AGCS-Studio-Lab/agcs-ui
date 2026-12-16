// Reglas duras del calendario: roles, bordes rectos, sin sombra, 44 px y 160 ms.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
const css = readFileSync(new URL("../ui/date-field.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
function block(selector) {
  // La última regla del selector: la primera puede ser una lista compartida.
  const start = css.lastIndexOf(`${selector} {`);
  assert.notEqual(start, -1, selector);
  return css.slice(start, css.indexOf("}", start));
}
describe("ui/date-field.css", () => {
  it("usa solo roles, sin hex, rgba ni lime", () => {
    assert.doesNotMatch(css, /#[\da-f]{3,8}\b|rgba?\(|--agcs-|--highlight/i);
  });
  it("bordes rectos y sin sombra", () => {
    for (const [, value] of css.matchAll(/border-radius:\s*([^;]+);/g)) assert.equal(value, "0");
    for (const [, value] of css.matchAll(/box-shadow:\s*([^;]+);/g)) assert.equal(value, "none");
  });
  it("objetivos de 44 px", () => {
    assert.match(block(".agcs-date__field"), /min-height: 44px/);
    assert.match(block(".agcs-date__field"), /border: 1px solid var\(--field-edge\)/);
    assert.match(block(".agcs-date__day"), /height: 44px/);
    assert.match(block(".agcs-date__nav"), /width: 44px/);
    assert.match(block(".agcs-date__action"), /min-height: 44px/);
  });
  it("día elegido en tinta, hoy con borde de tinta, hover en gris 100", () => {
    assert.match(block('.agcs-date__day[aria-pressed="true"],\n.agcs-date__month[aria-pressed="true"]'), /background: var\(--ink\)/);
    assert.match(block('.agcs-date__day[data-today="true"]'), /outline: 1px solid var\(--ink\)/);
    assert.match(css, /:hover \{\s*background: var\(--grid\);/);
  });
  it("cambia en 160 ms y sin animación con movimiento reducido", () => {
    assert.match(block(".agcs-date__day"), /160ms cubic-bezier\(0\.2, 0, 0, 1\)/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/);
  });
});
