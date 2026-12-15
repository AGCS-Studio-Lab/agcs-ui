// Contrato de Input, Textarea, Label, Field e InputGroup con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const MODULES = ["ui/input.jsx", "ui/textarea.jsx", "ui/label.jsx", "ui/field.jsx", "ui/input-group.jsx"];

for (const version of REACT_VERSIONS) {
  describe(`Campos · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, MODULES); });

    it("Input y Textarea llevan su clase, el ref y los atributos", () => {
      const h = lib.createElement;
      let input = null;
      const view = mount(lib, h("div", null,
        h(lib.Input, { id: "nombre", placeholder: "Nombre", "aria-invalid": "true", ref: (el) => { input = el; } }),
        h(lib.Textarea, { id: "nota", rows: 4, className: "app" })));
      try {
        const field = view.$("input");
        assert.equal(input, field);
        assert.equal(field.className, "agcs-input");
        assert.equal(field.type, "text");
        assert.equal(field.getAttribute("aria-invalid"), "true");
        assert.equal(view.$("textarea").className, "agcs-textarea app");
      } finally { view.unmount(); }
    });

    it("Label con required suma un asterisco oculto al lector", () => {
      const h = lib.createElement;
      const view = mount(lib, h("div", null,
        h(lib.Label, { htmlFor: "a", required: true }, "Área"),
        h(lib.Label, { htmlFor: "b" }, "Nota")));
      try {
        const [required, plain] = view.container.querySelectorAll("label");
        assert.equal(required.className, "agcs-form-label");
        assert.equal(required.getAttribute("for"), "a");
        assert.equal(required.hasAttribute("required"), false);
        const star = required.querySelector(".agcs-form-label__required");
        assert.equal(star.textContent, "*");
        assert.equal(star.getAttribute("aria-hidden"), "true");
        assert.equal(plain.querySelector(".agcs-form-label__required"), null);
      } finally { view.unmount(); }
    });

    it("Field arma etiqueta, descripción y error; sin error no dibuja nada", () => {
      const h = lib.createElement;
      const view = mount(lib, h(lib.FieldSet, null,
        h(lib.FieldLegend, { variant: "label" }, "Contacto"),
        h(lib.FieldGroup, null,
          h(lib.Field, { "data-invalid": true },
            h(lib.FieldLabel, { htmlFor: "correo" }, "Correo"),
            h(lib.Input, { id: "correo", "aria-invalid": "true" }),
            h(lib.FieldDescription, null, "Te escribimos solo para el resumen."),
            h(lib.FieldError, { errors: [{ message: "Falta la arroba." }, { message: "Falta la arroba." }] })),
          h(lib.Field, { orientation: "horizontal" },
            h(lib.FieldContent, null, h(lib.FieldTitle, null, "Resumen semanal")),
            h(lib.FieldError, null)),
          h(lib.FieldSeparator, null, "o"))));
      try {
        assert.ok(view.$("fieldset.agcs-fieldset"));
        assert.equal(view.$("legend").getAttribute("data-variant"), "label");
        const [vertical, horizontal] = view.container.querySelectorAll(".agcs-field");
        assert.equal(vertical.getAttribute("role"), "group");
        assert.equal(vertical.getAttribute("data-orientation"), "vertical");
        assert.equal(horizontal.getAttribute("data-orientation"), "horizontal");
        assert.ok(vertical.querySelector("label.agcs-form-label.agcs-field__label"));
        const errors = view.container.querySelectorAll(".agcs-field__error");
        assert.equal(errors.length, 1, "el FieldError vacío no se dibuja");
        assert.equal(errors[0].getAttribute("role"), "alert");
        assert.equal(errors[0].textContent, "Falta la arroba.");
        assert.equal(view.$(".agcs-field-separator__text").textContent, "o");
      } finally { view.unmount(); }
    });

    it("FieldError con varios mensajes los lista", () => {
      const view = mount(lib, lib.createElement(lib.FieldError, { errors: [{ message: "Uno" }, undefined, { message: "Dos" }] }));
      try {
        assert.deepEqual([...view.container.querySelectorAll("li")].map((li) => li.textContent), ["Uno", "Dos"]);
      } finally { view.unmount(); }
    });

    it("InputGroup: agregados a cada lado, clic en el agregado enfoca el campo, botón ghost", () => {
      const h = lib.createElement;
      const calls = [];
      const view = mount(lib, h(lib.InputGroup, null,
        h(lib.InputGroupInput, { "aria-label": "Buscar", placeholder: "Buscar" }),
        h(lib.InputGroupAddon, null, h(lib.InputGroupText, null, "https://")),
        h(lib.InputGroupAddon, { align: "inline-end" },
          h(lib.InputGroupButton, { size: "icon", "aria-label": "Limpiar", onClick: () => calls.push(1) }, "×"))));
      try {
        const group = view.$(".agcs-input-group");
        assert.equal(group.getAttribute("role"), "group");
        const [start, end] = group.querySelectorAll(".agcs-input-group__addon");
        assert.equal(start.getAttribute("data-align"), "inline-start");
        assert.equal(end.getAttribute("data-align"), "inline-end");
        const input = view.$(".agcs-input-group__input");
        view.act(() => view.$(".agcs-input-group__text").click());
        assert.equal(document.activeElement, input);
        input.blur();
        const button = view.$("button");
        assert.equal(button.className, "agcs-button agcs-button--ghost agcs-button--icon agcs-input-group__button");
        view.act(() => button.click());
        assert.deepEqual(calls, [1]);
        assert.notEqual(document.activeElement, input, "el clic en un botón no mueve el foco al campo");
      } finally { view.unmount(); }
    });
  });
}
