// Contrato de DirectionProvider. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Direction · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/direction.jsx"]); });

    it("DirectionProvider entrega la dirección a useDirection", () => {
      const h = lib.createElement;
      function Probe() { return h("span", null, lib.useDirection()); }
      const view = mount(lib, h(lib.DirectionProvider, { direction: "rtl" }, h(Probe)));
      try {
        assert.equal(view.$("span").textContent, "rtl");
      } finally { view.unmount(); }
    });
  });
}

