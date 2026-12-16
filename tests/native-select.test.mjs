// Contrato de NativeSelect (excepción) y DirectionProvider. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`NativeSelect y Direction · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/native-select.jsx", "ui/direction.jsx"]); });

    it("un <select> con su contenedor, chevron oculto y el ref en el select", () => {
      const h = lib.createElement;
      let node = null;
      const changes = [];
      const view = mount(lib, h(lib.NativeSelect, {
        className: "app", "aria-label": "Área", defaultValue: "ops", ref: (el) => { node = el; },
        onChange: (event) => changes.push(event.target.value),
      },
      h(lib.NativeSelectOptGroup, { label: "Equipos" },
        h(lib.NativeSelectOption, { value: "ops" }, "Operaciones"),
        h(lib.NativeSelectOption, { value: "lab" }, "Lab"))));
      try {
        const root = view.$(".agcs-native-select");
        assert.ok(root.classList.contains("app"));
        const select = root.querySelector("select.agcs-native-select__field");
        assert.equal(node, select);
        assert.equal(select.value, "ops");
        assert.equal(select.querySelector("optgroup").label, "Equipos");
        assert.equal(root.querySelector("svg").getAttribute("aria-hidden"), "true");
        assert.ok(root.querySelector("svg").classList.contains("agcs-toggle__icon"), "el chevron es el ToggleIcon del design system");
        view.act(() => {
          select.value = "lab";
          select.dispatchEvent(new window.Event("change", { bubbles: true }));
        });
        assert.deepEqual(changes, ["lab"]);
      } finally { view.unmount(); }
    });

    it("deshabilitado marca el contenedor", () => {
      const view = mount(lib, lib.createElement(lib.NativeSelect, { disabled: true, "aria-label": "X" },
        lib.createElement(lib.NativeSelectOption, { value: "1" }, "Uno")));
      try {
        assert.equal(view.$(".agcs-native-select").dataset.disabled, "true");
        assert.equal(view.$("select").disabled, true);
      } finally { view.unmount(); }
    });

    it("DirectionProvider entrega la dirección a useDirection", () => {
      const h = lib.createElement;
      function Probe() { return h("span", null, lib.useDirection()); }
      const view = mount(lib, h(lib.DirectionProvider, { direction: "rtl" }, h(Probe)));
      try {
        assert.equal(view.$("span").textContent, "rtl");
      } finally { view.unmount(); }
    });
  });
}

describe("NativeSelect · CSS", () => {
  it("el chevron gira con la lista abierta y la lista es la de Select donde se puede", async () => {
    const { readFileSync } = await import("node:fs");
    const css = readFileSync(new URL("../ui/native-select.css", import.meta.url), "utf8");
    assert.match(css, /\.agcs-native-select__field:open \+ \.agcs-native-select__icon \{\s*transform: translateY\(-50%\) rotate\(180deg\);/);
    const supports = css.slice(css.indexOf("@supports (appearance: base-select)"));
    assert.match(supports, /appearance: base-select;/);
    assert.match(supports, /::picker-icon \{\s*display: none;/);
    assert.match(supports, /::picker\(select\) \{[^}]*border: 1px solid var\(--ink\);[^}]*box-shadow: none;/);
    assert.match(supports, /option \{[^}]*min-height: 44px;/);
    assert.match(supports, /option:checked::before \{[^}]*width: 4px;/);
  });
});
