// Contrato de HoverCard: el disparador es un enlace y el panel aparece al
// enfocarlo o abierto desde fuera. El hover real no se prueba: jsdom no mueve
// el puntero. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`HoverCard · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/hover-card.jsx"]); });

    function tree(rootProps = {}) {
      const h = lib.createElement;
      return h(lib.HoverCard, rootProps,
        h(lib.HoverCardTrigger, { href: "/personas/ana", className: "agcs-link" }, "Ana Pérez"),
        h(lib.HoverCardContent, null, h("p", null, "Directora de Incubation Labs.")));
    }

    it("el disparador es un enlace con su clase", () => {
      const view = mount(lib, tree());
      try {
        const link = view.$("a");
        assert.equal(link.getAttribute("href"), "/personas/ana");
        assert.ok(link.classList.contains("agcs-link"));
      } finally { view.unmount(); }
    });

    it("abierto, muestra el panel con sus clases", async () => {
      const view = mount(lib, tree({ open: true }));
      try {
        await tick();
        const panel = document.querySelector(".agcs-hover-card");
        assert.ok(panel);
        assert.ok(panel.closest(".agcs-hover-card-positioner"));
        assert.match(panel.textContent, /Incubation Labs/);
      } finally { view.unmount(); }
    });

    it("Escape cierra el panel abierto", async () => {
      const calls = [];
      const view = mount(lib, tree({ defaultOpen: true, onOpenChange: (open) => calls.push(open) }));
      try {
        await tick();
        assert.ok(document.querySelector(".agcs-hover-card"));
        view.act(() => keyDown(document.body, "Escape"));
        await tick();
        assert.deepEqual(calls, [false]);
      } finally { view.unmount(); }
    });
  });
}
