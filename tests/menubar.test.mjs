// Contrato de Menubar: role=menubar con botones de menú, el clic abre su
// role=menu, las flechas recorren la barra, la opción corre y cierra, Escape
// devuelve el foco. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`Menubar · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/menubar.jsx"]); });

    function tree(onNew = () => {}) {
      const h = lib.createElement;
      return h(lib.Menubar, { "aria-label": "Editor" },
        h(lib.MenubarMenu, null,
          h(lib.MenubarTrigger, null, "Archivo"),
          h(lib.MenubarContent, null,
            h(lib.MenubarItem, { onClick: onNew }, "Nuevo", h(lib.MenubarShortcut, null, "⌘N")),
            h(lib.MenubarSeparator),
            h(lib.MenubarItem, { variant: "destructive" }, "Cerrar todo"))),
        h(lib.MenubarMenu, null,
          h(lib.MenubarTrigger, null, "Editar"),
          h(lib.MenubarContent, null, h(lib.MenubarItem, null, "Deshacer"))));
    }

    it("la barra es role=menubar con sus botones", () => {
      const view = mount(lib, tree());
      try {
        const bar = view.$('[role="menubar"]');
        assert.ok(bar.classList.contains("agcs-menubar"));
        assert.equal(bar.getAttribute("aria-label"), "Editor");
        const triggers = [...bar.querySelectorAll(".agcs-menubar__trigger")];
        assert.deepEqual(triggers.map((t) => t.textContent), ["Archivo", "Editar"]);
        assert.equal(triggers[0].getAttribute("aria-haspopup"), "menu");
      } finally { view.unmount(); }
    });

    it("el clic abre su menú; la opción corre y cierra", async () => {
      const calls = [];
      const view = mount(lib, tree(() => calls.push("nuevo")));
      try {
        const [archivo] = view.container.querySelectorAll(".agcs-menubar__trigger");
        view.act(() => archivo.click());
        await tick();
        assert.equal(archivo.getAttribute("aria-expanded"), "true");
        const menu = document.querySelector('[role="menu"]');
        assert.ok(menu.classList.contains("agcs-popup-menu"));
        const nuevo = menu.querySelector('[role="menuitem"]');
        assert.equal(nuevo.querySelector(".agcs-popup-menu__shortcut").textContent, "⌘N");
        view.act(() => nuevo.click());
        await tick();
        assert.deepEqual(calls, ["nuevo"]);
        assert.ok(!document.querySelector('[role="menu"]'));
      } finally { view.unmount(); }
    });

    it("las flechas pasan al botón siguiente", async () => {
      const view = mount(lib, tree());
      try {
        const [archivo, editar] = view.container.querySelectorAll(".agcs-menubar__trigger");
        archivo.focus();
        view.act(() => keyDown(archivo, "ArrowRight"));
        await tick();
        assert.equal(document.activeElement, editar);
      } finally { view.unmount(); }
    });

    it("Escape cierra el menú y el foco vuelve a su botón", async () => {
      const view = mount(lib, tree());
      try {
        const [archivo] = view.container.querySelectorAll(".agcs-menubar__trigger");
        archivo.focus();
        view.act(() => archivo.click());
        await tick();
        view.act(() => keyDown(document.activeElement, "Escape"));
        await tick();
        assert.ok(!document.querySelector('[role="menu"]'));
        assert.equal(document.activeElement, archivo);
      } finally { view.unmount(); }
    });
  });
}
