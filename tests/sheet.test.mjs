// Contrato de Sheet: panel lateral role=dialog con su lado en data-side,
// nombrado por su título, con × «Cerrar», Escape y foco de vuelta. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`Sheet · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/sheet.jsx"]); });

    function tree(contentProps = {}) {
      const h = lib.createElement;
      return h(lib.Sheet, null,
        h(lib.SheetTrigger, null, "Filtros"),
        h(lib.SheetContent, contentProps,
          h(lib.SheetHeader, null,
            h(lib.SheetTitle, null, "Filtros"),
            h(lib.SheetDescription, null, "Acota la lista.")),
          h(lib.SheetFooter, null, h(lib.SheetClose, null, "Listo"))));
    }

    it("abre a la derecha por defecto, nombrado, con × «Cerrar»", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        assert.ok(trigger.classList.contains("agcs-button"));
        view.act(() => trigger.click());
        await tick();
        const sheet = document.querySelector('[role="dialog"]');
        assert.ok(sheet.classList.contains("agcs-sheet"));
        assert.equal(sheet.dataset.side, "right");
        assert.equal(document.getElementById(sheet.getAttribute("aria-labelledby")).textContent, "Filtros");
        assert.ok(document.querySelector(".agcs-sheet-overlay"));
        const close = sheet.querySelector(".agcs-sheet__close");
        assert.equal(close.getAttribute("aria-label"), "Cerrar");
        view.act(() => close.click());
        await tick();
        assert.ok(!document.querySelector('[role="dialog"]'));
      } finally { view.unmount(); }
    });

    it("side=left y sin ×", async () => {
      const view = mount(lib, tree({ side: "left", showCloseButton: false }));
      try {
        view.act(() => view.$("button").click());
        await tick();
        const sheet = document.querySelector('[role="dialog"]');
        assert.equal(sheet.dataset.side, "left");
        assert.ok(!sheet.querySelector(".agcs-sheet__close"));
      } finally { view.unmount(); }
    });

    it("Escape cierra y el foco vuelve al botón", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        trigger.focus();
        view.act(() => trigger.click());
        await tick();
        view.act(() => keyDown(document.activeElement, "Escape"));
        await tick();
        assert.ok(!document.querySelector('[role="dialog"]'));
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });
  });
}
