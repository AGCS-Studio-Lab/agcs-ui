// Contrato de Resizable: reparto inicial, separador accesible, teclado con
// límites y arrastre. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

for (const version of REACT_VERSIONS) {
  describe(`Resizable · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/resizable.jsx"]); });

    function tree(props = {}, first = { defaultSize: 30, minSize: 20, maxSize: 60 }) {
      const h = lib.createElement;
      return h(lib.ResizablePanelGroup, props,
        h(lib.ResizablePanel, first, "Lista"),
        h(lib.ResizableHandle, { withHandle: true }),
        h(lib.ResizablePanel, {}, "Detalle"));
    }
    const flex = (el) => Number.parseFloat(el.style.flex);

    it("reparte los tamaños y el separador dice el del panel de antes", () => {
      const layouts = [];
      const view = mount(lib, tree({ onLayout: (sizes) => layouts.push(sizes) }));
      try {
        const [a, b] = view.container.querySelectorAll(".agcs-resizable__panel");
        assert.equal(flex(a), 30);
        assert.equal(flex(b), 70);
        assert.deepEqual(layouts.at(-1), [30, 70]);
        const handle = view.$('[role="separator"]');
        assert.equal(handle.tabIndex, 0);
        assert.equal(handle.getAttribute("aria-orientation"), "vertical");
        assert.equal(handle.getAttribute("aria-valuenow"), "30");
        assert.equal(handle.getAttribute("aria-valuemin"), "20");
        assert.equal(handle.getAttribute("aria-valuemax"), "60");
        assert.equal(handle.getAttribute("aria-controls"), a.id);
        assert.ok(handle.querySelector(".agcs-resizable__grip"));
      } finally { view.unmount(); }
    });

    it("flechas mueven 5 %; Inicio y Fin van a los límites", () => {
      const view = mount(lib, tree());
      try {
        const handle = view.$('[role="separator"]');
        const [a, b] = view.container.querySelectorAll(".agcs-resizable__panel");
        view.act(() => keyDown(handle, "ArrowRight"));
        assert.equal(handle.getAttribute("aria-valuenow"), "35");
        assert.equal(flex(b), 65);
        view.act(() => keyDown(handle, "End"));
        assert.equal(handle.getAttribute("aria-valuenow"), "60");
        view.act(() => keyDown(handle, "ArrowRight"));
        assert.equal(handle.getAttribute("aria-valuenow"), "60");
        view.act(() => keyDown(handle, "Home"));
        assert.equal(flex(a), 20);
        view.act(() => keyDown(handle, "ArrowLeft"));
        assert.equal(handle.getAttribute("aria-valuenow"), "20");
      } finally { view.unmount(); }
    });

    it("vertical: flechas arriba y abajo; sin defaultSize se reparte en partes iguales", () => {
      const view = mount(lib, tree({ direction: "vertical" }, {}));
      try {
        const handle = view.$('[role="separator"]');
        assert.equal(handle.getAttribute("aria-orientation"), "horizontal");
        assert.equal(handle.getAttribute("aria-valuenow"), "50");
        view.act(() => keyDown(handle, "ArrowRight"));
        assert.equal(handle.getAttribute("aria-valuenow"), "50");
        view.act(() => keyDown(handle, "ArrowDown"));
        assert.equal(handle.getAttribute("aria-valuenow"), "55");
      } finally { view.unmount(); }
    });

    it("el reparto inicial respeta minSize y maxSize", () => {
      const h = lib.createElement;
      const layouts = [];
      const two = mount(lib, h(lib.ResizablePanelGroup, { onLayout: (sizes) => layouts.push(sizes) },
        h(lib.ResizablePanel, { minSize: 70 }, "Mapa"),
        h(lib.ResizableHandle),
        h(lib.ResizablePanel, {}, "Detalle")));
      try {
        assert.deepEqual(layouts.at(-1), [70, 30]);
        assert.equal(two.$('[role="separator"]').getAttribute("aria-valuenow"), "70");
      } finally { two.unmount(); }
      const limits = [{ minSize: 70 }, { maxSize: 40 }, { maxSize: 10 }];
      const three = mount(lib, h(lib.ResizablePanelGroup, { onLayout: (sizes) => layouts.push(sizes) },
        h(lib.ResizablePanel, limits[0], "Mapa"),
        h(lib.ResizableHandle),
        h(lib.ResizablePanel, limits[1], "Detalle"),
        h(lib.ResizableHandle),
        h(lib.ResizablePanel, limits[2], "Notas")));
      try {
        const sizes = layouts.at(-1);
        assert.ok(Math.abs(sizes.reduce((sum, size) => sum + size, 0) - 100) < 0.05, String(sizes));
        sizes.forEach((size, index) => {
          assert.ok(size >= (limits[index].minSize ?? 0) && size <= (limits[index].maxSize ?? 100), `${index}: ${size}`);
        });
      } finally { three.unmount(); }
    });

    it("se arrastra con el puntero", () => {
      const view = mount(lib, tree());
      try {
        const group = view.$(".agcs-resizable");
        group.getBoundingClientRect = () => ({ width: 1000, height: 400, left: 0, top: 0, right: 1000, bottom: 400 });
        const handle = view.$('[role="separator"]');
        const pointer = (type, clientX) => handle.dispatchEvent(new window.PointerEvent(type,
          { bubbles: true, cancelable: true, clientX, button: 0, pointerId: 1 }));
        view.act(() => pointer("pointerdown", 300));
        view.act(() => pointer("pointermove", 400));
        assert.equal(handle.getAttribute("aria-valuenow"), "40");
        view.act(() => pointer("pointermove", 900));
        assert.equal(handle.getAttribute("aria-valuenow"), "60");
        view.act(() => pointer("pointerup", 900));
        view.act(() => pointer("pointermove", 300));
        assert.equal(handle.getAttribute("aria-valuenow"), "60");
      } finally { view.unmount(); }
    });
  });
}
