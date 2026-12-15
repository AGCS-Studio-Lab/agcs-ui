// Contrato de Scroll Area: el mismo DOM y comportamiento con React 18 y 19.
// jsdom no tiene layout: la zona nunca desborda, así que Base UI no monta las
// barras solas. Fingir las medidas no sirve (Base UI lee el padding computado,
// que jsdom deja vacío, y entra en un ciclo de mediciones); la barra se prueba
// montada a mano con keepMounted y el desborde real se revisa en el navegador.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`ScrollArea · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/scroll-area.jsx"]); });
    const h = (...args) => lib.createElement(...args);

    it("envuelve el contenido en zona y contenido, con la clase de la app", () => {
      const view = mount(lib, h(lib.ScrollArea, { className: "lista", viewportClassName: "alto" },
        h("p", null, "Fila 1")));
      try {
        const root = view.$(".agcs-scroll-area");
        assert.ok(root.classList.contains("lista"));
        const viewport = root.querySelector(":scope > .agcs-scroll-area__viewport");
        assert.ok(viewport.classList.contains("alto"));
        assert.equal(viewport.querySelector(".agcs-scroll-area__content p").textContent, "Fila 1");
        // Sin desborde no hay barra ni esquina.
        assert.equal(view.$(".agcs-scroll-area__bar"), null);
        assert.equal(view.$(".agcs-scroll-area__corner"), null);
      } finally { view.unmount(); }
    });

    it("ScrollBar lleva su orientación y el pulgar", () => {
      const view = mount(lib, h(lib.ScrollArea, { orientation: "horizontal" },
        h("p", null, "Tabla ancha"),
        h(lib.ScrollBar, { orientation: "horizontal", keepMounted: true, className: "extra" })));
      try {
        const bar = view.$(".agcs-scroll-area__bar");
        assert.equal(bar.getAttribute("data-orientation"), "horizontal");
        assert.ok(bar.classList.contains("extra"));
        assert.ok(bar.querySelector(".agcs-scroll-area__thumb"));
      } finally { view.unmount(); }
    });
  });
}
