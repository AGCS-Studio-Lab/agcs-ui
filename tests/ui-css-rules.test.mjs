// Reglas duras en todos los CSS de ui/ (sin el tema BPMN, que tiene su prueba):
// colores por rol, radio 0, sin sombra, movimiento de marca y movimiento
// reducido, y el lime siempre con su marca negra.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, it } from "node:test";

const dir = new URL("../ui/", import.meta.url);
const files = readdirSync(dir).filter((name) => name.endsWith(".css") && name !== "index.css").sort();
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

for (const name of files) {
  const css = readFileSync(new URL(name, dir), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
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

    it("el lime va con su marca negra", () => {
      if (!/var\(--highlight\)/.test(css)) return;
      assert.match(css, /var\(--highlight-edge\)/, "usa --highlight sin --highlight-edge");
    });
  });
}
