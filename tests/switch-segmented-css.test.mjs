// Reglas duras del interruptor y del selector de vista: roles, sin lime,
// bordes rectos, 44 px y 160 ms.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (file) => readFileSync(new URL(`../ui/${file}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// El bloque de nivel superior que empieza en la línea con el selector exacto.
function block(css, selector) {
  const start = `\n${css}`.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, selector);
  return css.slice(start, css.indexOf("}", start));
}

for (const file of ["switch.css", "segmented.css"]) {
  describe(`ui/${file}`, () => {
    const css = read(file);
    it("usa solo roles, sin hex, rgba ni lime", () => {
      assert.doesNotMatch(css, /#[\da-f]{3,8}\b|rgba?\(|--agcs-|--highlight/i);
    });
    it("bordes rectos y sin sombra", () => {
      for (const [, value] of css.matchAll(/border-radius:\s*([^;]+);/g)) assert.equal(value, "0");
      for (const [, value] of css.matchAll(/box-shadow:\s*([^;]+);/g)) assert.equal(value, "none");
    });
    it("cambia en 160 ms, el hover solo con puntero fino y sin animación con movimiento reducido", () => {
      assert.match(css, /160ms cubic-bezier\(0\.2, 0, 0, 1\)/);
      assert.doesNotMatch(css, /\d{3,}ms(?<!160ms)/);
      assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{[\s\S]*:hover/);
      assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/);
    });
  });
}

describe("interruptor", () => {
  const css = read("switch.css");
  it("pista de 52 × 28 con borde de tinta y cuadrado de 20 px", () => {
    assert.match(block(css, ".agcs-switch__track"), /width: 52px;[\s\S]*height: 28px;[\s\S]*border: 1px solid var\(--ink\)/);
    assert.match(block(css, ".agcs-switch__thumb"), /width: 20px;\s*height: 20px;/);
  });
  it("activado: pista en tinta y cuadrado en superficie, a la derecha", () => {
    assert.match(block(css, '.agcs-switch[aria-checked="true"] .agcs-switch__track'), /background: var\(--ink\)/);
    const thumb = block(css, '.agcs-switch[aria-checked="true"] .agcs-switch__thumb');
    assert.match(thumb, /background: var\(--surface\)/);
    assert.match(thumb, /translateX\(24px\)/);
  });
  it("44 px de alto, deshabilitado a 0.4 y hover a 0.7", () => {
    assert.match(block(css, ".agcs-switch"), /min-height: 44px/);
    assert.match(block(css, ".agcs-switch:disabled"), /opacity: 0\.4/);
    assert.match(css, /:hover \{\s*opacity: 0\.7;/);
  });
});

describe("selector de vista", () => {
  const css = read("segmented.css");
  it("la opción elegida en tinta con texto en superficie", () => {
    const chosen = block(css, '.agcs-segmented__option[aria-selected="true"],\n.agcs-segmented__option[aria-pressed="true"],\n.agcs-segmented__option[aria-current="page"]');
    assert.match(chosen, /color: var\(--surface\)/);
    assert.match(chosen, /background: var\(--ink\)/);
  });
  it("las otras opciones toman gris 100 en hover; la elegida no cambia", () => {
    assert.match(css, /:not\(\[aria-selected="true"\]\)[^{]*:hover \{\s*background: var\(--grid\);/);
  });
  it("44 px de alto y foco hacia adentro", () => {
    assert.match(block(css, ".agcs-segmented__option"), /min-height: 44px/);
    assert.match(block(css, ".agcs-segmented__option:focus-visible"), /outline-offset: -3px/);
  });
});
