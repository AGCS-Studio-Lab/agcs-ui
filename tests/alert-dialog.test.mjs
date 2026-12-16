// Contrato de AlertDialog: abre como role=alertdialog nombrado por su título,
// sin ×, no cierra al tocar fuera, Cancelar y la acción cierran, Escape
// devuelve el foco al botón. React 18 y 19.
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
  describe(`AlertDialog · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/alert-dialog.jsx"]); });

    function tree(actionProps = {}, rootProps = {}) {
      const h = lib.createElement;
      return h(lib.AlertDialog, rootProps,
        h(lib.AlertDialogTrigger, null, "Borrar proyecto"),
        h(lib.AlertDialogContent, null,
          h(lib.AlertDialogHeader, null,
            h(lib.AlertDialogTitle, null, "¿Borrar el proyecto?"),
            h(lib.AlertDialogDescription, null, "No se puede deshacer.")),
          h(lib.AlertDialogFooter, null,
            h(lib.AlertDialogCancel),
            h(lib.AlertDialogAction, actionProps, "Borrar"))));
    }

    it("abre un role=alertdialog nombrado y descrito, sin botón ×", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        assert.ok(trigger.classList.contains("agcs-button"));
        view.act(() => trigger.click());
        await tick();
        const dialog = document.querySelector('[role="alertdialog"]');
        assert.ok(dialog, "abre la alerta");
        assert.ok(dialog.classList.contains("agcs-alert-dialog"));
        assert.equal(document.getElementById(dialog.getAttribute("aria-labelledby")).textContent, "¿Borrar el proyecto?");
        assert.equal(document.getElementById(dialog.getAttribute("aria-describedby")).textContent, "No se puede deshacer.");
        assert.ok(document.querySelector(".agcs-alert-dialog-overlay"));
        const buttons = [...dialog.querySelectorAll("button")].map((b) => b.textContent);
        assert.deepEqual(buttons, ["Cancelar", "Borrar"]);
      } finally { view.unmount(); }
    });

    it("tocar fuera no la cierra; Cancelar sí", async () => {
      const view = mount(lib, tree());
      try {
        view.act(() => view.$("button").click());
        await tick();
        view.act(() => pressOutside(view.outside));
        await tick();
        const dialog = document.querySelector('[role="alertdialog"]');
        assert.ok(dialog, "sigue abierta");
        view.act(() => dialog.querySelector("button").click());
        await tick();
        assert.ok(!document.querySelector('[role="alertdialog"]'));
      } finally { view.unmount(); }
    });

    it("la acción destructiva usa los roles de riesgo y cierra", async () => {
      const calls = [];
      const view = mount(lib, tree({ variant: "destructive", onClick: () => calls.push("borrar") }));
      try {
        view.act(() => view.$("button").click());
        await tick();
        const action = [...document.querySelectorAll('[role="alertdialog"] button')].at(-1);
        assert.equal(action.dataset.variant, "destructive");
        assert.ok(action.classList.contains("agcs-alert-dialog__action--destructive"));
        assert.ok(!action.classList.contains("agcs-button--primary"));
        view.act(() => action.click());
        await tick();
        assert.deepEqual(calls, ["borrar"]);
        assert.ok(!document.querySelector('[role="alertdialog"]'));
      } finally { view.unmount(); }
    });

    it("la acción por defecto es la principal", async () => {
      const view = mount(lib, tree({}, { defaultOpen: true }));
      try {
        await tick();
        const action = [...document.querySelectorAll('[role="alertdialog"] button')].at(-1);
        assert.ok(action.classList.contains("agcs-button--primary"));
      } finally { view.unmount(); }
    });

    it("Escape cierra y el foco vuelve al botón", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button");
        trigger.focus();
        view.act(() => trigger.click());
        await tick();
        const dialog = document.querySelector('[role="alertdialog"]');
        view.act(() => keyDown(document.activeElement ?? dialog, "Escape"));
        await tick();
        assert.ok(!document.querySelector('[role="alertdialog"]'));
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });
  });
}
