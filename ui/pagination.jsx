// AGCS UI — Pagination v0.1. Paginación con los botones de ui/button.css.
//
//   PaginationLink      página de 44 × 44; isActive la pone en tinta con texto
//                       en superficie y aria-current="page".
//   PaginationPrevious  botones de ícono de 44 × 44 con borde y chevron,
//   PaginationNext      aria-label «Página anterior» / «Página siguiente» y el
//                       mismo texto como tooltip (data-tip), que también sale
//                       con el foco (ux-rules.md §6). En el primer y el último
//                       paso, el que no aplica va con disabled: queda a 0.4.
//
// Con `href` son enlaces (aceptan `as` para el Link del router); sin `href`,
// botones con onClick. Importa ui/pagination.css y ui/button.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

export const Pagination = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLElement>} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Pagination({ className, ...props }, ref) {
    return <nav aria-label="Paginación" {...props} ref={ref} className={cx("agcs-pagination", className)} />;
  },
);

export const PaginationContent = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLUListElement>} props @param {import("react").ForwardedRef<HTMLUListElement>} ref */
  function PaginationContent({ className, ...props }, ref) {
    return <ul {...props} ref={ref} className={cx("agcs-pagination__content", className)} />;
  },
);

export const PaginationItem = forwardRef(
  /** @param {import("react").LiHTMLAttributes<HTMLLIElement>} props @param {import("react").ForwardedRef<HTMLLIElement>} ref */
  function PaginationItem({ className, ...props }, ref) {
    return <li {...props} ref={ref} className={cx("agcs-pagination__item", className)} />;
  },
);

/**
 * @typedef {import("react").AnchorHTMLAttributes<HTMLAnchorElement>
 *   & import("react").ButtonHTMLAttributes<HTMLButtonElement>
 *   & { as?: import("react").ElementType, disabled?: boolean, [key: string]: unknown }} PaginationControlProps
 */

/**
 * Enlace si hay `href` o `as`; botón si no. Deshabilitado: el enlace pierde
 * el href y el foco, el botón usa `disabled`.
 * @param {PaginationControlProps & { className: string }} props
 * @param {import("react").ForwardedRef<HTMLAnchorElement & HTMLButtonElement>} ref
 */
function control({ as, href, disabled = false, type, ...props }, ref) {
  if (as !== undefined || href !== undefined) {
    if (disabled) {
      // Un <a> sin destino: sin el Link del router, su `to` ni su onClick, no navega ni corre nada.
      const { onClick: _onClick, to: _to, replace: _replace, state: _state, prefetch: _prefetch, scroll: _scroll,
        relative: _relative, reloadDocument: _reload, preventScrollReset: _keep, ...still } = props;
      return <a {...still} ref={ref} role="link" aria-disabled="true" tabIndex={-1} />;
    }
    const Component = as ?? "a";
    return <Component {...props} ref={ref} href={href} />;
  }
  return <button {...props} ref={ref} type={type ?? "button"} disabled={disabled} />;
}

export const PaginationLink = forwardRef(
  /** @param {PaginationControlProps & { isActive?: boolean }} props @param {import("react").ForwardedRef<HTMLAnchorElement & HTMLButtonElement>} ref */
  function PaginationLink({ className, isActive = false, ...props }, ref) {
    return control({
      "aria-current": isActive ? "page" : undefined,
      ...props,
      "data-active": isActive || undefined,
      className: cx("agcs-button agcs-button--icon agcs-button--ghost agcs-pagination__link", className),
    }, ref);
  },
);

export const PaginationPrevious = forwardRef(
  /** @param {PaginationControlProps & { label?: string }} props @param {import("react").ForwardedRef<HTMLAnchorElement & HTMLButtonElement>} ref */
  function PaginationPrevious({ className, label = "Página anterior", children, ...props }, ref) {
    return control({
      "aria-label": label,
      "data-tip": label,
      "data-tip-align": "start",
      ...props,
      className: cx("agcs-button agcs-button--icon agcs-pagination__previous", className),
      children: children ?? <Chevron direction="left" />,
    }, ref);
  },
);

export const PaginationNext = forwardRef(
  /** @param {PaginationControlProps & { label?: string }} props @param {import("react").ForwardedRef<HTMLAnchorElement & HTMLButtonElement>} ref */
  function PaginationNext({ className, label = "Página siguiente", children, ...props }, ref) {
    return control({
      "aria-label": label,
      "data-tip": label,
      "data-tip-align": "end",
      ...props,
      className: cx("agcs-button agcs-button--icon agcs-pagination__next", className),
      children: children ?? <Chevron direction="right" />,
    }, ref);
  },
);

/**
 * Páginas que no se muestran. El lector de pantalla lee «Más páginas».
 * @param {import("react").HTMLAttributes<HTMLSpanElement>} props
 */
export function PaginationEllipsis({ className, ...props }) {
  return (
    <span {...props} className={cx("agcs-pagination__ellipsis", className)}>
      <span aria-hidden="true">…</span>
      <span className="agcs-pagination__sr">Más páginas</span>
    </span>
  );
}

/** @param {{ direction: "left" | "right" }} props */
function Chevron({ direction }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true">
      <path d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}
