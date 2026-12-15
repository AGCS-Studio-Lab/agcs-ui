// Contrato de MessageScroller: abre al final, sigue lo que llega solo si la
// persona está abajo, el botón «Ir al final» aparece cuando subió y los
// saltos por id. jsdom no tiene layout: el alto del viewport se simula.
// React 18 y 19.
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

// Geometría falsa solo para el viewport: 100 px visibles de `scrollHeight`.
const geo = { scrollHeight: 300, clientHeight: 100 };
const tops = new WeakMap();
const NAMES = ["scrollHeight", "clientHeight", "scrollTop"];
const originals = Object.fromEntries(NAMES.map((name) => [name, Object.getOwnPropertyDescriptor(window.Element.prototype, name)]));
const isViewport = (el) => el.classList?.contains("agcs-message-scroller__viewport");
for (const name of NAMES) {
  Object.defineProperty(window.HTMLElement.prototype, name, {
    configurable: true,
    get() {
      if (!isViewport(this)) return originals[name].get.call(this);
      return name === "scrollTop" ? (tops.get(this) ?? 0) : geo[name];
    },
    set(value) {
      if (name !== "scrollTop") return;
      if (!isViewport(this)) { originals.scrollTop.set.call(this, value); return; }
      tops.set(this, Math.max(0, Math.min(value, geo.scrollHeight - geo.clientHeight)));
    },
  });
}
after(() => { for (const name of NAMES) delete window.HTMLElement.prototype[name]; });

for (const version of REACT_VERSIONS) {
  describe(`MessageScroller · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/message-scroller.jsx"]); });

    // Agrega dentro de un act asíncrono para que el MutationObserver corra
    // ahí. act compilado para navegador abre MessageChannel en Node: se
    // cierran sus puertos para no dejar vivo el runner.
    async function settle(action) {
      const NativeChannel = globalThis.MessageChannel;
      const channels = [];
      globalThis.MessageChannel = class extends NativeChannel {
        constructor() { super(); channels.push(this); }
      };
      try { await lib.act(async () => { action(); await tick(); }); }
      finally {
        globalThis.MessageChannel = NativeChannel;
        for (const channel of channels) { channel.port1.close(); channel.port2.close(); }
      }
    }

    /** Una conversación con mensajes que se pueden agregar desde la prueba. */
    function chat(props = {}) {
      const h = lib.createElement;
      const handle = {};
      function Probe() {
        Object.assign(handle, lib.useMessageScroller(), { scrollable: lib.useMessageScrollerScrollable() });
        return null;
      }
      function Chat() {
        const [messages, setMessages] = lib.useState(["m1", "m2"]);
        handle.add = (id) => setMessages((list) => [...list, id]);
        return h(lib.MessageScrollerProvider, props,
          h(Probe),
          h(lib.MessageScroller, { className: "app" },
            h(lib.MessageScrollerViewport, null,
              h(lib.MessageScrollerContent, null,
                messages.map((id, index) => h(lib.MessageScrollerItem, { key: id, messageId: id, scrollAnchor: index === 0 }, id)))),
            h(lib.MessageScrollerButton),
            h(lib.MessageScrollerButton, { direction: "start" })));
      }
      return { view: mount(lib, h(Chat)), handle };
    }

    it("abre al final con viewport enfocable y log anunciado", () => {
      geo.scrollHeight = 300;
      const { view, handle } = chat();
      try {
        const viewport = view.$(".agcs-message-scroller__viewport");
        assert.equal(viewport.getAttribute("role"), "region");
        assert.equal(viewport.getAttribute("aria-label"), "Mensajes");
        assert.equal(viewport.tabIndex, 0);
        const log = view.$(".agcs-message-scroller__content");
        assert.equal(log.getAttribute("role"), "log");
        assert.equal(log.getAttribute("aria-live"), "polite");
        assert.equal(viewport.scrollTop, 200);
        const frame = view.$(".agcs-message-scroller.app");
        assert.equal(frame.dataset.atEnd, "true");
        assert.equal(frame.hasAttribute("data-at-start"), false);
        assert.deepEqual(handle.scrollable, { start: true, end: false });
        const [toEnd, toStart] = view.container.querySelectorAll(".agcs-message-scroller__button");
        assert.equal(toEnd.hidden, true);
        assert.equal(toStart.hidden, false);
        assert.equal(toStart.getAttribute("aria-label"), "Ir al inicio");
        const first = view.$('[data-message-id="m1"]');
        assert.equal(first.dataset.scrollAnchor, "true");
        assert.equal(view.$('[data-message-id="m2"]').hasAttribute("data-scroll-anchor"), false);
      } finally { view.unmount(); }
    });

    it("sigue lo nuevo estando abajo; si la persona subió, no la mueve y ofrece «Ir al final»", async () => {
      geo.scrollHeight = 300;
      const { view, handle } = chat();
      try {
        const viewport = view.$(".agcs-message-scroller__viewport");
        const toEnd = view.$('.agcs-message-scroller__button[data-direction="end"]');
        geo.scrollHeight = 400;
        await settle(() => handle.add("m3"));
        assert.equal(viewport.scrollTop, 300);

        view.act(() => {
          viewport.scrollTop = 50;
          viewport.dispatchEvent(new window.Event("scroll"));
        });
        assert.equal(toEnd.hidden, false);
        assert.equal(toEnd.getAttribute("aria-label"), "Ir al final");
        assert.equal(toEnd.dataset.tip, "Ir al final");
        assert.equal(view.$(".agcs-message-scroller").hasAttribute("data-at-end"), false);
        geo.scrollHeight = 500;
        await settle(() => handle.add("m4"));
        assert.equal(viewport.scrollTop, 50);

        view.act(() => toEnd.click());
        assert.equal(viewport.scrollTop, 400);
        assert.equal(toEnd.hidden, true);
        geo.scrollHeight = 600;
        await settle(() => handle.add("m5"));
        assert.equal(viewport.scrollTop, 500);
      } finally { view.unmount(); }
    });

    it("autoScroll={false} no sigue lo nuevo; scrollToMessage salta al mensaje", async () => {
      geo.scrollHeight = 300;
      const { view, handle } = chat({ autoScroll: false });
      try {
        const viewport = view.$(".agcs-message-scroller__viewport");
        assert.equal(viewport.scrollTop, 200);
        geo.scrollHeight = 400;
        await settle(() => handle.add("m3"));
        assert.equal(viewport.scrollTop, 200);

        const target = view.$('[data-message-id="m2"]');
        viewport.getBoundingClientRect = () => ({ top: 10 });
        target.getBoundingClientRect = () => ({ top: 60 });
        view.act(() => handle.scrollToMessage("m2"));
        assert.equal(viewport.scrollTop, 250);
        view.act(() => handle.scrollToStart());
        assert.equal(viewport.scrollTop, 0);
        assert.deepEqual(handle.scrollable, { start: false, end: true });
      } finally { view.unmount(); }
    });

    it("defaultScrollPosition=start abre arriba", () => {
      geo.scrollHeight = 300;
      const { view } = chat({ defaultScrollPosition: "start" });
      try {
        assert.equal(view.$(".agcs-message-scroller__viewport").scrollTop, 0);
        assert.equal(view.$('.agcs-message-scroller__button[data-direction="end"]').hidden, false);
      } finally { view.unmount(); }
    });
  });
}
