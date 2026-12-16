"use client";
// AGCS UI — Slider v0.1. Control deslizante sobre Base UI (@base-ui/react).
// Pista de 2 px en hairline, tramo elegido en tinta y pulgar cuadrado de
// 20 px en tinta, con área de toque de 44 px. Con `value` o `defaultValue`
// como lista, un pulgar por valor (rango). Sin lime.
// Importa ui/slider.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Slider as Base } from "@base-ui/react/slider";
import { withClass } from "./utils.js";

/**
 * `label` muestra una etiqueta visible; sin ella, el nombre va en
 * `aria-label`. `showValue` escribe el valor a la derecha de la etiqueta, en
 * formato de México salvo otro `locale`.
 * En un rango, `thumbLabels` nombra cada pulgar (por defecto «Mínimo» y
 * «Máximo»).
 * @typedef {import("@base-ui/react/slider").Slider.Root.Props & {
 *   label?: import("react").ReactNode,
 *   showValue?: boolean,
 *   thumbLabels?: string[],
 *   "aria-label"?: string,
 *   "aria-labelledby"?: string,
 * }} SliderProps
 */

export const Slider = forwardRef(
  /** @param {SliderProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Slider({ className, label, showValue = false, thumbLabels, value, defaultValue, locale = "es-MX",
    "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...props }, ref) {
    const current = value ?? defaultValue;
    const count = Array.isArray(current) ? Math.max(current.length, 1) : 1;
    const names = thumbLabels ?? (count === 2 ? ["Mínimo", "Máximo"] : []);
    return (
      <Base.Root {...props} ref={ref} value={value} defaultValue={defaultValue} locale={locale}
        className={withClass("agcs-slider", className)}>
        {label != null || showValue ? (
          <div className="agcs-slider__header">
            {label != null ? <Base.Label className="agcs-slider__label">{label}</Base.Label> : null}
            {showValue ? <Base.Value className="agcs-slider__value" /> : null}
          </div>
        ) : null}
        <Base.Control className="agcs-slider__control">
          <Base.Track className="agcs-slider__track">
            <Base.Indicator className="agcs-slider__range" />
            {Array.from({ length: count }, (_, index) => (
              <Base.Thumb key={index} index={count > 1 ? index : undefined} className="agcs-slider__thumb"
                aria-label={count > 1 ? names[index] : ariaLabel}
                aria-labelledby={count > 1 ? undefined : ariaLabelledBy} />
            ))}
          </Base.Track>
        </Base.Control>
      </Base.Root>
    );
  },
);
