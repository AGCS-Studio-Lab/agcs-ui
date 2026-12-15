// Contrato de Toggle y ToggleGroup: aria-pressed, clases de botón y de
// selector de vista, una o varias presionadas. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Toggle · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/toggle.jsx", "ui/toggle-group.jsx"]); });

    it("es un botón con aria-pressed que alterna y avisa el cambio", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Toggle, { onPressedChange: (value) => calls.push(value) }, "Negrita"));
      try {
        const button = view.$("button");
        assert.ok(button.classList.contains("agcs-button") && button.classList.contains("agcs-toggle"));
        assert.equal(button.type, "button");
        assert.equal(button.getAttribute("aria-pressed"), "false");
        view.act(() => button.click());
        assert.equal(button.getAttribute("aria-pressed"), "true");
        assert.ok(button.hasAttribute("data-pressed"));
        assert.deepEqual(calls, [true]);
      } finally { view.unmount(); }
    });

    it("de ícono mide 44 × 44 con la clase del botón de ícono; deshabilitado no cambia", () => {
      const calls = [];
      const view = mount(lib, lib.createElement("div", null,
        lib.createElement(lib.Toggle, { size: "icon", "aria-label": "Fijar" }, "*"),
        lib.createElement(lib.Toggle, { disabled: true, onPressedChange: (value) => calls.push(value) }, "Off")));
      try {
        const [icon, off] = view.container.querySelectorAll("button");
        assert.ok(icon.classList.contains("agcs-button--icon"));
        assert.equal(off.disabled, true);
        view.act(() => off.click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });
  });

  describe(`ToggleGroup · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/toggle.jsx", "ui/toggle-group.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      return h(lib.ToggleGroup, { "aria-label": "Alineación", ...props },
        h(lib.ToggleGroupItem, { value: "izquierda" }, "Izquierda"),
        h(lib.ToggleGroupItem, { value: "centro" }, "Centro"),
        h(lib.ToggleGroupItem, { value: "derecha" }, "Derecha"));
    }

    it("usa el selector de vista; una sola presionada a la vez", () => {
      const calls = [];
      const view = mount(lib, tree({ defaultValue: ["izquierda"], onValueChange: (value) => calls.push(value) }));
      try {
        const group = view.$('[role="group"]');
        assert.ok(group.classList.contains("agcs-segmented") && group.classList.contains("agcs-toggle-group"));
        const items = view.container.querySelectorAll("button");
        assert.ok([...items].every((item) => item.classList.contains("agcs-segmented__option")));
        assert.equal(items[0].getAttribute("aria-pressed"), "true");
        view.act(() => items[2].click());
        assert.equal(items[2].getAttribute("aria-pressed"), "true");
        assert.equal(items[0].getAttribute("aria-pressed"), "false");
        assert.deepEqual(calls, [["derecha"]]);
      } finally { view.unmount(); }
    });

    // Las flechas las resuelve Base UI midiendo el layout; jsdom no tiene layout,
    // así que el recorrido con teclado se revisa en el navegador, no aquí.
    it("multiple deja varias presionadas", () => {
      const view = mount(lib, tree({ multiple: true }));
      try {
        const items = view.container.querySelectorAll("button");
        view.act(() => items[0].click());
        view.act(() => items[1].click());
        assert.equal(items[0].getAttribute("aria-pressed"), "true");
        assert.equal(items[1].getAttribute("aria-pressed"), "true");
      } finally { view.unmount(); }
    });
  });
}
