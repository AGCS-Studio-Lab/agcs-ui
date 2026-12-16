// Contrato de Tabs: tablist con el selector de vista, paneles unidos a su
// pestaña y pestaña deshabilitada. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Tabs · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/tabs.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      return h(lib.Tabs, { defaultValue: "labs", ...props },
        h(lib.TabsList, { "aria-label": "Vista" },
          h(lib.TabsTrigger, { value: "labs" }, "Labs"),
          h(lib.TabsTrigger, { value: "arquetipos" }, "Arquetipos"),
          h(lib.TabsTrigger, { value: "archivo", disabled: true }, "Archivo")),
        h(lib.TabsContent, { value: "labs" }, "Panel de labs"),
        h(lib.TabsContent, { value: "arquetipos" }, "Panel de arquetipos"),
        h(lib.TabsContent, { value: "archivo" }, "Panel de archivo"));
    }

    it("tablist segmentado; la pestaña elegida lleva aria-selected y muestra su panel", () => {
      const calls = [];
      const view = mount(lib, tree({ onValueChange: (value) => calls.push(value) }));
      try {
        assert.ok(view.$(".agcs-tabs"));
        const list = view.$('[role="tablist"]');
        assert.ok(list.classList.contains("agcs-segmented") && list.classList.contains("agcs-tabs__list"));
        const tabs = view.container.querySelectorAll('[role="tab"]');
        assert.ok([...tabs].every((tab) => tab.classList.contains("agcs-segmented__option")));
        assert.equal(tabs[0].getAttribute("aria-selected"), "true");
        const panel = view.$('[role="tabpanel"]:not([hidden])');
        assert.equal(panel.textContent, "Panel de labs");
        assert.ok(panel.classList.contains("agcs-tabs__content"));
        assert.equal(tabs[0].getAttribute("aria-controls"), panel.id);
        view.act(() => tabs[1].click());
        assert.equal(tabs[1].getAttribute("aria-selected"), "true");
        // El panel que sale queda inerte mientras termina su salida.
        assert.equal(view.$('[role="tabpanel"]:not([hidden]):not([inert])').textContent, "Panel de arquetipos");
        assert.deepEqual(calls, ["arquetipos"]);
      } finally { view.unmount(); }
    });

    // Las flechas las resuelve Base UI midiendo el layout; jsdom no tiene layout,
    // así que el recorrido con teclado se revisa en el navegador, no aquí.
    it("la pestaña deshabilitada no se elige", () => {
      const calls = [];
      const view = mount(lib, tree({ onValueChange: (value) => calls.push(value) }));
      try {
        const tabs = view.container.querySelectorAll('[role="tab"]');
        assert.ok(tabs[2].hasAttribute("data-disabled"));
        view.act(() => tabs[2].click());
        assert.deepEqual(calls, []);
        assert.equal(tabs[0].getAttribute("aria-selected"), "true");
      } finally { view.unmount(); }
    });
  });
}
