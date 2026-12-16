// Contrato de CodeBlock: líneas, diff en <ins>/<del>/<mark>, numeración y
// el botón «Copiar». React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const clipboard = { calls: [], fail: false };
Object.defineProperty(globalThis.navigator, "clipboard", {
  configurable: true,
  value: {
    async writeText(text) {
      if (clipboard.fail) throw new Error("denegado");
      clipboard.calls.push(text);
    },
  },
});


for (const version of REACT_VERSIONS) {
  describe(`CodeBlock · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/code-block.jsx"]); });

    // act asíncrono compilado para navegador abre MessageChannel en Node;
    // se cierran sus puertos al terminar para no dejar vivo el runner.
    async function settle(action) {
      const NativeChannel = globalThis.MessageChannel;
      const channels = [];
      globalThis.MessageChannel = class extends NativeChannel {
        constructor() { super(); channels.push(this); }
      };
      try { await lib.act(async () => { action(); await Promise.resolve(); }); }
      finally {
        globalThis.MessageChannel = NativeChannel;
        for (const channel of channels) { channel.port1.close(); channel.port2.close(); }
      }
    }

    it("un texto se parte en una línea por renglón y el pre recibe el foco", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.CodeBlock, { size: "sm" },
        h(lib.CodeBlockHeader, null, h(lib.CodeBlockTitle, null, "app.js")),
        h(lib.CodeBlockContent, { lineNumbers: true, startLine: 10 }, "const a = 1;\nconst b = 2;\n")));
      try {
        assert.equal(view.$(".agcs-code-block").dataset.size, "sm");
        assert.equal(view.$(".agcs-code-block").dataset.variant, "default");
        const pre = view.$("pre.agcs-code-block__content");
        assert.equal(pre.tabIndex, 0);
        assert.equal(pre.dataset.lineNumbers, "true");
        assert.equal(pre.hasAttribute("data-wrap"), false);
        assert.equal(pre.style.counterReset, "agcs-line 9");
        const lines = [...pre.querySelectorAll("code > .agcs-code-block__line")];
        assert.deepEqual(lines.map((line) => line.textContent), ["const a = 1;", "const b = 2;"]);
        assert.equal(view.$(".agcs-code-block__title").textContent, "app.js");
      } finally { view.unmount(); }
    });

    it("el diff usa ins, del y mark con el signo oculto al lector", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.CodeBlock, { variant: "destructive" },
        h(lib.CodeBlockContent, { wrap: true },
          h(lib.CodeBlockLine, { variant: "removed" }, "return 1;"),
          h(lib.CodeBlockLine, { variant: "added" }, "return 2;"),
          h(lib.CodeBlockLine, { variant: "highlighted" }, "throw error;"))));
      try {
        assert.equal(view.$(".agcs-code-block").dataset.variant, "destructive");
        assert.equal(view.$("pre").dataset.wrap, "true");
        const [removed, added, marked] = view.container.querySelectorAll(".agcs-code-block__line");
        assert.equal(removed.tagName, "DEL");
        assert.equal(added.tagName, "INS");
        assert.equal(marked.tagName, "MARK");
        assert.equal(removed.querySelector(".agcs-code-block__sign").textContent, "−");
        assert.equal(added.querySelector(".agcs-code-block__sign").getAttribute("aria-hidden"), "true");
        assert.equal(marked.querySelector(".agcs-code-block__sign"), null);
      } finally { view.unmount(); }
    });

    it("«Copiar» escribe el valor y avisa «Copiado»; si falla lo dice", async () => {
      const h = lib.createElement;
      clipboard.calls = [];
      clipboard.fail = false;
      const view = mount(lib, h(lib.CodeBlock, null,
        h(lib.CodeBlockHeader, null, h(lib.CodeBlockActions, null, h(lib.CodeBlockCopyButton, { value: "npm test" })))));
      try {
        const button = view.$("button.agcs-code-block__copy");
        assert.equal(button.type, "button");
        assert.ok(button.classList.contains("agcs-button"));
        assert.equal(button.textContent, "Copiar");
        assert.equal(button.querySelector("[aria-live]").getAttribute("aria-live"), "polite");
        await settle(() => button.click());
        assert.deepEqual(clipboard.calls, ["npm test"]);
        assert.equal(button.textContent, "Copiado");
        assert.equal(button.dataset.state, "copied");
        clipboard.fail = true;
        await settle(() => button.click());
        assert.equal(button.textContent, "No se pudo copiar");
        assert.equal(button.dataset.state, "failed");
      } finally { view.unmount(); clipboard.fail = false; }
    });
  });
}
