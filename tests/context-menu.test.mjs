// Contrato de ContextMenu (y de las piezas de ui/popup-menu.jsx): el clic
// derecho abre un role=menu con sus opciones, flechas, casillas y radios,
// la opción destructiva, el submenú y Escape. La posición no se prueba:
// jsdom no mide. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function contextMenu(target) {
  target.dispatchEvent(new window.MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 40, button: 2 }));
}

for (const version of REACT_VERSIONS) {
  describe(`ContextMenu · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/context-menu.jsx"]); });

    function tree({ onDelete = () => {}, onCheck = () => {}, onRadio = () => {} } = {}) {
      const h = lib.createElement;
      return h(lib.ContextMenu, null,
        h(lib.ContextMenuTrigger, null, "Haz clic derecho aquí"),
        h(lib.ContextMenuContent, null,
          h(lib.ContextMenuItem, null, "Copiar", h(lib.ContextMenuShortcut, null, "⌘C")),
          h(lib.ContextMenuItem, { disabled: true }, "Pegar"),
          h(lib.ContextMenuSeparator),
          h(lib.ContextMenuCheckboxItem, { defaultChecked: true, onCheckedChange: onCheck }, "Mostrar regla"),
          h(lib.ContextMenuRadioGroup, { defaultValue: "a", onValueChange: onRadio },
            h(lib.ContextMenuLabel, null, "Persona"),
            h(lib.ContextMenuRadioItem, { value: "a" }, "Ana"),
            h(lib.ContextMenuRadioItem, { value: "b" }, "Beto")),
          h(lib.ContextMenuSub, null,
            h(lib.ContextMenuSubTrigger, null, "Más"),
            h(lib.ContextMenuSubContent, null, h(lib.ContextMenuItem, null, "Guardar como…"))),
          h(lib.ContextMenuItem, { variant: "destructive", onClick: onDelete }, "Borrar")));
    }

    async function open(view) {
      view.act(() => contextMenu(view.$(".agcs-context-menu__trigger")));
      await tick();
      return document.querySelector('[role="menu"]');
    }

    it("el clic derecho abre un role=menu con las clases de popup-menu", async () => {
      const view = mount(lib, tree());
      try {
        const menu = await open(view);
        assert.ok(menu, "abre el menú");
        assert.ok(menu.classList.contains("agcs-popup-menu"));
        const items = [...menu.querySelectorAll('[role="menuitem"]')];
        assert.equal(items[0].textContent, "Copiar⌘C");
        assert.ok(items[0].querySelector(".agcs-popup-menu__shortcut"));
        assert.equal(items[1].getAttribute("aria-disabled"), "true");
        assert.ok(menu.querySelector('[role="separator"].agcs-popup-menu__separator'));
        const sub = menu.querySelector(".agcs-popup-menu__sub-trigger");
        assert.equal(sub.getAttribute("aria-haspopup"), "menu");
        assert.ok(sub.querySelector("svg.agcs-popup-menu__chevron"));
      } finally { view.unmount(); }
    });

    it("casilla y radio llevan su estado y cambian", async () => {
      const checks = [];
      const radios = [];
      const view = mount(lib, tree({ onCheck: (v) => checks.push(v), onRadio: (v) => radios.push(v) }));
      try {
        let menu = await open(view);
        const box = menu.querySelector('[role="menuitemcheckbox"]');
        assert.equal(box.getAttribute("aria-checked"), "true");
        assert.ok(box.querySelector(".agcs-popup-menu__box"));
        view.act(() => box.click());
        await tick();
        assert.deepEqual(checks, [false]);
        menu = document.querySelector('[role="menu"]') ?? await open(view);
        const [ana, beto] = menu.querySelectorAll('[role="menuitemradio"]');
        assert.equal(ana.getAttribute("aria-checked"), "true");
        assert.equal(beto.getAttribute("aria-checked"), "false");
        assert.equal(menu.querySelector(".agcs-popup-menu__label").textContent, "Persona");
        view.act(() => beto.click());
        await tick();
        assert.deepEqual(radios, ["b"]);
      } finally { view.unmount(); }
    });

    it("la opción destructiva se marca y su clic corre y cierra", async () => {
      const calls = [];
      const view = mount(lib, tree({ onDelete: () => calls.push("borrar") }));
      try {
        const menu = await open(view);
        const del = [...menu.querySelectorAll('[role="menuitem"]')].at(-1);
        assert.equal(del.dataset.variant, "destructive");
        view.act(() => del.click());
        await tick();
        assert.deepEqual(calls, ["borrar"]);
        assert.ok(!document.querySelector('[role="menu"]'));
      } finally { view.unmount(); }
    });

    it("las flechas recorren las opciones y Escape cierra", async () => {
      const view = mount(lib, tree());
      try {
        const menu = await open(view);
        view.act(() => keyDown(document.activeElement ?? menu, "ArrowDown"));
        await tick();
        const first = document.activeElement;
        assert.equal(first.getAttribute("role"), "menuitem");
        view.act(() => keyDown(first, "ArrowDown"));
        await tick();
        // La deshabilitada recibe el foco (APG) pero no se puede elegir.
        assert.equal(document.activeElement.textContent, "Pegar");
        assert.equal(document.activeElement.getAttribute("aria-disabled"), "true");
        view.act(() => keyDown(document.activeElement, "Escape"));
        await tick();
        assert.ok(!document.querySelector('[role="menu"]'));
      } finally { view.unmount(); }
    });
  });
}
