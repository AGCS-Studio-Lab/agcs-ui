// Contrato de DateField: el mismo DOM y comportamiento con React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, loadWith, mount, keyDown, pointerDown } from "./helpers/react-dom-env.mjs";

const TODAY = new Date(2026, 11, 9);

function type(view, value) {
  const input = view.$(".agcs-date__input");
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
  view.act(() => input.dispatchEvent(new window.Event("input", { bubbles: true })));
}
const click = (view, target) => view.act(() => target.click());
const day = (view, label) => view.$(`.agcs-date__day[aria-label="${label}"]`);

for (const version of REACT_VERSIONS) {
  describe(`DateField · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version); });
    const render = (props = {}) => mount(lib, lib.createElement(lib.DateField, { "aria-label": "Plazo", today: TODAY, ...props }));

    it("muestra el valor como dd/mm/aaaa y emite aaaa-mm-dd al escribir", () => {
      const changes = [];
      const view = render({ defaultValue: "2026-12-18", onChange: (value) => changes.push(value) });
      try {
        const input = view.$(".agcs-date__input");
        assert.equal(input.value, "18/12/2026");
        type(view, "0101");
        assert.equal(input.value, "01/01");
        type(view, "01012027");
        assert.equal(input.value, "01/01/2027");
        assert.deepEqual(changes, ["", "2027-01-01"]);
        type(view, "31022027");
        assert.equal(changes.at(-1), "");
        assert.equal(input.validationMessage, "Escribe la fecha como dd/mm/aaaa.");
      } finally { view.unmount(); }
    });

    it("abre en el mes elegido, en español y desde el lunes; hoy con aria-current", () => {
      const view = render({ defaultValue: "2026-12-18" });
      try {
        click(view, view.$(".agcs-date__toggle"));
        assert.equal(view.$('[role="dialog"]').hidden, false);
        assert.equal(view.$(".agcs-date__title").textContent, "diciembre 2026");
        assert.deepEqual([...view.container.querySelectorAll(".agcs-date__weekday")].map((n) => n.textContent),
          ["lu", "ma", "mi", "ju", "vi", "sá", "do"]);
        // Diciembre de 2026 empieza en martes: la vista arranca el lunes 30 de noviembre.
        assert.equal(view.$(".agcs-date__day").getAttribute("aria-label"), "lunes 30 de noviembre de 2026");
        assert.equal(day(view, "viernes 18 de diciembre de 2026").getAttribute("aria-pressed"), "true");
        assert.equal(day(view, "miércoles 9 de diciembre de 2026").getAttribute("aria-current"), "date");
        assert.equal(document.activeElement, day(view, "viernes 18 de diciembre de 2026"));
      } finally { view.unmount(); }
    });

    it("elegir un día cierra, devuelve el foco al campo y emite la fecha", () => {
      const changes = [];
      const view = render({ onChange: (value) => changes.push(value) });
      try {
        click(view, view.$(".agcs-date__toggle"));
        click(view, day(view, "martes 22 de diciembre de 2026"));
        assert.deepEqual(changes, ["2026-12-22"]);
        assert.equal(view.$(".agcs-date__input").value, "22/12/2026");
        assert.equal(view.$('[role="dialog"]').hidden, true);
        assert.equal(document.activeElement, view.$(".agcs-date__input"));
      } finally { view.unmount(); }
    });

    it("las flechas cambian de mes; el título abre los meses y ahí las flechas cambian de año", () => {
      const view = render({ defaultValue: "2026-12-18" });
      try {
        click(view, view.$(".agcs-date__toggle"));
        click(view, view.$('[aria-label="Mes siguiente"]'));
        assert.equal(view.$(".agcs-date__title").textContent, "enero 2027");
        click(view, view.$('[aria-label="Mes anterior"]'));
        click(view, view.$('[aria-label="Mes anterior"]'));
        assert.equal(view.$(".agcs-date__title").textContent, "noviembre 2026");
        click(view, view.$(".agcs-date__title"));
        assert.equal(view.$(".agcs-date__title").getAttribute("aria-expanded"), "true");
        assert.equal(view.$(".agcs-date__title").textContent, "2026");
        assert.equal(view.container.querySelectorAll(".agcs-date__month").length, 12);
        click(view, view.$('[aria-label="Año siguiente"]'));
        assert.equal(view.$(".agcs-date__title").textContent, "2027");
        click(view, view.$('[aria-label="marzo de 2027"]'));
        assert.equal(view.$(".agcs-date__title").textContent, "marzo 2027");
        assert.equal(view.$(".agcs-date__title").getAttribute("aria-expanded"), "false");
      } finally { view.unmount(); }
    });

    it("«Hoy» elige la fecha de hoy y «Borrar» vacía el campo", () => {
      const changes = [];
      const view = render({ defaultValue: "2026-12-18", onChange: (value) => changes.push(value) });
      try {
        const action = (label) => [...view.container.querySelectorAll(".agcs-date__action")].find((b) => b.textContent === label);
        click(view, view.$(".agcs-date__toggle"));
        click(view, action("Hoy"));
        assert.equal(view.$(".agcs-date__input").value, "09/12/2026");
        click(view, view.$(".agcs-date__toggle"));
        click(view, action("Borrar"));
        assert.equal(view.$(".agcs-date__input").value, "");
        assert.deepEqual(changes, ["2026-12-09", ""]);
      } finally { view.unmount(); }
    });

    it("teclado: flechas mueven el día, Re Pág cambia de mes, Enter elige y Escape cierra", () => {
      const changes = [];
      const view = render({ defaultValue: "2026-12-18", onChange: (value) => changes.push(value) });
      try {
        click(view, view.$(".agcs-date__toggle"));
        view.act(() => keyDown(document.activeElement, "ArrowRight"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "sábado 19 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "ArrowDown"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "sábado 26 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "ArrowDown"));
        assert.equal(view.$(".agcs-date__title").textContent, "enero 2027");
        assert.equal(document.activeElement.getAttribute("aria-label"), "sábado 2 de enero de 2027");
        view.act(() => keyDown(document.activeElement, "PageUp"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "miércoles 2 de diciembre de 2026");
        click(view, document.activeElement);
        assert.deepEqual(changes, ["2026-12-02"]);
        click(view, view.$(".agcs-date__toggle"));
        view.act(() => keyDown(document.activeElement, "Escape"));
        assert.equal(view.$('[role="dialog"]').hidden, true);
        assert.equal(document.activeElement, view.$(".agcs-date__input"));
      } finally { view.unmount(); }
    });

    it("min y max deshabilitan los días de fuera y avisan al escribir", () => {
      const view = render({ min: "2026-12-05", max: "2026-12-20" });
      try {
        click(view, view.$(".agcs-date__toggle"));
        assert.equal(day(view, "viernes 4 de diciembre de 2026").disabled, true);
        assert.equal(day(view, "lunes 21 de diciembre de 2026").disabled, true);
        assert.equal(day(view, "sábado 5 de diciembre de 2026").disabled, false);
        view.act(() => pointerDown(view.outside));
        type(view, "01122026");
        assert.equal(view.$(".agcs-date__input").validationMessage, "La fecha debe ser desde el 05/12/2026.");
      } finally { view.unmount(); }
    });

    it("cierra con un clic fuera; deshabilitado no abre; con name envía aaaa-mm-dd", () => {
      const view = render({ name: "plazo", defaultValue: "2026-12-18" });
      try {
        assert.equal(view.$('input[type="hidden"]').value, "2026-12-18");
        click(view, view.$(".agcs-date__toggle"));
        view.act(() => pointerDown(view.outside));
        assert.equal(view.$('[role="dialog"]').hidden, true);
      } finally { view.unmount(); }
      const locked = render({ disabled: true });
      try {
        assert.equal(locked.$(".agcs-date__toggle").disabled, true);
        assert.equal(locked.$(".agcs-date__input").disabled, true);
      } finally { locked.unmount(); }
    });

    it("controlado: muestra un valor que llega de fuera", () => {
      let set;
      function Host() {
        const [value, setValue] = lib.useState("2026-12-18");
        set = setValue;
        return lib.createElement(lib.DateField, { value, onChange: setValue, today: TODAY, "aria-label": "Plazo" });
      }
      const view = mount(lib, lib.createElement(Host));
      try {
        assert.equal(view.$(".agcs-date__input").value, "18/12/2026");
        view.act(() => set("2027-03-01"));
        assert.equal(view.$(".agcs-date__input").value, "01/03/2027");
        view.act(() => set(""));
        assert.equal(view.$(".agcs-date__input").value, "");
      } finally { view.unmount(); }
    });

    it("controlado: si el padre rechaza la fecha elegida o escrita, el campo vuelve a su valor", () => {
      const seen = [];
      function Host() {
        const [value] = lib.useState("2026-12-18");
        return lib.createElement(lib.DateField, { value, onChange: (next) => seen.push(next), today: TODAY, "aria-label": "Plazo" });
      }
      const view = mount(lib, lib.createElement(Host));
      try {
        click(view, view.$(".agcs-date__toggle"));
        click(view, day(view, "martes 22 de diciembre de 2026"));
        assert.deepEqual(seen, ["2026-12-22"]);
        assert.equal(view.$(".agcs-date__input").value, "18/12/2026");
        type(view, "0101");
        assert.equal(view.$(".agcs-date__input").value, "01/01");
        type(view, "01012027");
        assert.equal(view.$(".agcs-date__input").value, "18/12/2026");
        click(view, view.$(".agcs-date__toggle"));
        click(view, day(view, "martes 22 de diciembre de 2026"));
        assert.equal(seen.at(-1), "2026-12-22");
      } finally { view.unmount(); }
    });

    it("con min y max abre en un día elegible y no lleva el foco fuera del rango", () => {
      const view = render({ min: "2027-02-10", max: "2027-02-20" });
      try {
        click(view, view.$(".agcs-date__toggle"));
        assert.equal(view.$(".agcs-date__title").textContent, "febrero 2027");
        assert.equal(document.activeElement.getAttribute("aria-label"), "miércoles 10 de febrero de 2027");
        view.act(() => keyDown(document.activeElement, "ArrowLeft"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "miércoles 10 de febrero de 2027");
        view.act(() => keyDown(document.activeElement, "PageDown"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "sábado 20 de febrero de 2027");
      } finally { view.unmount(); }
      // Un valor fuera de rango abre en el mes elegible; la parada de tabulación es un día habilitado.
      const outside = render({ defaultValue: "2026-12-18", min: "2026-12-20" });
      try {
        click(outside, outside.$(".agcs-date__toggle"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "domingo 20 de diciembre de 2026");
        click(outside, outside.$('[aria-label="Mes anterior"]'));
        assert.equal(outside.container.querySelector('.agcs-date__day[tabindex="0"]'), null);
        click(outside, outside.$('[aria-label="Mes siguiente"]'));
        const stop = outside.container.querySelector('.agcs-date__day[tabindex="0"]');
        assert.equal(stop.disabled, false);
      } finally { outside.unmount(); }
    });

    it("en la capa superior limita su alto al espacio disponible", () => {
      const proto = window.HTMLElement.prototype;
      proto.showPopover = function () {};
      proto.hidePopover = function () {};
      const view = render();
      const field = view.$(".agcs-date__field");
      let top = 300;
      field.getBoundingClientRect = () => ({ top, bottom: top + 44, left: 20, right: 360, width: 340 });
      const panel = view.$('[role="dialog"]');
      // Alto natural 460: 458 de contenido y 2 de borde, aunque el límite lo recorte.
      Object.defineProperty(panel, "scrollHeight", { configurable: true, value: 458 });
      Object.defineProperty(panel, "offsetHeight", { configurable: true, value: 290 });
      Object.defineProperty(panel, "clientHeight", { configurable: true, value: 288 });
      Object.defineProperty(panel, "offsetWidth", { configurable: true, value: 340 });
      const height = window.innerHeight;
      try {
        window.innerHeight = 600;
        click(view, view.$(".agcs-date__toggle"));
        // 256 px abajo y 292 px arriba: se abre hacia arriba y se desplaza por dentro.
        assert.equal(panel.style.bottom, "304px");
        assert.equal(panel.style.maxHeight, "292px");
        const styles = new window.MutationObserver(() => {});
        styles.observe(panel, { attributes: true, attributeFilter: ["style"], attributeOldValue: true });
        top = 20; view.act(() => window.dispatchEvent(new window.Event("resize")));
        assert.equal(panel.style.top, "68px");
        assert.equal(panel.style.maxHeight, "528px");
        // Al medir no se quita el límite de alto, que reiniciaría el desplazamiento interno.
        assert.ok(styles.takeRecords().every((record) => record.oldValue.includes("max-height")));
        // Desplazarse dentro del panel no lo recoloca.
        top = 200; view.act(() => view.$(".agcs-date__grid").dispatchEvent(new window.Event("scroll")));
        assert.equal(panel.style.top, "68px");
        top = 200; view.act(() => window.dispatchEvent(new window.Event("scroll")));
        assert.equal(panel.style.top, "248px");
        styles.disconnect();
      } finally { view.unmount(); window.innerHeight = height; delete proto.showPopover; delete proto.hidePopover; }
    });

    it("Escape se consume antes que un diálogo que escucha en captura", () => {
      let dialogEscapes = 0;
      const dialog = (event) => { if (event.key === "Escape") dialogEscapes++; };
      document.addEventListener("keydown", dialog, true);
      const view = render({ defaultValue: "2026-12-18" });
      try {
        click(view, view.$(".agcs-date__toggle"));
        click(view, view.$(".agcs-date__title"));
        view.act(() => keyDown(document.activeElement, "Escape"));
        assert.equal(view.$('[role="dialog"]').hidden, false);
        assert.equal(view.$(".agcs-date__title").textContent, "diciembre 2026");
        view.act(() => keyDown(document.activeElement, "Escape"));
        assert.equal(view.$('[role="dialog"]').hidden, true);
        assert.equal(document.activeElement, view.$(".agcs-date__input"));
        assert.equal(dialogEscapes, 0);
        view.act(() => keyDown(view.$(".agcs-date__input"), "Escape"));
        assert.equal(dialogEscapes, 1);
      } finally { view.unmount(); document.removeEventListener("keydown", dialog, true); }
    });
  });
}
