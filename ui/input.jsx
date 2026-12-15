// AGCS UI — Input v0.1. Campo de texto de 44 px con borde de campo
// (--field-edge, 3:1). Con el foco, borde y outline de tinta; inválido
// (aria-invalid), borde en rojo de error. Placeholder en --ink-3.
// Para fechas usa DateField, nunca type="date" (ux-rules.md §6).
// Importa ui/input.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Input = forwardRef(
  /** @param {import("react").InputHTMLAttributes<HTMLInputElement>} props @param {import("react").ForwardedRef<HTMLInputElement>} ref */
  function Input({ className, type = "text", ...props }, ref) {
    return <input {...props} ref={ref} type={type} className={cx("agcs-input", className)} />;
  },
);
