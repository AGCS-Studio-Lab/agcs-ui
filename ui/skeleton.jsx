// AGCS UI — Skeleton v0.1. El estado de carga por defecto: un bloque gris
// (--grid) con la forma de lo que viene. Sin animación: ni shimmer ni pulso
// (ux-rules.md §4). Es decorativo; el contenedor que carga lleva
// aria-busy="true". Importa ui/skeleton.css después de tokens/colors.css.
import { cx } from "./utils.js";

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" {...props} className={cx("agcs-skeleton", className)} />;
}
