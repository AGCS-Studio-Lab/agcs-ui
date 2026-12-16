"use client";
// AGCS UI — Progress v0.1. Barra de progreso sobre Base UI (@base-ui/react).
// Pista de 8 px en gris 100 con hairline, indicador en tinta. Sin lime: el
// lime del grupo lo pone la app. Etiqueta y valor opcionales arriba, el valor
// en mono. Sin valor (`value={null}`), indeterminada: la pista rayada en
// tinta, quieta, sin animación.
// Importa ui/progress.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Progress as Base } from "@base-ui/react/progress";
import { withClass } from "./utils.js";

/**
 * `value` de `min` a `max` (0 a 100 por defecto), o `null`. `label` la nombra
 * en pantalla; sin ella, usa `aria-label`. `showValue` escribe el porcentaje,
 * en formato de México salvo otro `locale`.
 * @typedef {Omit<import("@base-ui/react/progress").Progress.Root.Props, "value"> & {
 *   value?: number | null,
 *   label?: import("react").ReactNode,
 *   showValue?: boolean,
 * }} ProgressProps
 */
export const Progress = forwardRef(
  /** @param {ProgressProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Progress({ className, value = null, label, showValue = false, locale = "es-MX", ...props }, ref) {
    return (
      <Base.Root {...props} ref={ref} value={value} locale={locale} className={withClass("agcs-progress", className)}>
        {label != null || showValue ? (
          <div className="agcs-progress__header">
            {label != null ? <Base.Label className="agcs-progress__label">{label}</Base.Label> : <span />}
            {showValue ? <Base.Value className="agcs-progress__value" /> : null}
          </div>
        ) : null}
        <Base.Track className="agcs-progress__track">
          <Base.Indicator className="agcs-progress__indicator" />
        </Base.Track>
      </Base.Root>
    );
  },
);
