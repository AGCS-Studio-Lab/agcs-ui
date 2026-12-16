"use client";
// AGCS UI — Marker v0.1. Una marca dentro de la conversación: un estado
// («Exploró 4 archivos»), una nota del sistema, una fila con borde o un
// separador con etiqueta («Hoy»). Mono 12 px en --ink-2, sin lime.
//   default    texto con ícono.
//   border     la misma fila dentro de un hairline.
//   separator  la etiqueta centrada entre dos hairlines.
// `render` la vuelve enlace o botón (useRender de Base UI). Para un estado
// que cambia, la app le pone role="status". Importa ui/marker.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cx } from "./utils.js";

/**
 * @typedef {import("@base-ui/react/use-render").useRender.ComponentProps<"div"> & {
 *   variant?: "default" | "border" | "separator",
 * }} MarkerProps
 */

export const Marker = forwardRef(
  /** @param {MarkerProps} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function Marker({ variant = "default", render, className, ...props }, ref) {
    return useRender({
      defaultTagName: "div",
      render,
      ref,
      props: mergeProps({ className: cx("agcs-marker", className), "data-variant": variant }, props),
    });
  },
);

/** Las clases de Marker para un componente propio. */
export function markerVariants({ variant = "default", className = "" } = {}) {
  return cx("agcs-marker", variant !== "default" && `agcs-marker--${variant}`, className);
}

/** El ícono: decorativo, oculto al lector de pantalla. @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function MarkerIcon({ className, ...props }) {
  return <span {...props} aria-hidden="true" className={cx("agcs-marker__icon", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLSpanElement>} props */
export function MarkerContent({ className, ...props }) {
  return <span {...props} className={cx("agcs-marker__content", className)} />;
}
