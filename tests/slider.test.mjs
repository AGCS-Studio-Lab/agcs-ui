// Contrato de Slider: un pulgar por valor, nombres, teclado y valor visible.
// React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Slider · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/slider.jsx"]); });

    it("un valor: un pulgar nombrado por aria-label; las flechas cambian el valor", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Slider, {
        defaultValue: 40, "aria-label": "Volumen", onValueChange: (value) => calls.push(value),
      }));
      try {
        assert.ok(view.$(".agcs-slider"));
        assert.ok(view.$(".agcs-slider__track .agcs-slider__range"));
        const inputs = view.container.querySelectorAll('input[type="range"]');
        assert.equal(inputs.length, 1);
        assert.equal(inputs[0].getAttribute("aria-label"), "Volumen");
        assert.equal(inputs[0].getAttribute("aria-valuenow") ?? inputs[0].value, "40");
        view.act(() => { inputs[0].focus(); keyDown(inputs[0], "ArrowRight"); });
        assert.deepEqual(calls.at(-1), 41);
      } finally { view.unmount(); }
    });

    it("rango: dos pulgares, «Mínimo» y «Máximo»; etiqueta y valor visibles", () => {
      const view = mount(lib, lib.createElement(lib.Slider, {
        defaultValue: [20, 80], label: "Presupuesto", showValue: true,
      }));
      try {
        const thumbs = view.container.querySelectorAll(".agcs-slider__thumb");
        assert.equal(thumbs.length, 2);
        const inputs = view.container.querySelectorAll('input[type="range"]');
        assert.deepEqual([...inputs].map((input) => input.getAttribute("aria-label")), ["Mínimo", "Máximo"]);
        assert.equal(view.$(".agcs-slider__label").textContent, "Presupuesto");
        assert.match(view.$(".agcs-slider__value").textContent, /20.*80/);
      } finally { view.unmount(); }
    });

    it("deshabilitado: data-disabled y el input no recibe foco", () => {
      const view = mount(lib, lib.createElement(lib.Slider, {
        defaultValue: 10, disabled: true, "aria-label": "Brillo",
      }));
      try {
        assert.ok(view.$(".agcs-slider").hasAttribute("data-disabled"));
        assert.equal(view.$('input[type="range"]').disabled, true);
      } finally { view.unmount(); }
    });
  });
}
