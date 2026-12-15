// Contrato de NavigationMenu: <nav> con su lista, la entrada abre su panel
// con los enlaces, `active` marca la página, Escape cierra y devuelve el foco.
// La posición y el hover real no se prueban: jsdom no mide ni mueve el
// puntero. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

for (const version of REACT_VERSIONS) {
  describe(`NavigationMenu · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/navigation-menu.jsx"]); });

    function tree() {
      const h = lib.createElement;
      return h(lib.NavigationMenu, { "aria-label": "Principal" },
        h(lib.NavigationMenuList, null,
          h(lib.NavigationMenuItem, null,
            h(lib.NavigationMenuTrigger, null, "Servicios"),
            h(lib.NavigationMenuContent, null,
              h(lib.NavigationMenuLink, { href: "/estrategia" }, "Estrategia"),
              h(lib.NavigationMenuLink, { href: "/diseno", active: true }, "Diseño"))),
          h(lib.NavigationMenuItem, null,
            h(lib.NavigationMenuLink, { href: "/contacto", className: lib.navigationMenuTriggerStyle() }, "Contacto"))));
    }

    it("es un <nav> con su lista; la entrada lleva chevrón oculto", () => {
      const view = mount(lib, tree());
      try {
        const nav = view.$("nav");
        assert.ok(nav.classList.contains("agcs-navigation-menu"));
        assert.equal(nav.getAttribute("aria-label"), "Principal");
        assert.ok(nav.querySelector("ul.agcs-navigation-menu__list > li.agcs-navigation-menu__item"));
        const trigger = nav.querySelector("button.agcs-navigation-menu__trigger");
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        assert.equal(trigger.querySelector("svg").getAttribute("aria-hidden"), "true");
        const contacto = nav.querySelector('a[href="/contacto"]');
        assert.ok(contacto.classList.contains("agcs-navigation-menu__trigger"));
        assert.ok(contacto.classList.contains("agcs-navigation-menu__link"));
      } finally { view.unmount(); }
    });

    it("el clic abre el panel con sus enlaces y marca la página actual", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button.agcs-navigation-menu__trigger");
        view.act(() => trigger.click());
        await tick();
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        const popup = document.querySelector(".agcs-navigation-menu__popup");
        assert.ok(popup, "abre el panel");
        assert.ok(popup.closest(".agcs-navigation-menu-positioner"));
        const links = [...popup.querySelectorAll("a.agcs-navigation-menu__link")];
        assert.deepEqual(links.map((a) => a.textContent), ["Estrategia", "Diseño"]);
        assert.equal(links[1].getAttribute("aria-current"), "page");
        assert.equal(links[0].getAttribute("aria-current"), null);
      } finally { view.unmount(); }
    });

    it("Escape cierra y el foco vuelve a la entrada", async () => {
      const view = mount(lib, tree());
      try {
        const trigger = view.$("button.agcs-navigation-menu__trigger");
        trigger.focus();
        view.act(() => trigger.click());
        await tick();
        view.act(() => keyDown(document.activeElement, "Escape"));
        await tick();
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        assert.equal(document.activeElement, trigger);
      } finally { view.unmount(); }
    });
  });
}
