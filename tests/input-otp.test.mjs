// Contrato de InputOTP: casillas nombradas, valor y valor completo. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

function type(lib, view, input, text) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  view.act(() => {
    input.focus();
    setter.call(input, text);
    input.dispatchEvent(new window.InputEvent("input", { bubbles: true, data: text, inputType: "insertText" }));
  });
}

for (const version of REACT_VERSIONS) {
  describe(`InputOTP · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/input-otp.jsx"]); });

    function tree(props = {}) {
      const h = lib.createElement;
      return h(lib.InputOTP, { maxLength: 6, id: "codigo", ...props },
        h(lib.InputOTPGroup, null, [0, 1, 2].map((index) => h(lib.InputOTPSlot, { key: index, index }))),
        h(lib.InputOTPSeparator),
        h(lib.InputOTPGroup, null, [3, 4, 5].map((index) => h(lib.InputOTPSlot, { key: index, index }))));
    }

    it("seis casillas en dos bloques, nombradas desde la segunda", () => {
      const view = mount(lib, tree());
      try {
        assert.ok(view.$(".agcs-input-otp"));
        assert.equal(view.container.querySelectorAll(".agcs-input-otp__group").length, 2);
        const slots = view.container.querySelectorAll("input.agcs-input-otp__slot");
        assert.equal(slots.length, 6);
        assert.equal(slots[0].id, "codigo");
        assert.equal(slots[0].getAttribute("aria-label"), null);
        assert.equal(slots[1].getAttribute("aria-label"), "Carácter 2 de 6");
        assert.equal(slots[5].getAttribute("aria-label"), "Carácter 6 de 6");
        assert.ok(view.$(".agcs-input-otp__separator"));
      } finally { view.unmount(); }
    });

    it("escribir llena las casillas y avisa el valor; completo, onValueComplete", () => {
      const calls = [];
      const done = [];
      const view = mount(lib, tree({ onValueChange: (value) => calls.push(value), onValueComplete: (value) => done.push(value) }));
      try {
        const slots = view.container.querySelectorAll("input.agcs-input-otp__slot");
        type(lib, view, slots[0], "1");
        assert.equal(calls.at(-1), "1");
        type(lib, view, slots[1], "23456");
        assert.equal(calls.at(-1), "123456");
        assert.deepEqual(done, ["123456"]);
      } finally { view.unmount(); }
    });
  });
}
