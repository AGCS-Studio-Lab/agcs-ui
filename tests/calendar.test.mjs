// Contrato de Calendar: mes fijo en español desde el lunes, elegir, rango,
// teclado y vista de meses. React 18 y 19.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { REACT_VERSIONS, keyDown, loadWith, mount } from "./helpers/react-dom-env.mjs";

const today = new Date(2026, 11, 15); // martes 15 de diciembre de 2026

for (const version of REACT_VERSIONS) {
  describe(`Calendar · ${version.name}`, () => {
    let lib;
    before(async () => { lib = await loadWith(version, ["ui/calendar.jsx"]); });

    const day = (view, label) => [...view.container.querySelectorAll(".agcs-calendar__day")]
      .find((button) => button.getAttribute("aria-label") === label);

    it("muestra el mes de hoy desde el lunes, con hoy marcado y la parada en hoy", () => {
      const view = mount(lib, lib.createElement(lib.Calendar, { today }));
      try {
        const root = view.$(".agcs-calendar");
        assert.equal(root.getAttribute("role"), "group");
        assert.equal(root.getAttribute("aria-label"), "Calendario");
        assert.equal(view.$(".agcs-calendar__title span").textContent, "diciembre 2026");
        assert.deepEqual([...view.container.querySelectorAll(".agcs-calendar__weekday")].map((el) => el.textContent),
          ["lu", "ma", "mi", "ju", "vi", "sá", "do"]);
        const days = view.container.querySelectorAll(".agcs-calendar__day");
        assert.equal(days.length, 42);
        assert.equal(days[0].getAttribute("aria-label"), "lunes 30 de noviembre de 2026");
        const hoy = day(view, "martes 15 de diciembre de 2026");
        assert.equal(hoy.dataset.today, "true");
        assert.equal(hoy.getAttribute("aria-current"), "date");
        assert.equal(hoy.tabIndex, 0);
      } finally { view.unmount(); }
    });

    it("elige un día, sin controlar o controlado", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Calendar, { today, defaultSelected: "2026-12-03", onSelect: (v) => calls.push(v) }));
      try {
        assert.equal(day(view, "jueves 3 de diciembre de 2026").getAttribute("aria-pressed"), "true");
        view.act(() => day(view, "lunes 21 de diciembre de 2026").click());
        assert.deepEqual(calls, ["2026-12-21"]);
        assert.equal(day(view, "lunes 21 de diciembre de 2026").getAttribute("aria-pressed"), "true");
        assert.equal(day(view, "jueves 3 de diciembre de 2026").getAttribute("aria-pressed"), "false");
      } finally { view.unmount(); }
      const fixed = mount(lib, lib.createElement(lib.Calendar, { today, selected: "2026-12-03", onSelect: () => {} }));
      try {
        fixed.act(() => day(fixed, "lunes 21 de diciembre de 2026").click());
        assert.equal(day(fixed, "jueves 3 de diciembre de 2026").getAttribute("aria-pressed"), "true");
      } finally { fixed.unmount(); }
    });

    it("min, max e isDisabled deshabilitan días", () => {
      const calls = [];
      const view = mount(lib, lib.createElement(lib.Calendar, {
        today, min: "2026-12-10", max: "2026-12-20", isDisabled: (iso) => iso === "2026-12-16", onSelect: (v) => calls.push(v),
      }));
      try {
        assert.equal(day(view, "miércoles 9 de diciembre de 2026").disabled, true);
        assert.equal(day(view, "lunes 21 de diciembre de 2026").disabled, true);
        assert.equal(day(view, "miércoles 16 de diciembre de 2026").disabled, true);
        assert.equal(day(view, "jueves 17 de diciembre de 2026").disabled, false);
      } finally { view.unmount(); }
    });

    it("teclado: las flechas saltan los días deshabilitados y siguen en su dirección", () => {
      const weekend = (iso) => [0, 6].includes(new Date(`${iso}T12:00:00`).getDay());
      const view = mount(lib, lib.createElement(lib.Calendar, {
        today, max: "2026-12-31", isDisabled: (iso) => iso === "2026-12-16" || weekend(iso),
      }));
      const at = () => document.activeElement.getAttribute("aria-label");
      try {
        day(view, "martes 15 de diciembre de 2026").focus();
        view.act(() => keyDown(document.activeElement, "ArrowRight"));
        assert.equal(at(), "jueves 17 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "ArrowRight"));
        view.act(() => keyDown(document.activeElement, "ArrowRight"));
        assert.equal(at(), "lunes 21 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "ArrowLeft"));
        assert.equal(at(), "viernes 18 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "End"));
        assert.equal(at(), "viernes 18 de diciembre de 2026");
        // Después del 31 no hay días: el foco se queda.
        view.act(() => day(view, "jueves 31 de diciembre de 2026").focus());
        view.act(() => keyDown(document.activeElement, "ArrowRight"));
        assert.equal(at(), "jueves 31 de diciembre de 2026");
      } finally { view.unmount(); }
    });

    it("teclado: flechas mueven el día y Re Pág cambia de mes", () => {
      const months = [];
      const view = mount(lib, lib.createElement(lib.Calendar, { today, onMonthChange: (m) => months.push(m) }));
      try {
        const start = day(view, "martes 15 de diciembre de 2026");
        start.focus();
        view.act(() => keyDown(start, "ArrowRight"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "miércoles 16 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "ArrowDown"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "miércoles 23 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "Home"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "lunes 21 de diciembre de 2026");
        view.act(() => keyDown(document.activeElement, "PageUp"));
        assert.equal(document.activeElement.getAttribute("aria-label"), "sábado 21 de noviembre de 2026");
        assert.equal(view.$(".agcs-calendar__title span").textContent, "noviembre 2026");
        assert.deepEqual(months, ["2026-11-01"]);
      } finally { view.unmount(); }
    });

    it("las flechas de la cabecera cambian de mes y el título abre los meses", () => {
      const view = mount(lib, lib.createElement(lib.Calendar, { today, defaultMonth: "2026-01-10" }));
      try {
        assert.equal(view.$(".agcs-calendar__title span").textContent, "enero 2026");
        const [prev, next] = view.container.querySelectorAll(".agcs-calendar__nav");
        assert.equal(prev.getAttribute("aria-label"), "Mes anterior");
        view.act(() => prev.click());
        assert.equal(view.$(".agcs-calendar__title span").textContent, "diciembre 2025");
        view.act(() => next.click());
        const title = view.$(".agcs-calendar__title");
        view.act(() => title.click());
        assert.equal(title.getAttribute("aria-expanded"), "true");
        const monthButtons = view.container.querySelectorAll(".agcs-calendar__month");
        assert.equal(monthButtons.length, 12);
        view.act(() => keyDown(document.activeElement, "Escape"));
        assert.equal(view.container.querySelectorAll(".agcs-calendar__day").length, 42);
        view.act(() => title.click());
        view.act(() => view.container.querySelectorAll(".agcs-calendar__month")[5].click());
        assert.equal(view.$(".agcs-calendar__title span").textContent, "junio 2026");
      } finally { view.unmount(); }
    });
  });
}
