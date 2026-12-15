// Contrato de Popover: el botón abre un panel role=dialog nombrado por su
// título, Escape y tocar fuera lo cierran, el foco vuelve. La posición no se
// prueba: jsdom no mide. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount, pointerDown } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

/** Un toque completo fuera: Base UI cierra con el clic, no con pointerdown solo. */
function pressOutside(target) {
  pointerDown(target);
  for (const type of ["mousedown", "pointerup", "mouseup"]) {
    target.dispatchEvent(new window.MouseEvent(type, { bubbles: true, cancelable: true }));
  }
  target.click();
}

for (const version of REACT_VERSIONS) {
  describe(`Popover · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/popover.jsx"]); });

    function tree() {
      const h = lib.createElement;
      return h(lib.Popover, null,
        h(lib.PopoverTrigger, null, "Dimensiones"),
        h(lib.PopoverContent, null,
          h(lib.PopoverHeader, null,
            h(lib.PopoverTitle, null, "Dimensiones"),
            h(lib.PopoverDescription, null, "Ancho y alto de la capa.")),
          h(lib.PopoverClose, null, "Listo")));
    }

    it("abre un panel nombrado; el botón lleva aria-expanded", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        assert.ok(trigger.classList.contains("agcs-button"));
        view.act(() => trigger.click());
        await tick();
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        const panel = document.querySelector(".agcs-popover");
        assert.ok(panel, "abre el panel");
        assert.equal(panel.getAttribute("role"), "dialog");
        assert.ok(panel.closest(".agcs-popover-positioner"));
        assert.equal(document.getElementById(panel.getAttribute("aria-labelledby")).textContent, "Dimensiones");
        view.act(() => panel.querySelector("button").click());
        await tick();
        assert.ok(!document.querySelector(".agcs-popover"));
      } finally { view.unmount(); }
    });

    it("tocar fuera lo cierra", async () => {
      const view = mount(lib, tree());
      try {
        view.act(() => view.$("button").click());
        await tick();
        view.act(() => pressOutside(view.outside));
        await tick();
        assert.ok(!document.querySelector(".agcs-popover"));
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
        assert.ok(!document.querySelector(".agcs-popover"));
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });
  });
}
