// AGCS UI — Label v0.1. Etiqueta de un campo: tinta, 14 px, peso 500. Con
// `required` suma un asterisco que el lector de pantalla no lee (el campo ya
// dice que es obligatorio con `required`). La clase es agcs-form-label porque
// .agcs-label es la etiqueta mono en mayúsculas de ui/typography.css.
// Importa ui/label.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }} LabelProps
 */

export const Label = forwardRef(
  /** @param {LabelProps} props @param {import("react").ForwardedRef<HTMLLabelElement>} ref */
  function Label({ className, required = false, children, ...props }, ref) {
    return (
      <label {...props} ref={ref} className={cx("agcs-form-label", className)}>
        {children}
        {required ? <span className="agcs-form-label__required" aria-hidden="true">*</span> : null}
      </label>
    );
  },
);
