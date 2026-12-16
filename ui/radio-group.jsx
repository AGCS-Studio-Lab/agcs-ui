"use client";
// AGCS UI — Radio Group v0.1. Opciones excluyentes sobre Base UI (@base-ui/react).
// Radio cuadrado de 20 px: vacío con borde de campo; elegido, borde de tinta y
// un cuadrado de tinta de 10 px adentro. Se distingue de la casilla porque no
// lleva marca. Sin lime. Con `children`, cada opción va en su etiqueta, una
// fila de 44 px. Las flechas recorren las opciones.
// Importa ui/radio-group.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { withClass } from "./utils.js";

/**
 * El grupo: `value` y `onValueChange(value)`, o `defaultValue`. `name` lo
 * envía con el formulario. `orientation="horizontal"` pone las opciones en fila.
 * @typedef {import("@base-ui/react/radio-group").RadioGroup.Props & {
 *   orientation?: "vertical" | "horizontal",
 * }} RadioGroupProps
 */
export const RadioGroup = forwardRef(
  /** @param {RadioGroupProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function RadioGroup({ className, orientation = "vertical", ...props }, ref) {
    const base = orientation === "horizontal" ? "agcs-radio-group agcs-radio-group--horizontal" : "agcs-radio-group";
    return <BaseRadioGroup aria-orientation={orientation} {...props} ref={ref} className={withClass(base, className)} />;
  },
);

/**
 * Una opción. `value` la identifica; `children` es su etiqueta.
 * @typedef {import("@base-ui/react/radio").Radio.Root.Props & {
 *   children?: import("react").ReactNode,
 * }} RadioGroupItemProps
 */
export const RadioGroupItem = forwardRef(
  /** @param {RadioGroupItemProps} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function RadioGroupItem({ className, children, ...props }, ref) {
    const radio = (
      <Radio.Root {...props} ref={ref} className={withClass("agcs-radio", className)}>
        <Radio.Indicator className="agcs-radio__mark" />
      </Radio.Root>
    );
    if (children == null) return radio;
    return (
      <label className="agcs-radio-label">
        {radio}
        <span className="agcs-radio-label__text">{children}</span>
      </label>
    );
  },
);
