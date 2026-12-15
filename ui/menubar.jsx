"use client";
// AGCS UI — Menubar v0.1. Barra de menús de escritorio (Archivo, Editar, Ver)
// sobre Menubar y Menu de Base UI (@base-ui/react). Las piezas de cada menú
// salen de ui/popup-menu.jsx.
//
// EXCEPCIÓN A LAS REGLAS: el único menú anclado de las apps es Menu de
// ui/disclosure.jsx, para enlaces y acciones de cuenta (ux-rules.md §6); las
// acciones de una pantalla van como botones visibles. Este componente existe
// para que la librería cubra el catálogo de shadcn; usarlo en una app pide
// una entrada en `allow` de agcs-toggles.json con su motivo (regla
// `agcs-exception`).
//
// Barra de 44 px con línea fina abajo. El botón de cada menú se invierte en
// hover, con el foco y con su menú abierto (fondo de tinta, texto en
// superficie) en 160 ms. Las flechas recorren la barra. Importa
// ui/menubar.css y ui/popup-menu.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Menubar as BaseBar } from "@base-ui/react/menubar";
import { Menu } from "@base-ui/react/menu";
import {
  PopupMenuCheckboxItem, PopupMenuContent, PopupMenuGroup, PopupMenuItem, PopupMenuLabel, PopupMenuRadioGroup,
  PopupMenuRadioItem, PopupMenuSeparator, PopupMenuShortcut, PopupMenuSub, PopupMenuSubContent, PopupMenuSubTrigger,
} from "./popup-menu.jsx";
import { withClass } from "./utils.js";

/** La barra. `aria-label` la nombra cuando hay más de una. */
export const Menubar = forwardRef(
  /** @param {import("@base-ui/react/menubar").Menubar.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Menubar({ className, ...props }, ref) {
    return <BaseBar {...props} ref={ref} className={withClass("agcs-menubar", className)} />;
  },
);

/** Un menú de la barra: su botón y su panel. */
export const MenubarMenu = Menu.Root;

export const MenubarTrigger = forwardRef(
  /** @param {import("@base-ui/react/menu").Menu.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function MenubarTrigger({ className, ...props }, ref) {
    return <Menu.Trigger {...props} ref={ref} className={withClass("agcs-menubar__trigger", className)} />;
  },
);

/** El panel, debajo de su botón y alineado a la izquierda. */
export const MenubarContent = forwardRef(
  /** @param {import("./popup-menu.jsx").PopupMenuContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function MenubarContent({ align = "start", sideOffset = 4, ...props }, ref) {
    return <PopupMenuContent {...props} ref={ref} align={align} sideOffset={sideOffset} />;
  },
);

export const MenubarSubContent = PopupMenuSubContent;
export const MenubarItem = PopupMenuItem;
export const MenubarCheckboxItem = PopupMenuCheckboxItem;
export const MenubarRadioGroup = PopupMenuRadioGroup;
export const MenubarRadioItem = PopupMenuRadioItem;
export const MenubarLabel = PopupMenuLabel;
export const MenubarSeparator = PopupMenuSeparator;
export const MenubarShortcut = PopupMenuShortcut;
export const MenubarGroup = PopupMenuGroup;
export const MenubarSub = PopupMenuSub;
export const MenubarSubTrigger = PopupMenuSubTrigger;
