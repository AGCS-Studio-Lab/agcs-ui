"use client";
// AGCS UI — Toggle Group v0.1. Grupo de botones de dos estados sobre Base UI
// (@base-ui/react), con el aspecto del selector de vista de ui/segmented.css:
// la opción presionada en tinta con texto en superficie, las otras con gris
// 100 en hover; 44 px y 160 ms. Una sola presionada por defecto; `multiple`
// permite varias. Las flechas recorren las opciones.
// Importa ui/segmented.css y ui/toggle-group.css después de tokens/colors.css.
import { forwardRef } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as Base } from "@base-ui/react/toggle-group";
import { withClass } from "./utils.js";

/**
 * `value` (lista) y `onValueChange(value)`, o `defaultValue`. Nombra el grupo
 * con `aria-label`.
 * @typedef {import("@base-ui/react/toggle-group").ToggleGroup.Props} ToggleGroupProps
 */
export const ToggleGroup = forwardRef(
  /** @param {ToggleGroupProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ToggleGroup({ className, ...props }, ref) {
    return <Base {...props} ref={ref} className={withClass("agcs-segmented agcs-toggle-group", className)} />;
  },
);

/**
 * Una opción. `value` la identifica dentro del grupo.
 * @typedef {import("@base-ui/react/toggle").Toggle.Props} ToggleGroupItemProps
 */
export const ToggleGroupItem = forwardRef(
  /** @param {ToggleGroupItemProps} props @param {import("react").ForwardedRef<HTMLButtonElement>} ref */
  function ToggleGroupItem({ className, ...props }, ref) {
    return <Toggle {...props} ref={ref} className={withClass("agcs-segmented__option agcs-toggle-group__item", className)} />;
  },
);
