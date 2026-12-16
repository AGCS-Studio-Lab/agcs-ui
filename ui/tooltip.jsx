"use client";
// AGCS UI — Tooltip v0.1. Texto de ayuda breve sobre Base UI (@base-ui/react).
// El mismo aspecto que el `data-tip` de ui/button.css: fondo de tinta, texto
// en superficie, 12 px, sin flecha, radio 0 y sin sombra. Aparece con el
// hover y con el foco de teclado; entra en 160 ms. Lo esencial nunca va solo
// en un tooltip: en pantallas táctiles no se ve. Para un botón de ícono basta
// `data-tip`; este componente es para lo demás.
// Importa ui/tooltip.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Tooltip as Base } from "@base-ui/react/tooltip";
import { withClass } from "./utils.js";

/** Comparte las demoras entre tooltips vecinos. `delay` en ms (600 por defecto). */
export const TooltipProvider = Base.Provider;

/** `open` y `onOpenChange(open)`, o `defaultOpen`. */
export const Tooltip = Base.Root;

/**
 * Lo que muestra el tooltip al pasar o enfocar. Es un `<button>`; con
 * `render` se vuelve otro elemento (`render={<a href="…" />}`).
 */
export const TooltipTrigger = forwardRef(
  /** @param {import("@base-ui/react/tooltip").Tooltip.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function TooltipTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-tooltip-trigger", className)} />;
  },
);

/**
 * El texto. `side` (`top` por defecto), `align` y `sideOffset` (8 px)
 * lo ubican; `container` cambia dónde se monta el portal.
 * @typedef {import("@base-ui/react/tooltip").Tooltip.Popup.Props & {
 *   side?: import("@base-ui/react/tooltip").Tooltip.Positioner.Props["side"],
 *   align?: import("@base-ui/react/tooltip").Tooltip.Positioner.Props["align"],
 *   sideOffset?: number,
 *   container?: import("@base-ui/react/tooltip").Tooltip.Portal.Props["container"],
 * }} TooltipContentProps
 */
export const TooltipContent = forwardRef(
  /** @param {TooltipContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function TooltipContent({ className, side = "top", align = "center", sideOffset = 8, container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Positioner className="agcs-tooltip-positioner" side={side} align={align} sideOffset={sideOffset}>
          <Base.Popup {...props} ref={ref} className={withClass("agcs-tooltip", className)} />
        </Base.Positioner>
      </Base.Portal>
    );
  },
);
