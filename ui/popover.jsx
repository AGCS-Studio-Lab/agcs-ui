"use client";
// AGCS UI — Popover v0.1. Panel anclado a su botón, sobre Popover de Base UI
// (@base-ui/react).
//
// EXCEPCIÓN A LAS REGLAS: las apps de AGCS no abren popups para contenido
// (ux-rules.md §6, AGENTS.md de management): ayuda, formularios y detalle van
// en la página o en un Disclosure, y los únicos paneles anclados son Menu
// (enlaces y cuenta) y la lista de Select. Este componente existe para que la
// librería cubra el catálogo de shadcn; usarlo en una app pide una entrada en
// `allow` de agcs-toggles.json con su motivo (regla `agcs-exception`).
//
// Panel en superficie con borde de tinta, radio 0, sin sombra, a 8 px del
// botón. Se cierra con clic afuera, Escape o su botón, y devuelve el foco.
// Entra y sale por opacidad en 160 ms. Importa ui/popover.css y
// ui/button.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Popover as Base } from "@base-ui/react/popover";
import { cx, withClass } from "./utils.js";

export const Popover = Base.Root;
export const PopoverClose = Base.Close;

/** Botón que abre el panel. Secundario por defecto; `render` lo reemplaza. */
export const PopoverTrigger = forwardRef(
  /** @param {import("@base-ui/react/popover").Popover.Trigger.Props} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function PopoverTrigger({ className, ...props }, ref) {
    return <Base.Trigger {...props} ref={ref} className={withClass("agcs-button", className)} />;
  },
);

/**
 * El panel: portal, posición y popup. `side` y `align` como en Base UI;
 * `sideOffset` por defecto 8.
 * @typedef {import("@base-ui/react/popover").Popover.Popup.Props & {
 *   side?: import("@base-ui/react/popover").Popover.Positioner.Props["side"],
 *   align?: import("@base-ui/react/popover").Popover.Positioner.Props["align"],
 *   sideOffset?: number,
 *   alignOffset?: number,
 *   container?: import("@base-ui/react/popover").Popover.Portal.Props["container"],
 * }} PopoverContentProps
 */
export const PopoverContent = forwardRef(
  /** @param {PopoverContentProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function PopoverContent({ className, side = "bottom", align = "center", sideOffset = 8, alignOffset = 0,
    container, ...props }, ref) {
    return (
      <Base.Portal container={container}>
        <Base.Positioner className="agcs-popover-positioner" side={side} align={align} sideOffset={sideOffset}
          alignOffset={alignOffset}>
          <Base.Popup {...props} ref={ref} className={withClass("agcs-popover", className)} />
        </Base.Positioner>
      </Base.Portal>
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function PopoverHeader({ className, ...props }) {
  return <div {...props} className={cx("agcs-popover__header", className)} />;
}

export const PopoverTitle = forwardRef(
  /** @param {import("@base-ui/react/popover").Popover.Title.Props} props @param {import("react").ForwardedRef<HTMLHeadingElement>} ref */
  function PopoverTitle({ className, ...props }, ref) {
    return <Base.Title {...props} ref={ref} className={withClass("agcs-popover__title", className)} />;
  },
);

export const PopoverDescription = forwardRef(
  /** @param {import("@base-ui/react/popover").Popover.Description.Props} props @param {import("react").ForwardedRef<HTMLParagraphElement>} ref */
  function PopoverDescription({ className, ...props }, ref) {
    return <Base.Description {...props} ref={ref} className={withClass("agcs-popover__description", className)} />;
  },
);
