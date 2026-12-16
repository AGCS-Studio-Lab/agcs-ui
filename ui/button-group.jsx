// AGCS UI — ButtonGroup v0.1. Botones de ui/button.css pegados: comparten el
// borde, sin espacio entre ellos. orientation "horizontal" (por defecto) o
// "vertical". ButtonGroupText es una caja del mismo alto que no se pulsa
// (una unidad, un prefijo); ButtonGroupSeparator, una línea entre botones.
// Importa ui/button-group.css y ui/button.css después de tokens/colors.css.
import { forwardRef } from "react";
import { cx } from "./utils.js";

/**
 * @typedef {import("react").HTMLAttributes<HTMLDivElement> & {
 *   orientation?: "horizontal" | "vertical",
 * }} ButtonGroupProps
 */

export const ButtonGroup = forwardRef(
  /** @param {ButtonGroupProps} props @param {import("react").ForwardedRef<HTMLDivElement>} ref */
  function ButtonGroup({ className, orientation = "horizontal", ...props }, ref) {
    return (
      <div role="group" {...props} ref={ref} data-orientation={orientation}
        className={cx("agcs-button-group", className)} />
    );
  },
);

/** @param {import("react").HTMLAttributes<HTMLDivElement>} props */
export function ButtonGroupText({ className, ...props }) {
  return <div {...props} className={cx("agcs-button-group__text", className)} />;
}

/** @param {import("react").HTMLAttributes<HTMLDivElement> & { orientation?: "horizontal" | "vertical" }} props */
export function ButtonGroupSeparator({ className, orientation = "vertical", ...props }) {
  return (
    <div role="separator" aria-orientation={orientation} {...props} data-orientation={orientation}
      className={cx("agcs-button-group__separator", className)} />
  );
}
