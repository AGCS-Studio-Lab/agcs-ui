"use client";
// AGCS UI — Scroll Area v0.1. Zona con desplazamiento propio sobre Base UI
// (@base-ui/react). Barra de 8 px con pulgar en tinta 3, sin radio ni
// sombra, siempre visible cuando hay más contenido: no aparece ni se apaga.
// La zona recibe el foco para desplazarse con el teclado.
// Importa ui/scroll-area.css después de tokens/colors.css.
import { forwardRef } from "react";
import { ScrollArea as Base } from "@base-ui/react/scroll-area";
import { withClass } from "./utils.js";

/**
 * La zona. El alto lo pone la app (`className` o `style`). `orientation`
 * elige las barras: `vertical` (por defecto), `horizontal` o `both`.
 * @typedef {import("@base-ui/react/scroll-area").ScrollArea.Root.Props & {
 *   orientation?: "vertical" | "horizontal" | "both",
 *   viewportClassName?: string,
 * }} ScrollAreaProps
 */
export const ScrollArea = forwardRef(
  /** @param {ScrollAreaProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ScrollArea({ className, children, orientation = "vertical", viewportClassName, ...props }, ref) {
    return (
      <Base.Root {...props} ref={ref} className={withClass("agcs-scroll-area", className)}>
        <Base.Viewport className={withClass("agcs-scroll-area__viewport", viewportClassName)}>
          <Base.Content className="agcs-scroll-area__content">{children}</Base.Content>
        </Base.Viewport>
        {orientation !== "horizontal" ? <ScrollBar orientation="vertical" /> : null}
        {orientation !== "vertical" ? <ScrollBar orientation="horizontal" /> : null}
        {orientation === "both" ? <Base.Corner className="agcs-scroll-area__corner" /> : null}
      </Base.Root>
    );
  },
);

/** Una barra. `orientation`: `vertical` (por defecto) u `horizontal`. */
export const ScrollBar = forwardRef(
  /** @param {import("@base-ui/react/scroll-area").ScrollArea.Scrollbar.Props} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ScrollBar({ className, orientation = "vertical", ...props }, ref) {
    return (
      <Base.Scrollbar {...props} ref={ref} orientation={orientation}
        className={withClass("agcs-scroll-area__bar", className)}>
        <Base.Thumb className="agcs-scroll-area__thumb" />
      </Base.Scrollbar>
    );
  },
);
