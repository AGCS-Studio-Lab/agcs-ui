// Contrato de Dialog: abre en la capa superior, se nombra por su título,
// cierra con × y con Escape, y devuelve el foco al botón. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`Dialog · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/dialog.jsx"]); });

    function tree(extra = {}) {
      const h = lib.createElement;
      return h(lib.Dialog, extra,
        h(lib.DialogTrigger, null, "Editar perfil"),
        h(lib.DialogContent, null,
          h(lib.DialogHeader, null,
            h(lib.DialogTitle, null, "Editar perfil"),
            h(lib.DialogDescription, null, "Los cambios se guardan al cerrar.")),
          h(lib.DialogFooter, null, h(lib.DialogClose, null, "Cancelar"))));
    }

    it("el botón es secundario y abre un role=dialog nombrado por su título", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        assert.ok(trigger.classList.contains("agcs-button"));
        view.act(() => trigger.click());
        await tick();
        const dialog = document.querySelector('[role="dialog"]');
        assert.ok(dialog, "abre la ventana");
        assert.ok(dialog.classList.contains("agcs-dialog"));
        const title = document.getElementById(dialog.getAttribute("aria-labelledby"));
        assert.equal(title.textContent, "Editar perfil");
        assert.ok(title.classList.contains("agcs-dialog__title"));
        assert.ok(document.querySelector(".agcs-dialog-overlay"));
        const close = dialog.querySelector(".agcs-dialog__close");
        assert.equal(close.getAttribute("aria-label"), "Cerrar");
        view.act(() => close.click());
        await tick();
        assert.equal(document.querySelector('[role="dialog"]'), null);
      } finally { view.unmount(); }
    });

    it("Escape cierra y el foco vuelve al botón que la abrió", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        trigger.focus();
        view.act(() => trigger.click());
        await tick();
        const dialog = document.querySelector('[role="dialog"]');
        view.act(() => keyDown(document.activeElement ?? dialog, "Escape"));
        await tick();
        assert.equal(document.querySelector('[role="dialog"]'), null);
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });

    it("controlada, sin botón ×", async () => {
      const calls = [];
      const h = lib.createElement;
      const view = mount(lib, h(lib.Dialog, { open: true, onOpenChange: (open) => calls.push(open) },
        h(lib.DialogContent, { showCloseButton: false },
          h(lib.DialogTitle, null, "Aviso"),
          h(lib.DialogClose, null, "Entendido"))));
      try {
        await tick();
        const dialog = document.querySelector('[role="dialog"]');
        assert.ok(dialog);
        assert.equal(dialog.querySelector(".agcs-dialog__close"), null);
        view.act(() => dialog.querySelector("button").click());
        assert.deepEqual(calls, [false]);
      } finally { view.unmount(); }
    });
  });
}
