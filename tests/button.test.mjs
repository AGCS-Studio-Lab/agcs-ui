// Contrato de Button: las clases de ui/button.css, <a> con href y un solo
// alto. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Button · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/button.jsx"]); });

    it("secundario por defecto, type=button, y avisa el clic", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Button, { onClick: () => calls.push(1) }, "Cancelar"));
      try {
        const button = view.$("button");
        assert.equal(button.className, "agcs-button");
        assert.equal(button.type, "button");
        view.act(() => button.click());
        assert.deepEqual(calls, [1]);
      } finally { view.unmount(); }
    });

    it("principal, ghost e ícono suman sus clases; la de la app va al final", () => {
      const h = lib.createElement;
      const view = mount(lib, h("div", null,
        h(lib.Button, { variant: "primary", type: "submit" }, "Guardar"),
        h(lib.Button, { variant: "ghost", size: "icon", "aria-label": "Quitar fila", className: "app" }, "×")));
      try {
        const [primary, ghost] = view.container.querySelectorAll("button");
        assert.equal(primary.className, "agcs-button agcs-button--primary");
        assert.equal(primary.type, "submit");
        assert.equal(ghost.className, "agcs-button agcs-button--ghost agcs-button--icon app");
        assert.equal(lib.buttonClass({ variant: "primary", size: "icon" }), "agcs-button agcs-button--primary agcs-button--icon");
      } finally { view.unmount(); }
    });

    it("con href es un enlace; deshabilitado no navega ni recibe el foco", () => {
      const h = lib.createElement;
      let node = null;
      const view = mount(lib, h("div", null,
        h(lib.Button, { href: "/labs", ref: (el) => { node = el; } }, "← Incubation Labs"),
        h(lib.Button, { href: "/x", disabled: true }, "Siguiente")));
      try {
        const [link, off] = view.container.querySelectorAll("a");
        assert.equal(node, link);
        assert.equal(link.getAttribute("href"), "/labs");
        assert.equal(link.className, "agcs-button");
        assert.equal(off.hasAttribute("href"), false);
        assert.equal(off.getAttribute("aria-disabled"), "true");
        assert.equal(off.tabIndex, -1);
      } finally { view.unmount(); }
    });

    it("un enlace deshabilitado no corre su onClick", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Button, { href: "/x", disabled: true, onClick: () => calls.push(1) }, "Siguiente"));
      try {
        view.act(() => view.$("a").click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });

    it("deshabilitado no avisa el clic", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Button, { disabled: true, onClick: () => calls.push(1) }, "Guardar"));
      try {
        const button = view.$("button");
        assert.equal(button.disabled, true);
        view.act(() => button.click());
        assert.deepEqual(calls, []);
      } finally { view.unmount(); }
    });
  });
}
