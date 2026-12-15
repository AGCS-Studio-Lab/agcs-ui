// Contrato de RadioGroup: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`RadioGroup · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/radio-group.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      return h(lib.RadioGroup, { "aria-label": "Frecuencia", ...props },
        h(lib.RadioGroupItem, { value: "semanal" }, "Semanal"),
        h(lib.RadioGroupItem, { value: "mensual" }, "Mensual"),
        h(lib.RadioGroupItem, { value: "nunca", disabled: true }, "Nunca"));
    }

    it("es un radiogroup de radios con su etiqueta; elegir uno avisa el valor", () => {
      const calls = [];
      const view = mount(lib, tree({ defaultValue: "semanal", onValueChange: (value) => calls.push(value) }));
      try {
        const group = view.$('[role="radiogroup"]');
        assert.ok(group.classList.contains("agcs-radio-group"));
        const radios = view.container.querySelectorAll('[role="radio"]');
        assert.equal(radios.length, 3);
        assert.ok([...radios].every((radio) => radio.classList.contains("agcs-radio")));
        assert.equal(radios[0].getAttribute("aria-checked"), "true");
        assert.equal(view.container.querySelectorAll("label.agcs-radio-label").length, 3);
        view.act(() => view.container.querySelectorAll(".agcs-radio-label__text")[1].click());
        assert.equal(radios[1].getAttribute("aria-checked"), "true");
        assert.equal(radios[0].getAttribute("aria-checked"), "false");
        assert.ok(radios[1].hasAttribute("data-checked"));
        assert.ok(radios[1].querySelector(".agcs-radio__mark"));
        assert.deepEqual(calls, ["mensual"]);
      } finally { view.unmount(); }
    });

    it("la opción deshabilitada no se elige", () => {
      const calls = [];
      const view = mount(lib, tree({ onValueChange: (value) => calls.push(value) }));
      try {
        const off = view.container.querySelectorAll('[role="radio"]')[2];
        assert.ok(off.hasAttribute("data-disabled"));
        view.act(() => off.click());
        assert.deepEqual(calls, []);
        assert.equal(off.getAttribute("aria-checked"), "false");
      } finally { view.unmount(); }
    });

    it("sin children es solo el radio, con la clase de la app", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.RadioGroup, { defaultValue: "a" },
        h(lib.RadioGroupItem, { value: "a", "aria-label": "A", className: "app" })));
      try {
        assert.equal(view.$("label"), null);
        const radio = view.$('[role="radio"]');
        assert.ok(radio.classList.contains("agcs-radio") && radio.classList.contains("app"));
        assert.equal(view.$('[role="radiogroup"]').getAttribute("aria-orientation"), "vertical");
      } finally { view.unmount(); }
    });

    it("en fila con orientation=horizontal", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.RadioGroup, { orientation: "horizontal", "aria-label": "Vista" },
        h(lib.RadioGroupItem, { value: "a" }, "A")));
      try {
        const group = view.$('[role="radiogroup"]');
        assert.ok(group.classList.contains("agcs-radio-group--horizontal"));
        assert.equal(group.getAttribute("aria-orientation"), "horizontal");
      } finally { view.unmount(); }
    });
  });
}
