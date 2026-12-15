"use client";
// AGCS UI — Sidebar v0.1. El menú lateral de las apps, con el ítem de
// navegación de ux-rules.md §6 (Max, 09.12.2026): filas de 44 px; en hover y
// con el foco se invierten, fondo de tinta y texto en superficie, en 160 ms,
// y el ícono con ellas. El destino elegido (`isActive`, que pone
// aria-current="page") va en lime con su marca negra de 4 px a la izquierda y
// no cambia con el hover ni el foco: es el lime del grupo del menú. Este
// SidebarMenuButton es el `NavItem` de cada app.
//
// Se contrae a 56 px: quedan los íconos, el texto pasa a ser solo para el
// lector de pantalla y el nombre aparece como tooltip. Borde derecho de 1 px.
// En móvil no hay panel lateral superpuesto: bajo 768 px el lateral se oculta
// y la barra usa el Menu de ui/disclosure.jsx con anchor="parent".
//
// Botón de contraer: botón de ícono de ui/button.css. Importa ui/sidebar.css y
// ui/button.css después de tokens/colors.css.
import { createContext, forwardRef, useCallback, useContext, useId, useState } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {object} SidebarState
 * @property {boolean} open
 * @property {"expanded" | "collapsed"} state
 * @property {(next: boolean) => void} setOpen
 * @property {() => void} toggle
 * @property {string} sidebarId
 */

/** @type {import("react").Context<SidebarState | null>} */
const SidebarContext = createContext(/** @type {SidebarState | null} */ (null));

/** El estado del lateral: open, state ("expanded" | "collapsed"), setOpen y toggle. */
export function useSidebar() {
  const state = useContext(SidebarContext);
  if (!state) throw new Error("useSidebar va dentro de <SidebarProvider>.");
  return state;
}

/**
 * @typedef {object} ProviderOwnProps
 * @property {boolean} [open] Abierto (expandido), controlado. Úsalo con onOpenChange.
 * @property {boolean} [defaultOpen] Abierto al inicio, sin controlar. Por defecto true.
 * @property {(open: boolean) => void} [onOpenChange]
 */
export const SidebarProvider = forwardRef(
  /** @param {ProviderOwnProps & import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function SidebarProvider({ open: openProp, defaultOpen = true, onOpenChange, className, children, ...rest }, ref) {
    const [own, setOwn] = useState(defaultOpen);
    const controlled = openProp !== undefined;
    const open = controlled ? openProp : own;
    const sidebarId = useId();
    const setOpen = useCallback((/** @type {boolean} */ next) => {
      if (!controlled) setOwn(next);
      onOpenChange?.(next);
    }, [controlled, onOpenChange]);
    const state = open ? "expanded" : "collapsed";
    return (
      <SidebarContext.Provider value={{ open, state, setOpen, toggle: () => setOpen(!open), sidebarId }}>
        <div {...rest} ref={ref} className={cx("agcs-sidebar-wrapper", className)} data-state={state}>{children}</div>
      </SidebarContext.Provider>
    );
  },
);

export const Sidebar = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLElement>} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Sidebar({ className, children, ...rest }, ref) {
    const { state, sidebarId } = useSidebar();
    return (
      <aside id={sidebarId} {...rest} ref={ref} className={cx("agcs-sidebar", className)} data-state={state}>
        {children}
      </aside>
    );
  },
);

/** @param {string} base @param {string} display */
function part(base, display, tag = "div") {
  const Part = forwardRef(
    /** @param {import("react").HTMLAttributes<HTMLElement>} props @param {import("react").ForwardedRef<HTMLElement>} ref */
    function SidebarPart({ className, ...rest }, ref) {
      const Tag = /** @type {"div"} */ (tag);
      return <Tag {...rest} ref={/** @type {any} */ (ref)} className={cx(base, className)} />;
    },
  );
  Part.displayName = display;
  return Part;
}

export const SidebarHeader = part("agcs-sidebar__header", "SidebarHeader");
export const SidebarContent = part("agcs-sidebar__content", "SidebarContent");
export const SidebarFooter = part("agcs-sidebar__footer", "SidebarFooter");
export const SidebarGroup = part("agcs-sidebar__group", "SidebarGroup");
export const SidebarGroupContent = part("agcs-sidebar__group-content", "SidebarGroupContent");
export const SidebarMenu = part("agcs-sidebar__menu", "SidebarMenu", "ul");
export const SidebarMenuItem = part("agcs-sidebar__item", "SidebarMenuItem", "li");
export const SidebarInset = part("agcs-sidebar-inset", "SidebarInset", "main");

/** Etiqueta mono corta sobre un grupo. Contraído, queda solo para el lector de pantalla. */
export const SidebarGroupLabel = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function SidebarGroupLabel({ className, ...rest }, ref) {
    return <div {...rest} ref={ref} className={cx("agcs-label agcs-sidebar__group-label", className)} />;
  },
);

/** Línea fina entre grupos. */
export function SidebarSeparator({ className }) {
  return <div role="separator" className={cx("agcs-sidebar__separator", className)} />;
}

/**
 * El ítem de navegación (`NavItem`).
 * @typedef {object} MenuButtonOwnProps
 * @property {boolean} [isActive] El destino elegido: lime con marca negra y aria-current="page".
 * @property {import("react").ReactNode} [icon] Ícono de la librería de AGCS o de Lucide a 1.5 px, en currentColor.
 * @property {string} [tooltip] Nombre para el tooltip cuando el lateral está contraído. Por defecto, el texto del ítem.
 * @property {import("react").ElementType} [as] Elemento o componente: "a" con href, el Link de Next o de react-router.
 * @property {string} [href] Con href, sin `as`, es un <a>.
 */
export const SidebarMenuButton = forwardRef(
  /** @param {MenuButtonOwnProps & Record<string, any>} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function SidebarMenuButton({ isActive = false, icon, tooltip, as, href, className, children, ...rest }, ref) {
    const Component = as ?? (href !== undefined ? "a" : "button");
    const tip = tooltip ?? (typeof children === "string" ? children : undefined);
    return (
      <Component {...(Component === "button" ? { type: "button" } : null)} {...rest} ref={ref}
        {...(href !== undefined ? { href } : null)}
        className={cx("agcs-sidebar__button", className)} aria-current={isActive ? "page" : undefined}
        data-tip={tip}>
        {icon ? <span className="agcs-sidebar__icon" aria-hidden="true">{icon}</span> : null}
        <span className="agcs-sidebar__label">{children}</span>
      </Component>
    );
  },
);

/** Un número al final del ítem (pendientes). Contraído, se oculta. */
export function SidebarMenuBadge({ className, ...rest }) {
  return <span {...rest} className={cx("agcs-sidebar__badge", className)} />;
}

function PanelIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true" focusable="false">
      <path d="M3 4h18v16H3zM9 4v16" />
    </svg>
  );
}

/** Contrae o expande el lateral. Botón de ícono de 44 × 44 con tooltip. */
export const SidebarTrigger = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function SidebarTrigger({ className, onClick, ...rest }, ref) {
    const { open, toggle, sidebarId } = useSidebar();
    const label = open ? "Contraer menú" : "Expandir menú";
    return (
      <button type="button" {...rest} ref={ref} aria-label={label} data-tip={label} aria-expanded={open}
        aria-controls={sidebarId} className={cx("agcs-button agcs-button--icon agcs-button--ghost agcs-sidebar__trigger", className)}
        onClick={(event) => { onClick?.(event); if (!event.defaultPrevented) toggle(); }}>
        <PanelIcon />
      </button>
    );
  },
);

/** Borde del lateral que también contrae y expande, para el puntero. Fuera del orden de Tab: el SidebarTrigger ya lo hace. */
export function SidebarRail({ className }) {
  const { open, toggle } = useSidebar();
  return (
    <button type="button" tabIndex={-1} aria-label={open ? "Contraer menú" : "Expandir menú"}
      className={cx("agcs-sidebar__rail", className)} onClick={toggle} />
  );
}
