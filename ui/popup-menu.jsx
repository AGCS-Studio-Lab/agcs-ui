"use client";
// AGCS UI — PopupMenu v0.1. Las piezas comunes de ContextMenu y Menubar sobre
// Menu de Base UI (@base-ui/react): panel, opciones, casillas, radios,
// etiquetas, separadores, atajos y submenús. Las apps usan ContextMenu o
// Menubar; este archivo viaja con ellos.
//
// EXCEPCIÓN A LAS REGLAS: el único menú anclado de las apps es Menu de
// ui/disclosure.jsx, para enlaces y acciones de cuenta (ux-rules.md §6). Estas
// piezas existen para que la librería cubra el catálogo de shadcn; usarlas en
// una app pide una entrada en `allow` de agcs-toggles.json con su motivo
// (regla `agcs-exception`).
//
// Panel en superficie con borde de tinta, radio 0, sin sombra. Opciones de
// 44 px; la resaltada (teclado o puntero) se invierte: fondo de tinta y texto
// en superficie, como MenuItem de ui/disclosure.css. Casillas y radios
// cuadrados de 16 px. Atajos en mono a la derecha. Entra y sale por opacidad
// en 160 ms. Importa ui/popup-menu.css después de tokens/colors.css.
import { createContext, forwardRef, useContext } from "react";
import { Menu } from "@base-ui/react/menu";
import { cx, withClass } from "./utils.js";

/** Dentro de un grupo la etiqueta nombra al grupo; afuera es solo texto. */
const InGroup = createContext(false);

/**
 * El panel: portal, posición y popup. `positioner` cambia la pieza de
 * posición (ContextMenu usa la suya, que se ancla al puntero).
 * @typedef {import("@base-ui/react/menu").Menu.Popup.Props & {
 *   side?: import("@base-ui/react/menu").Menu.Positioner.Props["side"],
 *   align?: import("@base-ui/react/menu").Menu.Positioner.Props["align"],
 *   sideOffset?: number,
 *   alignOffset?: number,
 *   positioner?: import("react").ElementType,
 *   container?: import("@base-ui/react/menu").Menu.Portal.Props["container"],
 * }} PopupMenuContentProps
 */
export const PopupMenuContent = forwardRef(
  /** @param {PopupMenuContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuContent({ className, side, align = "start", sideOffset = 8, alignOffset = 0,
    positioner: Positioner = Menu.Positioner, container, ...props }, ref) {
    return (
      <Menu.Portal container={container}>
        <Positioner className="agcs-popup-menu-positioner" side={side} align={align} sideOffset={sideOffset}
          alignOffset={alignOffset}>
          <Menu.Popup {...props} ref={ref} className={withClass("agcs-popup-menu", className)} />
        </Positioner>
      </Menu.Portal>
    );
  },
);

/** Panel de un submenú: a la derecha de su opción, alineado arriba. */
export const PopupMenuSubContent = forwardRef(
  /** @param {PopupMenuContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuSubContent({ side = "inline-end", sideOffset = 0, alignOffset = -5, ...props }, ref) {
    return <PopupMenuContent {...props} ref={ref} side={side} sideOffset={sideOffset} alignOffset={alignOffset} />;
  },
);

/**
 * Una opción. `variant="destructive"` la escribe en rojo de error; `inset`
 * la alinea con las que llevan casilla.
 * @typedef {import("@base-ui/react/menu").Menu.Item.Props & {
 *   variant?: "default" | "destructive",
 *   inset?: boolean,
 * }} PopupMenuItemProps
 */
export const PopupMenuItem = forwardRef(
  /** @param {PopupMenuItemProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuItem({ className, variant = "default", inset = false, ...props }, ref) {
    return (
      <Menu.Item {...props} ref={ref} data-variant={variant} data-inset={inset || undefined}
        className={withClass("agcs-popup-menu__item", className)} />
    );
  },
);

/** Opción con casilla: `checked` y `onCheckedChange`. No cierra el menú. */
export const PopupMenuCheckboxItem = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.CheckboxItem.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuCheckboxItem({ className, children, ...props }, ref) {
    return (
      <Menu.CheckboxItem {...props} ref={ref}
        className={withClass("agcs-popup-menu__item agcs-popup-menu__item--check", className)}>
        <span className="agcs-popup-menu__box" aria-hidden="true" />
        {children}
      </Menu.CheckboxItem>
    );
  },
);

/** Grupo de radios: `value` y `onValueChange`. */
export const PopupMenuRadioGroup = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.RadioGroup.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuRadioGroup({ className, ...props }, ref) {
    return (
      <InGroup.Provider value={true}>
        <Menu.RadioGroup {...props} ref={ref} className={withClass("agcs-popup-menu__group", className)} />
      </InGroup.Provider>
    );
  },
);

/** Opción de un grupo de radios. No cierra el menú. */
export const PopupMenuRadioItem = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.RadioItem.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuRadioItem({ className, children, ...props }, ref) {
    return (
      <Menu.RadioItem {...props} ref={ref}
        className={withClass("agcs-popup-menu__item agcs-popup-menu__item--radio", className)}>
        <span className="agcs-popup-menu__box" aria-hidden="true" />
        {children}
      </Menu.RadioItem>
    );
  },
);

/** Grupo de opciones; su etiqueta lo nombra. */
export const PopupMenuGroup = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.Group.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuGroup({ className, ...props }, ref) {
    return (
      <InGroup.Provider value={true}>
        <Menu.Group {...props} ref={ref} className={withClass("agcs-popup-menu__group", className)} />
      </InGroup.Provider>
    );
  },
);

/**
 * Etiqueta mono en mayúsculas. Dentro de un grupo, lo nombra.
 * @param {import("react").HTMLAttributes<HTMLDivElement> & { inset?: boolean }} props
 */
export function PopupMenuLabel({ className, inset = false, ...props }) {
  const grouped = useContext(InGroup);
  const classes = cx("agcs-popup-menu__label", className);
  if (grouped) return <Menu.GroupLabel {...props} data-inset={inset || undefined} className={classes} />;
  return <div {...props} data-inset={inset || undefined} className={classes} />;
}

export const PopupMenuSeparator = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.Separator.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuSeparator({ className, ...props }, ref) {
    return <Menu.Separator {...props} ref={ref} className={withClass("agcs-popup-menu__separator", className)} />;
  },
);

/** Atajo de teclado a la derecha de la opción. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function PopupMenuShortcut({ className, ...props }) {
  return <span {...props} className={cx("agcs-popup-menu__shortcut", className)} />;
}

export const PopupMenuSub = Menu.SubmenuRoot;

/** La opción que abre un submenú, con el chevron a la derecha. */
export const PopupMenuSubTrigger = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.SubmenuTrigger.Props & { inset?: boolean }} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopupMenuSubTrigger({ className, children, inset = false, ...props }, ref) {
    return (
      <Menu.SubmenuTrigger {...props} ref={ref} data-inset={inset || undefined}
        className={withClass("agcs-popup-menu__item agcs-popup-menu__sub-trigger", className)}>
        {children}
        <ChevronRight />
      </Menu.SubmenuTrigger>
    );
  },
);

function ChevronRight() {
  return (
    <svg className="agcs-popup-menu__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
