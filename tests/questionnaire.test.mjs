// Contrato de Questionnaire: de a una pregunta, validación de obligatorias
// en texto, omitir, foco en la pregunta nueva y FormData con todas las
// respuestas al enviar. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount } from "./helpers/react-dom-env.mjs";

const REQUIRED = "Responde esta pregunta para seguir.";

for (const version of REACT_VERSIONS) {
  describe(`Questionnaire · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/questionnaire.jsx"]); });

    function survey(props = {}) {
      const h = lib.createElement;
      const items = [{ name: "uso", required: true }, { name: "temas", multiple: true }, { name: "nota" }];
      return h(lib.Questionnaire, { items, ...props },
        h(lib.QuestionnaireProgress),
        h(lib.QuestionnaireItem, { name: "uso" },
          h(lib.QuestionnaireTitle, null, "¿Para qué lo usas?"),
          h(lib.QuestionnaireDescription, null, "Elige una."),
          h(lib.QuestionnaireChoices, null,
            h(lib.QuestionnaireChoice, { value: "trabajo" }, "Trabajo"),
            h(lib.QuestionnaireChoice, { value: "estudio" }, "Estudio")),
          h(lib.QuestionnaireInput, { "aria-label": "Otra respuesta" }),
          h(lib.QuestionnaireError)),
        h(lib.QuestionnaireItem, { name: "temas" },
          h(lib.QuestionnaireTitle, null, "¿Qué temas te interesan?"),
          h(lib.QuestionnaireChoices, null,
            h(lib.QuestionnaireChoice, { value: "diseño" }, "Diseño"),
            h(lib.QuestionnaireChoice, { value: "datos" }, "Datos"))),
        h(lib.QuestionnaireItem, { name: "nota", required: true },
          h(lib.QuestionnaireTitle, null, "¿Lo recomendarías?"),
          h(lib.QuestionnaireChoices, null,
            h(lib.QuestionnaireChoice, { value: "sí" }, "Sí"),
            h(lib.QuestionnaireChoice, { value: "no" }, "No")),
          h(lib.QuestionnaireError)),
        h(lib.QuestionnaireActions, null,
          h(lib.QuestionnairePrevious),
          h(lib.QuestionnaireSkip),
          h(lib.QuestionnaireNext),
          h(lib.QuestionnaireSubmit)));
    }

    function parts(view) {
      const [uso, temas, nota] = view.container.querySelectorAll("fieldset.agcs-questionnaire__item");
      const buttons = view.container.querySelector(".agcs-questionnaire__actions").querySelectorAll("button");
      const [previous, skip, next, submit] = buttons;
      return { uso, temas, nota, previous, skip, next, submit };
    }

    function type(view, input, text) {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      view.act(() => {
        setter.call(input, text);
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
      });
    }

    it("muestra una pregunta, valida la obligatoria y avanza con el foco", () => {
      const view = mount(lib, survey());
      try {
        const { uso, temas, nota, previous, skip, next, submit } = parts(view);
        assert.deepEqual([uso.hidden, temas.hidden, nota.hidden], [false, true, true]);
        assert.equal(uso.querySelector("legend").textContent, "¿Para qué lo usas?");
        assert.equal(view.$(".agcs-questionnaire__count").textContent, "Pregunta 1 de 3");
        assert.equal(view.$('[role="progressbar"]').getAttribute("aria-valuenow"), "1");
        assert.equal(previous.disabled, true);
        assert.equal(previous.getAttribute("aria-label"), "Pregunta anterior");
        assert.deepEqual([skip.hidden, next.hidden, submit.hidden], [true, false, true]);
        assert.equal(uso.querySelector('input[value="trabajo"]').type, "radio");
        assert.equal(temas.querySelector('input[value="datos"]').type, "checkbox");
        assert.ok(uso.getAttribute("aria-describedby").includes(uso.querySelector(".agcs-questionnaire__description").id));

        view.act(() => next.click());
        assert.equal(uso.hidden, false);
        const error = uso.querySelector(".agcs-questionnaire__error");
        assert.equal(error.textContent, REQUIRED);
        assert.ok(uso.getAttribute("aria-describedby").includes(error.id));
        assert.equal(uso.getAttribute("aria-invalid"), "true");

        const other = uso.querySelector(".agcs-questionnaire__input");
        type(view, other, "Hobby");
        assert.equal(error.textContent, "");
        assert.equal(other.getAttribute("name"), "uso");
        const work = uso.querySelector('input[value="trabajo"]');
        view.act(() => work.click());
        assert.equal(work.checked, true);
        assert.equal(work.closest("label").dataset.checked, "true");
        assert.equal(other.value, "");
        assert.equal(other.hasAttribute("name"), false);

        view.act(() => next.click());
        assert.deepEqual([uso.hidden, temas.hidden], [true, false]);
        assert.equal(document.activeElement, temas);
        assert.equal(view.$(".agcs-questionnaire__count").textContent, "Pregunta 2 de 3");
        assert.equal(previous.disabled, false);
        assert.equal(skip.hidden, false);
      } finally { view.unmount(); }
    });

    it("Enter antes de la última avanza; omitir borra; enviar exige las obligatorias", () => {
      const submitted = [];
      const view = mount(lib, survey({
        defaultIndex: 1,
        onSubmit: (event) => {
          event.preventDefault();
          submitted.push([...new window.FormData(event.currentTarget).entries()]);
        },
      }));
      try {
        const { uso, temas, nota, previous, skip, next, submit } = parts(view);
        const form = view.$("form.agcs-questionnaire");
        assert.equal(form.noValidate, true);
        view.act(() => temas.querySelector('input[value="datos"]').click());
        view.act(() => form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })));
        assert.deepEqual(submitted, []);
        assert.equal(nota.hidden, false);
        assert.deepEqual([skip.hidden, next.hidden, submit.hidden], [true, true, false]);

        view.act(() => previous.click());
        assert.equal(temas.hidden, false);
        view.act(() => temas.querySelector('input[value="diseño"]').click());
        assert.equal(temas.querySelectorAll("input:checked").length, 2);
        view.act(() => skip.click());
        assert.equal(temas.querySelectorAll("input:checked").length, 0);
        assert.equal(nota.hidden, false);

        // Enviar con obligatorias vacías lleva a la primera que falta («uso», por items).
        view.act(() => submit.click());
        assert.deepEqual(submitted, []);
        assert.equal(uso.hidden, false);
        assert.equal(document.activeElement, uso);
        assert.equal(uso.querySelector(".agcs-questionnaire__error").textContent, REQUIRED);
        view.act(() => uso.querySelector('input[value="estudio"]').click());
        view.act(() => next.click());
        view.act(() => next.click());

        // «nota» es obligatoria por su propio QuestionnaireItem.
        view.act(() => submit.click());
        assert.deepEqual(submitted, []);
        assert.equal(nota.hidden, false);
        assert.equal(nota.querySelector(".agcs-questionnaire__error").textContent, REQUIRED);
        view.act(() => nota.querySelector('input[value="sí"]').click());
        view.act(() => submit.click());
        assert.deepEqual(submitted, [[["uso", "estudio"], ["nota", "sí"]]]);
      } finally { view.unmount(); }
    });

    it("con index controlado solo avisa el cambio", () => {
      const changes = [];
      const view = mount(lib, survey({ index: 1, onIndexChange: (index) => changes.push(index) }));
      try {
        const { temas, next } = parts(view);
        view.act(() => next.click());
        assert.deepEqual(changes, [2]);
        assert.equal(temas.hidden, false);
      } finally { view.unmount(); }
    });
  });
}
