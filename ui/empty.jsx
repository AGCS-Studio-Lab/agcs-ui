// AGCS UI — Empty v0.1. Estado vacío: nunca una pantalla en blanco. Dice por
// qué está vacío y da una acción (ux-rules.md §4). Va sobre el grid de
// construcción (.agcs-grid de tokens/grid.css): es uno de los cuatro lugares
// donde va (docs/grid.md).
//
// La acción la pone la app en EmptyContent con Button variant="primary": es
// el elemento lime de la vista y toma el lime con su borde negro desde
// ui/empty.css, sin otra clase (Max, 16.12.2026). Una sola acción.
// EmptyMedia variant="icon" encierra un ícono de 44 px.
// Importa ui/empty.css y tokens/grid.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Empty = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Empty({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-empty agcs-grid", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function EmptyHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-empty__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement> & { variant?: "default" | "icon" }} props */
export function EmptyMedia({ className, variant = "default", ...props }) {
  return <div {...props} data-variant={variant} className={cx("agcs-empty__media", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function EmptyTitle({ className, ...props }) {
  return <div {...props} className={cx("agcs-empty__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function EmptyDescription({ className, ...props }) {
  return <p {...props} className={cx("agcs-empty__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function EmptyContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-empty__content", className)} />;
}
