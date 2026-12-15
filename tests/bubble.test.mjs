// Contrato de Bubble: variantes, alineación y `render`. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Bubble · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/bubble.jsx"]); });

    it("default al inicio; inverted al final; el grupo las junta", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.BubbleGroup, null,
        h(lib.Bubble, null, h(lib.BubbleContent, null, "¿Cómo va el informe?")),
        h(lib.Bubble, { variant: "inverted", align: "end" }, h(lib.BubbleContent, null, "Listo"),
          h(lib.BubbleReactions, { role: "img", "aria-label": "Una reacción: visto" }, h("span", null, "Visto")))));
      try {
        const [first, second] = view.container.querySelectorAll(".agcs-bubble");
        assert.ok(view.$(".agcs-bubble-group"));
        assert.equal(first.dataset.variant, "default");
        assert.equal(first.dataset.align, "start");
        assert.equal(second.dataset.variant, "inverted");
        assert.equal(second.dataset.align, "end");
        assert.equal(first.querySelector(".agcs-bubble__content").tagName, "DIV");
        const reactions = second.querySelector(".agcs-bubble__reactions");
        assert.equal(reactions.dataset.side, "bottom");
        assert.equal(reactions.getAttribute("aria-label"), "Una reacción: visto");
      } finally { view.unmount(); }
    });

    it("con render el contenido es un botón que responde y recibe el ref", () => {
      const h = lib.createElement;
      const calls = [];
      let node = null;
      const view = mount(lib, h(lib.Bubble, { variant: "ghost" },
        h(lib.BubbleContent, {
          render: h("button", { type: "button" }), className: "app", ref: (el) => { node = el; },
          onClick: () => calls.push("clic"),
        }, "Necesito ayuda con mi cuenta")));
      try {
        const button = view.$("button.agcs-bubble__content");
        assert.ok(button);
        assert.equal(node, button);
        assert.ok(button.classList.contains("app"));
        assert.equal(button.textContent, "Necesito ayuda con mi cuenta");
        view.act(() => button.click());
        assert.deepEqual(calls, ["clic"]);
        assert.equal(view.$(".agcs-bubble").dataset.variant, "ghost");
      } finally { view.unmount(); }
    });
  });
}
