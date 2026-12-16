"use client";
// AGCS UI — Toggle v0.1. Botón de dos estados sobre Base UI (@base-ui/react).
// Se ve como el botón secundario de ui/button.css (44 px, borde de campo);
// presionado, en tinta con texto en superficie. `aria-pressed` dice el estado.
// Sin lime. Importa ui/button.css y ui/toggle.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Toggle as Base } from "@base-ui/react/toggle";
import { withClass } from "./utils.js";

/**
 * `pressed` y `onPressedChange(pressed)`, o `defaultPressed`. Un toggle de
 * solo ícono lleva `aria-label` y `size="icon"` (44 × 44).
 * @typedef {import("@base-ui/react/toggle").Toggle.Props & {
 *   size?: "default" | "icon",
 * }} ToggleProps
 */
export const Toggle = forwardRef(
  /** @param {ToggleProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function Toggle({ className, size = "default", ...props }, ref) {
    const base = size === "icon" ? "agcs-button agcs-button--icon agcs-toggle" : "agcs-button agcs-toggle";
    return <Base {...props} ref={ref} className={withClass(base, className)} />;
  },
);
