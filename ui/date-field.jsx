"use client";
/**
 * Campo de fecha compartido: se escribe dd/mm/aaaa o se elige en el calendario.
 * Uno solo para todas las fechas (ux-rules §6, Max, 09.12.2026). Nunca el
 * calendario del navegador. Importa date-field.css después de los tokens.
 *
 * El valor es "aaaa-mm-dd", como el input nativo; "" si está vacío o incompleto.
 * Semana desde el lunes, en español. El nombre del mes abre la vista de meses;
 * las flechas cambian de mes o de año. «Borrar» y «Hoy» abajo.
 */
import { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";

/**
 * @typedef {object} DateFieldOwnProps
 * @property {string | null} [value] Valor controlado, "aaaa-mm-dd"; null equivale a vacío.
 * @property {string | null} [defaultValue] Valor inicial sin controlar.
 * @property {(value: string) => void} [onChange] Recibe "aaaa-mm-dd", o "" si el campo queda vacío o incompleto.
 * @property {string} [min] Primera fecha que se puede elegir, "aaaa-mm-dd".
 * @property {string} [max] Última fecha que se puede elegir, "aaaa-mm-dd".
 * @property {(open: boolean) => void} [onOpenChange]
 * @property {string} [className] Clases del contenedor.
 * @property {string} [inputClassName] Clases del campo de texto.
 * @property {Date} [today] Hoy; por defecto la fecha local. Para pruebas y demos.
 * @typedef {DateFieldOwnProps & Omit<import("react").InputHTMLAttributes<HTMLInputElement>,
 * "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "children">} DateFieldProps
 */

export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
  "septiembre", "octubre", "noviembre", "diciembre"];
const SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const WEEKDAYS = [["lu", "lunes"], ["ma", "martes"], ["mi", "miércoles"], ["ju", "jueves"],
  ["vi", "viernes"], ["sá", "sábado"], ["do", "domingo"]];

const pad = (/** @type {number} */ n) => String(n).padStart(2, "0");
/** @param {Date} date */
export const toISO = (date) => `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
/** @param {number} y @param {number} m @param {number} d */
const make = (y, m, d) => { const date = new Date(2000, 0, 1); date.setFullYear(y, m, d); return date; };

/** "aaaa-mm-dd" (o con hora) → fecha local, o null si no existe. */
export function parseISO(/** @type {unknown} */ value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value ?? ""));
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])];
  const date = make(y, m, d);
  return date.getFullYear() === y && date.getMonth() === m && date.getDate() === d ? date : null;
}
/** "aaaa-mm-dd" → "dd/mm/aaaa". */
export function formatDisplay(/** @type {unknown} */ value) {
  const date = parseISO(value);
  return date ? `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}` : "";
}
/** "dd/mm/aaaa" → "aaaa-mm-dd", o null si está incompleta o no existe. */
export function parseDisplay(/** @type {string} */ text) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  return match ? (parseISO(`${match[3]}-${match[2]}-${match[1]}`) && `${match[3]}-${match[2]}-${match[1]}`) : null;
}
/** Deja solo dígitos y pone las barras: "1812" → "18/12". */
export function maskDisplay(/** @type {string} */ text) {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

/** Las 42 fechas de la vista de un mes, desde el lunes de su primera semana. */
export function monthGrid(/** @type {number} */ year, /** @type {number} */ month) {
  const first = make(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => make(year, month, 1 - offset + index));
}

const sameDay = (/** @type {Date | null} */ a, /** @type {Date | null} */ b) => Boolean(a && b)
  && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const longLabel = (/** @type {Date} */ date) => `${WEEKDAYS[(date.getDay() + 6) % 7][1]} ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;
const useClientLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function CalendarIcon() {
  return (
    <svg className="agcs-date__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d="M3 5h18v16H3zM3 10h18M8 2v5M16 2v5" />
    </svg>
  );
}
function Arrow({ dir }) {
  return (
    <svg className="agcs-date__icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d={dir === "left" ? "m15 18-6-6 6-6" : dir === "right" ? "m9 18 6-6-6-6" : "m6 9 6 6 6-6"} />
    </svg>
  );
}

export const DateField = forwardRef(
  /** @param {DateFieldProps} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function DateField({ value, defaultValue = "", onChange, min, max, onOpenChange, today: todayProp,
    placeholder = "dd/mm/aaaa", disabled = false, readOnly = false, required = false, name, id, form,
    className = "", inputClassName = "", onBlur, onKeyDown, ...inputProps }, ref) {
    const uid = useId();
    const panelId = `${uid}-calendar`;
    const rootRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    const inputRef = useRef(/** @type {HTMLInputElement | null} */ (null));
    const buttonRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
    const panelRef = useRef(/** @type {HTMLDivElement | null} */ (null));
    useImperativeHandle(ref, () => /** @type {HTMLInputElement} */ (inputRef.current));

    const controlled = value !== undefined;
    const [own, setOwn] = useState(defaultValue ?? "");
    const iso = String((controlled ? value : own) ?? "");
    const [text, setText] = useState(() => formatDisplay(iso));
    const emitted = useRef(iso);
    const selected = parseISO(iso);
    const today = todayProp ?? new Date();
    const minDate = parseISO(min);
    const maxDate = parseISO(max);

    const [open, setOpen] = useState(false);
    const [months, setMonths] = useState(false);
    const [view, setView] = useState(() => selected ?? today);
    const [focusDay, setFocusDay] = useState(() => selected ?? today);
    const focusPending = useRef(false);
    const expanded = open && !disabled && !readOnly;

    // Un valor que cambia desde fuera (reset, otra fuente) se muestra.
    useEffect(() => {
      if (iso === emitted.current) return;
      emitted.current = iso;
      setText(formatDisplay(iso));
    }, [iso]);
    // Si el padre no acepta una fecha completa (elegida o escrita), el campo vuelve a su valor.
    const reconcile = useRef(false);
    useEffect(() => {
      if (!reconcile.current) return;
      reconcile.current = false;
      if (iso === emitted.current) return;
      emitted.current = iso;
      setText(formatDisplay(iso));
    });

    const outOfRange = (/** @type {Date} */ date) => Boolean((minDate && date < minDate) || (maxDate && date > maxDate));
    const clamp = (/** @type {Date} */ date) => (minDate && date < minDate ? minDate : maxDate && date > maxDate ? maxDate : date);
    useEffect(() => {
      const typed = text && parseDisplay(text);
      const date = typed ? parseISO(typed) : null;
      let message = "";
      if (text && !typed) message = "Escribe la fecha como dd/mm/aaaa.";
      else if (date && minDate && date < minDate) message = `La fecha debe ser desde el ${formatDisplay(min)}.`;
      else if (date && maxDate && date > maxDate) message = `La fecha debe ser hasta el ${formatDisplay(max)}.`;
      inputRef.current?.setCustomValidity(message);
    }, [text, min, max]);

    /** @param {string} next */
    function commit(next) {
      if (next === emitted.current) return;
      emitted.current = next;
      if (!controlled) setOwn(next);
      onChange?.(next);
    }
    /** @param {boolean} next */
    function changeOpen(next) {
      if (next === open) return;
      setOpen(next);
      onOpenChange?.(next);
    }
    function openPanel() {
      if (disabled || readOnly) return;
      const start = clamp(selected ?? today);
      setView(start);
      setFocusDay(start);
      setMonths(false);
      focusPending.current = true;
      changeOpen(true);
    }
    function close(returnFocus = true) {
      changeOpen(false);
      setMonths(false);
      if (returnFocus) inputRef.current?.focus();
    }
    /** @param {Date | null} date */
    function pick(date) {
      if (date && outOfRange(date)) return;
      reconcile.current = true;
      setText(date ? formatDisplay(toISO(date)) : "");
      commit(date ? toISO(date) : "");
      close();
    }
    /** @param {Date} date */
    function moveFocus(date) {
      date = clamp(date);
      setFocusDay(date);
      if (date.getMonth() !== view.getMonth() || date.getFullYear() !== view.getFullYear()) setView(date);
      focusPending.current = true;
    }
    /** @param {number} step */
    function shift(step) {
      if (months) setView(make(view.getFullYear() + step, view.getMonth(), 1));
      else {
        const target = make(view.getFullYear(), view.getMonth() + step, 1);
        setView(target);
        const last = make(target.getFullYear(), target.getMonth() + 1, 0).getDate();
        setFocusDay(make(target.getFullYear(), target.getMonth(), Math.min(focusDay.getDate(), last)));
      }
    }

    useEffect(() => { if (disabled && open) close(false); });
    useEffect(() => {
      if (!expanded) return;
      const outside = (/** @type {PointerEvent} */ event) => {
        if (event.target instanceof Node && !rootRef.current?.contains(event.target)) close(false);
      };
      // Un diálogo que escucha Escape en captura cerraría también su contenedor.
      // El campo lo consume antes, en window: el primer Escape solo cierra el calendario.
      const escape = (/** @type {KeyboardEvent} */ event) => {
        if (event.key !== "Escape" || event.isComposing) return;
        if (!(event.target instanceof Node) || !rootRef.current?.contains(event.target)) return;
        event.preventDefault(); event.stopPropagation();
        if (months) { setMonths(false); focusPending.current = true; } else close();
      };
      document.addEventListener("pointerdown", outside, true);
      window.addEventListener("keydown", escape, true);
      return () => {
        document.removeEventListener("pointerdown", outside, true);
        window.removeEventListener("keydown", escape, true);
      };
    });

    // Lleva el foco al día activo al abrir y al moverse con el teclado.
    useClientLayoutEffect(() => {
      if (!expanded || !focusPending.current) return;
      focusPending.current = false;
      const target = months
        ? panelRef.current?.querySelector('[data-month][tabindex="0"]')
        : panelRef.current?.querySelector('.agcs-date__day[tabindex="0"]');
      if (target instanceof HTMLElement) target.focus();
      // Un mes sin días elegibles deja el foco en el título.
      else /** @type {HTMLElement | null} */ (panelRef.current?.querySelector(".agcs-date__title"))?.focus();
    });

    // La capa superior (popover) evita que un diálogo o un overflow recorte el calendario.
    useClientLayoutEffect(() => {
      const panel = panelRef.current;
      const field = inputRef.current?.parentElement;
      if (!expanded || !panel || !field || typeof panel.showPopover !== "function") return;
      panel.setAttribute("popover", "manual");
      panel.dataset.layer = "top";
      panel.showPopover();
      /** @param {Event} [event] */
      const reposition = (event) => {
        // Desplazarse dentro del calendario no lo mueve.
        if (event?.target instanceof Node && panel.contains(event.target)) return;
        const rect = field.getBoundingClientRect();
        const width = panel.offsetWidth;
        // Alto natural sin quitar el límite: así no se pierde el desplazamiento interno.
        const height = panel.scrollHeight + panel.offsetHeight - panel.clientHeight;
        const below = window.innerHeight - rect.bottom - 8;
        const above = rect.top - 8;
        const flip = below < height && above > below;
        Object.assign(panel.style, {
          maxHeight: `${Math.max(0, flip ? above : below)}px`,
          position: "fixed",
          left: `${Math.max(0, Math.min(rect.right - width, window.innerWidth - width))}px`,
          top: flip ? "auto" : `${rect.bottom + 4}px`,
          bottom: flip ? `${window.innerHeight - rect.top + 4}px` : "auto",
        });
      };
      reposition();
      window.addEventListener("scroll", reposition, true);
      window.addEventListener("resize", reposition);
      return () => {
        window.removeEventListener("scroll", reposition, true);
        window.removeEventListener("resize", reposition);
        panel.hidePopover();
        panel.removeAttribute("popover");
        delete panel.dataset.layer;
        panel.removeAttribute("style");
      };
    }, [expanded]);

    const resetRef = useRef(() => {});
    resetRef.current = () => {
      const initial = defaultValue ?? "";
      if (!controlled) setOwn(initial);
      emitted.current = controlled ? iso : initial;
      setText(formatDisplay(controlled ? iso : initial));
      close(false);
    };
    useEffect(() => {
      const owner = inputRef.current?.form;
      if (!owner) return;
      const reset = (/** @type {Event} */ event) => queueMicrotask(() => { if (!event.defaultPrevented) resetRef.current(); });
      owner.addEventListener("reset", reset);
      return () => owner.removeEventListener("reset", reset);
    });

    /** @param {import("react").KeyboardEvent<HTMLElement>} event */
    function panelKeys(event) {
      const target = /** @type {HTMLElement} */ (event.target);
      if (months && target.dataset.month !== undefined) {
        const month = Number(target.dataset.month);
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[event.key];
        if (step !== undefined) {
          event.preventDefault();
          const next = Math.min(11, Math.max(0, month + step));
          setFocusDay(make(view.getFullYear(), next, 1));
          focusPending.current = true;
          setView(make(view.getFullYear(), next, 1));
        }
        return;
      }
      if (!target.classList.contains("agcs-date__day")) return;
      const d = focusDay;
      const moves = {
        ArrowLeft: () => make(d.getFullYear(), d.getMonth(), d.getDate() - 1),
        ArrowRight: () => make(d.getFullYear(), d.getMonth(), d.getDate() + 1),
        ArrowUp: () => make(d.getFullYear(), d.getMonth(), d.getDate() - 7),
        ArrowDown: () => make(d.getFullYear(), d.getMonth(), d.getDate() + 7),
        Home: () => make(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)),
        End: () => make(d.getFullYear(), d.getMonth(), d.getDate() + (6 - ((d.getDay() + 6) % 7))),
        PageUp: () => { const y = d.getFullYear() - (event.shiftKey ? 1 : 0); const m = d.getMonth() - (event.shiftKey ? 0 : 1);
          return make(y, m, Math.min(d.getDate(), make(y, m + 1, 0).getDate())); },
        PageDown: () => { const y = d.getFullYear() + (event.shiftKey ? 1 : 0); const m = d.getMonth() + (event.shiftKey ? 0 : 1);
          return make(y, m, Math.min(d.getDate(), make(y, m + 1, 0).getDate())); },
      }[event.key];
      if (moves) { event.preventDefault(); moveFocus(moves()); }
    }

    const year = view.getFullYear();
    const month = view.getMonth();
    const days = monthGrid(year, month);
    const inView = (/** @type {Date} */ date) => date.getMonth() === month && date.getFullYear() === year;
    let visibleFocus = /** @type {Date | null} */ (months || inView(focusDay) ? focusDay : make(year, month, 1));
    // La parada de tabulación siempre cae en un día elegible del mes, si lo hay.
    if (!months && visibleFocus && outOfRange(visibleFocus)) visibleFocus = days.find((date) => inView(date) && !outOfRange(date)) ?? null;
    const todayDisabled = outOfRange(make(today.getFullYear(), today.getMonth(), today.getDate()));
    const ariaLabel = inputProps["aria-label"];

    return (
      <div ref={rootRef} className={`agcs-date ${className}`.trim()} data-state={expanded ? "open" : "closed"}
        onBlur={(event) => {
          // Al salir con Tab o con el foco a otro campo, el calendario se cierra.
          if (expanded && event.relatedTarget instanceof Node && !rootRef.current?.contains(event.relatedTarget)) close(false);
        }}>
        {name && <input type="hidden" name={name} value={iso} disabled={disabled} form={form} />}
        <div className="agcs-date__field" data-disabled={disabled || undefined}>
          <input {...inputProps} id={id} ref={inputRef} form={form} type="text" inputMode="numeric" autoComplete="off"
            maxLength={10} placeholder={placeholder} disabled={disabled} readOnly={readOnly} required={required}
            className={`agcs-date__input ${inputClassName}`.trim()} value={text}
            onChange={(event) => {
              const masked = maskDisplay(event.target.value);
              const parsed = parseDisplay(masked);
              if (parsed) reconcile.current = true;
              setText(masked);
              commit(parsed ?? "");
            }}
            onBlur={onBlur}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === "ArrowDown" && event.altKey) { event.preventDefault(); openPanel(); }
            }} />
          <button ref={buttonRef} type="button" className="agcs-date__toggle" disabled={disabled || readOnly}
            aria-label={expanded ? "Cerrar calendario" : "Abrir calendario"} aria-haspopup="dialog"
            aria-expanded={expanded} aria-controls={panelId}
            onClick={() => (expanded ? close() : openPanel())}>
            <CalendarIcon />
          </button>
        </div>
        <div id={panelId} ref={panelRef} role="dialog" className="agcs-date__panel" hidden={!expanded}
          aria-label={ariaLabel ? `Elegir fecha: ${ariaLabel}` : "Elegir fecha"} onKeyDown={panelKeys}>
          {expanded && (
            <>
              <div className="agcs-date__head">
                <button type="button" className="agcs-date__title" aria-expanded={months} aria-live="polite"
                  aria-label={months ? `${year}, volver a los días` : `${MONTHS[month]} ${year}, elegir mes`}
                  onClick={() => { setMonths(!months); focusPending.current = true; }}>
                  <span>{months ? year : `${MONTHS[month]} ${year}`}</span><Arrow dir="down" />
                </button>
                <button type="button" className="agcs-date__nav" aria-label={months ? "Año anterior" : "Mes anterior"}
                  onClick={() => shift(-1)}><Arrow dir="left" /></button>
                <button type="button" className="agcs-date__nav" aria-label={months ? "Año siguiente" : "Mes siguiente"}
                  onClick={() => shift(1)}><Arrow dir="right" /></button>
              </div>
              {months ? (
                <div className="agcs-date__months" role="group" aria-label={`Meses de ${year}`}>
                  {SHORT.map((label, index) => {
                    const chosen = Boolean(selected && selected.getFullYear() === year && selected.getMonth() === index);
                    return (
                      <button key={label} type="button" className="agcs-date__month" data-month={index}
                        tabIndex={index === visibleFocus?.getMonth() ? 0 : -1} aria-pressed={chosen}
                        aria-label={`${MONTHS[index]} de ${year}`}
                        onClick={() => {
                          setView(make(year, index, 1));
                          setFocusDay(make(year, index, Math.min(focusDay.getDate(), make(year, index + 1, 0).getDate())));
                          setMonths(false);
                          focusPending.current = true;
                        }}>{label}</button>
                    );
                  })}
                </div>
              ) : (
                <div className="agcs-date__grid" role="group" aria-label={`${MONTHS[month]} ${year}`}>
                  {WEEKDAYS.map(([short, long]) => <abbr key={short} className="agcs-date__weekday" title={long}>{short}</abbr>)}
                  {days.map((date) => {
                    const outside = date.getMonth() !== month;
                    const off = outOfRange(date);
                    return (
                      <button key={toISO(date)} type="button" className="agcs-date__day"
                        data-outside={outside || undefined} data-today={sameDay(date, today) || undefined}
                        aria-pressed={sameDay(date, selected)} aria-current={sameDay(date, today) ? "date" : undefined}
                        aria-label={longLabel(date)} disabled={off}
                        tabIndex={sameDay(date, visibleFocus) ? 0 : -1}
                        onFocus={() => { if (!sameDay(date, focusDay)) setFocusDay(date); }}
                        onClick={() => pick(date)}>{date.getDate()}</button>
                    );
                  })}
                </div>
              )}
              <div className="agcs-date__foot">
                <button type="button" className="agcs-date__action" onClick={() => pick(null)}>Borrar</button>
                <button type="button" className="agcs-date__action" disabled={todayDisabled}
                  onClick={() => pick(make(today.getFullYear(), today.getMonth(), today.getDate()))}>Hoy</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  },
);
