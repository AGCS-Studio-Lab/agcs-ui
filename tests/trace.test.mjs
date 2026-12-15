// Contrato de Trace: líneas con estado escrito y líneas que se abren sobre
// el Disclosure de agcs-ui. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Trace · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/trace.jsx"]); });

    it("cada estado va escrito, no solo en color", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.Trace, null,
        h(lib.TraceLine, { status: "running" }, h(lib.TraceIcon, null, h("svg")), h(lib.TraceTitle, null, "Buscando fuentes")),
        h(lib.TraceLine, { status: "error" }, h(lib.TraceTitle, null, "Leyó informe.pdf"), h(lib.TraceDescription, null, "2 s")),
        h(lib.TraceLine, { status: "pending", statusLabel: "En cola" }, h(lib.TraceTitle, null, "Resumir")),
        h(lib.TraceLine, null, h(lib.TraceTitle, null, "Listo"))));
      try {
        const lines = [...view.container.querySelectorAll(".agcs-trace__line")];
        assert.deepEqual(lines.map((line) => line.dataset.status ?? null), ["running", "error", "pending", null]);
        assert.deepEqual(lines.map((line) => line.querySelector(".agcs-trace__status")?.textContent ?? null),
          ["En curso", "Error", "En cola", null]);
        assert.equal(view.$(".agcs-trace__icon").getAttribute("aria-hidden"), "true");
        assert.equal(view.$(".agcs-trace__description").textContent, "2 s");
      } finally { view.unmount(); }
    });

    it("la línea plegable es un disclosure: abre y cierra con su botón", () => {
      const h = lib.createElement;
      const changes = [];
      const view = mount(lib, h(lib.Trace, null,
        h(lib.TraceCollapsible, { onOpenChange: (open) => changes.push(open) },
          h(lib.TraceCollapsibleTrigger, null, h(lib.TraceLine, null, h(lib.TraceTitle, null, "Corrió node --version"))),
          h(lib.TraceCollapsibleContent, { keepMounted: true }, "v24.18.0"))));
      try {
        const trigger = view.$("button.agcs-trace__trigger");
        assert.ok(trigger.classList.contains("agcs-toggle"));
        assert.equal(trigger.dataset.variant, "row");
        assert.equal(trigger.getAttribute("aria-expanded"), "false");
        const panel = view.$(".agcs-trace__content");
        assert.equal(trigger.getAttribute("aria-controls"), panel.id);
        assert.equal(panel.hidden, true);
        assert.equal(panel.hasAttribute("keepMounted"), false);
        assert.ok(trigger.querySelector(".agcs-trace__line"));
        view.act(() => trigger.click());
        assert.equal(trigger.getAttribute("aria-expanded"), "true");
        assert.equal(panel.hidden, false);
        assert.equal(panel.textContent, "v24.18.0");
        view.act(() => trigger.click());
        assert.deepEqual(changes, [true, false]);
        assert.ok(view.$(".agcs-disclosure.agcs-trace__collapsible"));
      } finally { view.unmount(); }
    });
  });
}
