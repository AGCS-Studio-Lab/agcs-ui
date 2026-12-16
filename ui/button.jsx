// AGCS UI — Button v0.1. El botón de React sobre las clases de ui/button.css.
// Una acción es un botón, no un enlace (ux-rules.md §6).
//
//   variant  "secondary" (por defecto): superficie, tinta y borde de campo.
//            "primary": tinta con texto en superficie. Uno por grupo. Dentro de
//            Empty toma el lime (ui/empty.css): es la acción del vacío.
//            "ghost": sin borde, para un ícono dentro de una fila que se repite.
//   size     "default" o "icon" (44 × 44; lleva aria-label y, si quieres
//            tooltip, data-tip con el mismo texto).
//
// Todos miden 44 px de alto: no hay tamaño chico (Max, 09.12.2026). Con
// `href` se dibuja como <a>: navega como enlace y se ve como botón (Volver
// lleva la flecha y el nombre del destino). Importa ui/button.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {"secondary" | "primary" | "ghost"} ButtonVariant
 * @typedef {"default" | "icon"} ButtonSize
 * @typedef {import("react").ButtonHTMLAttributes<HTMLButtonElement>
 *   & Omit<import("react").AnchorHTMLAttributes<HTMLAnchorElement>, "type">
 *   & { variant?: ButtonVariant, size?: ButtonSize, href?: string }} ButtonProps
 */

/** @param {{ variant?: ButtonVariant, size?: ButtonSize, className?: string }} options */
export function buttonClass({ variant = "secondary", size = "default", className } = {}) {
  return cx(
    "agcs-button",
    variant === "primary" && "agcs-button--primary",
    variant === "ghost" && "agcs-button--ghost",
    size === "icon" && "agcs-button--icon",
    className,
  );
}

export const Button = forwardRef(
  /** @param {ButtonProps} props @param {import("react").ForwardedRef<HTMLButtonElement & HTMLAnchorElement>} ref */
  function Button({ variant = "secondary", size = "default", className, href, type, disabled, ...props }, ref) {
    const classes = buttonClass({ variant, size, className });
    if (href !== undefined) {
      // Un enlace deshabilitado no navega, no recibe el foco y no corre su onClick.
      if (disabled) {
        const { onClick: _onClick, ...still } = props;
        return <a {...still} ref={ref} className={classes} aria-disabled="true" tabIndex={-1} role="link" />;
      }
      return <a {...props} ref={ref} href={href} className={classes} />;
    }
    return <button {...props} ref={ref} type={type ?? "button"} disabled={disabled} className={classes} />;
  },
);
