// AGCS UI — Alert v0.1. Un aviso en la página, siempre con su título escrito:
// el texto lleva el significado y el color lo refuerza (ux-rules.md §1).
//
//   variant  "default": borde de tinta.
//            "info": mensaje del sistema, borde y texto en --text-info.
//            "warn": fondo ámbar (--state-warn-bg) con texto negro.
//            "destructive": fondo rojo (--state-risk-bg) con texto blanco.
//
// destructive es role="alert"; el resto, role="status". Un ícono (svg) como
// primer hijo va a la izquierda. El error dice qué pasó, por qué y cómo
// resolverlo (ux-rules.md §4). Importa ui/alert.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {"default" | "info" | "warn" | "destructive"} AlertVariant
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & { variant?: AlertVariant }} AlertProps
 */

export const Alert = forwardRef(
  /** @param {AlertProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Alert({ className, variant = "default", ...props }, ref) {
    return (
      <div role={variant === "destructive" ? "alert" : "status"} {...props} ref={ref} data-variant={variant}
        className={cx("agcs-alert", `agcs-alert--${variant}`, className)} />
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function AlertTitle({ className, ...props }) {
  return <div {...props} className={cx("agcs-alert__title", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function AlertDescription({ className, ...props }) {
  return <div {...props} className={cx("agcs-alert__description", className)} />;
}
