// Contrato de Message: la fila, su alineación y sus ranuras. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Message · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/message.jsx"]); });

    it("arma la fila con avatar, encabezado, contenido y pie", () => {
      const h = lib.createElement;
      let node = null;
      const view = mount(lib, h(lib.MessageGroup, null,
        h(lib.Message, { align: "end", className: "app", ref: (el) => { node = el; } },
          h(lib.MessageAvatar, null, "AG"),
          h(lib.MessageContent, null,
            h(lib.MessageHeader, null, "Ana · 10:24"),
            "Hola",
            h(lib.MessageFooter, null, "Leído")))));
      try {
        const message = view.$(".agcs-message");
        assert.equal(node, message);
        assert.equal(message.dataset.align, "end");
        assert.ok(message.classList.contains("app"));
        assert.ok(view.$(".agcs-message-group > .agcs-message"));
        assert.equal(view.$(".agcs-message__avatar").textContent, "AG");
        assert.equal(view.$(".agcs-message__header").textContent, "Ana · 10:24");
        assert.equal(view.$(".agcs-message__footer").textContent, "Leído");
        assert.ok(view.$(".agcs-message__content"));
      } finally { view.unmount(); }
    });

    it("alinea al inicio por defecto", () => {
      const view = mount(lib, lib.createElement(lib.Message, null, "Hola"));
      try {
        assert.equal(view.$(".agcs-message").dataset.align, "start");
      } finally { view.unmount(); }
    });
  });
}
