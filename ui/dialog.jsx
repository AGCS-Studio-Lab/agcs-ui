"use client";
// AGCS UI — Dialog v0.1. Ventana modal sobre Base UI (@base-ui/react).
//
// EXCEPCIÓN A LAS REGLAS: las apps de AGCS no abren popups ni modales para
// contenido (ux-rules.md §6, AGENTS.md de management). Este componente existe
// para que la librería cubra el catálogo de shadcn; usarlo en una app pide una
// entrada en `allow` de agcs-toggles.json con su motivo (regla
// `agcs-exception`). Para confirmar una acción irreversible usa AlertDialog.
//
// Superficie con borde de tinta, radio 0 y sin sombra. El fondo de la página
// se cubre con la superficie a 0.8: atenúa sin sumar negro ni gris. Entra y
// sale en 160 ms. Botones de ui/button.css. Importa ui/dialog.css y
// ui/button.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Dialog as Base } from "@base-ui/react/dialog";
import { cx, withClass } from "./utils.js";

export const Dialog = Base.Root;
export const DialogPortal = Base.Portal;

/** Botón que abre la ventana. Secundario por defecto; `render` lo reemplaza. */
export const DialogTrigger = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function DialogTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/** Botón que cierra la ventana. Secundario por defecto. */
export const DialogClose = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Close.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function DialogClose({ className, ...props }, ref) {
    return <Base.Close {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

export const DialogOverlay = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Backdrop.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function DialogOverlay({ className, ...props }, ref) {
    return <Base.Backdrop {...props} ref={ref} className={withClass("agcs-dialog-overlay", className)} />;
  },
);

/**
 * La ventana: portal, fondo y panel. `showCloseButton` agrega el botón ×
 * arriba a la derecha (por defecto, sí); `closeLabel` es su nombre.
 * @typedef {import("@base-ui/react/dialog").Dialog.Popup.Props & {
 *   showCloseButton?: boolean,
 *   closeLabel?: string,
 *   container?: import("@base-ui/react/dialog").Dialog.Portal.Props["container"],
 * }} DialogContentProps
 */
export const DialogContent = forwardRef(
  /** @param {DialogContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function DialogContent({ className, children, showCloseButton = true, closeLabel = "Cerrar", container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Backdrop className="agcs-dialog-overlay" />
        <Base.Popup {...props} ref={ref} className={withClass("agcs-dialog", className)}>
          {children}
          {showCloseButton ? (
            <Base.Close className="agcs-button agcs-button--icon agcs-button--ghost agcs-dialog__close"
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
export function DialogHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-dialog__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function DialogFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-dialog__footer", className)} />;
}

export const DialogTitle = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Title.Props} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function DialogTitle({ className, ...props }, ref) {
    return <Base.Title {...props} ref={ref} className={withClass("agcs-dialog__title", className)} />;
  },
);

export const DialogDescription = forwardRef(
  /** @param {import("@base-ui/react/dialog").Dialog.Description.Props} props @param {import("react").ForwardedRef<HTMLParagraphElement>} ref */
  function DialogDescription({ className, ...props }, ref) {
    return <Base.Description {...props} ref={ref} className={withClass("agcs-dialog__description", className)} />;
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
