// Fila o tarjeta que abre algo (ui/open.css): la inversión usa los roles de
// tokens/colors.css, conserva estados y lime, y es instantánea. La tarjeta de
// Attachment con trigger se invierte con los mismos bloques.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const strip = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "");
const css = strip(readFileSync(new URL("../ui/open.css", import.meta.url), "utf8"));
const colors = strip(readFileSync(new URL("../tokens/colors.css", import.meta.url), "utf8"));

// Reglas sin anidar: lista de selectores y cuerpo. Las de un @media salen
// igual, porque se toma solo el bloque más interno.
const parsed = new Map();
const rules = (source) => {
  if (!parsed.has(source)) {
    parsed.set(source, [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, head, body]) => ({
      selectors: head.split(",").map((part) => part.trim().replace(/\s+/g, " ")),
      body,
    })));
  }
  return parsed.get(source);
};
const ruleFor = (source, selector) => {
  const found = rules(source).find((rule) => rule.selectors.includes(selector));
  assert.ok(found, selector);
  return found;
};

// Declaraciones de custom properties del primer bloque que lista el selector.
function vars(source, selector) {
  const { body } = ruleFor(source, selector);
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

// El :root de los roles es el que empieza con --surface (el primero es la paleta).
const lightRoles = vars(colors.slice(colors.indexOf(":root {\n  --surface:")), ":root");
const darkRoles = vars(colors, '[data-mode="dark"]');
const onInk = vars(css, ".agcs-open:focus-visible");
const onPaper = vars(css, '[data-mode="dark"] .agcs-open:focus-visible');
const hoverOnInk = vars(css, ".agcs-open:hover");
const hoverOnPaper = vars(css, '[data-mode="dark"] .agcs-open:hover');
const card = (state) => `.agcs-attachment:has(> .agcs-attachment__trigger:${state})`;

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

  it("la tarjeta de Attachment con trigger se invierte con los mismos bloques", () => {
    for (const [own, other] of [
      [".agcs-open:focus-visible", card("focus-visible")],
      ['[data-mode="dark"] .agcs-open:focus-visible', `[data-mode="dark"] ${card("focus-visible")}`],
      [".dark .agcs-open:focus-visible", `.dark ${card("focus-visible")}`],
      [".agcs-open:hover", card("hover")],
      ['[data-mode="dark"] .agcs-open:hover', `[data-mode="dark"] ${card("hover")}`],
      [".dark .agcs-open:hover", `.dark ${card("hover")}`],
    ]) {
      assert.equal(ruleFor(css, other), ruleFor(css, own), other);
    }
    assert.match(css, /@media \(hover: hover\) and \(pointer: fine\) \{[^@]*\.agcs-attachment:has\(> \.agcs-attachment__trigger:hover\)/);
  });

  it("la tarjeta no se lleva el contorno: lo pone su trigger, dentro", () => {
    for (const rule of rules(css)) {
      if (rule.selectors.some((selector) => selector.includes("agcs-attachment"))) assert.doesNotMatch(rule.body, /outline/);
    }
    const attachment = strip(readFileSync(new URL("../ui/attachment.css", import.meta.url), "utf8"));
    assert.match(attachment, /\.agcs-attachment__trigger:focus-visible \{\s*outline: 2px solid var\(--ink\);\s*outline-offset: -4px;/);
    assert.doesNotMatch(attachment, /border-color: var\(--ink\)/);
  });
});
