// Reglas duras en todos los CSS de ui/ (sin el tema BPMN, que tiene su prueba):
// colores por rol, radio 0, sin sombra, movimiento de marca y movimiento
// reducido, el lime siempre con su marca negra, el espacio sobre la escala de
// tokens/spacing.css y ningún texto bajo 12 px.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";

const dir = new URL("../ui/", import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith(".css") && name !== "index.css").sort();
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

// La escala de tokens/spacing.css en px, más el traslape de una hairline
// (-1px) y el ancho que se reserva para un control de 44 px.
const SCALE = [0, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96];
const SPACING = /^(?:(?:padding|margin)(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?|gap|row-gap|column-gap)$/;
function onScale(token) {
  if (["0", "auto", "inherit", "-1px", "44px"].includes(token) || /^var\(--space-[\w-]+\)$/.test(token)) return true;
  const px = /^-?(\d+)px$/.exec(token);
  return Boolean(px) && SCALE.includes(Number(px[1]));
}

for (const name of files) {
  const raw = readFileSync(new URL(name, dir), "utf8");
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, "");
  const declarations = [...css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)].map(([, prop, value]) => ({ prop, value: value.trim() }));

  describe(`ui/${name}`, () => {
    it("colores solo por rol: sin hex, rgb, hsl ni primitivos fuera de un rol", () => {
      assert.doesNotMatch(css, /#[\da-f]{3,8}\b/i, "hex");
      assert.doesNotMatch(css, /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color-mix)\(/i, "función de color");
      for (const { prop, value } of declarations) {
        if (!/var\(--agcs-/.test(value)) continue;
        assert.ok(prop.startsWith("--"), `${prop}: ${value} usa un primitivo; los primitivos solo definen roles`);
      }
    });

    it("radio 0 y sin sombra", () => {
      for (const { prop, value } of declarations) {
        if (/^border(?:-[a-z]+)*-radius$/.test(prop)) assert.match(value, /^0(?:px)?$/, `${prop}: ${value}`);
        if (prop === "box-shadow" || prop === "text-shadow") assert.equal(value, "none", `${prop}: ${value}`);
        if (prop === "filter" || prop === "backdrop-filter") assert.doesNotMatch(value, /shadow|blur/, `${prop}: ${value}`);
      }
    });

    it("movimiento de marca: 160 o 240 ms, curva sin rebote y movimiento reducido", () => {
      let moves = false;
      for (const { prop, value } of declarations) {
        if (!/^(?:transition|animation)(?:-duration|-timing-function|-delay)?$/.test(prop) || value === "none") continue;
        moves = true;
        for (const [ms] of value.matchAll(/\d+(?:\.\d+)?m?s\b/g)) {
          assert.ok(["0ms", "0s", "160ms", "240ms"].includes(ms) || prop.startsWith("animation"), `${prop}: ${value}`);
        }
        if (prop === "transition" || prop === "transition-timing-function") {
          assert.ok(value.includes(EASE), `${prop}: ${value} sin la curva de marca`);
          assert.doesNotMatch(value, /\b(?:ease|ease-in|ease-out|ease-in-out)\b/, `${prop}: ${value}`);
        }
      }
      if (moves) assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, "falta el bloque de movimiento reducido");
    });

    it("espacio sobre la escala; lo que se sale es geometría y lo dice", () => {
      // Sin los comentarios de varias líneas; los de una línea quedan para leer la razón.
      const text = raw.replace(/\/\*[\s\S]*?\*\//g, (block) => (block.includes("\n") ? block.replace(/[^\n]/g, " ") : block));
      for (const match of text.matchAll(/(?<=[\s{;])([a-z-]+)\s*:\s*([^;{}]+);([^\n]*)/g)) {
        const [, prop, value, rest] = match;
        if (!SPACING.test(prop)) continue;
        const off = value.trim().split(/\s+(?![^(]*\))/).filter((token) => !onScale(token));
        if (!off.length) continue;
        assert.match(rest, /\/\* geometría: \S/, `${prop}: ${value.trim()} sale de la escala sin un comentario de geometría`);
      }
    });

    it("ningún texto bajo 12 px", () => {
      for (const { prop, value } of declarations) {
        if (prop !== "font-size") continue;
        const px = /^(\d+(?:\.\d+)?)px$/.exec(value);
        const rem = /^(\d+(?:\.\d+)?)rem$/.exec(value);
        const em = /^(\d+(?:\.\d+)?)em$/.exec(value);
        if (px) assert.ok(Number(px[1]) >= 12, `font-size: ${value}`);
        if (rem) assert.ok(Number(rem[1]) >= 0.75, `font-size: ${value}`);
        // em es relativo al texto que lo rodea: solo para ajustes chicos, como el código en línea.
        if (em) assert.ok(Number(em[1]) >= 0.875, `font-size: ${value}`);
      }
    });

    it("el lime va con su marca negra", () => {
      if (!/var\(--highlight\)/.test(css)) return;
      assert.match(css, /var\(--highlight-edge\)/, "usa --highlight sin --highlight-edge");
    });
  });
}
