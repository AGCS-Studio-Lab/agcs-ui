// Contrato de Command: combobox con su listbox, el filtro ignora mayúsculas y
// tildes, oculta grupos sin coincidencias y muestra «Sin resultados.», las
// flechas mueven la opción activa (aria-activedescendant), Enter y el clic
// eligen, la deshabilitada no. CommandDialog la abre en un Dialog nombrado.
// React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const tick = () => new Promise((resolve) => setTimeout(resolve, 20));

function type(input, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, value);
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

for (const version of REACT_VERSIONS) {
  describe(`Command · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/command.jsx"]); });

    function palette(onSelect = () => {}) {
      const h = lib.createElement;
      return [
        h(lib.CommandInput, { placeholder: "Busca un comando…" }),
        h(lib.CommandList, null,
          h(lib.CommandEmpty),
          h(lib.CommandGroup, { heading: "Sugerencias" },
            h(lib.CommandItem, { onSelect }, "Calendario"),
            h(lib.CommandItem, { onSelect, keywords: ["emoji"] }, "Buscar ícono"),
            h(lib.CommandItem, { onSelect, disabled: true }, "Calculadora")),
          h(lib.CommandSeparator),
          h(lib.CommandGroup, { heading: "Ajustes" },
            h(lib.CommandItem, { onSelect, value: "perfil" }, "Perfil", h(lib.CommandShortcut, null, "⌘P")),
            h(lib.CommandItem, { onSelect }, "Facturación"))),
      ];
    }

    function tree(onSelect) {
      return lib.createElement(lib.Command, { label: "Acciones" }, ...palette(onSelect));
    }

    const visible = (view) => [...view.container.querySelectorAll('[role="option"]')].filter((el) => !el.hidden);

    it("combobox y listbox enlazados; la primera opción queda activa", async () => {
      const view = mount(lib, tree());
      try {
        await tick();
        const input = view.$("input");
        assert.equal(input.getAttribute("role"), "combobox");
        assert.equal(input.getAttribute("aria-label"), "Busca un comando…");
        const list = view.$('[role="listbox"]');
        assert.equal(input.getAttribute("aria-controls"), list.id);
        assert.equal(list.getAttribute("aria-label"), "Acciones");
        const first = visible(view)[0];
        assert.equal(input.getAttribute("aria-activedescendant"), first.id);
        assert.equal(first.getAttribute("aria-selected"), "true");
        assert.ok(first.hasAttribute("data-highlighted"));
        const group = view.$('[role="group"]');
        assert.equal(document.getElementById(group.getAttribute("aria-labelledby")).textContent, "Sugerencias");
        assert.ok(!view.$(".agcs-command__empty"));
      } finally { view.unmount(); }
    });

    it("filtra sin mayúsculas ni tildes, por palabras clave, y oculta grupos vacíos", async () => {
      const view = mount(lib, tree());
      try {
        const input = view.$("input");
        view.act(() => type(input, "ICONO"));
        await tick();
        assert.deepEqual(visible(view).map((el) => el.textContent), ["Buscar ícono"]);
        assert.equal(input.getAttribute("aria-activedescendant"), visible(view)[0].id);
        const [sugerencias, ajustes] = view.container.querySelectorAll('[role="group"]');
        assert.equal(sugerencias.hidden, false);
        assert.equal(ajustes.hidden, true);
        assert.equal(view.$('[role="separator"]').hidden, true);
        view.act(() => type(input, "emoji"));
        await tick();
        assert.deepEqual(visible(view).map((el) => el.textContent), ["Buscar ícono"]);
        view.act(() => type(input, "zzz"));
        await tick();
        assert.equal(visible(view).length, 0);
        assert.equal(view.$(".agcs-command__empty").textContent, "Sin resultados.");
        assert.equal(input.getAttribute("aria-activedescendant"), null);
      } finally { view.unmount(); }
    });

    it("flechas, Home y End mueven la activa; Enter elige", async () => {
      const picked = [];
      const view = mount(lib, tree((value) => picked.push(value)));
      try {
        await tick();
        const input = view.$("input");
        const active = () => document.getElementById(input.getAttribute("aria-activedescendant"))?.textContent;
        view.act(() => keyDown(input, "ArrowDown"));
        assert.equal(active(), "Buscar ícono");
        view.act(() => keyDown(input, "ArrowDown"));
        assert.equal(active(), "Perfil⌘P", "salta la deshabilitada");
        view.act(() => keyDown(input, "End"));
        assert.equal(active(), "Facturación");
        view.act(() => keyDown(input, "ArrowDown"));
        assert.equal(active(), "Facturación", "sin loop se queda en la última");
        view.act(() => keyDown(input, "Home"));
        assert.equal(active(), "Calendario");
        view.act(() => keyDown(input, "ArrowUp"));
        assert.equal(active(), "Calendario");
        view.act(() => keyDown(input, "End"));
        view.act(() => keyDown(input, "ArrowUp"));
        view.act(() => keyDown(input, "Enter"));
        assert.deepEqual(picked, ["perfil"]);
      } finally { view.unmount(); }
    });

    it("el clic elige; la deshabilitada no", async () => {
      const picked = [];
      const view = mount(lib, tree((value) => picked.push(value)));
      try {
        await tick();
        const options = [...view.container.querySelectorAll('[role="option"]')];
        const disabled = options.find((el) => el.textContent === "Calculadora");
        assert.equal(disabled.getAttribute("aria-disabled"), "true");
        view.act(() => disabled.click());
        view.act(() => options[0].click());
        assert.deepEqual(picked, ["Calendario"]);
      } finally { view.unmount(); }
    });

    it("CommandDialog abre un diálogo nombrado con la paleta", async () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.CommandDialog, { defaultOpen: true }, ...palette()));
      try {
        await tick();
        const dialog = document.querySelector('[role="dialog"]');
        assert.ok(dialog.classList.contains("agcs-command-dialog"));
        assert.equal(document.getElementById(dialog.getAttribute("aria-labelledby")).textContent, "Paleta de comandos");
        assert.ok(dialog.querySelector('.agcs-command [role="combobox"]'));
        assert.ok(!dialog.querySelector(".agcs-dialog__close"));
      } finally { view.unmount(); }
    });
  });
}
