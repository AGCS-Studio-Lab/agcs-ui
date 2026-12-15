// AGCS UI — Card v0.1. Un bloque con borde fino en --rule, sin sombra ni
// radio: la jerarquía va por espacio, hairline y tipografía (ux-rules.md §2).
// CardTitle en N27; CardAction va arriba a la derecha del encabezado.
// Una tarjeta que abre algo lleva .agcs-open de ui/open.css en su enlace.
// Importa ui/card.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Card = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Card({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-card", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardTitle({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardDescription({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardAction({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__action", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__content", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function CardFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-card__footer", className)} />;
}
