// Reglas duras de los botones (ui/button.css): roles, 44 px, opacidad 0.7 en
// 160 ms, deshabilitado a 0.4 y tooltip del botón de ícono con hover y foco.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const css = readFileSync(new URL("../ui/button.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
function block(selector) {
  const start = `\n${css}`.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, selector);
  return css.slice(start, css.indexOf("}", start));
}

describe("ui/button.css", () => {
  it("usa solo roles, sin hex, rgba ni lime", () => {
    assert.doesNotMatch(css, /#[\da-f]{3,8}\b|rgba?\(|--agcs-|--highlight/i);
  });
  it("bordes rectos y sin sombra", () => {
    for (const [, value] of css.matchAll(/border-radius:\s*([^;]+);/g)) assert.equal(value, "0");
    for (const [, value] of css.matchAll(/box-shadow:\s*([^;]+);/g)) assert.equal(value, "none");
  });
  it("secundario: superficie, tinta y borde de campo, 44 px", () => {
    const base = block(".agcs-button");
    assert.match(base, /min-height: 44px;/);
    assert.match(base, /color: var\(--ink\);/);
    assert.match(base, /background: var\(--surface\);/);
    assert.match(base, /border: 1px solid var\(--field-edge\);/);
  });
  it("principal en tinta con texto en superficie", () => {
    const primary = block(".agcs-button--primary");
    assert.match(primary, /color: var\(--surface\);[\s\S]*background: var\(--ink\);[\s\S]*border-color: var\(--ink\);/);
  });
  it("botón de ícono de 44 × 44", () => {
    const icon = block(".agcs-button--icon");
    assert.match(icon, /width: 44px;[\s\S]*min-height: 44px;[\s\S]*padding: 0;/);
  });
  it("un solo alto: sin tamaño chico ni min-height distinto de 44 px", () => {
    assert.doesNotMatch(css, /--sm/);
    for (const [, value] of css.matchAll(/min-height:\s*([^;]+);/g)) assert.equal(value, "44px");
  });
  it("hover a 0.7 en 160 ms solo con puntero fino; deshabilitado a 0.4", () => {
    assert.match(block(".agcs-button"), /transition: opacity 160ms cubic-bezier\(0\.2, 0, 0, 1\);/);
    assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{\s*\.agcs-button:not\(:disabled\):not\(\[aria-disabled="true"\]\):hover \{\s*opacity: 0\.7;/);
    assert.match(css, /\.agcs-button:disabled,\s*\.agcs-button\[aria-disabled="true"\] \{\s*opacity: 0\.4;/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.agcs-button \{\s*transition: none;/);
  });
  it("tooltip con el texto de data-tip, visible en hover y con el foco, nunca deshabilitado", () => {
    assert.match(block(".agcs-button[data-tip]::after"), /content: attr\(data-tip\);[\s\S]*visibility: hidden;/);
    assert.match(css, /\.agcs-button\[data-tip\]:focus-visible::after \{\s*opacity: 1;\s*visibility: visible;/);
    assert.match(css, /\.agcs-button\[data-tip\]:hover::after \{\s*opacity: 1;\s*visibility: visible;/);
    assert.match(css, /\.agcs-button\[data-tip\]:disabled::after,\s*\.agcs-button\[data-tip\]\[aria-disabled="true"\]::after \{\s*display: none;/);
  });
});
