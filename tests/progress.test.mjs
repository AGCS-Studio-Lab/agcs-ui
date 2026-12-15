// Contrato de Progress: progressbar con su valor, etiqueta e indeterminada.
// React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Progress · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/progress.jsx"]); });

    it("es un progressbar con su valor, etiqueta y porcentaje", () => {
      const view = mount(lib, lib.createElement(lib.Progress, { value: 40, label: "Carga de datos", showValue: true }));
      try {
        const bar = view.$('[role="progressbar"]');
        assert.ok(bar.classList.contains("agcs-progress"));
        assert.equal(bar.getAttribute("aria-valuenow"), "40");
        assert.equal(view.$(".agcs-progress__label").textContent, "Carga de datos");
        assert.match(view.$(".agcs-progress__value").textContent, /40/);
        assert.ok(view.$(".agcs-progress__track .agcs-progress__indicator"));
      } finally { view.unmount(); }
    });

    it("sin valor es indeterminada, sin encabezado si no se pide", () => {
      const view = mount(lib, lib.createElement(lib.Progress, { "aria-label": "Procesando" }));
      try {
        const bar = view.$('[role="progressbar"]');
        assert.ok(bar.hasAttribute("data-indeterminate"));
        assert.equal(bar.getAttribute("aria-valuenow"), null);
        assert.equal(view.$(".agcs-progress__header"), null);
      } finally { view.unmount(); }
    });
  });
}
