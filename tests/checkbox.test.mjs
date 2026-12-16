// Contrato de Checkbox: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Checkbox · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/checkbox.jsx"]); });

    it("es un role=checkbox que alterna al hacer clic y avisa el cambio", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Checkbox, {
        "aria-label": "Acepto", onCheckedChange: (value) => calls.push(value),
      }));
      try {
        const box = view.$('[role="checkbox"]');
        assert.ok(box.classList.contains("agcs-checkbox"));
        assert.equal(box.getAttribute("aria-checked"), "false");
        view.act(() => box.click());
        assert.equal(box.getAttribute("aria-checked"), "true");
        assert.ok(box.hasAttribute("data-checked"));
        assert.ok(view.$(".agcs-checkbox__mark"));
        assert.deepEqual(calls, [true]);
      } finally { view.unmount(); }
    });

    it("con children va dentro de su etiqueta y el clic en el texto la marca", () => {
      const view = mount(lib, lib.createElement(lib.Checkbox, { defaultChecked: false }, "Recibir el resumen"));
      try {
        const label = view.$("label.agcs-checkbox-label");
        assert.ok(label);
        assert.equal(view.$(".agcs-checkbox-label__text").textContent, "Recibir el resumen");
        view.act(() => view.$(".agcs-checkbox-label__text").click());
        assert.equal(view.$('[role="checkbox"]').getAttribute("aria-checked"), "true");
      } finally { view.unmount(); }
    });

    it("mixta, deshabilitada y con la clase de la app", () => {
      const calls = [];
      const view = mount(lib, lib.createElement("div", null,
        lib.createElement(lib.Checkbox, { "aria-label": "Todos", indeterminate: true, className: "app" }),
        lib.createElement(lib.Checkbox, { "aria-label": "Off", disabled: true, onCheckedChange: (v) => calls.push(v) })));
      try {
        const [mixed, off] = view.container.querySelectorAll('[role="checkbox"]');
        assert.equal(mixed.getAttribute("aria-checked"), "mixed");
        assert.ok(mixed.hasAttribute("data-indeterminate"));
        assert.ok(mixed.classList.contains("agcs-checkbox") && mixed.classList.contains("app"));
        assert.ok(off.hasAttribute("data-disabled"));
        view.act(() => off.click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });
  });
}
