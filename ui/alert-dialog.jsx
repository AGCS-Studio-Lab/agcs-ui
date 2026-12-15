"use client";
// AGCS UI — AlertDialog v0.1. Confirmación de una acción irreversible sobre
// Base UI (@base-ui/react). No es excepción: ux-rules.md §5 pide confirmar
// explícitamente y enunciar la consecuencia antes de ejecutar. El título
// nombra la acción («¿Quitar a Ana del proyecto?») y la descripción dice qué
// pasa después («Ana deja de ver el proyecto y sus tareas»).
//
// Mismo aspecto que Dialog: superficie con borde de tinta sobre la página
// atenuada con la superficie a 0.8, radio 0, sin sombra, 160 ms. No se cierra
// con clic afuera: hay que elegir. AlertDialogAction es el botón principal en
// tinta; con `variant="destructive"`, fondo rojo y texto blanco. Botones de
// ui/button.css. Importa ui/alert-dialog.css y ui/button.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { AlertDialog as Base } from "@base-ui/react/alert-dialog";
import { cx, withClass } from "./utils.js";

export const AlertDialog = Base.Root;
export const AlertDialogPortal = Base.Portal;

/** Botón que abre la confirmación. Secundario por defecto; `render` lo reemplaza. */
export const AlertDialogTrigger = forwardRef(
  /** @param {import("@base-ui/react/alert-dialog").AlertDialog.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function AlertDialogTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/**
 * La ventana: portal, fondo y panel. Sin botón ×: se cierra eligiendo.
 * @typedef {import("@base-ui/react/alert-dialog").AlertDialog.Popup.Props & {
 *   container?: import("@base-ui/react/alert-dialog").AlertDialog.Portal.Props["container"],
 * }} AlertDialogContentProps
 */
export const AlertDialogContent = forwardRef(
  /** @param {AlertDialogContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function AlertDialogContent({ className, container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Backdrop className="agcs-alert-dialog-overlay" />
        <Base.Popup {...props} ref={ref} className={withClass("agcs-alert-dialog", className)} />
      </Base.Portal>
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function AlertDialogHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-alert-dialog__header", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function AlertDialogFooter({ className, ...props }) {
  return <div {...props} className={cx("agcs-alert-dialog__footer", className)} />;
}

export const AlertDialogTitle = forwardRef(
  /** @param {import("@base-ui/react/alert-dialog").AlertDialog.Title.Props} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function AlertDialogTitle({ className, ...props }, ref) {
    return <Base.Title {...props} ref={ref} className={withClass("agcs-alert-dialog__title", className)} />;
  },
);

export const AlertDialogDescription = forwardRef(
  /** @param {import("@base-ui/react/alert-dialog").AlertDialog.Description.Props} props @param {import("react").ForwardedRef<HTMLParagraphElement>} ref */
  function AlertDialogDescription({ className, ...props }, ref) {
    return <Base.Description {...props} ref={ref} className={withClass("agcs-alert-dialog__description", className)} />;
  },
);

/**
 * Ejecuta la acción y cierra. `variant`: "primary" (tinta, por defecto) o
 * "destructive" (rojo con texto blanco) para borrar o quitar. Si la acción es
 * asíncrona y debe esperar, controla `open` desde la app.
 * @typedef {import("@base-ui/react/alert-dialog").AlertDialog.Close.Props & {
 *   variant?: "primary" | "destructive",
 * }} AlertDialogActionProps
 */
export const AlertDialogAction = forwardRef(
  /** @param {AlertDialogActionProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function AlertDialogAction({ className, variant = "primary", ...props }, ref) {
    const base = variant === "destructive"
      ? "agcs-button agcs-alert-dialog__action agcs-alert-dialog__action--destructive"
      : "agcs-button agcs-button--primary agcs-alert-dialog__action";
    return <Base.Close {...props} ref={ref} data-variant={variant} className={withClass(base, className)} />;
  },
);

/** Cancela y cierra. Secundario. */
export const AlertDialogCancel = forwardRef(
  /** @param {import("@base-ui/react/alert-dialog").AlertDialog.Close.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function AlertDialogCancel({ className, children = "Cancelar", ...props }, ref) {
    return <Base.Close {...props} ref={ref} className={withClass("agcs-button", className)}>{children}</Base.Close>;
  },
);
