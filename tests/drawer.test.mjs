// Contrato de Drawer: panel inferior role=dialog con asa decorativa, nombrado
// por su título, Cerrar y Escape, foco de vuelta. El arrastre no se prueba:
// jsdom no mide ni mueve. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`Drawer · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/drawer.jsx"]); });

    function tree() {
      const h = lib.createElement;
      return h(lib.Drawer, null,
        h(lib.DrawerTrigger, null, "Opciones"),
        h(lib.DrawerContent, null,
          h(lib.DrawerHeader, null,
            h(lib.DrawerTitle, null, "Opciones"),
            h(lib.DrawerDescription, null, "Elige una.")),
          h(lib.DrawerFooter, null, h(lib.DrawerClose, null, "Cerrar"))));
    }

    it("abre un role=dialog nombrado, con asa oculta a lectores", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        assert.ok(trigger.classList.contains("agcs-button"));
        view.act(() => trigger.click());
        await tick();
        const drawer = document.querySelector('[role="dialog"]');
        assert.ok(drawer.classList.contains("agcs-drawer"));
        assert.equal(document.getElementById(drawer.getAttribute("aria-labelledby")).textContent, "Opciones");
        assert.equal(drawer.querySelector(".agcs-drawer__handle").getAttribute("aria-hidden"), "true");
        assert.ok(document.querySelector(".agcs-drawer-overlay"));
        const close = drawer.querySelector(".agcs-drawer__content button");
        assert.ok(close.classList.contains("agcs-button"));
        view.act(() => close.click());
        await tick();
        assert.ok(!document.querySelector('[role="dialog"]'));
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
