"use client";
// AGCS UI — FilterChips v0.1 (16.12.2026). Los filtros activos de una lista
// como chips cuadrados que se quitan (ux-rules.md §7: reconocer antes que
// recordar). Cada chip dice el filtro con su valor («Estado: En riesgo») y
// lleva un botón de ícono «Quitar filtro …» de 44 × 44.
//
//   FilterChips   `label` nombra el grupo («Filtros activos»). Con
//                 `onClearAll` y dos chips o más, el botón «Quitar filtros»
//                 al final: con uno solo repetiría su ×.
//                 `fallbackFocusRef`: a dónde va el foco cuando se quita el
//                 último chip (el campo de búsqueda, por ejemplo). Déjalo
//                 montado aunque no haya filtros: sin chips no dibuja nada.
//   FilterChip    `onRemove` y `label`, el texto del filtro para el lector de
//                 pantalla si children no es texto.
//
// Al quitar un chip, el foco pasa al siguiente, o al anterior si era el
// último; sin chips, a fallbackFocusRef. Importa ui/filter-chips.css y
// ui/button.css después de tokens/colors.css.
import { Children, createContext, forwardRef, useContext, useLayoutEffect, useRef } from "react";
import { buttonClass } from "./button.jsx";
import { cx } from "./utils.js";

const FocusContext = createContext(/** @type {import("react").MutableRefObject<Element | "fallback" | null> | null} */ (null));

/**
 * @param {import("react").HTMLAttributes<HTMLDivElement> & {
 *   label?: string,
 *   onClearAll?: () => void,
 *   clearLabel?: string,
 *   fallbackFocusRef?: import("react").RefObject<HTMLElement>,
 * }} props
 */
export const FilterChips = forwardRef(function FilterChips(
  { label = "Filtros activos", onClearAll, clearLabel = "Quitar filtros", fallbackFocusRef, className, children, ...props },
  ref,
) {
  const pending = useRef(/** @type {Element | "fallback" | null} */ (null));
  useLayoutEffect(() => {
    const target = pending.current;
    if (!target) return;
    pending.current = null;
    if (target !== "fallback" && target.isConnected && target instanceof HTMLElement) target.focus();
    else fallbackFocusRef?.current?.focus();
  });
  const count = Children.toArray(children).length;
  if (count === 0) return null;
  return (
    <FocusContext.Provider value={pending}>
      <div role="group" aria-label={label} {...props} ref={ref} className={cx("agcs-filter-chips", className)}>
        <ul className="agcs-filter-chips__list">{children}</ul>
        {onClearAll && count > 1 ? (
          <button type="button" className={buttonClass({ variant: "ghost", className: "agcs-filter-chips__clear" })}
            onClick={() => { pending.current = "fallback"; onClearAll(); }}>
            {clearLabel}
          </button>
        ) : null}
      </div>
    </FocusContext.Provider>
  );
});

/**
 * @param {import("react").LiHTMLAttributes<HTMLLIElement> & { onRemove: () => void, label?: string }} props
 */
export function FilterChip({ onRemove, label, className, children, ...props }) {
  const pending = useContext(FocusContext);
  const text = label ?? (typeof children === "string" ? children : "");
  const name = `Quitar filtro ${text}`.trim();
  return (
    <li {...props} className={cx("agcs-filter-chip", className)}>
      <span className="agcs-filter-chip__text">{children}</span>
      <button
        type="button"
        aria-label={name}
        className={buttonClass({ variant: "ghost", size: "icon", className: "agcs-filter-chip__remove" })}
        onClick={(event) => {
          const item = event.currentTarget.closest("li");
          const near = item?.nextElementSibling ?? item?.previousElementSibling;
          if (pending) pending.current = near?.querySelector("button") ?? "fallback";
          onRemove();
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="square" aria-hidden="true" focusable="false">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </li>
  );
}
