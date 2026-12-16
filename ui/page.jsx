"use client";
// AGCS UI — Page v0.1 (16.12.2026). El marco de una pantalla: la barra de
// arriba, el encabezado de patrón fijo, la entrada de módulo sobre el grid,
// las secciones y las columnas. Una pantalla se arma con estas piezas y los
// componentes de ui/, sin CSS propio (docs/pantallas.md).
//
//   PageBar        barra superior dentro de SidebarInset: botón del lateral,
//                  el nombre de la sección (PageBarTitle, que se corta con
//                  puntos suspensivos si no cabe) o las migas y, a la
//                  derecha (PageBarEnd), el menú de cuenta.
//   PageBody       el contenido: borde lateral --space-page, arriba y abajo
//                  --space-section, y --space-section entre bloques.
//                  width="narrow" corta el contenido a 720 px: formularios,
//                  ajustes y texto.
//   PageHeader     patrón fijo (ux-rules.md §2): PageEyebrow «>> SECCIÓN ·
//                  contexto», PageTitle (display, el único h1), PageSubtitle,
//                  PageMeta y PageActions a la derecha.
//   ModuleEntry    la entrada de un módulo: el mismo encabezado sobre el grid
//                  de construcción, de borde a borde, con ModuleEntryIcon (el
//                  ícono de la librería de AGCS). Es uno de los cuatro lugares
//                  del grid (docs/grid.md §2); lo de abajo va plano. Va antes
//                  de PageBody, no adentro.
//   PageBack       Volver: botón con la flecha y el nombre corto del destino
//                  («← Bets»), nunca una flecha sola (ux-rules.md §6). Con
//                  `as`, el Link del router.
//   PageSection    una sección con PageSectionHeader, PageSectionTitle (h2) y
//                  PageSectionActions. aria-labelledby se arma solo.
//   PageToolbar    búsqueda y filtros de una lista: campos de 240 px como
//                  mínimo que pasan a la fila siguiente cuando no caben.
//   PageCentered   una columna de 400 px al centro: acceso y página que no
//                  existe. `screen` le da el alto de la ventana, fuera del
//                  marco de la app; ahí va como <main> (as="main").
//   PageColumns    contenido y lateral (PageAside): 2 a 1, en una columna
//                  bajo 960 px de ancho del contenedor (container query: el
//                  lateral abierto o contraído cuenta).
//
// Importa ui/page.css, ui/typography.css, ui/button.css y tokens/grid.css
// después de tokens/colors.css y tokens/spacing.css.
import { createContext, forwardRef, useContext, useId } from "react";
import { buttonClass } from "./button.jsx";
import { Chevron } from "./chevron.jsx";
import { cx } from "./utils.js";

/** @typedef {import("react").HTMLAttributes<HTMLElement>} Props */

export const PageBar = forwardRef(
  /** @param {Props} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function PageBar({ className, ...props }, ref) {
    return <header {...props} ref={ref} className={cx("agcs-page-bar", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function PageBarTitle({ className, ...props }) {
  return <span {...props} className={cx("agcs-h4", "agcs-page-bar__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageBarEnd({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-bar__end", className)} />;
}

export const PageBody = forwardRef(
  /**
   * @param {import("react").HTMLAttributes<HTMLDivElement> & { width?: "full" | "narrow" }} props
   * @param {import("react").ForwardedRef<HTMLDivElement>} ref
   */
  function PageBody({ width = "full", className, ...props }, ref) {
    return <div {...props} ref={ref} data-width={width} className={cx("agcs-page-body", className)} />;
  },
);

export const PageHeader = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PageHeader({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-page-header", className)} />;
  },
);

/**
 * El eyebrow: «>> SECCIÓN · contexto», en mono y mayúsculas. Con `highlight`,
 * el texto va sobre lime con su borde negro y el chevron queda en tinta. Solo
 * en una pantalla que no tiene otro lime, como el acceso (Max, 16.12.2026).
 * @param {import("react").HTMLAttributes<HTMLParagraphElement> & { highlight?: boolean }} props
 */
export function PageEyebrow({ className, children, highlight = false, ...props }) {
  return (
    <p {...props} className={cx("agcs-label agcs-page-header__eyebrow", className)}
      data-highlight={highlight || undefined}>
      <Chevron />
      <span className="agcs-page-header__eyebrow-text">{children}</span>
    </p>
  );
}

/** El título de la pantalla: el único h1. */
export const PageTitle = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLHeadingElement>} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function PageTitle({ className, ...props }, ref) {
    return <h1 {...props} ref={ref} className={cx("agcs-display agcs-page-header__title", className)} />;
  },
);

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function PageSubtitle({ className, ...props }) {
  return <p {...props} className={cx("agcs-subtitle agcs-page-header__subtitle", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function PageMeta({ className, ...props }) {
  return <p {...props} className={cx("agcs-page-header__meta", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-header__actions", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageHeaderContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-header__content", className)} />;
}

export const ModuleEntry = forwardRef(
  /** @param {Props} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function ModuleEntry({ className, ...props }, ref) {
    return <header {...props} ref={ref} className={cx("agcs-module-entry agcs-grid", className)} />;
  },
);

/** El ícono del módulo, de la librería de AGCS. Decorativo: el título ya dice qué es. */
export function ModuleEntryIcon({ className, ...props }) {
  return <div aria-hidden="true" {...props} className={cx("agcs-module-entry__icon", className)} />;
}

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

/**
 * Volver: la flecha y el nombre corto del destino. Con `as`, el Link del router.
 * @param {import("react").AnchorHTMLAttributes<HTMLAnchorElement> & { as?: import("react").ElementType, [key: string]: unknown }} props
 */
export const PageBack = forwardRef(function PageBack({ as: Component = "a", className, children, ...props }, ref) {
  return (
    <Component {...props} ref={ref} className={buttonClass({ className: cx("agcs-page-back", className) })}>
      <Arrow />
      <span><span className="agcs-page-back__hint">Volver a </span>{children}</span>
    </Component>
  );
});

const SectionContext = createContext(/** @type {string | null} */ (null));

export const PageSection = forwardRef(
  /** @param {Props} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function PageSection({ className, children, ...props }, ref) {
    const id = useId();
    return (
      <SectionContext.Provider value={id}>
        <section aria-labelledby={props["aria-label"] ? undefined : id} {...props} ref={ref}
          className={cx("agcs-page-section", className)}>
          {children}
        </section>
      </SectionContext.Provider>
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageSectionHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-section__header", className)} />;
}

/** El título de la sección: h2, con el id que nombra a la sección. */
export function PageSectionTitle({ className, id, ...props }) {
  const sectionId = useContext(SectionContext);
  return <h2 {...props} id={id ?? sectionId ?? undefined} className={cx("agcs-h3 agcs-page-section__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLParagraphElement>} props */
export function PageSectionDescription({ className, ...props }) {
  return <p {...props} className={cx("agcs-page-section__description", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageSectionActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-section__actions", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageToolbar({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-toolbar", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement> & { screen?: boolean, as?: import("react").ElementType }} props */
export function PageCentered({ screen = false, as: Component = "div", className, ...props }) {
  return <Component {...props} data-screen={screen || undefined} className={cx("agcs-page-centered", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PageColumns({ className, ...props }) {
  return <div {...props} className={cx("agcs-page-columns", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLElement>} props */
export function PageAside({ className, ...props }) {
  return <aside {...props} className={cx("agcs-page-columns__aside", className)} />;
}
