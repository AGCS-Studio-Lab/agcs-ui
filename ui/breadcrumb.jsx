// AGCS UI — Breadcrumb v0.1. Ruta de navegación: enlaces en tinta y
// subrayados (.agcs-link de ui/link.css), separados por el chevron >> de la
// marca en mono. La página actual va sin enlace, con aria-current="page".
// BreadcrumbLink acepta `as` para el Link de Next o de react-router.
// Importa ui/breadcrumb.css y ui/link.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Breadcrumb = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLElement>} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Breadcrumb({ className, ...props }, ref) {
    return <nav aria-label="Ruta" {...props} ref={ref} className={cx("agcs-breadcrumb", className)} />;
  },
);

export const BreadcrumbList = forwardRef(
  /** @param {import("react").OlHTMLAttributes<HTMLOListElement>} props @param {import("react").ForwardedRef<HTMLOListElement>} ref */
  function BreadcrumbList({ className, ...props }, ref) {
    return <ol {...props} ref={ref} className={cx("agcs-breadcrumb__list", className)} />;
  },
);

export const BreadcrumbItem = forwardRef(
  /** @param {import("react").LiHTMLAttributes<HTMLLIElement>} props @param {import("react").ForwardedRef<HTMLLIElement>} ref */
  function BreadcrumbItem({ className, ...props }, ref) {
    return <li {...props} ref={ref} className={cx("agcs-breadcrumb__item", className)} />;
  },
);

export const BreadcrumbLink = forwardRef(
  /**
   * @param {import("react").AnchorHTMLAttributes<HTMLAnchorElement> & { as?: import("react").ElementType, [key: string]: unknown }} props
   * @param {import("react").ForwardedRef<HTMLAnchorElement>} ref
   */
  function BreadcrumbLink({ className, as: Component = "a", ...props }, ref) {
    return <Component {...props} ref={ref} className={cx("agcs-link agcs-breadcrumb__link", className)} />;
  },
);

export const BreadcrumbPage = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLSpanElement>} props @param {import("react").ForwardedRef<HTMLSpanElement>} ref */
  function BreadcrumbPage({ className, ...props }, ref) {
    return <span aria-current="page" {...props} ref={ref} className={cx("agcs-breadcrumb__page", className)} />;
  },
);

/**
 * El chevron >> de la marca; children lo reemplaza.
 * @param {import("react").LiHTMLAttributes<HTMLLIElement>} props
 */
export function BreadcrumbSeparator({ className, children, ...props }) {
  return (
    <li role="presentation" aria-hidden="true" {...props} className={cx("agcs-breadcrumb__separator", className)}>
      {children ?? ">>"}
    </li>
  );
}

/**
 * Pasos ocultos de una ruta larga.
 * @param {import("react").HTMLAttributes<HTMLSpanElement>} props
 */
export function BreadcrumbEllipsis({ className, ...props }) {
  return (
    <span role="presentation" aria-hidden="true" {...props} className={cx("agcs-breadcrumb__ellipsis", className)}>
      …
    </span>
  );
}
