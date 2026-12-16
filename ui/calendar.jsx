"use client";
// AGCS UI — Calendar v0.1. Un mes siempre visible para elegir un día, con el
// aspecto y el teclado del calendario de DateField (ui/date-field.jsx), que
// sigue siendo el único campo de fecha: Calendar es para un calendario fijo en
// la página (una agenda, un filtro de reportes), nunca para escribir una fecha.
//
// En español, semana desde el lunes. Día elegido en tinta, hoy con borde de
// tinta, fuera de rango tachado. El nombre del mes abre la vista de meses del
// año; las flechas cambian de mes o de año. Sin «Borrar» ni «Hoy»: no es un
// campo. Teclado: flechas mueven el día, Inicio y Fin la semana, Re Pág y
// Av Pág el mes (con Mayús, el año); Escape vuelve de los meses a los días.
//
// Los valores son "aaaa-mm-dd", como DateField. Importa ui/calendar.css
// después de tokens/colors.css.
import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MONTHS, monthGrid, parseISO, toISO } from "./date-field.jsx";
import { cx } from "./utils.js";

/**
 * @typedef {object} CalendarOwnProps
 * @property {string | null} [selected] Día elegido, controlado: "aaaa-mm-dd" o "" / null.
 * @property {string | null} [defaultSelected] Día elegido al inicio, sin controlar.
 * @property {(value: string) => void} [onSelect] Recibe el día elegido, "aaaa-mm-dd".
 * @property {string} [min] Primer día que se puede elegir.
 * @property {string} [max] Último día que se puede elegir.
 * @property {(value: string) => boolean} [isDisabled] Deshabilita días sueltos (feriados, fines de semana).
 * @property {string | Date} [defaultMonth] Mes que se muestra al inicio; por defecto el del día elegido o el de hoy.
 * @property {(month: string) => void} [onMonthChange] Recibe el primer día del mes que se muestra.
 * @property {Date} [today] Hoy; por defecto la fecha local. Para pruebas y demos.
 * @typedef {CalendarOwnProps & Omit<import("react").HTMLAttributes<HTMLDivElement>, "onSelect" | "defaultValue">} CalendarProps
 */

const SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const WEEKDAYS = [["lu", "lunes"], ["ma", "martes"], ["mi", "miércoles"], ["ju", "jueves"],
  ["vi", "viernes"], ["sá", "sábado"], ["do", "domingo"]];

/** @param {number} y @param {number} m @param {number} d */
const make = (y, m, d) => { const date = new Date(2000, 0, 1); date.setFullYear(y, m, d); return date; };
const sameDay = (/** @type {Date | null} */ a, /** @type {Date | null} */ b) => Boolean(a && b)
  && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const longLabel = (/** @type {Date} */ date) => `${WEEKDAYS[(date.getDay() + 6) % 7][1]} ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** @param {{ dir: "left" | "right" | "down" }} props */
function Arrow({ dir }) {
  return (
    <svg className="agcs-calendar__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d={dir === "left" ? "m15 18-6-6 6-6" : dir === "right" ? "m9 18 6-6-6-6" : "m6 9 6 6 6-6"} />
    </svg>
  );
}

export const Calendar = forwardRef(
  /** @param {CalendarProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Calendar({ selected, defaultSelected = "", onSelect, min, max, isDisabled, defaultMonth, onMonthChange,
    today: todayProp, className, "aria-label": ariaLabel, ...rest }, ref) {
    const controlled = selected !== undefined;
    const [own, setOwn] = useState(defaultSelected ?? "");
    const chosen = parseISO(controlled ? selected : own);
    const today = todayProp ?? new Date();
    const minDate = parseISO(min);
    const maxDate = parseISO(max);
    const gridRef = useRef(/** @type {HTMLDivElement | null} */ (null));

    const start = (defaultMonth instanceof Date ? defaultMonth : parseISO(defaultMonth)) ?? chosen ?? today;
    const [view, setViewState] = useState(() => make(start.getFullYear(), start.getMonth(), 1));
    const [focusDay, setFocusDay] = useState(() => chosen ?? start);
    const [months, setMonths] = useState(false);
    const focusPending = useRef(false);

    /** @param {Date} date */
    function setView(date) {
      const first = make(date.getFullYear(), date.getMonth(), 1);
      if (first.getFullYear() === view.getFullYear() && first.getMonth() === view.getMonth()) return;
      setViewState(first);
      onMonthChange?.(toISO(first));
    }
    const off = (/** @type {Date} */ date) => Boolean((minDate && date < minDate) || (maxDate && date > maxDate)
      || isDisabled?.(toISO(date)));
    const clamp = (/** @type {Date} */ date) => (minDate && date < minDate ? minDate : maxDate && date > maxDate ? maxDate : date);

    /** @param {Date} date */
    function pick(date) {
      if (off(date)) return;
      const value = toISO(date);
      if (!controlled) setOwn(value);
      setFocusDay(date);
      setView(date);
      onSelect?.(value);
    }
    /**
     * Mueve el foco y salta los días deshabilitados: sigue en la dirección de
     * la tecla (`step`, en días) hasta un día elegible, sin salir de min y max.
     * Si no hay ninguno, el foco se queda donde estaba.
     * @param {Date} date @param {number} step
     */
    function moveFocus(date, step) {
      let next = clamp(date);
      for (let tries = 0; off(next) && tries < 400; tries++) {
        const ahead = make(next.getFullYear(), next.getMonth(), next.getDate() + step);
        if (clamp(ahead).getTime() !== ahead.getTime()) break;
        next = ahead;
      }
      if (off(next)) return;
      setFocusDay(next);
      setView(next);
      focusPending.current = true;
    }
    /** @param {number} step */
    function shift(step) {
      if (months) { setView(make(view.getFullYear() + step, view.getMonth(), 1)); return; }
      const target = make(view.getFullYear(), view.getMonth() + step, 1);
      setView(target);
      const last = make(target.getFullYear(), target.getMonth() + 1, 0).getDate();
      setFocusDay(make(target.getFullYear(), target.getMonth(), Math.min(focusDay.getDate(), last)));
    }

    // Lleva el foco al día o al mes activo después de moverse con el teclado.
    useClientLayoutEffect(() => {
      if (!focusPending.current) return;
      focusPending.current = false;
      const target = gridRef.current?.querySelector(months ? '[data-month][tabindex="0"]' : '.agcs-calendar__day[tabindex="0"]');
      if (target instanceof HTMLElement) target.focus();
    });

    /** @param {import("react").KeyboardEvent<HTMLElement>} event */
    function onKeyDown(event) {
      const target = /** @type {HTMLElement} */ (event.target);
      if (months && event.key === "Escape") {
        event.preventDefault();
        setMonths(false);
        focusPending.current = true;
        return;
      }
      if (months && target.dataset.month !== undefined) {
        const month = Number(target.dataset.month);
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        const next = Math.min(11, Math.max(0, month + step));
        setFocusDay(make(view.getFullYear(), next, 1));
        setView(make(view.getFullYear(), next, 1));
        focusPending.current = true;
        return;
      }
      if (!target.classList.contains("agcs-calendar__day")) return;
      const d = focusDay;
      const page = (/** @type {number} */ years, /** @type {number} */ monthsStep) => {
        const y = d.getFullYear() + years;
        const m = d.getMonth() + monthsStep;
        return make(y, m, Math.min(d.getDate(), make(y, m + 1, 0).getDate()));
      };
      // Destino de cada tecla y hacia dónde seguir si ese día está deshabilitado.
      const moves = /** @type {Record<string, () => [Date, number]>} */ ({
        ArrowLeft: () => [make(d.getFullYear(), d.getMonth(), d.getDate() - 1), -1],
        ArrowRight: () => [make(d.getFullYear(), d.getMonth(), d.getDate() + 1), 1],
        ArrowUp: () => [make(d.getFullYear(), d.getMonth(), d.getDate() - 7), -7],
        ArrowDown: () => [make(d.getFullYear(), d.getMonth(), d.getDate() + 7), 7],
        Home: () => [make(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)), 1],
        End: () => [make(d.getFullYear(), d.getMonth(), d.getDate() + (6 - ((d.getDay() + 6) % 7))), -1],
        PageUp: () => [event.shiftKey ? page(-1, 0) : page(0, -1), 1],
        PageDown: () => [event.shiftKey ? page(1, 0) : page(0, 1), 1],
      })[event.key];
      if (moves) { event.preventDefault(); moveFocus(...moves()); }
    }

    const year = view.getFullYear();
    const month = view.getMonth();
    const days = monthGrid(year, month);
    const inView = (/** @type {Date} */ date) => date.getMonth() === month && date.getFullYear() === year;
    let visibleFocus = /** @type {Date | null} */ (months || inView(focusDay) ? focusDay : make(year, month, 1));
    // La parada de tabulación cae en un día elegible del mes, si lo hay.
    if (!months && visibleFocus && off(visibleFocus)) visibleFocus = days.find((date) => inView(date) && !off(date)) ?? null;

    return (
      <div {...rest} ref={ref} role="group" aria-label={ariaLabel ?? "Calendario"}
        className={cx("agcs-calendar", className)} onKeyDown={onKeyDown}>
        <div className="agcs-calendar__head">
          <button type="button" className="agcs-calendar__title" aria-expanded={months} aria-live="polite"
            aria-label={months ? `${year}, volver a los días` : `${MONTHS[month]} ${year}, elegir mes`}
            onClick={() => { setMonths(!months); focusPending.current = true; }}>
            <span>{months ? year : `${MONTHS[month]} ${year}`}</span><Arrow dir="down" />
          </button>
          <button type="button" className="agcs-calendar__nav" aria-label={months ? "Año anterior" : "Mes anterior"}
            onClick={() => shift(-1)}><Arrow dir="left" /></button>
          <button type="button" className="agcs-calendar__nav" aria-label={months ? "Año siguiente" : "Mes siguiente"}
            onClick={() => shift(1)}><Arrow dir="right" /></button>
        </div>
        {months ? (
          <div ref={gridRef} className="agcs-calendar__months" role="group" aria-label={`Meses de ${year}`}>
            {SHORT.map((label, index) => (
              <button key={label} type="button" className="agcs-calendar__month" data-month={index}
                tabIndex={index === visibleFocus?.getMonth() ? 0 : -1}
                aria-pressed={Boolean(chosen && chosen.getFullYear() === year && chosen.getMonth() === index)}
                aria-label={`${MONTHS[index]} de ${year}`}
                onClick={() => {
                  setView(make(year, index, 1));
                  setFocusDay(make(year, index, Math.min(focusDay.getDate(), make(year, index + 1, 0).getDate())));
                  setMonths(false);
                  focusPending.current = true;
                }}>{label}</button>
            ))}
          </div>
        ) : (
          <div ref={gridRef} className="agcs-calendar__grid" role="group" aria-label={`${MONTHS[month]} ${year}`}>
            {WEEKDAYS.map(([short, long]) => <abbr key={short} className="agcs-calendar__weekday" title={long}>{short}</abbr>)}
            {days.map((date) => (
              <button key={toISO(date)} type="button" className="agcs-calendar__day"
                data-outside={!inView(date) || undefined} data-today={sameDay(date, today) || undefined}
                aria-pressed={sameDay(date, chosen)} aria-current={sameDay(date, today) ? "date" : undefined}
                aria-label={longLabel(date)} disabled={off(date)}
                tabIndex={sameDay(date, visibleFocus) ? 0 : -1}
                onFocus={() => { if (!sameDay(date, focusDay)) setFocusDay(date); }}
                onClick={() => pick(date)}>{date.getDate()}</button>
            ))}
          </div>
        )}
      </div>
    );
  },
);
