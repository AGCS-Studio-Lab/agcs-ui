// Contrato de Toast: <Toaster /> monta una región «Avisos»; toast() desde
// fuera de React agrega un aviso con su tipo escrito, × «Cerrar» lo quita, el
// error se anuncia con prioridad alta y no se va solo. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const wait = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

for (const version of REACT_VERSIONS) {
  describe(`Toast · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/toast.jsx"]); });

    const toasts = () => [...document.querySelectorAll(".agcs-toast")];

    it("la región se llama «Avisos» y toast() agrega un aviso con su tipo", async () => {
      const view = mount(lib, lib.createElement(lib.Toaster));
      try {
        const region = document.querySelector('[role="region"].agcs-toaster');
        assert.equal(region.getAttribute("aria-label"), "Avisos");
        view.act(() => { lib.toast.success("Guardado", { description: "El proyecto quedó al día." }); });
        await wait();
        const [item] = toasts();
        assert.equal(item.dataset.type, "success");
        assert.equal(item.getAttribute("role"), "dialog");
        assert.equal(item.querySelector(".agcs-toast__type").textContent, "Hecho");
        assert.equal(item.querySelector(".agcs-toast__title").textContent, "Guardado");
        assert.equal(item.querySelector(".agcs-toast__description").textContent, "El proyecto quedó al día.");
        const close = item.querySelector(".agcs-toast__close");
        assert.equal(close.getAttribute("aria-label"), "Cerrar");
        view.act(() => close.click());
        await wait(60);
        assert.equal(toasts().length, 0);
      } finally { view.unmount(); }
    });

    it("el error es alertdialog, dice «Error» y no se cierra solo", async () => {
      const view = mount(lib, lib.createElement(lib.Toaster, { timeout: 30 }));
      try {
        let id;
        view.act(() => { id = lib.toast.error("No se pudo guardar"); });
        await wait(100);
        const [item] = toasts();
        assert.ok(item, "sigue en pantalla");
        assert.equal(item.getAttribute("role"), "alertdialog");
        assert.equal(item.querySelector(".agcs-toast__type").textContent, "Error");
        view.act(() => lib.toast.dismiss(id));
        await wait(60);
        assert.equal(toasts().length, 0);
      } finally { view.unmount(); }
    });

    it("un aviso normal se va solo después de su tiempo", async () => {
      const view = mount(lib, lib.createElement(lib.Toaster, { timeout: 30 }));
      try {
        view.act(() => { lib.toast("Copiado"); });
        await wait();
        assert.equal(toasts().length, 1);
        assert.equal(toasts()[0].querySelector(".agcs-toast__type").textContent, "Información");
        await wait(150);
        assert.equal(toasts().length, 0);
      } finally { view.unmount(); }
    });

    it("la acción corre su función", async () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Toaster));
      try {
        let id;
        view.act(() => { id = lib.toast("Archivado", { action: { label: "Deshacer", onClick: () => calls.push("deshacer") } }); });
        await wait();
        const action = toasts()[0].querySelector(".agcs-toast__action");
        assert.equal(action.textContent, "Deshacer");
        view.act(() => action.click());
        assert.deepEqual(calls, ["deshacer"]);
        view.act(() => lib.toast.dismiss(id));
        await wait(60);
      } finally { view.unmount(); }
    });
  });
}
