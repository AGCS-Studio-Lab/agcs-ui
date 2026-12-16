"use client";
// AGCS UI — Separator v0.1. Línea de 1 px en --rule, horizontal o vertical.
// Por defecto es decorativa (role="none", como en shadcn): separa por
// espacio y hairline, sin decir nada al lector de pantalla. Con
// decorative={false} es un role="separator" de Base UI (@base-ui/react).
// Importa ui/separator.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Separator as Base } from "@base-ui/react/separator";
import { cx, withClass } from "./utils.js";

/**
 * @typedef {Omit<import("@base-ui/react/separator").Separator.Props, "orientation"> & {
 *   orientation?: "horizontal" | "vertical",
 *   decorative?: boolean,
 * }} SeparatorProps
 */

export const Separator = forwardRef(
  /** @param {SeparatorProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function Separator({ className, orientation = "horizontal", decorative = true, ...props }, ref) {
    if (decorative) {
      const { render, style, ...rest } = props;
      return (
        <div {...rest} ref={ref} role="none" data-orientation={orientation}
          style={typeof style === "function" ? undefined : style}
          className={cx("agcs-separator", typeof className === "function" ? undefined : className)} />
      );
    }
    return <Base {...props} ref={ref} orientation={orientation} className={withClass("agcs-separator", className)} />;
  },
);
