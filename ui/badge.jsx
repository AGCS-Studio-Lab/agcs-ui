// AGCS UI — Badge v0.1. Etiqueta corta: mono 12 px, 24 px de alto, sin radio.
//
//   variant  "outline" (por defecto): borde de tinta, texto en tinta.
//            "solid": tinta con texto en superficie.
//            "muted": fondo gris (--grid), para lo secundario.
//            "ok" | "warn" | "risk": los estados de la app (On-track, En
//            riesgo, Guardrail cruzado). El texto escrito dice el estado y el
//            color lo refuerza: nunca un badge de estado sin texto.
//            "highlight": lime con borde negro. Es el lime del grupo: uno por
//            grupo, tres por pantalla como máximo (docs/color.md §2).
//
// Importa ui/badge.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {"outline" | "solid" | "muted" | "ok" | "warn" | "risk" | "highlight"} BadgeVariant
 * @typedef {import("react").HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }} BadgeProps
 */

export const Badge = forwardRef(
  /** @param {BadgeProps} props @param {import("react").ForwardedRef<HTMLSpanElement>} ref */
  function Badge({ className, variant = "outline", ...props }, ref) {
    return <span {...props} ref={ref} data-variant={variant} className={cx("agcs-badge", `agcs-badge--${variant}`, className)} />;
  },
);
