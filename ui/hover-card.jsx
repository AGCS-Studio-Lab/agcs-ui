"use client";
// AGCS UI — HoverCard v0.1. Vista previa de un enlace al pasar el puntero o
// enfocarlo, sobre Preview Card de Base UI (@base-ui/react).
//
// EXCEPCIÓN A LAS REGLAS: las apps de AGCS no abren popups para contenido
// (ux-rules.md §6, AGENTS.md de management), y lo que solo aparece con el
// puntero no llega a pantallas táctiles. Este componente existe para que la
// librería cubra el catálogo de shadcn; usarlo en una app pide una entrada en
// `allow` de agcs-toggles.json con su motivo (regla `agcs-exception`). El
// contenido nunca es imprescindible: el enlace lleva a la misma información.
//
// El disparador es un enlace (`<a>`): ponle `className="agcs-link"` de
// ui/link.css. Panel en superficie con borde de tinta, radio 0, sin sombra,
// a 8 px. Entra y sale por opacidad en 160 ms. Importa ui/hover-card.css
// después de tokens/colors.css.
import { forwardRef } from "react";
import { PreviewCard as Base } from "@base-ui/react/preview-card";
import { withClass } from "./utils.js";

export const HoverCard = Base.Root;

/** El enlace que abre la vista previa. `delay` y `closeDelay` en ms. */
export const HoverCardTrigger = Base.Trigger;

/**
 * El panel. `side` y `align` como en Base UI; `sideOffset` por defecto 8.
 * @typedef {import("@base-ui/react/preview-card").PreviewCard.Popup.Props & {
 *   side?: import("@base-ui/react/preview-card").PreviewCard.Positioner.Props["side"],
 *   align?: import("@base-ui/react/preview-card").PreviewCard.Positioner.Props["align"],
 *   sideOffset?: number,
 *   container?: import("@base-ui/react/preview-card").PreviewCard.Portal.Props["container"],
 * }} HoverCardContentProps
 */
export const HoverCardContent = forwardRef(
  /** @param {HoverCardContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function HoverCardContent({ className, side = "bottom", align = "center", sideOffset = 8, container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Positioner className="agcs-hover-card-positioner" side={side} align={align} sideOffset={sideOffset}>
          <Base.Popup {...props} ref={ref} className={withClass("agcs-hover-card", className)} />
        </Base.Positioner>
      </Base.Portal>
    );
  },
);
