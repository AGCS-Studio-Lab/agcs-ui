// Contrato de Marker: variantes, ícono oculto y `render`. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Marker · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/marker.jsx"]); });

    it("estado con ícono decorativo y role=status de la app", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.Marker, { role: "status" },
        h(lib.MarkerIcon, null, h("svg")),
        h(lib.MarkerContent, null, "Exploró 4 archivos")));
      try {
        const marker = view.$(".agcs-marker");
        assert.equal(marker.tagName, "DIV");
        assert.equal(marker.dataset.variant, "default");
        assert.equal(marker.getAttribute("role"), "status");
        assert.equal(view.$(".agcs-marker__icon").getAttribute("aria-hidden"), "true");
        assert.equal(view.$(".agcs-marker__content").textContent, "Exploró 4 archivos");
      } finally { view.unmount(); }
    });

    it("separador y borde; con render es un enlace", () => {
      const h = lib.createElement;
      const view = mount(lib, h("div", null,
        h(lib.Marker, { variant: "separator" }, h(lib.MarkerContent, null, "Hoy")),
        h(lib.Marker, { variant: "border", render: h("a", { href: "/registro" }), className: "app" },
          h(lib.MarkerContent, null, "Ver registro"))));
      try {
        const [separator, link] = view.container.querySelectorAll(".agcs-marker");
        assert.equal(separator.dataset.variant, "separator");
        assert.equal(link.tagName, "A");
        assert.equal(link.getAttribute("href"), "/registro");
        assert.equal(link.dataset.variant, "border");
        assert.ok(link.classList.contains("app"));
      } finally { view.unmount(); }
    });

    it("markerVariants da las clases para un componente propio", () => {
      assert.equal(lib.markerVariants(), "agcs-marker");
      assert.equal(lib.markerVariants({ variant: "border", className: "x" }), "agcs-marker agcs-marker--border x");
    });
  });
}
