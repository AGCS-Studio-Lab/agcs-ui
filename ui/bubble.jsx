"use client";
// AGCS UI — Bubble v0.1. La superficie visible de un mensaje.
//   default    gris 50 (--surface-2) con hairline: lo que escribe otra
//              persona o el asistente.
//   inverted   tinta con texto en superficie: lo que escribe la persona.
//   ghost      sin marco y a todo el ancho: texto largo o markdown.
// Radio 0, sin sombra y sin lime. Ocupa hasta el 80 % del ancho;
// `align="end"` la lleva a la derecha. `render` en BubbleContent la vuelve
// botón o enlace (useRender de Base UI). Importa ui/bubble.css después de
// tokens/colors.css.
import { forwardRef } from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement>} DivProps
 * @typedef {DivProps & {
 *   variant?: "default" | "inverted" | "ghost",
 *   align?: "start" | "end",
 * }} BubbleProps
 */

export const Bubble = forwardRef(
  /** @param {BubbleProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Bubble({ variant = "default", align = "start", className, ...props }, ref) {
    return (
      <div {...props} ref={ref} data-variant={variant} data-align={align} className={cx("agcs-bubble", className)} />
    );
  },
);

/**
 * El texto del mensaje. Con `render={<button type="button" />}` o un enlace,
 * la burbuja entera responde al clic.
 */
export const BubbleContent = forwardRef(
  /** @param {import("@base-ui/react/use-render").useRender.ComponentProps<"div">} props @param {import("react").ForwardedRef<HTMLElement>} ref */
  function BubbleContent({ render, className, ...props }, ref) {
    return useRender({
      defaultTagName: "div",
      render,
      ref,
      props: mergeProps({ className: cx("agcs-bubble__content", className) }, props),
    });
  },
);

/** Burbujas seguidas de quien escribe. La alineación va en cada Bubble. */
export const BubbleGroup = forwardRef(
  /** @param {DivProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function BubbleGroup({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx("agcs-bubble-group", className)} />;
  },
);

/**
 * Reacciones pegadas al borde de la burbuja. Dale `role="img"` y un
 * `aria-label` que las nombre, o usa botones con su nombre si responden.
 * @typedef {DivProps & { side?: "top" | "bottom", align?: "start" | "end" }} BubbleReactionsProps
 */
export const BubbleReactions = forwardRef(
  /** @param {BubbleReactionsProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function BubbleReactions({ side = "bottom", align = "end", className, ...props }, ref) {
    return (
      <div {...props} ref={ref} data-side={side} data-align={align} className={cx("agcs-bubble__reactions", className)} />
    );
  },
);
