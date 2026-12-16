"use client";
// AGCS UI — Attachment v0.1. Un archivo adjunto: ícono o imagen, nombre,
// tipo y tamaño, y sus acciones (× «Quitar <nombre>»). Hairline, radio 0,
// sin sombra y sin lime.
//
// `state` dice dónde va el archivo (idle, uploading, processing, error,
// done). Mientras sube o se procesa, la tarjeta queda `aria-busy` sin
// brillos ni animaciones; el texto de AttachmentDescription dice el avance.
// Con error, el borde va en --text-error y la descripción dice por qué: el
// color nunca va solo. AttachmentTrigger cubre la tarjeta con un botón (o el
// elemento de `render`) para abrir el archivo; las acciones quedan encima.
// Con el trigger, la tarjeta se invierte entera en hover y foco, como toda
// fila o tarjeta que abre algo (ui/open.css).
// Importa ui/attachment.css, ui/button.css y ui/open.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement>} DivProps
 * @typedef {"idle" | "uploading" | "processing" | "error" | "done"} AttachmentState
 * @typedef {DivProps & {
 *   state?: AttachmentState,
 *   size?: "default" | "sm",
 *   orientation?: "horizontal" | "vertical",
 * }} AttachmentProps
 */

export const Attachment = forwardRef(
  /** @param {AttachmentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Attachment({ state = "done", size = "default", orientation = "horizontal", className, ...props }, ref) {
    const busy = state === "uploading" || state === "processing";
    return (
      <div {...props} ref={ref} data-state={state} data-size={size} data-orientation={orientation}
        aria-busy={busy || undefined} className={cx("agcs-attachment", className)} />
    );
  },
);

/** El ícono del tipo de archivo o la vista previa de una imagen. @param {DivProps & { variant?: "icon" | "image" }} props */
export function AttachmentMedia({ variant = "icon", className, ...props }) {
  return <div {...props} data-variant={variant} className={cx("agcs-attachment__media", className)} />;
}

/** @param {DivProps} props */
export function AttachmentContent({ className, ...props }) {
  return <div {...props} className={cx("agcs-attachment__content", className)} />;
}

/** El nombre del archivo. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function AttachmentTitle({ className, ...props }) {
  return <span {...props} className={cx("agcs-attachment__title", className)} />;
}

/** Tipo y tamaño, el avance o el motivo de un error. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function AttachmentDescription({ className, ...props }) {
  return <span {...props} className={cx("agcs-attachment__description", className)} />;
}

/** @param {DivProps} props */
export function AttachmentActions({ className, ...props }) {
  return <div {...props} className={cx("agcs-attachment__actions", className)} />;
}

/**
 * Botón de ícono de 44 × 44 sin borde. Lleva `aria-label` («Quitar
 * informe.pdf»); sin hijos dibuja la ×.
 */
export const AttachmentAction = forwardRef(
  /** @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function AttachmentAction({ className, children, ...props }, ref) {
    return (
      <button type="button" {...props} ref={ref}
        className={cx("agcs-button agcs-button--icon agcs-button--ghost agcs-attachment__action", className)}>
        {children ?? <RemoveIcon />}
      </button>
    );
  },
);

/**
 * Cubre la tarjeta para abrir el archivo. Lleva `aria-label` («Abrir
 * informe.pdf»). Con `render={<a href="…" />}` es un enlace.
 */
export const AttachmentTrigger = forwardRef(
  /** @param {import("@base-ui/react/use-render").useRender.ComponentProps<"button">} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function AttachmentTrigger({ render, className, ...props }, ref) {
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: mergeProps(render ? {} : { type: "button" }, { className: cx("agcs-attachment__trigger", className) }, props),
    });
  },
);

/** Una fila de adjuntos que se desplaza de lado. @param {DivProps} props */
export function AttachmentGroup({ className, ...props }) {
  return <div {...props} className={cx("agcs-attachment-group", className)} />;
}

/**
 * El tamaño de un archivo en formato de México: «820 KB», «2.4 MB».
 * @param {number} bytes
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1;
  return `${value.toLocaleString("es-MX", { maximumFractionDigits: digits, minimumFractionDigits: digits })} ${units[unit]}`;
}

function RemoveIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="square" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
