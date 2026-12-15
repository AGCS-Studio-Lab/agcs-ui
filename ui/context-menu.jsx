"use client";
// AGCS UI — ContextMenu v0.1. Menú del clic derecho (o pulsación larga) sobre
// un área, sobre ContextMenu de Base UI (@base-ui/react). Las piezas salen de
// ui/popup-menu.jsx.
//
// EXCEPCIÓN A LAS REGLAS: el único menú anclado de las apps es Menu de
// ui/disclosure.jsx, para enlaces y acciones de cuenta (ux-rules.md §6), y un
// menú que solo aparece con el clic derecho esconde acciones: nadie sabe que
// están ahí. Toda acción del menú contextual tiene que existir también como
// botón visible. Este componente existe para que la librería cubra el
// catálogo de shadcn; usarlo en una app pide una entrada en `allow` de
// agcs-toggles.json con su motivo (regla `agcs-exception`).
//
// Importa ui/popup-menu.css después de tokens/colors.css.
import { forwardRef } from "react";
import { ContextMenu as Base } from "@base-ui/react/context-menu";
import {
  PopupMenuCheckboxItem, PopupMenuContent, PopupMenuGroup, PopupMenuItem, PopupMenuLabel, PopupMenuRadioGroup,
  PopupMenuRadioItem, PopupMenuSeparator, PopupMenuShortcut, PopupMenuSub, PopupMenuSubContent, PopupMenuSubTrigger,
} from "./popup-menu.jsx";
import { withClass } from "./utils.js";

export const ContextMenu = Base.Root;

/** El área que abre el menú con el clic derecho o una pulsación larga. */
export const ContextMenuTrigger = forwardRef(
  /** @param {import("@base-ui/react/context-menu").ContextMenu.Trigger.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ContextMenuTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-context-menu__trigger", className)} />;
  },
);

/** El panel, junto al puntero. */
export const ContextMenuContent = forwardRef(
  /** @param {import("./popup-menu.jsx").PopupMenuContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ContextMenuContent({ sideOffset = 0, ...props }, ref) {
    return <PopupMenuContent {...props} ref={ref} sideOffset={sideOffset} positioner={Base.Positioner} />;
  },
);

/** El panel de un submenú. */
export const ContextMenuSubContent = forwardRef(
  /** @param {import("./popup-menu.jsx").PopupMenuContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ContextMenuSubContent(props, ref) {
    return <PopupMenuSubContent {...props} ref={ref} positioner={Base.Positioner} />;
  },
);

export const ContextMenuItem = PopupMenuItem;
export const ContextMenuCheckboxItem = PopupMenuCheckboxItem;
export const ContextMenuRadioGroup = PopupMenuRadioGroup;
export const ContextMenuRadioItem = PopupMenuRadioItem;
export const ContextMenuLabel = PopupMenuLabel;
export const ContextMenuSeparator = PopupMenuSeparator;
export const ContextMenuShortcut = PopupMenuShortcut;
export const ContextMenuGroup = PopupMenuGroup;
export const ContextMenuSub = PopupMenuSub;
export const ContextMenuSubTrigger = PopupMenuSubTrigger;
