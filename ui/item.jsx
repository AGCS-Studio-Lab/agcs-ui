// AGCS UI — Item v0.1. Una fila de contenido: medio (ícono o imagen), título,
// descripción y acciones. variant "default" | "outline" (borde --rule) |
// "muted" (fondo --surface-2).
//
// Con `href` (o con `as`, para el Link del router) la fila entera es un
// enlace con .agcs-open de ui/open.css: se invierte en hover y foco, sin
// animación (Max, 09.12.2026). Dentro de una fila que abre algo, usa roles y
// no pongas otros enlaces ni botones.
// Importa ui/item.css y ui/open.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLElement> & {
 *   variant?: "default" | "outline" | "muted",
 *   as?: import("react").ElementType,
 *   href?: string,
 *   [key: string]: unknown,
 * }} ItemProps
 */

export const Item = forwardRef(
  /** @param {ItemProps} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Item({ className, variant = "default", as, ...props }, ref) {
    const Component = as ?? (props.href !== undefined ? "a" : "div");
    const opens = Component !== "div";
    return (
      <Component {...props} ref={ref} data-variant={variant}
        className={cx("agcs-item", `agcs-item--${variant}`, opens && "agcs-open", className)} />
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement> & { variant?: "default" | "icon" | "image" }} props */
export function ItemMedia({ className, variant = "default", ...props }) {
  return <div {...props} data-variant={variant} className={cx("agcs-item__media", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ItemContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-item__content", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ItemTitle({ className, ...props }) {
  return <div {...props} className={cx("agcs-item__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function ItemDescription({ className, ...props }) {
  return <p {...props} className={cx("agcs-item__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ItemActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-item__actions", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ItemGroup({ className, ...props }) {
  return <div role="list" {...props} className={cx("agcs-item-group", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ItemSeparator({ className, ...props }) {
  return <div role="none" {...props} className={cx("agcs-item-separator", className)} />;
}
