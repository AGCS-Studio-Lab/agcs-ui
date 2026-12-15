// AGCS UI — Spinner v0.1. Indicador de una acción en curso: un cuadrado que
// gira en currentColor, con dos lados marcados sobre el contorno tenue.
//
// El estado de carga por defecto de una pantalla o una sección es Skeleton,
// no un spinner giratorio (ux-rules.md §4). Spinner es solo para una acción
// en curso, como un botón que guarda. Con prefers-reduced-motion queda
// quieto. Es role="status" con aria-label «Cargando».
// Importa ui/spinner.css después de tokens/colors.css.
import { cx } from "./utils.js";

/**
 * @typedef {import("react").SVGAttributes<SVGSVGElement> & { size?: number }} SpinnerProps
 */

/** @param {SpinnerProps} props */
export function Spinner({ className, size = 16, ...props }) {
  return (
    <svg role="status" aria-label="Cargando" {...props} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"
      className={cx("agcs-spinner", className)}>
      <rect className="agcs-spinner__track" x="4" y="4" width="16" height="16" />
      <path d="M4 4h16v16" />
    </svg>
  );
}
