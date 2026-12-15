// Contrato de Sidebar: contraer y expandir, el ítem de navegación (botón o
// enlace, elegido con aria-current) y su tooltip. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Sidebar · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/sidebar.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      const icon = h("svg", { viewBox: "0 0 24 24" });
      return h(lib.SidebarProvider, props,
        h(lib.Sidebar, null,
          h(lib.SidebarHeader, null, h(lib.SidebarTrigger)),
          h(lib.SidebarContent, null,
            h(lib.SidebarGroup, null,
              h(lib.SidebarGroupLabel, null, "Forward System"),
              h(lib.SidebarGroupContent, null,
                h(lib.SidebarMenu, null,
                  h(lib.SidebarMenuItem, null, h(lib.SidebarMenuButton, { href: "/monitor", icon, isActive: true }, "Monitor")),
                  h(lib.SidebarMenuItem, null,
                    h(lib.SidebarMenuButton, { icon, onClick: () => {} }, "Pendientes"),
                    h(lib.SidebarMenuBadge, null, "4"))))),
            h(lib.SidebarSeparator)),
          h(lib.SidebarRail)),
        h(lib.SidebarInset, null, "Contenido"));
    }

    it("expandido por defecto; el botón contrae y expande con su nombre", () => {
      const changes = [];
      const view = mount(lib, tree({ onOpenChange: (open) => changes.push(open) }));
      try {
        const aside = view.$("aside.agcs-sidebar");
        assert.equal(aside.dataset.state, "expanded");
        const trigger = view.$(".agcs-sidebar__trigger");
        assert.ok(trigger.classList.contains("agcs-button") && trigger.classList.contains("agcs-button--icon"));
        assert.equal(trigger.getAttribute("aria-label"), "Contraer menú");
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        assert.equal(trigger.getAttribute("aria-controls"), aside.id);
        view.act(() => trigger.click());
        assert.equal(aside.dataset.state, "collapsed");
        assert.equal(view.$(".agcs-sidebar-wrapper").dataset.state, "collapsed");
        assert.equal(trigger.getAttribute("aria-label"), "Expandir menú");
        view.act(() => view.$(".agcs-sidebar__rail").click());
        assert.equal(aside.dataset.state, "expanded");
        assert.deepEqual(changes, [false, true]);
        assert.equal(view.$("main.agcs-sidebar-inset").textContent, "Contenido");
      } finally { view.unmount(); }
    });

    it("el ítem elegido lleva aria-current; con href es un enlace y sin él, un botón", () => {
      const view = mount(lib, tree());
      try {
        const [link, button] = view.container.querySelectorAll(".agcs-sidebar__button");
        assert.equal(link.tagName, "A");
        assert.equal(link.getAttribute("href"), "/monitor");
        assert.equal(link.getAttribute("aria-current"), "page");
        assert.equal(link.dataset.tip, "Monitor");
        assert.equal(link.querySelector(".agcs-sidebar__icon").getAttribute("aria-hidden"), "true");
        assert.equal(link.querySelector(".agcs-sidebar__label").textContent, "Monitor");
        assert.equal(button.tagName, "BUTTON");
        assert.equal(button.type, "button");
        assert.equal(button.hasAttribute("aria-current"), false);
        assert.equal(view.$(".agcs-sidebar__badge").textContent, "4");
        assert.ok(view.$(".agcs-sidebar__group-label").classList.contains("agcs-label"));
        assert.equal(view.$(".agcs-sidebar__separator").getAttribute("role"), "separator");
      } finally { view.unmount(); }
    });

    it("controlado con open, y `as` para el Link del router", () => {
      const h = lib.createElement;
      const Link = (props) => h("a", { ...props, "data-router": "yes" });
      const view = mount(lib, h(lib.SidebarProvider, { open: false },
        h(lib.Sidebar, null, h(lib.SidebarMenu, null, h(lib.SidebarMenuItem, null,
          h(lib.SidebarMenuButton, { as: Link, to: "/labs", tooltip: "Labs" }, h("b", null, "Labs")))))));
      try {
        assert.equal(view.$("aside").dataset.state, "collapsed");
        const item = view.$(".agcs-sidebar__button");
        assert.equal(item.dataset.router, "yes");
        assert.equal(item.dataset.tip, "Labs");
      } finally { view.unmount(); }
    });
  });
}
