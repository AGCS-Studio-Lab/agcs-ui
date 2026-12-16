// Contrato de Avatar: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Avatar · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/avatar.jsx"]); });
    const h = (...args) => lib.createElement(...args);

    it("sin foto cargada muestra las iniciales en el cuadrado", () => {
      const view = mount(lib, h(lib.Avatar, null,
        h(lib.AvatarImage, { src: "data:image/png;base64,", alt: "Ana Torres" }),
        h(lib.AvatarFallback, null, "AT")));
      try {
        const root = view.$(".agcs-avatar");
        assert.ok(root);
        assert.equal(root.classList.contains("agcs-avatar--sm"), false);
        assert.equal(root.classList.contains("agcs-avatar--lg"), false);
        assert.equal(view.$(".agcs-avatar__fallback").textContent, "AT");
        // jsdom no carga imágenes: la foto no llega a montarse.
        assert.equal(view.$("img"), null);
      } finally { view.unmount(); }
    });

    it("los tamaños son clases y respeta la clase de la app", () => {
      for (const [size, cls] of [["sm", "agcs-avatar--sm"], ["lg", "agcs-avatar--lg"]]) {
        const view = mount(lib, h(lib.Avatar, { size, className: "fila" }, h(lib.AvatarFallback, null, "MG")));
        try {
          const root = view.$(".agcs-avatar");
          assert.ok(root.classList.contains(cls));
          assert.ok(root.classList.contains("fila"));
        } finally { view.unmount(); }
      }
    });
  });
}
