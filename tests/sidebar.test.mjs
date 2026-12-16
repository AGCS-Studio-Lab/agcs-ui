// Contrato de Sidebar: contraer y expandir, el ítem de navegación (botón o
// enlace, elegido con aria-current), su tooltip y el panel móvil. React 18 y 19.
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

    // Simula una pantalla angosta: matchMedia responde al query móvil y avisa
    // cuando cambia.
    function narrow() {
      const original = window.matchMedia;
      const listeners = new Set();
      let matches = true;
      window.matchMedia = (query) => ({
        get matches() { return query === "(max-width: 767px)" ? matches : false; },
        media: query, onchange: null,
        addEventListener: (_, fn) => listeners.add(fn), removeEventListener: (_, fn) => listeners.delete(fn),
        addListener() {}, removeListener() {}, dispatchEvent() { return false; },
      });
      return {
        widen(view) { matches = false; view.act(() => { for (const fn of listeners) fn(); }); },
        restore() { window.matchMedia = original; },
      };
    }

    function mobileTree() {
      const h = lib.createElement;
      return h(lib.SidebarProvider, { defaultOpen: false },
        h(lib.Sidebar, null,
          h(lib.SidebarContent, null,
            h(lib.SidebarMenu, null,
              h(lib.SidebarMenuItem, null, h(lib.SidebarMenuButton, { isActive: true }, "Monitor")),
              h(lib.SidebarMenuItem, null, h(lib.SidebarMenuButton, null, "Pendientes"))))),
        h(lib.SidebarInset, null, h("header", { className: "barra" }, h(lib.SidebarTrigger)), "Contenido"));
    }

    it("en móvil el botón es «Menú» y abre el lateral como panel, expandido aunque esté contraído", () => {
      const screen = narrow();
      const view = mount(lib, mobileTree());
      try {
        const aside = view.$("aside");
        const trigger = view.$(".agcs-sidebar__trigger");
        assert.ok(trigger.classList.contains("agcs-sidebar__trigger--mobile"));
        assert.ok(!trigger.classList.contains("agcs-button--icon"));
        assert.equal(trigger.textContent, "Menú");
        assert.equal(trigger.getAttribute("aria-label"), null);
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        assert.equal(trigger.getAttribute("aria-controls"), aside.id);
        assert.equal(aside.dataset.state, "expanded");
        assert.ok(!aside.hasAttribute("data-mobile-open"));
        view.act(() => trigger.click());
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        assert.ok(aside.hasAttribute("data-mobile-open"));
        assert.match(aside.getAttribute("style"), /--sidebar-panel-top: \d+px/);
        view.act(() => trigger.click());
        assert.ok(!aside.hasAttribute("data-mobile-open"));
      } finally { view.unmount(); screen.restore(); }
    });

    it("en móvil se cierra como Menu: Escape, clic fuera y elegir un destino", () => {
      const screen = narrow();
      const view = mount(lib, mobileTree());
      try {
        const aside = view.$("aside");
        const trigger = view.$(".agcs-sidebar__trigger");
        const open = () => view.act(() => trigger.click());

        open();
        view.$(".agcs-sidebar__button").focus();
        view.act(() => document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
        assert.ok(!aside.hasAttribute("data-mobile-open"));
        assert.equal(document.activeElement, trigger);

        open();
        view.act(() => view.outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })));
        assert.ok(!aside.hasAttribute("data-mobile-open"));

        open();
        view.act(() => view.container.querySelectorAll(".agcs-sidebar__button")[1].click());
        assert.ok(!aside.hasAttribute("data-mobile-open"));
        assert.equal(document.activeElement, trigger);
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
      } finally { view.unmount(); screen.restore(); }
    });

    it("en móvil el panel se ancla bajo la barra en el mismo render en que abre", () => {
      const screen = narrow();
      const calls = [];
      const h = lib.createElement;
      const stableRef = (node) => calls.push(node);
      const view = mount(lib, h(lib.SidebarProvider, { defaultOpen: false },
        h(lib.Sidebar, null, h(lib.SidebarContent, null, "Destinos")),
        h(lib.SidebarInset, null, h("header", { className: "barra" }, h(lib.SidebarTrigger, { ref: stableRef })), "Contenido")));
      try {
        const aside = view.$("aside");
        const bar = view.$(".barra");
        const holder = view.$(".agcs-sidebar-wrapper");
        // jsdom no hace layout: la barra termina a 61 px del borde del marco.
        Object.defineProperty(aside, "offsetParent", { configurable: true, get: () => holder });
        bar.getBoundingClientRect = () => ({ top: 10, bottom: 71, left: 0, right: 390, width: 390, height: 61 });
        holder.getBoundingClientRect = () => ({ top: 10, bottom: 810, left: 0, right: 390, width: 390, height: 800 });
        assert.equal(calls.length, 1);
        view.act(() => view.$(".agcs-sidebar__trigger").click());
        assert.equal(aside.style.getPropertyValue("--sidebar-panel-top"), "61px");
        view.act(() => view.$(".agcs-sidebar__trigger").click());
        // El ref del botón no se suelta al volver a renderizar.
        assert.deepEqual(calls.map((node) => node?.tagName ?? null), ["BUTTON"]);
      } finally { view.unmount(); screen.restore(); }
    });

    it("al pasar a escritorio el panel se cierra y vuelve el botón de ícono", () => {
      const screen = narrow();
      const view = mount(lib, mobileTree());
      try {
        view.act(() => view.$(".agcs-sidebar__trigger").click());
        screen.widen(view);
        const aside = view.$("aside");
        const trigger = view.$(".agcs-sidebar__trigger");
        assert.ok(!aside.hasAttribute("data-mobile-open"));
        assert.equal(aside.dataset.state, "collapsed");
        assert.ok(trigger.classList.contains("agcs-button--icon"));
        assert.equal(trigger.getAttribute("aria-label"), "Expandir menú");
      } finally { view.unmount(); screen.restore(); }
    });
  });
}
