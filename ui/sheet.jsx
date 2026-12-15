"use client";
// AGCS UI — Sheet v0.1. Panel lateral sobre Dialog de Base UI (@base-ui/react).
//
// EXCEPCIÓN A LAS REGLAS: las apps de AGCS no abren popups ni modales para
// contenido (ux-rules.md §6, AGENTS.md de management): el detalle de un
// registro o un formulario va en la página o en un Disclosure, y el menú
// móvil es el Menu anclado de ui/disclosure.jsx. Este componente existe para
// que la librería cubra el catálogo de shadcn; usarlo en una app pide una
// entrada en `allow` de agcs-toggles.json con su motivo (regla
// `agcs-exception`).
//
// `side`: "right" (por defecto), "left", "top" o "bottom". A los lados, el
// panel va a todo el alto con ancho min(420px, 100vw); arriba y abajo, a todo
// el ancho. Superficie con borde de tinta del lado de adentro, radio 0, sin
// sombra, sobre la página cubierta con la superficie a 0.8. Entra y sale por
// opacidad en 160 ms. Botones de ui/button.css. Importa ui/sheet.css y
// ui/button.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Dialog as Base } from "@base-ui/react/dialog";
import { cx, withClass } from "./utils.js";

export const Sheet = Base.Root;
export const SheetPortal = Base.Portal;

/** Botón que abre el panel. Secundario por defecto; `render` lo reemplaza. */
export const SheetTrigger = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function SheetTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/** Botón que cierra el panel. Secundario por defecto. */
export const SheetClose = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Close.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function SheetClose({ className, ...props }, ref) {
    return <Base.Close {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/**
 * El panel: portal, fondo y popup pegado a un borde de la pantalla.
 * @typedef {import("@base-ui/react/dialog").Dialog.Popup.Props & {
 *   side?: "right" | "left" | "top" | "bottom",
 *   showCloseButton?: boolean,
 *   closeLabel?: string,
 *   container?: import("@base-ui/react/dialog").Dialog.Portal.Props["container"],
 * }} SheetContentProps
 */
export const SheetContent = forwardRef(
  /** @param {SheetContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function SheetContent({ className, children, side = "right", showCloseButton = true, closeLabel = "Cerrar",
    container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Backdrop className="agcs-sheet-overlay" />
        <Base.Popup {...props} ref={ref} data-side={side} className={withClass("agcs-sheet", className)}>
          {children}
          {showCloseButton ? (
            <Base.Close className="agcs-button agcs-button--icon agcs-button--ghost agcs-sheet__close"
              aria-label={closeLabel}>
              <CloseIcon />
            </Base.Close>
          ) : null}
        </Base.Popup>
      </Base.Portal>
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function SheetHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-sheet__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function SheetFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-sheet__footer", className)} />;
}

export const SheetTitle = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Title.Props} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function SheetTitle({ className, ...props }, ref) {
    return <Base.Title {...props} ref={ref} className={withClass("agcs-sheet__title", className)} />;
  },
);

export const SheetDescription = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Description.Props} props @param {import("react").ForwardedRef<HTMLParagraphElement>} ref */
  function SheetDescription({ className, ...props }, ref) {
    return <Base.Description {...props} ref={ref} className={withClass("agcs-sheet__description", className)} />;
  },
);

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
