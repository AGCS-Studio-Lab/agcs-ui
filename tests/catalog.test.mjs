// El catálogo (catalog/) tiene una muestra por ítem del registro y cada una se
// monta sin errores con React 18 y 19.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const FILES = ["base", "a", "b", "c", "d", "e", "f"]
  .map((name) => `catalog/demos/${name}.jsx`)
  .filter((path) => existsSync(join(root, path)));
// Ítems sin muestra propia: código, configuración o el conjunto entero.
// Tokens se muestra con las muestras de color de catalog.jsx.
const WITHOUT_DEMO = new Set(["all", "tokens", "palette", "utils", "checks"]);

for (const version of REACT_VERSIONS) {
  describe(`catálogo con ${version.name}`, () => {
    // Cada archivo trae su propia copia de React: sus muestras se montan con ella.
    let libs;
    let all;
    let errors;
    const original = console.error;
    before(async () => {
      libs = await Promise.all(FILES.map((path) => loadWith(version, [path])));
      all = Object.assign({}, ...libs.map((lib) => lib.demos));
      errors = [];
      console.error = (...args) => { errors.push(args.map(String).join(" ")); };
    });
    after(() => { console.error = original; });

    it("tiene una muestra por cada ítem del registro", () => {
      const missing = registry.items.map((item) => item.name).filter((name) => !WITHOUT_DEMO.has(name) && !(name in all));
      assert.deepEqual(missing, []);
    });

    it("no muestra ítems que no están en el registro", () => {
      const names = new Set(registry.items.map((item) => item.name));
      assert.deepEqual(Object.keys(all).filter((name) => !names.has(name)), []);
    });

    it("monta cada muestra sin errores", () => {
      const failed = [];
      for (const [name, demo, lib] of libs.flatMap((lib) => Object.entries(lib.demos).map(([key, value]) => [key, value, lib]))) {
        errors.length = 0;
        let view;
        try {
          view = mount(lib, lib.createElement(lib.Fragment, null, demo.render()));
        } catch (error) {
          failed.push(`${name}: ${error.message}`);
          continue;
        } finally {
          view?.unmount();
        }
        // Recharts avisa en jsdom porque el contenedor mide 0 × 0.
        const real = errors.filter((text) => !/width\(0\) and height\(0\)|width\(-?\d+\) and height\(-?\d+\) of chart/.test(text));
        if (real.length) failed.push(`${name}: ${real[0].slice(0, 300)}`);
        if (demo.note !== undefined) assert.equal(typeof demo.note, "string", name);
      }
      assert.deepEqual(failed, []);
    });
  });
}
