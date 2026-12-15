"use client";
// AGCS UI — Drawer v0.1. Panel que sale desde abajo, sobre Drawer de Base UI
// (@base-ui/react). Se cierra deslizándolo hacia abajo, con Escape o con un
// botón.
//
// EXCEPCIÓN A LAS REGLAS: las apps de AGCS no abren popups ni modales para
// contenido (ux-rules.md §6, AGENTS.md de management); en móvil, la navegación
// es el Menu anclado de ui/disclosure.jsx y el contenido va en la página. Este
// componente existe para que la librería cubra el catálogo de shadcn; usarlo
// en una app pide una entrada en `allow` de agcs-toggles.json con su motivo
// (regla `agcs-exception`).
//
// Superficie con borde de tinta arriba, radio 0, sin sombra, y el tirador
// como una barra de 40 × 4 px en --ink-3. La página se cubre con la
// superficie a 0.8. Sube en 240 ms con la curva de marca y sigue el dedo al
// deslizar. Botones de ui/button.css. Importa ui/drawer.css y ui/button.css
// después de tokens/colors.css.
import { forwardRef } from "react";
import { Drawer as Base } from "@base-ui/react/drawer";
import { cx, withClass } from "./utils.js";

export const Drawer = Base.Root;
export const DrawerPortal = Base.Portal;

/** Botón que abre el panel. Secundario por defecto; `render` lo reemplaza. */
export const DrawerTrigger = forwardRef(
  /** @param {import("@base-ui/react/drawer").Drawer.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function DrawerTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/** Botón que cierra el panel. Secundario por defecto. */
export const DrawerClose = forwardRef(
  /** @param {import("@base-ui/react/drawer").Drawer.Close.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function DrawerClose({ className, ...props }, ref) {
    return <Base.Close {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/**
 * El panel: portal, fondo, viewport, popup con el tirador y el contenido.
 * @typedef {import("@base-ui/react/drawer").Drawer.Popup.Props & {
 *   container?: import("@base-ui/react/drawer").Drawer.Portal.Props["container"],
 * }} DrawerContentProps
 */
export const DrawerContent = forwardRef(
  /** @param {DrawerContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function DrawerContent({ className, children, container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Backdrop className="agcs-drawer-overlay" />
        <Base.Viewport className="agcs-drawer-viewport">
          <Base.Popup {...props} ref={ref} className={withClass("agcs-drawer", className)}>
            <span className="agcs-drawer__handle" aria-hidden="true" />
            <Base.Content className="agcs-drawer__content">{children}</Base.Content>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function DrawerHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-drawer__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function DrawerFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-drawer__footer", className)} />;
}

export const DrawerTitle = forwardRef(
  /** @param {import("@base-ui/react/drawer").Drawer.Title.Props} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function DrawerTitle({ className, ...props }, ref) {
    return <Base.Title {...props} ref={ref} className={withClass("agcs-drawer__title", className)} />;
  },
);

export const DrawerDescription = forwardRef(
  /** @param {import("@base-ui/react/drawer").Drawer.Description.Props} props @param {import("react").ForwardedRef<HTMLParagraphElement>} ref */
  function DrawerDescription({ className, ...props }, ref) {
    return <Base.Description {...props} ref={ref} className={withClass("agcs-drawer__description", className)} />;
  },
);
