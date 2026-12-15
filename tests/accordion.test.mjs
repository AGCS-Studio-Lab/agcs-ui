// Contrato de Accordion y Collapsible: hechos con Disclosure, una sección
// abierta a la vez o varias, controlados o no. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Accordion · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/accordion.jsx", "ui/collapsible.jsx"]); });

    function tree(props = {}, items = ["a", "b", "c"]) {
      const h = lib.createElement;
      return h(lib.Accordion, props, items.map((value) => h(lib.AccordionItem, { key: value, value, disabled: value === "c" && props.lastDisabled },
        h(lib.AccordionTrigger, null, `Sección ${value}`),
        h(lib.AccordionContent, null, `Contenido ${value}`))));
    }

    it("encabezados en un título, botones de disclosure y paneles nombrados", () => {
      const view = mount(lib, tree({ defaultValue: ["b"] }));
      try {
        const headings = view.container.querySelectorAll("h3.agcs-accordion__heading");
        assert.equal(headings.length, 3);
        const buttons = view.container.querySelectorAll("button.agcs-toggle");
        assert.equal(buttons[0].dataset.variant, "row");
        assert.deepEqual([...buttons].map((b) => b.getAttribute("aria-expanded")), ["false", "true", "false"]);
        const panel = document.getElementById(buttons[1].getAttribute("aria-controls"));
        assert.equal(panel.getAttribute("role"), "region");
        assert.equal(panel.getAttribute("aria-labelledby"), buttons[1].id);
        assert.equal(panel.hidden, false);
        assert.equal(document.getElementById(buttons[0].getAttribute("aria-controls")).hidden, true);
      } finally { view.unmount(); }
    });

    it("por defecto queda abierta una a la vez", () => {
      const calls = [];
      const view = mount(lib, tree({ onValueChange: (value) => calls.push(value) }));
      try {
        const buttons = view.container.querySelectorAll("button.agcs-toggle");
        view.act(() => buttons[0].click());
        view.act(() => buttons[1].click());
        assert.deepEqual([...buttons].map((b) => b.getAttribute("aria-expanded")), ["false", "true", "false"]);
        view.act(() => buttons[1].click());
        assert.deepEqual(calls, [["a"], ["b"], []]);
      } finally { view.unmount(); }
    });

    it("con multiple deja varias abiertas; controlada sigue a value", () => {
      const h = lib.createElement;
      function Host() {
        const [value, setValue] = lib.useState(["a"]);
        return h("div", null, h("output", null, value.join(",")), tree({ multiple: true, value, onValueChange: setValue }));
      }
      const view = mount(lib, h(Host));
      try {
        const buttons = view.container.querySelectorAll("button.agcs-toggle");
        view.act(() => buttons[2].click());
        assert.equal(view.$("output").textContent, "a,c");
        assert.deepEqual([...buttons].map((b) => b.getAttribute("aria-expanded")), ["true", "false", "true"]);
      } finally { view.unmount(); }
    });

    it("un ítem deshabilitado no abre; headingLevel cambia el título", () => {
      const view = mount(lib, tree({ lastDisabled: true, headingLevel: 2 }));
      try {
        assert.equal(view.container.querySelectorAll("h2.agcs-accordion__heading").length, 3);
        const last = view.container.querySelectorAll("button.agcs-toggle")[2];
        assert.equal(last.disabled, true);
        view.act(() => last.click());
        assert.equal(last.getAttribute("aria-expanded"), "false");
      } finally { view.unmount(); }
    });

    it("Collapsible es el Disclosure con otro nombre", () => {
      const h = lib.createElement;
      const calls = [];
      const view = mount(lib, h(lib.Collapsible, { onOpenChange: (open) => calls.push(open) },
        h(lib.CollapsibleTrigger, null, "Ver filtros"),
        h(lib.CollapsibleContent, null, "Filtros")));
      try {
        assert.ok(view.$(".agcs-disclosure"));
        const button = view.$("button.agcs-toggle");
        const panel = view.$(".agcs-disclosure__panel");
        assert.equal(panel.hidden, true);
        view.act(() => button.click());
        assert.equal(panel.hidden, false);
        assert.deepEqual(calls, [true]);
      } finally { view.unmount(); }
    });
  });
}
