"use client";
// AGCS UI — Trace v0.1. Una lista de pasos: el razonamiento de un agente,
// las herramientas que usó, sus fuentes o un plan. Cada línea lleva ícono,
// título y, si hace falta, una descripción y su estado.
//
// El estado va escrito al final de la línea («En curso», «Error»,
// «Pendiente»), nunca solo en color; el de error va en --text-error. «En
// curso» no gira: es texto. Una línea que se abre es un Disclosure de
// ./disclosure.jsx (todo toggle sale de ahí). Sin lime. Importa
// ui/trace.css después de tokens/colors.css y ui/disclosure.css.
import { forwardRef } from "react";
import { Disclosure, DisclosurePanel, DisclosureTrigger } from "./disclosure.jsx";
import { cx } from "./utils.js";

/** @typedef {"running" | "error" | "pending"} TraceStatus */

/** @type {Record<TraceStatus, string>} */
export const TRACE_STATUS_LABELS = { running: "En curso", error: "Error", pending: "Pendiente" };

/** La lista. @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export const Trace = forwardRef(
  /** @param {import("react").HTMLAttributes<HTMLDivElement>} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Trace({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-trace", className)} />;
  },
);

/**
 * Una línea. Es un span en bloque para poder ir dentro del botón de
 * TraceCollapsibleTrigger. `status` escribe el estado al final;
 * `statusLabel` cambia ese texto.
 * @typedef {import("react").HTMLAttributes<HTMLSpanElement> & {
 *   status?: TraceStatus,
 *   statusLabel?: string,
 * }} TraceLineProps
 */
export const TraceLine = forwardRef(
  /** @param {TraceLineProps} props @param {import("react").ForwardedRef<HTMLSpanElement>} ref */
  function TraceLine({ status, statusLabel, className, children, ...props }, ref) {
    return (
      <span {...props} ref={ref} data-status={status} className={cx("agcs-trace__line", className)}>
        {children}
        {status ? <span className="agcs-trace__status">{statusLabel ?? TRACE_STATUS_LABELS[status]}</span> : null}
      </span>
    );
  },
);

/** El ícono: decorativo. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function TraceIcon({ className, ...props }) {
  return <span {...props} aria-hidden="true" className={cx("agcs-trace__icon", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function TraceTitle({ className, ...props }) {
  return <span {...props} className={cx("agcs-trace__title", className)} />;
}

/** Texto secundario: una cuenta, una duración. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function TraceDescription({ className, ...props }) {
  return <span {...props} className={cx("agcs-trace__description", className)} />;
}

/**
 * Una línea que se abre en el flujo de la página.
 * @param {{ open?: boolean, defaultOpen?: boolean, onOpenChange?: (open: boolean) => void,
 *   className?: string, children?: import("react").ReactNode }} props
 */
export function TraceCollapsible({ className, ...props }) {
  return <Disclosure {...props} className={cx("agcs-trace__collapsible", className)} />;
}

/** El botón que abre la línea: lleva dentro un TraceLine. @param {import("react").ButtonHTMLAttributes<HTMLButtonElement>} props */
export function TraceCollapsibleTrigger({ className, ...props }) {
  return <DisclosureTrigger {...props} variant="row" className={cx("agcs-trace__trigger", className)} />;
}

/**
 * El detalle de la línea. Siempre queda en el DOM, oculto con `hidden`
 * mientras está cerrada; `keepMounted` se acepta por compatibilidad.
 * @param {import("react").HTMLAttributes<HTMLDivElement> & { keepMounted?: boolean }} props
 */
export function TraceCollapsibleContent({ className, keepMounted: _keepMounted, ...props }) {
  return <DisclosurePanel {...props} className={cx("agcs-trace__content", className)} />;
}
