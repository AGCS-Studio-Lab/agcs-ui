// Contrato de Tooltip: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Tooltip · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/tooltip.jsx"]); });
    const h = (...args) => lib.createElement(...args);

    it("abierto, el texto va en un portal con la clase del tooltip y sin flecha", () => {
      const view = mount(lib, h(lib.TooltipProvider, null,
        h(lib.Tooltip, { defaultOpen: true },
          h(lib.TooltipTrigger, { className: "agcs-button" }, "Exportar"),
          h(lib.TooltipContent, { className: "extra" }, "Descarga el PDF"))));
      try {
        const trigger = view.$(".agcs-tooltip-trigger");
        assert.ok(trigger.classList.contains("agcs-button"));
        const popup = document.querySelector(".agcs-tooltip");
        assert.ok(popup);
        assert.ok(popup.classList.contains("extra"));
        assert.equal(popup.textContent, "Descarga el PDF");
        assert.equal(view.container.contains(popup), false);
        assert.ok(popup.closest(".agcs-tooltip-positioner"));
        assert.equal(popup.closest(".agcs-tooltip-positioner").getAttribute("data-side"), "top");
        assert.equal(document.querySelector('[class*="arrow"]'), null);
      } finally { view.unmount(); }
    });

    it("cerrado no monta nada y avisa al abrir con el foco", () => {
      const calls = [];
      const view = mount(lib, h(lib.TooltipProvider, null,
        h(lib.Tooltip, { onOpenChange: (open) => calls.push(open) },
          h(lib.TooltipTrigger, null, "Ayuda"),
          h(lib.TooltipContent, null, "Atajo: Ctrl + K"))));
      try {
        assert.equal(document.querySelector(".agcs-tooltip"), null);
        const trigger = view.$(".agcs-tooltip-trigger");
        view.act(() => { trigger.focus(); });
        assert.deepEqual(calls, [true]);
        assert.equal(document.querySelector(".agcs-tooltip")?.textContent, "Atajo: Ctrl + K");
      } finally { view.unmount(); }
    });
  });
}
