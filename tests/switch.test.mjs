// Contrato de Switch: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Switch · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version); });

    it("es un role=switch con su estado escrito y alterna al hacer clic", () => {
      function Host() {
        const [on, setOn] = lib.useState(false);
        return lib.createElement(lib.Switch, { checked: on, onChange: setOn, "aria-label": "Correo semanal de Pulse" });
      }
      const view = mount(lib, lib.createElement(Host));
      try {
        const button = view.$('[role="switch"]');
        assert.equal(button.type, "button");
        assert.equal(button.getAttribute("aria-checked"), "false");
        assert.equal(button.getAttribute("aria-label"), "Correo semanal de Pulse");
        assert.equal(view.$(".agcs-switch__state").textContent, "Desactivado");
        assert.equal(view.$(".agcs-switch__state").getAttribute("aria-hidden"), "true");
        view.act(() => button.click());
        assert.equal(button.getAttribute("aria-checked"), "true");
        assert.equal(view.$(".agcs-switch__state").textContent, "Activado");
      } finally { view.unmount(); }
    });

    it("deshabilitado o guardando no cambia; los textos se pueden cambiar", () => {
      const calls = [];
      const view = mount(lib, lib.createElement("div", null,
        lib.createElement(lib.Switch, { checked: false, disabled: true, onChange: (v) => calls.push(v), "aria-label": "A" }),
        lib.createElement(lib.Switch, { checked: true, pending: true, onChange: (v) => calls.push(v), "aria-label": "B", onLabel: "Sí", offLabel: "No" })));
      try {
        const [off, busy] = view.container.querySelectorAll('[role="switch"]');
        assert.equal(off.disabled, true);
        view.act(() => off.click());
        assert.equal(busy.getAttribute("aria-disabled"), "true");
        view.act(() => busy.click());
        assert.deepEqual(calls, []);
        assert.equal(busy.textContent, "Sí");
      } finally { view.unmount(); }
    });

    it("onClick puede cancelar el cambio y el ref llega al botón", () => {
      const calls = [];
      let node = null;
      const view = mount(lib, lib.createElement(lib.Switch, {
        checked: false, ref: (el) => { node = el; }, "aria-label": "C",
        onClick: (event) => event.preventDefault(), onChange: (v) => calls.push(v),
      }));
      try {
        assert.equal(node, view.$('[role="switch"]'));
        view.act(() => node.click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });
  });
}
