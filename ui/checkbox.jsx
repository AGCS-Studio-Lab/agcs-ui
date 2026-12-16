"use client";
// AGCS UI — Checkbox v0.1. Casilla de 20 px sobre Base UI (@base-ui/react).
// Vacía: superficie con borde de campo. Marcada: tinta con la marca en
// superficie. Mixta (`indeterminate`): tinta con una raya. Sin lime.
// Con `children` se envuelve en su etiqueta, una fila de 44 px.
// Importa ui/checkbox.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Checkbox as Base } from "@base-ui/react/checkbox";
import { withClass } from "./utils.js";

/**
 * @typedef {import("@base-ui/react/checkbox").Checkbox.Root.Props & {
 *   children?: import("react").ReactNode,
 * }} CheckboxProps
 */

export const Checkbox = forwardRef(
  /** @param {CheckboxProps} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Checkbox({ className, children, ...props }, ref) {
    const box = (
      <Base.Root {...props} ref={ref} className={withClass("agcs-checkbox", className)}>
        <Base.Indicator className="agcs-checkbox__mark" />
      </Base.Root>
    );
    if (children == null) return box;
    return (
      <label className="agcs-checkbox-label">
        {box}
        <span className="agcs-checkbox-label__text">{children}</span>
      </label>
    );
  },
);
